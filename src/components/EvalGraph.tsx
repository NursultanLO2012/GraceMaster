import { useMemo } from 'react';
import { cpToWinProb, formatEval } from '../chess/engine';
import { CLASSIFICATION_META, type AnalyzedMove } from '../types/chess';

interface EvalGraphProps {
  startEval: number;
  startMate: number | null;
  moves: AnalyzedMove[];
  currentPly: number;
  onSelectPly: (ply: number) => void;
}

const KEY_MARKERS = new Set(['brilliant', 'great', 'mistake', 'miss', 'blunder']);

export function EvalGraph({
  startEval,
  startMate,
  moves,
  currentPly,
  onSelectPly,
}: EvalGraphProps) {
  const width = 360;
  const height = 84;
  const padX = 4;
  const padY = 6;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const points = useMemo(() => {
    const arr: Array<{
      ply: number;
      x: number;
      y: number;
      pct: number;
      label: string;
      move?: AnalyzedMove;
    }> = [];

    const total = Math.max(1, moves.length);
    const startPct = cpToWinProb(startEval, startMate);
    arr.push({
      ply: 0,
      x: padX,
      y: padY + ((100 - startPct) / 100) * innerH,
      pct: startPct,
      label: formatEval(startEval, startMate),
    });

    moves.forEach((m, idx) => {
      const ply = idx + 1;
      const pct = cpToWinProb(m.evalAfter, m.mateAfter);
      const x = padX + (ply / total) * innerW;
      const y = padY + ((100 - pct) / 100) * innerH;
      arr.push({
        ply,
        x,
        y,
        pct,
        label: formatEval(m.evalAfter, m.mateAfter),
        move: m,
      });
    });
    return arr;
  }, [moves, startEval, startMate, innerH, innerW]);

  const { areaPath, linePath } = useMemo(() => {
    if (points.length === 0) return { areaPath: '', linePath: '' };
    const line = points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');
    const last = points[points.length - 1];
    const first = points[0];
    const area = `${line} L ${last.x.toFixed(1)} ${height - padY} L ${first.x.toFixed(1)} ${height - padY} Z`;
    return { areaPath: area, linePath: line };
  }, [points]);

  const activePoint = points[Math.min(currentPly, points.length - 1)];

  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (moves.length === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    const ratio = Math.max(0, Math.min(1, (relX - padX) / innerW));
    const targetPly = Math.round(ratio * moves.length);
    onSelectPly(targetPly);
  };

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-[84px] rounded-md bg-[#1C1B18] border border-white/8 cursor-pointer block"
        onClick={handleClick}
        role="img"
        aria-label="График оценки позиции по ходам"
      >
        {/* Midline 0.0 */}
        <line
          x1={padX}
          y1={height / 2}
          x2={width - padX}
          y2={height / 2}
          stroke="rgba(255,255,255,0.16)"
          strokeDasharray="3 3"
          strokeWidth="1"
        />

        {/* White advantage area */}
        <path d={areaPath} fill="#EAEAE5" fillOpacity="0.92" />
        <path d={linePath} fill="none" stroke="#8A8882" strokeWidth="1" />

        {/* Current ply cursor line */}
        {activePoint && (
          <>
            <line
              x1={activePoint.x}
              y1={0}
              x2={activePoint.x}
              y2={height}
              stroke="#81B64C"
              strokeWidth="1.5"
            />
            <circle
              cx={activePoint.x}
              cy={activePoint.y}
              r="3.5"
              fill="#81B64C"
              stroke="#1C1B18"
              strokeWidth="1.2"
            />
          </>
        )}

        {/* Highlight brilliant / great / mistake / miss / blunder dots */}
        {points.map((p) => {
          if (!p.move || !KEY_MARKERS.has(p.move.classification)) return null;
          const color = CLASSIFICATION_META[p.move.classification].color;
          return (
            <circle
              key={p.ply}
              cx={p.x}
              cy={p.y}
              r="3"
              fill={color}
              stroke="#1C1B18"
              strokeWidth="0.9"
            >
              <title>{`${p.move.moveNumber}${p.move.color === 'w' ? '.' : '...'} ${p.move.san} — ${CLASSIFICATION_META[p.move.classification].labelRu} (${p.label})`}</title>
            </circle>
          );
        })}
      </svg>
    </div>
  );
}
