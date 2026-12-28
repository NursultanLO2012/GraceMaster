import { Chess, type Move, type PieceSymbol, type Color } from 'chess.js';

// PeSTO tapered evaluation values (Rofchade piece-square tables)
const MG_VALUE: Record<PieceSymbol, number> = {
  p: 82,
  n: 337,
  b: 365,
  r: 477,
  q: 1025,
  k: 0,
};

const EG_VALUE: Record<PieceSymbol, number> = {
  p: 94,
  n: 281,
  b: 297,
  r: 512,
  q: 936,
  k: 0,
};

const PHASE_INC: Record<PieceSymbol, number> = {
  p: 0,
  n: 1,
  b: 1,
  r: 2,
  q: 4,
  k: 0,
};

const MG_PAWN = [
  0,   0,   0,   0,   0,   0,  0,   0,
  98, 134,  61,  95,  68, 126, 34, -11,
  -6,   7,  26,  31,  65,  56, 25, -20,
  -14,  13,   6,  21,  23,  12, 17, -23,
  -27,  -2,  -5,  12,  17,   6, 10, -25,
  -26,  -4,  -4, -10,   3,   3, 33, -12,
  -35,  -1, -20, -23, -15,  24, 38, -22,
  0,   0,   0,   0,   0,   0,  0,   0,
];

const EG_PAWN = [
  0,   0,   0,   0,   0,   0,   0,   0,
  178, 173, 158, 134, 147, 132, 165, 187,
  94, 100,  85,  67,  56,  53,  82,  84,
  32,  24,  13,   5,  -2,   4,  17,  17,
  13,   9,  -3,  -7,  -7,  -8,   3,  -1,
  4,   7,  -6,   1,   0,  -5,  -1,  -8,
  13,   8,   8,  10,  13,   0,   2,  -7,
  0,   0,   0,   0,   0,   0,   0,   0,
];

const MG_KNIGHT = [
  -167, -89, -34, -49,  61, -97, -15, -107,
  -73, -41,  72,  36,  23,  62,   7,  -17,
  -47,  60,  37,  65,  84, 129,  73,   44,
  -9,  17,  19,  53,  37,  69,  18,   22,
  -13,   4,  16,  13,  28,  19,  21,   -8,
  -23,  -9,  12,  10,  19,  17,  25,  -16,
  -29, -53, -12,  -3,  -1,  18, -14,  -19,
  -105, -21, -58, -33, -17, -28, -19,  -23,
];

const EG_KNIGHT = [
  -58, -38, -13, -28, -31, -27, -63, -99,
  -25,  -8, -25,  -2,  -9, -25, -24, -52,
  -24, -20,  10,   9,  -1,  -9, -19, -41,
  -17,   3,  22,  22,  22,  11,   8, -18,
  -18,  -6,  16,  25,  16,  17,   4, -18,
  -23,  -3,  -1,  15,  10,  -3, -20, -22,
  -42, -20, -10,  -5,  -2, -20, -23, -44,
  -29, -51, -23, -15, -22, -18, -50, -64,
];

const MG_BISHOP = [
  -29,   4, -82, -37, -25, -42,   7,  -8,
  -26,  16, -18, -13,  30,  59,  18, -47,
  -16,  37,  43,  40,  35,  50,  37,  -2,
  -4,   5,  19,  50,  37,  37,   7,  -2,
  -6,  13,  13,  26,  34,  12,  10,   4,
  0,  15,  15,  15,  14,  27,  18,  10,
  4,  15,  16,   0,   7,  21,  33,   1,
  -33,  -3, -14, -21, -13, -12, -39, -21,
];

const EG_BISHOP = [
  -14, -21, -11,  -8, -7,  -9, -17, -24,
  -8,  -4,   7, -12, -3, -13,  -4, -14,
  2,  -8,   0,  -1, -2,   6,   0,   4,
  -3,   9,  12,   9, 14,  10,   3,   2,
  -6,   3,  13,  19,  7,  10,  -3,  -9,
  -12,  -3,   8,  10, 13,   3,  -7, -15,
  -14, -18,  -7,  -1,  4,  -9, -15, -27,
  -23,  -9, -23,  -5, -9, -16,  -5, -17,
];

