import { formatEval } from './engine';
import type {
  AnalysisResult,
  AnalyzedMove,
  GameReport,
  KeyMoment,
  PhaseAccuracy,
} from '../types/chess';

function avg(values: number[]): number | null {
  if (values.length === 0) return null;
  return Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10;
}

function toKeyMoment(m: AnalyzedMove, noteRu: string): KeyMoment {
  return {
    ply: m.ply,
    moveNumber: m.moveNumber,
    color: m.color,
    san: m.san,
    classification: m.classification,
    evalBeforeStr: formatEval(m.evalBefore, m.mateBefore),
    evalAfterStr: formatEval(m.evalAfter, m.mateAfter),
    winProbLoss: Math.round(m.winProbLoss),
    bestMoveSan: m.bestMoveSan,
    noteRu,
  };
}

function sideTips(
  sideLabel: string,
  color: 'w' | 'b',
  moves: AnalyzedMove[],
  phases: PhaseAccuracy[],
  counts: AnalysisResult['white']['counts']
): string[] {
  const tips: string[] = [];
  const sideMoves = moves.filter((m) => m.color === color);
  const opening = phases[0];
  const middlegame = phases[1];
  const endgame = phases[2];

  const myOpeningAcc = color === 'w' ? opening?.whiteAcc : opening?.blackAcc;
  const myMiddleAcc = color === 'w' ? middlegame?.whiteAcc : middlegame?.blackAcc;
  const myEndAcc = color === 'w' ? endgame?.whiteAcc : endgame?.blackAcc;

  if (counts.blunder >= 2) {
    tips.push(`Меньше зевков (${counts.blunder}): проверяйте шахи и висящие фигуры перед ходом.`);
  } else if (counts.blunder === 1) {
    tips.push(`Один зевок перевернул партию — берите паузу в острых позициях.`);
  }

  if (counts.miss >= 1) {
    tips.push(`Упущено тактик: ${counts.miss}. Ищите двойные удары и связки.`);
  }

  if (counts.mistake >= 2) {
    tips.push(`Ошибки (${counts.mistake}): считайте ответ соперника на 1–2 хода вперёд.`);
  }

  if (myOpeningAcc !== null && myOpeningAcc < 78 && opening && opening.movesCount >= 6) {
    tips.push(`Дебют (${myOpeningAcc.toFixed(0)}%): быстрее развивайте фигуры и рокируйте.`);
  }

  if (myMiddleAcc !== null && myMiddleAcc < 75 && middlegame && middlegame.movesCount >= 8) {
    tips.push(`Миттельшпиль (${myMiddleAcc.toFixed(0)}%): активизируйте пассивные фигуры.`);
  }

  if (myEndAcc !== null && myEndAcc < 78 && endgame && endgame.movesCount >= 6) {
    tips.push(`Эндшпиль (${myEndAcc.toFixed(0)}%): подключайте короля и ведите проходную.`);
  }

  const castled = sideMoves.some((m) => m.isCastle);
  if (!castled && sideMoves.length >= 16) {
    tips.push(`Король без рокировки — рискуете попасть под атаку в центре.`);
  }

  if (counts.inaccuracy >= 4 && tips.length < 3) {
    tips.push(`Неточностей: ${counts.inaccuracy} — берегите пешечную структуру.`);
  }

  if (tips.length === 0) {
    tips.push(`${sideLabel} сыграли очень чисто! Разберите ключевые позиции глубже.`);
  }

  return tips.slice(0, 3);
}

/**
 * Generates a structured Russian post-game summary, phase accuracy,
 * key mistakes, brilliant moments, and concrete improvement advice.
 */
