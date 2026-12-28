import { Chess, type Color, type PieceSymbol, type Square } from 'chess.js';
import type {
  AnalysisResult,
  AnalyzedMove,
  GameMetadata,
  MoveClassification,
  SideSummary,
} from '../types/chess';
import {
  accuracyToElo,
  analyzePosition,
  cpToWinProb,
  formatEval,
  getMaterialBalance,
  winLossToAccuracy,
} from './engine';
import { getOpeningCommentaryRu, lookupOpening } from './openings';

const PIECE_ACCUSATIVE_RU: Record<PieceSymbol, string> = {
  p: 'пешку',
  n: 'коня',
  b: 'слона',
  r: 'ладью',
  q: 'ферзя',
  k: 'короля',
};

const PIECE_GENITIVE_RU: Record<PieceSymbol, string> = {
  p: 'пешки',
  n: 'коня',
  b: 'слона',
  r: 'ладьи',
  q: 'ферзя',
  k: 'короля',
};

const CENTER_SQUARES = new Set(['d4', 'd5', 'e4', 'e5', 'c4', 'c5']);

function emptyCounts(): Record<MoveClassification, number> {
  return {
    brilliant: 0,
    great: 0,
    best: 0,
    excellent: 0,
    good: 0,
    book: 0,
    forced: 0,
    inaccuracy: 0,
    mistake: 0,
    miss: 0,
    blunder: 0,
  };
}

function isLikelyFen(input: string): boolean {
  const trimmed = input.trim();
  if (!trimmed || trimmed.includes('\n')) return false;
  const parts = trimmed.split(/\s+/);
  if (parts.length < 4 || parts.length > 6) return false;
  const ranks = parts[0].split('/');
  if (ranks.length !== 8) return false;
  return true;
}

export interface ParsedGameInput {
  metadata: GameMetadata;
  sanMoves: string[];
  initialFen: string;
}

/** Parses either a PGN string or a raw FEN string into metadata + SAN moves. */
export function parseGameInput(rawInput: string): ParsedGameInput {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new Error('Введите PGN партии или FEN позиции.');
  }

  if (isLikelyFen(trimmed)) {
    const check = new Chess();
    try {
      check.load(trimmed);
    } catch {
      throw new Error('Некорректная строка FEN. Проверьте формат позиции.');
    }
    return {
      metadata: {
        white: 'Белые',
        black: 'Чёрные',
        event: 'Анализ позиции (FEN)',
        initialFen: check.fen(),
      },
      sanMoves: [],
      initialFen: check.fen(),
    };
  }

  const sanitized = trimmed
    .replace(/\{[^}]*\}/g, ' ')
    .replace(/\$\d+/g, ' ')
    .replace(/!!|\?!|!\?|!\b|\?\?|\?/g, '');

  const chess = new Chess();
  try {
    chess.loadPgn(sanitized, { strict: false });
  } catch {
    throw new Error('Не удалось разобрать PGN. Убедитесь, что ходы записаны в стандартной нотации.');
  }

  const headers = chess.getHeaders();
  const initialFen = headers.FEN || 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const sanMoves = chess.history();

  if (sanMoves.length === 0) {
    throw new Error('В PGN не найдено ни одного хода.');
  }

  return {
    metadata: {
      white: headers.White || 'Белые',
      black: headers.Black || 'Чёрные',
      whiteElo: headers.WhiteElo || undefined,
      blackElo: headers.BlackElo || undefined,
      event: headers.Event || 'Анализ партии',
      site: headers.Site || undefined,
      date: headers.Date || undefined,
      result: headers.Result || undefined,
      initialFen,
    },
    sanMoves,
    initialFen,
  };
}

/**
 * Checks concrete chess motives (hanging piece, missed tactic, checkmate threat,
 * castling, center play, development) to explain *WHY* a move earned its classification.
 */