const MG_ROOK = [
  32,  42,  32,  51, 63,  9,  31,  43,
  27,  32,  58,  62, 80, 67,  26,  44,
  -5,  19,  26,  36, 17, 45,  61,  16,
  -24, -11,   7,  26, 24, 35,  -8, -20,
  -36, -26, -12,  -1,  9, -7,   6, -23,
  -45, -25, -16, -17,  3,  0,  -5, -33,
  -44, -16, -20,  -9, -1, 11,  -6, -71,
  -19, -13,   1,  17, 16,  7, -37, -26,
];

const EG_ROOK = [
  13, 10, 18, 15, 12,  12,   8,   5,
  11, 13, 13, 11, -3,   3,   8,   3,
  7,  7,  7,  5,  4,  -3,  -5,  -3,
  4,  3, 13,  1,  2,   1,  -1,   2,
  3,  5,  8,  4, -5,  -6,  -8, -11,
  -4,  0, -5, -1, -7, -12,  -8, -16,
  -6, -6,  0,  2, -9,  -9, -11,  -3,
  -9,  2,  3, -1, -5, -13,   4, -20,
];

const MG_QUEEN = [
  -28,   0,  29,  12,  59,  44,  43,  45,
  -24, -39,  -5,   1, -16,  57,  28,  54,
  -13, -17,   7,   8,  29,  56,  47,  57,
  -27, -27, -16, -16,  -1,  17,  -2,   1,
  -9, -26,  -9, -10,  -2,  -4,   3,  -3,
  -14,   2, -11,  -2,  -5,   2,  14,   5,
  -35,  -8,  11,   2,   8,  15,  -3,   1,
  -1, -18,  -9,  10, -15, -25, -31, -50,
];

const EG_QUEEN = [
  -9,  22,  22,  27,  27,  19,  10,  20,
  -17,  20,  32,  41,  58,  25,  30,   0,
  -20,   6,   9,  49,  47,  35,  19,   9,
  3,  22,  24,  45,  57,  40,  57,  36,
  -18,  28,  19,  47,  31,  34,  39,  23,
  -16, -27,  15,   6,   9,  17,  10,   5,
  -22, -23, -30, -16, -16, -23, -36, -32,
  -33, -28, -22, -43,  -5, -32, -20, -41,
];

const MG_KING = [
  -65,  23,  16, -15, -56, -34,   2,  13,
  29,  -1, -20,  -7,  -8,  -4, -38, -29,
  -9,  24,   2, -16, -20,   6,  22, -22,
  -17, -20, -12, -27, -30, -25, -14, -36,
  -49,  -1, -27, -39, -46, -44, -33, -51,
  -14, -14, -22, -46, -44, -30, -15, -27,
  1,   7,  -8, -64, -43, -16,   9,   8,
  -15,  36,  12, -54,   8, -28,  24,  14,
];

const EG_KING = [
  -74, -35, -18, -18, -11,  15,   4, -17,
  -12,  17,  14,  17,  17,  38,  23,  11,
  10,  17,  23,  15,  20,  45,  44,  13,
  -8,  22,  24,  27,  26,  33,  26,   3,
  -18,  -4,  21,  24,  27,  23,   9, -11,
  -19,  -3,  11,  21,  23,  16,   7,  -9,
  -27, -11,   4,  13,  14,   4,  -5, -17,
  -53, -34, -21, -11, -28, -14, -24, -43,
];

const MG_PST: Record<PieceSymbol, number[]> = {
  p: MG_PAWN,
  n: MG_KNIGHT,
  b: MG_BISHOP,
  r: MG_ROOK,
  q: MG_QUEEN,
  k: MG_KING,
};

