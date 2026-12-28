import { cpToWinProb, formatEval } from '../chess/engine';

interface EvalBarProps {
  /** Evaluation from White's perspective in centipawns */
  evalCp: number;
  mate: number | null;
  flipped: boolean;
}

export function EvalBar({ evalCp, mate, flipped }: EvalBarProps) {
  // White fill percentage (5%..95% clamped for readability unless checkmate)
  const rawWhitePct = cpToWinProb(evalCp, mate);
  const whitePct =
    mate !== null
      ? mate > 0
        ? 100
        : 0
      : Math.max(4, Math.min(96, rawWhitePct));

  const whiteAdvantage = mate !== null ? mate > 0 : evalCp >= 0;
  const label = formatEval(evalCp, mate);

  const labelAtTop = flipped ? whiteAdvantage : !whiteAdvantage;

  return (
    <div
      className="relative w-7 sm:w-8 h-full rounded-[4px] overflow-hidden bg-[#1F1E1B] border border-white/10 select-none shrink-0"
      aria-label={`Оценка позиции: ${label}`}
      title={`Оценка позиции: ${label}`}
    >
      {/* White portion */}
      <div
        className="absolute left-0 right-0 bg-[#F1F1EE] transition-[height,top,bottom] duration-300 ease-out"
        style={
          flipped
            ? { top: 0, height: `${whitePct}%` }
            : { bottom: 0, height: `${whitePct}%` }
        }
      />

      {/* Midline tick */}
      <div className="absolute left-0 right-0 top-1/2 -translate-y-px h-[2px] bg-[#81B64C]/55 pointer-events-none" />

      {/* Score text */}
      <div
        className={`absolute left-0 right-0 px-0.5 text-center font-mono font-bold text-[10px] leading-none tabular-nums pointer-events-none ${
          labelAtTop ? 'top-1.5' : 'bottom-1.5'
        } ${
          (labelAtTop && !flipped) || (!labelAtTop && flipped)
            ? 'text-[#F1F1EE]'
            : 'text-[#1F1E1B]'
        }`}
      >
        {label}
      </div>
    </div>
  );
}