function buildMoveExplanation(params: {
  move: Omit<AnalyzedMove, 'quickSummaryRu' | 'reasonRu'>;
  fenBefore: string;
  fenAfter: string;
  opponentBestSan: string | null;
  opponentPvSan: string[];
  turn: Color;
  mateBeforeSide: number | null;
  mateAfterSide: number | null;
}): { quickSummaryRu: string; reasonRu: string } {
  const {
    move,
    fenBefore,
    fenAfter,
    opponentBestSan,
    opponentPvSan,
    turn,
    mateBeforeSide,
    mateAfterSide,
  } = params;

  const evalBeforeStr = formatEval(move.evalBefore, move.mateBefore);
  const evalAfterStr = formatEval(move.evalAfter, move.mateAfter);
  const lossPct = Math.round(move.winProbLoss);

  // Inspect opponent's best reply after our move
  let opponentCapturesPiece: { type: PieceSymbol; square: string } | null = null;
  let opponentGivesCheck = false;
  if (opponentBestSan) {
    try {
      const cAfter = new Chess(fenAfter);
      const reply = cAfter.move(opponentBestSan);
      if (reply) {
        if (reply.captured) {
          opponentCapturesPiece = { type: reply.captured, square: reply.to };
        }
        opponentGivesCheck = cAfter.inCheck();
      }
    } catch {
      // Ignore parse hiccup
    }
  }

  // Inspect what our best move would have achieved
  let bestWouldCapture: PieceSymbol | null = null;
  let bestWouldCheck = false;
  let bestWouldCastle = false;
  if (move.bestMoveSan && move.bestMoveSan !== move.san) {
    try {
      const cBefore = new Chess(fenBefore);
      const bm = cBefore.move(move.bestMoveSan);
      if (bm) {
        if (bm.captured) bestWouldCapture = bm.captured;
        bestWouldCheck = cBefore.inCheck();
        bestWouldCastle = bm.flags.includes('k') || bm.flags.includes('q');
      }
    } catch {
      // Ignore
    }
  }

  // Check tactical flavor of the played move itself
  const isDeveloping =
    (move.piece === 'n' || move.piece === 'b') &&
    ((turn === 'w' && move.from[1] === '1') || (turn === 'b' && move.from[1] === '8'));
  const isCenterPush = move.piece === 'p' && CENTER_SQUARES.has(move.to);
  const lineStr = move.bestLineSan.length > 0 ? move.bestLineSan.slice(0, 4).join(' ') : '';
  const oppLineStr = opponentPvSan.length > 0 ? opponentPvSan.slice(0, 3).join(' ') : '';

  // Opening/Theory moves — concise, clear
  if (move.classification === 'book') {
    const openingLead = move.openingName
      ? getOpeningCommentaryRu(move.openingName, move.eco, 'magnus')
      : `Теория: ${move.san}.`;

    let detail = 'Спокойное развитие перед миттельшпилем.';
    if (move.isCastle) {
      detail = 'Рокировка уводит короля в безопасность.';
    } else if (isCenterPush) {
      detail = `Борьба за центр на ${move.to}.`;
    } else if (isDeveloping) {
      detail = `Активное развитие на ${move.to}.`;
    } else if (move.isCapture) {
      detail = `Теоретический размен на ${move.to}.`;
    }

    return {
      quickSummaryRu: `${openingLead} ${detail}`,
      reasonRu: `Надёжный дебютный ход (${evalAfterStr}).`,
    };
  }

  // Errors: Blunder, Miss, Mistake, Inaccuracy — clear reason without repetition
  if (
    move.classification === 'blunder' ||
    move.classification === 'miss' ||
    move.classification === 'mistake' ||
    move.classification === 'inaccuracy'
  ) {
    const reasons: string[] = [];

    if (mateAfterSide !== null && mateAfterSide < 0) {
      reasons.push(`допускает мат в ${Math.abs(mateAfterSide)} ход(а)!`);
    } else if (mateBeforeSide !== null && mateBeforeSide > 0 && (mateAfterSide === null || mateAfterSide <= 0)) {
      reasons.push(`упущен мат в ${mateBeforeSide} через ${move.bestMoveSan || 'атаку'}.`);
    }

    if (opponentCapturesPiece) {
      const pieceName = PIECE_ACCUSATIVE_RU[opponentCapturesPiece.type];
      if (opponentCapturesPiece.square === move.to) {
        reasons.push(`${pieceName} на ${opponentCapturesPiece.square} под боем (${opponentBestSan}).`);
      } else {
        reasons.push(`висит ${pieceName} на ${opponentCapturesPiece.square} — угрожает ${opponentBestSan}.`);
      }
    } else if (opponentBestSan && opponentGivesCheck) {
      reasons.push(`король подставляется под шах ${opponentBestSan}.`);
    } else if (opponentBestSan) {
      reasons.push(`сильный ответ соперника: ${opponentBestSan}${oppLineStr ? ` (${oppLineStr})` : ''}.`);
    }

    if (bestWouldCapture && move.bestMoveSan) {
      reasons.push(`лучше ${move.bestMoveSan} — выигрыш ${PIECE_GENITIVE_RU[bestWouldCapture]}.`);
    } else if (bestWouldCheck && move.bestMoveSan) {
      reasons.push(`сильнее был шах ${move.bestMoveSan}.`);
    } else if (bestWouldCastle && move.bestMoveSan) {
      reasons.push(`нужна была рокировка (${move.bestMoveSan}).`);
    }

    const evalShift = `${evalBeforeStr} → ${evalAfterStr} (−${lossPct}% шансов).`;
    const primaryReason = reasons[0] ? `${reasons[0][0].toUpperCase()}${reasons[0].slice(1)}` : '';
    const extraReason = reasons[1] ? ` ${reasons[1][0].toUpperCase()}${reasons[1].slice(1)}` : '';

    let lead = '';
    switch (move.classification) {
      case 'blunder':
        lead = `Зевок ${move.san}!`;
        break;
      case 'miss':
        lead = `Упущенный шанс (${move.san}).`;
        break;
      case 'mistake':
        lead = `Ошибка ${move.san}.`;
        break;
      case 'inaccuracy':
        lead = `Неточность ${move.san}.`;
        break;
    }

    return {
      quickSummaryRu: `${lead} ${primaryReason}`.trim(),
      reasonRu: `${extraReason ? `${extraReason.trim()} ` : ''}${evalShift}`.trim(),
    };
  }

  // Brilliant (!!)
  if (move.classification === 'brilliant') {
    const lineNote = lineStr ? ` Идея: ${lineStr}.` : '';
    return {
      quickSummaryRu: `Бриллиант ${move.san}! Смелая жертва ради атаки (${evalAfterStr}).${lineNote}`,
      reasonRu: 'Редкая оправданная жертва — даёт мощную инициативу.',
    };
  }

  // Great (!)
  if (move.classification === 'great') {
    return {
      quickSummaryRu: `Замечательный ход ${move.san}! Резко усиливает позицию (${evalBeforeStr} → ${evalAfterStr}).`,
      reasonRu: `Единственный ход, дающий перевес.`,
    };
  }

  // Forced
  if (move.classification === 'forced') {
    return {
      quickSummaryRu: `Единственный ход ${move.san} (${evalAfterStr}).`,
      reasonRu: '',
    };
  }

  // Best
  if (move.classification === 'best') {
    const motive = move.isCheckmate
      ? 'Мат!'
      : move.isCheck
        ? 'Точный шах.'
        : move.isCastle
          ? 'Надёжная рокировка.'
          : move.isCapture
            ? `Точное взятие на ${move.to}.`
            : 'Идеальная позиция для фигуры.';
    return {
      quickSummaryRu: `Лучший ход ${move.san}. ${motive} (${evalAfterStr})`,
      reasonRu: '',
    };
  }

  // Excellent
  if (move.classification === 'excellent') {
    return {
      quickSummaryRu: `Отличный ход ${move.san} (${evalAfterStr}).`,
      reasonRu: '',
    };
  }

  // Good
  return {
    quickSummaryRu: `Хороший, надёжный ход ${move.san} (${evalAfterStr}).`,
    reasonRu: '',
  };
}