const EG_PST: Record<PieceSymbol, number[]> = {
  p: EG_PAWN,
  n: EG_KNIGHT,
  b: EG_BISHOP,
  r: EG_ROOK,
  q: EG_QUEEN,
  k: EG_KING,
};

const MATE_SCORE = 30000;
const INF = 50000;

export const PIECE_VALUE_SIMPLE: Record<PieceSymbol, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

export interface EngineEvalResult {
  /** Score in centipawns from White's perspective */
  scoreWhite: number;
  /** Mate in N moves from White's perspective (+ for White winning, - for Black winning) */
  mateWhite: number | null;
  bestMoveUci: string | null;
  bestMoveSan: string | null;
  pvSan: string[];
  nodes: number;
  depth: number;
}

/** Evaluates position from the side-to-move's perspective in centipawns. */
export function evaluatePosition(chess: Chess): number {
  const board = chess.board();
  let mgWhite = 0;
  let mgBlack = 0;
  let egWhite = 0;
  let egBlack = 0;
  let phase = 0;
  let whiteBishops = 0;
  let blackBishops = 0;

  for (let r = 0; r < 8; r++) {
    const row = board[r];
    for (let f = 0; f < 8; f++) {
      const sq = row[f];
      if (!sq) continue;
      const p = sq.type;
      phase += PHASE_INC[p];

      if (sq.color === 'w') {
        const idx = r * 8 + f; // row 0 is rank 8 (top)
        mgWhite += MG_VALUE[p] + MG_PST[p][idx];
        egWhite += EG_VALUE[p] + EG_PST[p][idx];
        if (p === 'b') whiteBishops++;
      } else {
        const idx = (7 - r) * 8 + f; // mirror vertically for black
        mgBlack += MG_VALUE[p] + MG_PST[p][idx];
        egBlack += EG_VALUE[p] + EG_PST[p][idx];
        if (p === 'b') blackBishops++;
      }
    }
  }

  // Bishop pair bonus
  if (whiteBishops >= 2) {
    mgWhite += 30;
    egWhite += 45;
  }
  if (blackBishops >= 2) {
    mgBlack += 30;
    egBlack += 45;
  }

  const mgPhase = Math.min(24, phase);
  const egPhase = 24 - mgPhase;
  const mgScore = mgWhite - mgBlack;
  const egScore = egWhite - egBlack;
  const whiteScore = Math.round((mgScore * mgPhase + egScore * egPhase) / 24);

  return chess.turn() === 'w' ? whiteScore : -whiteScore;
}

export function getMaterialBalance(chess: Chess, color: Color): number {
  const board = chess.board();
  let total = 0;
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const sq = board[r][f];
      if (!sq || sq.type === 'k') continue;
      const val = PIECE_VALUE_SIMPLE[sq.type];
      total += sq.color === color ? val : -val;
    }
  }
  return total;
}

function moveScore(m: Move, pvUci: string | null): number {
  const uci = m.from + m.to + (m.promotion || '');
  if (pvUci && uci === pvUci) return 100000;
  let score = 0;
  if (m.captured) {
    score += 10000 + PIECE_VALUE_SIMPLE[m.captured] * 10 - PIECE_VALUE_SIMPLE[m.piece];
  }
  if (m.promotion) {
    score += 9000 + PIECE_VALUE_SIMPLE[m.promotion];
  }
  if (m.san.includes('+')) score += 650;
  if (m.flags.includes('k') || m.flags.includes('q')) score += 220;
  return score;
}

interface SearchContext {
  nodes: number;
  maxNodes: number;
  deadline: number;
  aborted: boolean;
}

