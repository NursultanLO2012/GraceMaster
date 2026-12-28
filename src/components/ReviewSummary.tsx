import {
  CLASSIFICATION_META,
  type AnalysisResult,
  type MoveClassification,
} from '../types/chess';
import { ClassificationBadge } from './ClassificationBadge';

interface ReviewSummaryProps {
  analysis: AnalysisResult;
  whiteOpening?: string;
  blackOpening?: string;
  onJumpToClassification?: (color: 'w' | 'b', cls: MoveClassification) => void;
}

const DISPLAY_ORDER: MoveClassification[] = [
  'brilliant',
  'great',
  'best',
  'excellent',
  'good',
  'book',
  'inaccuracy',
  'mistake',
  'miss',
  'blunder',
];

export function ReviewSummary({
  analysis,
  whiteOpening,
  blackOpening,
  onJumpToClassification,
}: ReviewSummaryProps) {
  const { white, black, metadata } = analysis;

  return (
    <div className="flex flex-col gap-4">
      {/* Players & Accuracy */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-[#1F1E1B] p-3 border border-white/8 text-center">
          <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#B9B7B1] truncate">
            <span className="inline-block w-2.5 h-2.5 rounded-[2px] bg-[#F1F1EE] border border-black/40 shrink-0" />
            <span className="truncate">{metadata.white}</span>
          </div>
          <div className="mt-1.5 font-display text-3xl font-extrabold text-[#F1F1EE] tabular-nums leading-none">
            {white.accuracy.toFixed(1)}
          </div>
          <div className="mt-1 text-[11px] text-[#8A8882] tabular-nums">
            Точность · ~{white.estimatedElo} Elo
          </div>
          {whiteOpening && (
            <div className="mt-1.5 pt-1.5 border-t border-white/6 text-[10.5px] text-[#A88865] leading-snug truncate" title={whiteOpening}>
              {whiteOpening}
            </div>
          )}
        </div>

        <div className="rounded-lg bg-[#1F1E1B] p-3 border border-white/8 text-center">
          <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#B9B7B1] truncate">
            <span className="inline-block w-2.5 h-2.5 rounded-[2px] bg-[#2C2A27] border border-white/30 shrink-0" />
            <span className="truncate">{metadata.black}</span>
          </div>
          <div className="mt-1.5 font-display text-3xl font-extrabold text-[#F1F1EE] tabular-nums leading-none">
            {black.accuracy.toFixed(1)}
          </div>
          <div className="mt-1 text-[11px] text-[#8A8882] tabular-nums">
            Точность · ~{black.estimatedElo} Elo
          </div>
          {blackOpening && (
            <div className="mt-1.5 pt-1.5 border-t border-white/6 text-[10.5px] text-[#A88865] leading-snug truncate" title={blackOpening}>
              {blackOpening}
            </div>
          )}
        </div>
      </div>

      {/* Classification breakdown */}
      <div className="rounded-lg bg-[#1F1E1B] border border-white/8 overflow-hidden">
        <div className="grid grid-cols-[1fr_44px_32px_44px] items-center px-3 py-2 text-[11px] font-semibold text-[#8A8882] border-b border-white/6">
          <span>Оценка хода</span>
          <span className="text-center">Бел.</span>
          <span />
          <span className="text-center">Чёрн.</span>
        </div>

        <div className="divide-y divide-white/[0.04]">
          {DISPLAY_ORDER.map((cls) => {
            const meta = CLASSIFICATION_META[cls];
            const wc = white.counts[cls];
            const bc = black.counts[cls];
            return (
              <div
                key={cls}
                className="grid grid-cols-[1fr_44px_32px_44px] items-center px-3 py-1.5 text-xs hover:bg-white/[0.03] transition-colors"
              >
                <span className="font-medium text-[#D6D4CE] truncate">{meta.labelRu}</span>
                <button
                  type="button"
                  disabled={wc === 0}
                  onClick={() => onJumpToClassification?.('w', cls)}
                  className={`text-center font-mono font-bold tabular-nums rounded py-0.5 transition-colors ${
                    wc > 0
                      ? 'cursor-pointer hover:bg-white/10'
                      : 'text-[#5C5A55] cursor-default'
                  }`}
                  style={wc > 0 ? { color: meta.color } : undefined}
                >
                  {wc}
                </button>
                <div className="flex justify-center">
                  <ClassificationBadge classification={cls} size="xs" />
                </div>
                <button
                  type="button"
                  disabled={bc === 0}
                  onClick={() => onJumpToClassification?.('b', cls)}
                  className={`text-center font-mono font-bold tabular-nums rounded py-0.5 transition-colors ${
                    bc > 0
                      ? 'cursor-pointer hover:bg-white/10'
                      : 'text-[#5C5A55] cursor-default'
                  }`}
                  style={bc > 0 ? { color: meta.color } : undefined}
                >
                  {bc}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
