import { AlertTriangle, Award, CheckCircle2, TrendingUp } from 'lucide-react';
import type { GameReport } from '../types/chess';
import { ClassificationBadge } from './ClassificationBadge';

interface GameReportPanelProps {
  report: GameReport;
  whiteName: string;
  blackName: string;
  whiteOpening?: string;
  blackOpening?: string;
  onJumpToPly: (ply: number) => void;
  userNote: string;
  onSaveUserNote: (note: string) => void;
}

export function GameReportPanel({
  report,
  whiteName,
  blackName,
  whiteOpening,
  blackOpening,
  onJumpToPly,
  userNote,
  onSaveUserNote,
}: GameReportPanelProps) {
  return (
    <div className="flex flex-col gap-4">
      {/* Verdict Card */}
      <div className="rounded-lg bg-[#1F1E1B] p-3.5 border border-white/8">
        <div className="flex items-start gap-2.5">
          <TrendingUp className="w-4 h-4 text-[#81B64C] mt-0.5 shrink-0" />
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-sm font-bold text-[#F1F1EE] leading-snug">
              {report.headlineRu}
            </h3>
            <p className="mt-1 text-xs text-[#C2C0BA] leading-relaxed">
              {report.overviewRu}
            </p>
            {(whiteOpening || blackOpening) && (
              <div className="mt-2.5 pt-2 border-t border-white/6 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
                {whiteOpening && (
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-2 h-2 rounded-[2px] bg-[#F1F1EE] shrink-0" />
                    <span className="text-[#8A8882] shrink-0">Белые:</span>
                    <span className="text-[#D6D4CE] font-medium truncate" title={whiteOpening}>
                      {whiteOpening}
                    </span>
                  </div>
                )}
                {blackOpening && (
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-2 h-2 rounded-[2px] bg-[#3A3732] border border-white/30 shrink-0" />
                    <span className="text-[#8A8882] shrink-0">Чёрные:</span>
                    <span className="text-[#D6D4CE] font-medium truncate" title={blackOpening}>
                      {blackOpening}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Phase Accuracy Breakdown */}
      {report.phases.length > 0 && (
        <div className="rounded-lg bg-[#1F1E1B] p-3 border border-white/8">
          <div className="text-xs font-semibold text-[#B9B7B1] mb-2.5">
            Точность по фазам партии
          </div>
          <div className="flex flex-col gap-2.5">
            {report.phases.map((p) => (
              <div key={p.phaseRu} className="grid grid-cols-[100px_1fr_1fr] items-center gap-2.5 text-xs">
                <span className="text-[#D6D4CE] font-medium truncate">{p.phaseRu}</span>
                <div className="flex items-center gap-1.5">
                  <div className="flex-1 h-1.5 rounded-full bg-[#302E2B] overflow-hidden">
                    <div
                      className="h-full bg-[#F1F1EE] rounded-full"
                      style={{ width: `${p.whiteAcc ?? 0}%` }}
                    />
                  </div>
                  <span className="font-mono text-[10px] text-[#F1F1EE] tabular-nums w-8 text-right">
                    {p.whiteAcc !== null ? `${p.whiteAcc.toFixed(0)}%` : '—'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="flex-1 h-1.5 rounded-full bg-[#302E2B] overflow-hidden">
                    <div
                      className="h-full bg-[#81B64C] rounded-full"
                      style={{ width: `${p.blackAcc ?? 0}%` }}
                    />
                  </div>
                  <span className="font-mono text-[10px] text-[#9AD164] tabular-nums w-8 text-right">
                    {p.blackAcc !== null ? `${p.blackAcc.toFixed(0)}%` : '—'}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-end gap-4 mt-2 pt-2 border-t border-white/6 text-[10px] text-[#8A8882]">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-[2px] bg-[#F1F1EE]" /> Белые
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-[2px] bg-[#81B64C]" /> Чёрные
            </span>
          </div>
        </div>
      )}

      {/* Critical Errors & Turning Points */}
      {report.criticalErrors.length > 0 && (
        <div className="rounded-lg bg-[#1F1E1B] p-3 border border-white/8">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F1F1EE] mb-2">
            <AlertTriangle className="w-3.5 h-3.5 text-[#E58F2A]" />
            Ключевые ошибки и зевки
          </div>
          <div className="flex flex-col gap-1.5">
            {report.criticalErrors.map((err) => (
              <button
                key={err.ply}
                type="button"
                onClick={() => onJumpToPly(err.ply)}
                className="w-full text-left p-2 rounded-md bg-[#262421] hover:bg-[#302E2B] border border-white/5 hover:border-[#E58F2A]/40 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 min-w-0">
                    <ClassificationBadge classification={err.classification} size="xs" />
                    <span className="font-mono text-xs font-bold text-[#F1F1EE] truncate">
                      {err.moveNumber}
                      {err.color === 'w' ? '.' : '...'} {err.san}
                    </span>
                  </span>
                  <span className="font-mono text-[10px] text-[#9C9A94] tabular-nums shrink-0">
                    {err.evalBeforeStr} → {err.evalAfterStr}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#A8A6A0] leading-snug">
                  {err.noteRu}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Brilliant & Great Highlights */}
      {report.highlights.length > 0 && (
        <div className="rounded-lg bg-[#1F1E1B] p-3 border border-white/8">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F1F1EE] mb-2">
            <Award className="w-3.5 h-3.5 text-[#26C2A3]" />
            Яркие моменты партии
          </div>
          <div className="flex flex-col gap-1.5">
            {report.highlights.map((h) => (
              <button
                key={h.ply}
                type="button"
                onClick={() => onJumpToPly(h.ply)}
                className="w-full text-left p-2 rounded-md bg-[#262421] hover:bg-[#302E2B] border border-white/5 hover:border-[#26C2A3]/40 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 min-w-0">
                    <ClassificationBadge classification={h.classification} size="xs" />
                    <span className="font-mono text-xs font-bold text-[#F1F1EE] truncate">
                      {h.moveNumber}
                      {h.color === 'w' ? '.' : '...'} {h.san}
                    </span>
                  </span>
                  <span className="font-mono text-[10px] text-[#26C2A3] tabular-nums shrink-0">
                    {h.evalAfterStr}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#A8A6A0] leading-snug">{h.noteRu}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* What to Improve */}
      <div className="rounded-lg bg-[#1F1E1B] p-3 border border-white/8 flex flex-col gap-3">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F1F1EE]">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#81B64C]" />
          Что можно улучшить
        </div>

        <div className="space-y-1.5">
          <div className="text-[11px] font-semibold text-[#D6D4CE] flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-[2px] bg-[#F1F1EE]" />
            {whiteName}
          </div>
          <ul className="space-y-1 text-[11.5px] text-[#B9B7B1] leading-relaxed pl-3.5 list-disc marker:text-[#81B64C]">
            {report.whiteImprovementsRu.map((tip, idx) => (
              <li key={idx}>{tip}</li>
            ))}
          </ul>
        </div>

        <div className="space-y-1.5 pt-2 border-t border-white/6">
          <div className="text-[11px] font-semibold text-[#D6D4CE] flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-[2px] bg-[#3A3732] border border-white/30" />
            {blackName}
          </div>
          <ul className="space-y-1 text-[11.5px] text-[#B9B7B1] leading-relaxed pl-3.5 list-disc marker:text-[#5C8BB0]">
            {report.blackImprovementsRu.map((tip, idx) => (
              <li key={idx}>{tip}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Personal Note saved into Archive */}
      <div className="rounded-lg bg-[#1F1E1B] p-3 border border-white/8">
        <label
          htmlFor="game-user-note"
          className="block text-xs font-semibold text-[#B9B7B1] mb-1.5"
        >
          Ваш комментарий к анализу
        </label>
        <textarea
          id="game-user-note"
          value={userNote}
          onChange={(e) => onSaveUserNote(e.target.value)}
          placeholder="Запишите выводы, дебютные идеи или что запомнить из этой партии..."
          className="w-full h-20 p-2.5 rounded-md bg-[#262421] border border-white/10 text-xs text-[#F1F1EE] placeholder:text-[#6E6C67] focus:outline-none focus:border-[#81B64C] resize-none chess-scroll"
        />
      </div>
    </div>
  );
}