function quiescence(chess: Chess, alpha: number, beta: number, ctx: SearchContext, qDepth: number): number {
  ctx.nodes++;
  if ((ctx.nodes & 511) === 0 && (Date.now() > ctx.deadline || ctx.nodes > ctx.maxNodes)) {
    ctx.aborted = true;
    return 0;
  }

  const standPat = evaluatePosition(chess);
  if (qDepth >= 4) return standPat;
  if (standPat >= beta) return beta;
  if (standPat > alpha) alpha = standPat;

  const captures = chess
    .moves({ verbose: true })
    .filter((m) => m.captured || m.promotion);

  if (captures.length === 0) return standPat;

  captures.sort((a, b) => moveScore(b, null) - moveScore(a, null));

  for (const m of captures) {
    // Delta pruning
    const gain = (m.captured ? PIECE_VALUE_SIMPLE[m.captured] : 0) + (m.promotion ? 800 : 0);
    if (standPat + gain + 180 < alpha) continue;

    chess.move(m);
    const score = -quiescence(chess, -beta, -alpha, ctx, qDepth + 1);
    chess.undo();

    if (ctx.aborted) return 0;
    if (score >= beta) return beta;
    if (score > alpha) alpha = score;
  }

  return alpha;
}

function negamax(
  chess: Chess,
  depth: number,
  ply: number,
  alpha: number,
  beta: number,
  ctx: SearchContext
): { score: number; pv: Move[] } {
  ctx.nodes++;
  if ((ctx.nodes & 511) === 0 && (Date.now() > ctx.deadline || ctx.nodes > ctx.maxNodes)) {
    ctx.aborted = true;
    return { score: 0, pv: [] };
  }

  if (chess.isGameOver()) {
    if (chess.isCheckmate()) {
      return { score: -MATE_SCORE + ply, pv: [] };
    }
    return { score: 0, pv: [] };
  }

  if (depth <= 0) {
    return { score: quiescence(chess, alpha, beta, ctx, 0), pv: [] };
  }

  const moves = chess.moves({ verbose: true });
  moves.sort((a, b) => moveScore(b, null) - moveScore(a, null));

  let bestScore = -INF;
  let bestPv: Move[] = [];

  for (const m of moves) {
    chess.move(m);
    // Check extension (limited to avoid explosion)
    const ext = chess.inCheck() && ply < 5 ? 1 : 0;
    const child = negamax(chess, depth - 1 + ext, ply + 1, -beta, -alpha, ctx);
    chess.undo();

    if (ctx.aborted) return { score: 0, pv: [] };

    const score = -child.score;
    if (score > bestScore) {
      bestScore = score;
      bestPv = [m, ...child.pv];
    }
    if (score > alpha) {
      alpha = score;
    }
    if (alpha >= beta) {
      break;
    }
  }

  return { score: bestScore, pv: bestPv };
}

function scoreToMateWhite(scoreWhite: number): number | null {
  if (Math.abs(scoreWhite) > MATE_SCORE - 200) {
    const dist = MATE_SCORE - Math.abs(scoreWhite);
    const movesToMate = Math.ceil(dist / 2);
    return scoreWhite > 0 ? movesToMate : -movesToMate;
  }
  return null;
}

