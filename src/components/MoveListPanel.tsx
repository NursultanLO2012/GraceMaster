import { useEffect, useRef } from 'react';
import { formatEval } from '../chess/engine';
import type { AnalyzedMove } from '../types/chess';
import { ClassificationBadge } from './ClassificationBadge';

interface MoveListPanelProps {
  moves: AnalyzedMove[];
  currentPly: number;
  onSelectPly: (ply: number) => void;
}

export function MoveListPanel({ moves, currentPly, onSelectPly }: MoveListPanelProps) {
  const activeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [currentPly]);

  if (moves.length === 0) {
    return (
      <div className="rounded-lg bg-[#1F1E1B] border border-white/8 p-6 text-center text-xs text-[#9C9A94]">
        Загружена позиция FEN без списка ходов. Сделайте ход прямо на доске для анализа вариантов!
      </div>
    );
  }

  // Group into full-move pairs
  const rows: Array<{ moveNumber: number; white?: AnalyzedMove; black?: AnalyzedMove }> = [];
  for (let i = 0; i < moves.length; i++) {
    const m = moves[i];
    if (m.color === 'w') {
      rows.push({ moveNumber: m.moveNumber, white: m });
    } else {
      const last = rows[rows.length - 1];
      if (last && last.moveNumber === m.moveNumber && !last.black) {
        last.black = m;
      } else {
        rows.push({ moveNumber: m.moveNumber, black: m });
      }
    }
  }

  return (
    <div className="rounded-lg bg-[#1F1E1B] border border-white/8 overflow-hidden flex flex-col max-h-[340px]">
      <div className="grid grid-cols-[38px_1fr_1fr] px-3 py-2 text-[11px] font-semibold text-[#8A8882] border-b border-white/6 bg-[#24221F] shrink-0">
        <span>№</span>
        <span>Белые</span>
        <span>Чёрные</span>
      </div>

      <div className="overflow-y-auto chess-scroll divide-y divide-white/[0.03]">
        {rows.map((row) => (
          <div
            key={row.moveNumber}
            className="grid grid-cols-[38px_1fr_1fr] items-center px-2 py-0.5 text-[13px]"
          >
            <span className="pl-1 font-mono text-xs text-[#7F7D77] tabular-nums">
              {row.moveNumber}.
            </span>

            {row.white ? (
              <button
                ref={currentPly === row.white.ply ? activeRef : undefined}
                type="button"
                onClick={() => onSelectPly(row.white!.ply)}
                className={`flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-md transition-colors cursor-pointer text-left ${
                  currentPly === row.white.ply
                    ? 'bg-[#81B64C]/28 text-white font-bold'
                    : 'text-[#EAEAE5] hover:bg-white/[0.06]'
                }`}
              >
                <span className="flex items-center gap-1.5 min-w-0">
                  <ClassificationBadge classification={row.white.classification} size="xs" />
                  <span className="font-mono truncate">{row.white.san}</span>
                </span>
                <span className="font-mono text-[10px] text-[#8A8882] tabular-nums shrink-0">
                  {formatEval(row.white.evalAfter, row.white.mateAfter)}
                </span>
              </button>
            ) : (
              <span className="px-2 py-1.5 text-[#5C5A55]">...</span>
            )}

            {row.black ? (
              <button
                ref={currentPly === row.black.ply ? activeRef : undefined}
                type="button"
                onClick={() => onSelectPly(row.black!.ply)}
                className={`flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-md transition-colors cursor-pointer text-left ${
                  currentPly === row.black.ply
                    ? 'bg-[#81B64C]/28 text-white font-bold'
                    : 'text-[#EAEAE5] hover:bg-white/[0.06]'
                }`}
              >
                <span className="flex items-center gap-1.5 min-w-0">
                  <ClassificationBadge classification={row.black.classification} size="xs" />
                  <span className="font-mono truncate">{row.black.san}</span>
                </span>
                <span className="font-mono text-[10px] text-[#8A8882] tabular-nums shrink-0">
                  {formatEval(row.black.evalAfter, row.black.mateAfter)}
                </span>
              </button>
            ) : (
              <span />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