export function buildGameReport(analysis: AnalysisResult): GameReport {
  const { moves, white, black, metadata, openingName } = analysis;

  if (moves.length === 0) {
    return {
      headlineRu: 'Позиция загружена для разбора',
      overviewRu:
        'Это стартовая позиция FEN без истории ходов. Двигайте фигуры прямо на доске, чтобы проверить лучшие продолжения и тактику.',
      turningPoint: null,
      criticalErrors: [],
      highlights: [],
      phases: [],
      whiteImprovementsRu: ['Сделайте несколько ходов на доске, чтобы оценить план за белых.'],
      blackImprovementsRu: ['Посмотрите сильнейшие ответы чёрных с помощью зелёной стрелки.'],
    };
  }

  // Phase accuracy breakdown
  const opMoves = moves.filter((m) => m.moveNumber <= 10);
  const mgMoves = moves.filter((m) => m.moveNumber >= 11 && m.moveNumber <= 28);
  const egMoves = moves.filter((m) => m.moveNumber >= 29);

  const phaseOf = (label: string, arr: AnalyzedMove[]): PhaseAccuracy => ({
    phaseRu: label,
    whiteAcc: avg(arr.filter((m) => m.color === 'w').map((m) => m.accuracy)),
    blackAcc: avg(arr.filter((m) => m.color === 'b').map((m) => m.accuracy)),
    movesCount: arr.length,
  });

  const phases: PhaseAccuracy[] = [
    phaseOf('Дебют', opMoves),
    phaseOf('Миттельшпиль', mgMoves),
    phaseOf('Эндшпиль', egMoves),
  ].filter((p) => p.movesCount > 0);

  // Turning point = largest single-move win probability swing
  let turningMove: AnalyzedMove | null = null;
  let maxSwing = 0;
  for (const m of moves) {
    if (m.winProbLoss > maxSwing && m.classification !== 'book') {
      maxSwing = m.winProbLoss;
      turningMove = m;
    }
  }
  const turningPoint =
    turningMove && maxSwing >= 9
      ? toKeyMoment(
          turningMove,
          turningMove.bestMoveSan && turningMove.bestMoveSan !== turningMove.san
            ? `Здесь оценка резко качнулась (${formatEval(turningMove.evalBefore, turningMove.mateBefore)} → ${formatEval(turningMove.evalAfter, turningMove.mateAfter)}). Сильнее было ${turningMove.bestMoveSan}.`
            : `Ключевой поворот партии (${formatEval(turningMove.evalBefore, turningMove.mateBefore)} → ${formatEval(turningMove.evalAfter, turningMove.mateAfter)}).`
        )
      : null;

  // Top mistakes / misses / blunders
  const errorMoves = moves
    .filter(
      (m) =>
        m.classification === 'blunder' ||
        m.classification === 'miss' ||
        m.classification === 'mistake'
    )
    .sort((a, b) => b.winProbLoss - a.winProbLoss)
    .slice(0, 5);

  const criticalErrors = errorMoves.map((m) =>
    toKeyMoment(
      m,
      m.bestMoveSan && m.bestMoveSan !== m.san
        ? `Потеря шансов на победу ~${Math.round(m.winProbLoss)}%. Лучше было ${m.bestMoveSan}.`
        : `Оценка изменилась с ${formatEval(m.evalBefore, m.mateBefore)} на ${formatEval(m.evalAfter, m.mateAfter)}.`
    )
  );

  // Highlights: brilliant & great moves
  const highlightMoves = moves
    .filter((m) => m.classification === 'brilliant' || m.classification === 'great')
    .sort((a, b) => {
      if (a.classification === 'brilliant' && b.classification !== 'brilliant') return -1;
      if (b.classification === 'brilliant' && a.classification !== 'brilliant') return 1;
      return b.ply - a.ply;
    })
    .slice(0, 4);

  const highlights = highlightMoves.map((m) =>
    toKeyMoment(
      m,
      m.classification === 'brilliant'
        ? 'Смелая тактическая жертва, сохраняющая мощную инициативу!'
        : 'Сильнейший ход, резко усиливший позицию.'
    )
  );

  // Overall headline & narrative summary
  const accDiff = white.accuracy - black.accuracy;
  const totalBlunders = white.counts.blunder + black.counts.blunder;
  const totalBrilliants = white.counts.brilliant + black.counts.brilliant;

  let headlineRu = 'Напряжённая борьба равных соперников';
  if (totalBrilliants >= 1 && Math.abs(accDiff) >= 6) {
    headlineRu =
      accDiff > 0
        ? `Яркая победа белых с точностью ${white.accuracy.toFixed(1)}%`
        : `Яркая игра чёрных с точностью ${black.accuracy.toFixed(1)}%`;
  } else if (accDiff >= 8) {
    headlineRu = `Белые сыграли заметно точнее (${white.accuracy.toFixed(1)}% против ${black.accuracy.toFixed(1)}%)`;
  } else if (accDiff <= -8) {
    headlineRu = `Чёрные сыграли заметно точнее (${black.accuracy.toFixed(1)}% против ${white.accuracy.toFixed(1)}%)`;
  } else if (white.accuracy >= 88 && black.accuracy >= 88) {
    headlineRu = 'Партия гроссмейстерского качества';
  } else if (totalBlunders >= 3) {
    headlineRu = 'Острая тактическая дуэль с решающими зевками';
  }

  const openingPart = openingName ? `Дебют — «${openingName}». ` : '';
  const errorsPart =
    totalBlunders > 0
      ? `Всего в партии допущено зевков: ${totalBlunders} (белые — ${white.counts.blunder}, чёрные — ${black.counts.blunder}). `
      : 'Грубых зевков ни одна сторона не допустила. ';
  const turnPart = turningPoint
    ? `Главный перелом произошёл на ${turningPoint.moveNumber}${turningPoint.color === 'w' ? '.' : '...'} ${turningPoint.san}.`
    : `Результат партии: ${metadata.result || 'не указан'}.`;

  const whiteImprovementsRu = sideTips('Белые', 'w', moves, phases, white.counts);
  const blackImprovementsRu = sideTips('Чёрные', 'b', moves, phases, black.counts);

  return {
    headlineRu,
    overviewRu: `${openingPart}${errorsPart}${turnPart}`,
    turningPoint,
    criticalErrors,
    highlights,
    phases,
    whiteImprovementsRu,
    blackImprovementsRu,
  };
}