export function analyzePosition(
  fen: string,
  options: { depth?: number; timeLimitMs?: number; maxNodes?: number } = {}
): EngineEvalResult {
  const depth = options.depth ?? 3;
  const timeLimitMs = options.timeLimitMs ?? 120;
  const maxNodes = options.maxNodes ?? 45000;

  const chess = new Chess(fen);
  const turn = chess.turn();

  if (chess.isGameOver()) {
    let scoreSide = 0;
    if (chess.isCheckmate()) {
      scoreSide = -MATE_SCORE;
    }
    const scoreWhite = turn === 'w' ? scoreSide : -scoreSide;
    return {
      scoreWhite,
      mateWhite: scoreToMateWhite(scoreWhite),
      bestMoveUci: null,
      bestMoveSan: null,
      pvSan: [],
      nodes: 1,
      depth: 0,
    };
  }

  const moves = chess.moves({ verbose: true });
  if (moves.length === 1) {
    // Forced single legal move
    const only = moves[0];
    chess.move(only);
    const afterScoreSide = evaluatePosition(chess);
    const scoreWhite = chess.turn() === 'w' ? afterScoreSide : -afterScoreSide;
    return {
      scoreWhite,
      mateWhite: scoreToMateWhite(scoreWhite),
      bestMoveUci: only.from + only.to + (only.promotion || ''),
      bestMoveSan: only.san,
      pvSan: [only.san],
      nodes: 1,
      depth: 1,
    };
  }

  const ctx: SearchContext = {
    nodes: 0,
    maxNodes,
    deadline: Date.now() + timeLimitMs,
    aborted: false,
  };

  let bestMove: Move = moves[0];
  let bestScoreSide = evaluatePosition(chess);
  let bestPv: Move[] = [moves[0]];
  let completedDepth = 0;

  // Iterative deepening up to target depth
  for (let d = 1; d <= depth; d++) {
    ctx.aborted = false;
    const prevPvUci = bestMove.from + bestMove.to + (bestMove.promotion || '');
    moves.sort((a, b) => moveScore(b, prevPvUci) - moveScore(a, prevPvUci));

    let iterBestScore = -INF;
    let iterBestMove: Move = moves[0];
    let iterBestPv: Move[] = [moves[0]];
    let alpha = -INF;
    const beta = INF;

    for (const m of moves) {
      chess.move(m);
      const child = negamax(chess, d - 1, 1, -beta, -alpha, ctx);
      chess.undo();

      if (ctx.aborted && d > 1) break;

      const score = -child.score;
      if (score > iterBestScore) {
        iterBestScore = score;
        iterBestMove = m;
        iterBestPv = [m, ...child.pv];
      }
      if (score > alpha) alpha = score;
    }

    if (!ctx.aborted || d === 1) {
      bestScoreSide = iterBestScore;
      bestMove = iterBestMove;
      bestPv = iterBestPv;
      completedDepth = d;
    }

    if (ctx.aborted || Math.abs(bestScoreSide) > MATE_SCORE - 100) {
      break;
    }
  }

  const scoreWhite = turn === 'w' ? bestScoreSide : -bestScoreSide;

  return {
    scoreWhite,
    mateWhite: scoreToMateWhite(scoreWhite),
    bestMoveUci: bestMove.from + bestMove.to + (bestMove.promotion || ''),
    bestMoveSan: bestMove.san,
    pvSan: bestPv.slice(0, 4).map((m) => m.san),
    nodes: ctx.nodes,
    depth: completedDepth,
  };
}

/** Convert centipawn score (from side's perspective) to Chess.com-style win probability (0..100). */
export function cpToWinProb(cp: number, mate: number | null): number {
  if (mate !== null) {
    return mate > 0 ? 100 : 0;
  }
  const clamped = Math.max(-1500, Math.min(1500, cp));
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * clamped)) - 1);
}

/** Convert win probability loss to Chess.com-style move accuracy (0..100). */
export function winLossToAccuracy(winLoss: number): number {
  const loss = Math.max(0, winLoss);
  const raw = 103.1668 * Math.exp(-0.04354 * loss) - 3.1669;
  return Math.max(0, Math.min(100, raw));
}

/** Rough estimated Elo performance from accuracy % */
export function accuracyToElo(accuracy: number): number {
  if (accuracy >= 98) return 2850;
  if (accuracy >= 95) return 2600;
  if (accuracy >= 90) return 2300;
  if (accuracy >= 85) return 2000;
  if (accuracy >= 80) return 1750;
  if (accuracy >= 75) return 1500;
  if (accuracy >= 70) return 1300;
  if (accuracy >= 60) return 1050;
  if (accuracy >= 50) return 850;
  return 650;
}

export function formatEval(cp: number, mate: number | null): string {
  if (mate !== null) {
    if (mate === 0) return '#';
    return mate > 0 ? `M${mate}` : `-M${Math.abs(mate)}`;
  }
  const val = cp / 100;
  if (Math.abs(val) < 0.05) return '0.0';
  return (val > 0 ? '+' : '') + val.toFixed(1);
}