function classifyMove(params: {
  isBook: boolean;
  isOpeningPhase: boolean;
  isForced: boolean;
  isBestPlayed: boolean;
  isSacrifice: boolean;
  isCheckmate: boolean;
  winLoss: number;
  winProbBefore: number;
  winProbAfter: number;
  evalBeforeSide: number;
  evalAfterSide: number;
}): MoveClassification {
  const {
    isBook,
    isOpeningPhase,
    isForced,
    isBestPlayed,
    isSacrifice,
    isCheckmate,
    winLoss,
    winProbBefore,
    winProbAfter,
    evalBeforeSide,
    evalAfterSide,
  } = params;

  // Exact book line always reads as Theory
  if (isBook) return 'book';
  if (isForced) return 'forced';
  if (isCheckmate) {
    return isSacrifice ? 'brilliant' : 'best';
  }

  // Genuine sacrifice that stays strong -> Brilliant
  if (isSacrifice && winLoss <= 4.5 && winProbAfter >= 55 && evalAfterSide >= 40) {
    return 'brilliant';
  }

  // Real tactical blunders / misses / mistakes / inaccuracies STILL trigger in the opening!
  if (winLoss >= 20) return 'blunder';
  if (winLoss >= 12 && winProbBefore >= 70 && evalBeforeSide >= 200) return 'miss';
  if (winLoss >= 10.5) return 'mistake';
  if (winLoss >= 5.2) return 'inaccuracy';

  // In the opening phase (before middlegame, moves 1..9), every good/solid/accurate move
  // reads as Theory («Теория») rather than spamming «Лучший ход»!
  if (isOpeningPhase && evalAfterSide > -180) {
    return 'book';
  }

  if (
    (isBestPlayed || winLoss <= 1.2) &&
    evalBeforeSide > -120 &&
    evalAfterSide > 120 &&
    winProbAfter - winProbBefore >= 4
  ) {
    return 'great';
  }

  if (isBestPlayed || winLoss <= 1.1) return 'best';
  if (winLoss <= 2.6) return 'excellent';
  return 'good';
}

function yieldToBrowser(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

export async function analyzeFullGame(
  rawInput: string,
  options: {
    depth?: number;
    onProgress?: (current: number, total: number, lastMove?: string) => void;
    signal?: AbortSignal;
  } = {}
): Promise<AnalysisResult> {
  const parsed = parseGameInput(rawInput);
  const depth = options.depth ?? 3;
  const chess = new Chess(parsed.initialFen);

  const isStandardStart =
    parsed.initialFen.startsWith('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR');

  const moves: AnalyzedMove[] = [];
  const sanHistory: string[] = [];
  let lastOpeningName: string | undefined;
  let lastEco: string | undefined;

  const whiteAccuracies: number[] = [];
  const blackAccuracies: number[] = [];
  const whiteCounts = emptyCounts();
  const blackCounts = emptyCounts();

  let prevEval = analyzePosition(chess.fen(), { depth, timeLimitMs: 110, maxNodes: 40000 });
  const startEval = prevEval.scoreWhite;
  const startMate = prevEval.mateWhite;

  for (let i = 0; i < parsed.sanMoves.length; i++) {
    if (options.signal?.aborted) {
      throw new Error('Анализ отменён');
    }

    const fenBefore = chess.fen();
    const legalCount = chess.moves().length;
    const turn = chess.turn();
    const materialBeforeSide = getMaterialBalance(chess, turn);

    const played = chess.move(parsed.sanMoves[i]);
    if (!played) break;

    const fenAfter = chess.fen();
    sanHistory.push(played.san);

    // Opening detection (exact match up to ply 22, broad opening-phase theory up to move 9 / ply 18)
    const openingLookup = isStandardStart && sanHistory.length <= 22
      ? lookupOpening(sanHistory)
      : { isBook: false, opening: undefined };

    if (openingLookup.opening) {
      lastOpeningName = openingLookup.opening.name;
      lastEco = openingLookup.opening.eco;
    }

    const isBook = openingLookup.isBook && sanHistory.length <= 20;
    const isOpeningPhase = isStandardStart && sanHistory.length <= 16;
    const isForced = legalCount === 1;
    const playedUci = played.from + played.to + (played.promotion || '');
    const isBestPlayed = prevEval.bestMoveUci === playedUci;

    const nextEval = isBook
      ? analyzePosition(fenAfter, { depth: 2, timeLimitMs: 45, maxNodes: 15000 })
      : analyzePosition(fenAfter, { depth, timeLimitMs: 110, maxNodes: 40000 });

    const materialAfterSide = getMaterialBalance(chess, turn);
    const materialDrop = materialBeforeSide - materialAfterSide;

    const chessAfter = new Chess(fenAfter);
    const enemyReplies = chessAfter.moves({ verbose: true });
    const destinationAttackedByEnemy = enemyReplies.some((r) => r.to === played.to);
    const isQueenOrMinorSac =
      destinationAttackedByEnemy &&
      (played.piece === 'q' || played.piece === 'r' || played.piece === 'b' || played.piece === 'n') &&
      (!played.captured || played.captured === 'p' || played.captured === 'n' || played.captured === 'b');
    const isSacrifice =
      (materialDrop >= 180 || isQueenOrMinorSac) &&
      !played.promotion &&
      chess.history().length >= 8;

    const evalBeforeSide = turn === 'w' ? prevEval.scoreWhite : -prevEval.scoreWhite;
    const mateBeforeSide =
      prevEval.mateWhite !== null
        ? turn === 'w'
          ? prevEval.mateWhite
          : -prevEval.mateWhite
        : null;

    const evalAfterSide = turn === 'w' ? nextEval.scoreWhite : -nextEval.scoreWhite;
    const mateAfterSide =
      nextEval.mateWhite !== null
        ? turn === 'w'
          ? nextEval.mateWhite
          : -nextEval.mateWhite
        : null;

    const winProbBefore = cpToWinProb(evalBeforeSide, mateBeforeSide);
    const winProbAfter = cpToWinProb(evalAfterSide, mateAfterSide);
    const rawWinLoss = Math.max(0, winProbBefore - winProbAfter);
    const winLoss = isBestPlayed || isBook || isForced ? Math.min(rawWinLoss, 1.0) : rawWinLoss;

    const isCheckmate = chess.isCheckmate();
    const isCheck = chess.inCheck();
    const isCapture = Boolean(played.captured);
    const isCastle = played.flags.includes('k') || played.flags.includes('q');

    const classification = classifyMove({
      isBook,
      isOpeningPhase,
      isForced,
      isBestPlayed,
      isSacrifice,
      isCheckmate,
      winLoss,
      winProbBefore,
      winProbAfter,
      evalBeforeSide,
      evalAfterSide,
    });

    const accuracy =
      classification === 'book' || isBestPlayed ? 100 : winLossToAccuracy(winLoss);

    if (turn === 'w') {
      whiteAccuracies.push(accuracy);
      whiteCounts[classification]++;
    } else {
      blackAccuracies.push(accuracy);
      blackCounts[classification]++;
    }

    const baseMove: Omit<AnalyzedMove, 'quickSummaryRu' | 'reasonRu'> = {
      ply: i + 1,
      moveNumber: Math.ceil((i + 1) / 2),
      color: turn,
      san: played.san,
      uci: playedUci,
      from: played.from,
      to: played.to,
      piece: played.piece,
      captured: played.captured,
      promotion: played.promotion,
      fenBefore,
      fenAfter,
      evalBefore: prevEval.scoreWhite,
      evalAfter: nextEval.scoreWhite,
      mateBefore: prevEval.mateWhite,
      mateAfter: nextEval.mateWhite,
      winProbBefore,
      winProbAfter,
      winProbLoss: winLoss,
      accuracy,
      classification,
      bestMoveUci: prevEval.bestMoveUci,
      bestMoveSan: prevEval.bestMoveSan,
      bestLineSan: prevEval.pvSan,
      openingName: openingLookup.opening?.name || lastOpeningName,
      eco: openingLookup.opening?.eco || lastEco,
      isCheck,
      isCheckmate,
      isCapture,
      isCastle,
      opponentThreatSan: nextEval.bestMoveSan,
    };

    const { quickSummaryRu, reasonRu } = buildMoveExplanation({
      move: baseMove,
      fenBefore,
      fenAfter,
      opponentBestSan: nextEval.bestMoveSan,
      opponentPvSan: nextEval.pvSan,
      turn,
      mateBeforeSide,
      mateAfterSide,
    });

    moves.push({
      ...baseMove,
      quickSummaryRu,
      reasonRu,
    });

    prevEval = nextEval;
    options.onProgress?.(i + 1, parsed.sanMoves.length, played.san);

    if (i % 2 === 0) {
      await yieldToBrowser();
    }
  }

  const avg = (arr: number[]) =>
    arr.length === 0 ? 100 : Math.round((arr.reduce((a, b) => a + b, 0) / arr.length) * 10) / 10;

  const whiteAcc = avg(whiteAccuracies);
  const blackAcc = avg(blackAccuracies);

  const white: SideSummary = {
    accuracy: whiteAcc,
    estimatedElo: accuracyToElo(whiteAcc),
    counts: whiteCounts,
  };

  const black: SideSummary = {
    accuracy: blackAcc,
    estimatedElo: accuracyToElo(blackAcc),
    counts: blackCounts,
  };

  return {
    metadata: {
      ...parsed.metadata,
      openingName: lastOpeningName,
      eco: lastEco,
    },
    moves,
    startEval,
    startMate,
    white,
    black,
    openingName: lastOpeningName,
    eco: lastEco,
  };
}
