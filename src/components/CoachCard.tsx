import { Loader2, Sparkles, Flag } from 'lucide-react';
import {
  CLASSIFICATION_META,
  COMMENTATORS,
  type AiCommentary,
  type AnalyzedMove,
  type CommentatorPersona,
  type GameReport,
} from '../types/chess';
import { formatEval } from '../chess/engine';
import { formatMoveCommentByPersona } from '../chess/personaVoice';
import { ClassificationBadge } from './ClassificationBadge';

interface CoachCardProps {
  persona: CommentatorPersona;
  onSelectPersona: (id: CommentatorPersona['id']) => void;
  move: AnalyzedMove | null;
  aiCommentary: AiCommentary | null;
  loadingCommentary: boolean;
  onRequestCommentary: () => void;
  errorMessage: string | null;
  openingName?: string;
  openingEco?: string;
  prevOpeningName?: string;
  isEndOfGame?: boolean;
  gameReport?: GameReport | null;
  onOpenReportTab?: () => void;
}

export function CoachCard({
  persona,
  onSelectPersona,
  move,
  aiCommentary,
  loadingCommentary,
  onRequestCommentary,
  errorMessage,
  openingName,
  openingEco,
  prevOpeningName,
  isEndOfGame = false,
  gameReport,
  onOpenReportTab,
}: CoachCardProps) {
  const meta = move ? CLASSIFICATION_META[move.classification] : null;

  // Announce the opening only AFTER the exact move that defines it (no spoilers ahead of time!)
  const isNewOpeningReached = Boolean(
    move?.openingName && move.openingName !== prevOpeningName
  );
  const personaComment = move
    ? formatMoveCommentByPersona(move, persona.id, isNewOpeningReached)
    : null;

  return (
    <section className="flex flex-col gap-3 rounded-lg bg-[#262421] p-4 border border-white/8">
      {/* Commentator Style Header */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#B9B7B1]">Стиль комментатора</span>
        <span className="text-[11px] text-[#8A8882] truncate">{persona.titleRu}</span>
      </div>

      {/* 4 Grandmaster Personas */}
      <div className="grid grid-cols-4 gap-1.5">
        {COMMENTATORS.map((c) => {
          const active = c.id === persona.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelectPersona(c.id)}
              className={`flex flex-col items-center gap-1 p-1.5 rounded-lg transition-colors cursor-pointer border ${
                active
                  ? 'bg-[#302E2B] border-[#81B64C]/70'
                  : 'bg-[#1F1E1B] border-transparent hover:bg-[#2C2A27]'
              }`}
              title={`${c.nameRu} — ${c.styleTagRu}`}
            >
              <div className="w-10 h-10 rounded-full overflow-hidden bg-[#302E2B] shrink-0">
                <img
                  src={c.avatarUrl}
                  alt={c.nameRu}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <span
                className={`text-[10px] font-semibold leading-tight text-center truncate w-full ${
                  active ? 'text-white' : 'text-[#9C9A94]'
                }`}
              >
                {c.nameRu.split(' ')[0]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Commentary Area */}
      <div className="flex items-start gap-3 pt-1">
        <div className="w-11 h-11 rounded-full overflow-hidden bg-[#1F1E1B] shrink-0 ring-2 ring-white/10">
          <img
            src={persona.avatarUrl}
            alt={persona.nameRu}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top"
          />
        </div>

        <div className="flex-1 min-w-0 rounded-xl bg-[#1F1E1B] p-3 border border-white/8 space-y-2">
          {move && meta ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <ClassificationBadge classification={move.classification} size="sm" />
                  <span className="font-display font-bold text-sm text-white truncate">
                    {move.moveNumber}
                    {move.color === 'w' ? '.' : '...'} {move.san}
                  </span>
                  <span
                    className="text-xs font-semibold truncate"
                    style={{ color: meta.color }}
                  >
                    {aiCommentary?.verdict || meta.labelRu}
                  </span>
                </div>
                <span className="font-mono text-xs font-bold text-[#B9B7B1] tabular-nums shrink-0">
                  {formatEval(move.evalAfter, move.mateAfter)}
                </span>
              </div>

              {aiCommentary ? (
                <div className="space-y-1.5">
                  <p className="text-[13px] font-semibold text-[#F1F1EE] leading-snug">
                    {aiCommentary.headline}
                  </p>
                  <p className="text-[12.5px] text-[#C8C6C0] leading-relaxed">
                    {aiCommentary.commentary}
                  </p>
                  {aiCommentary.tacticalTip && (
                    <p className="text-[11.5px] text-[#9C9A94] leading-snug pt-0.5">
                      Совет: {aiCommentary.tacticalTip}
                    </p>
                  )}
                </div>
              ) : personaComment ? (
                <div className="space-y-1.5">
                  <p className="text-[12.5px] text-[#D8D6D0] leading-snug">
                    {personaComment.primary}
                  </p>

                  {personaComment.secondary && (
                    <p className="text-[11.5px] text-[#A2A09A] leading-snug">
                      {personaComment.secondary}
                    </p>
                  )}
                </div>
              ) : null}

              {move.bestMoveSan &&
                move.bestMoveSan !== move.san &&
                (move.classification === 'inaccuracy' ||
                  move.classification === 'mistake' ||
                  move.classification === 'miss' ||
                  move.classification === 'blunder') && (
                  <div className="pt-2 border-t border-white/6 text-[11.5px] text-[#9AD164] font-medium">
                    Лучший ход: <span className="font-mono font-bold">{move.bestMoveSan}</span>
                    {move.bestLineSan.length > 1 && (
                      <span className="text-[#8A8882] font-mono">
                        {' '}
                        · {move.bestLineSan.slice(1, 4).join(' ')}
                      </span>
                    )}
                  </div>
                )}

              {/* End-of-game summary commentary right inside CoachCard when reaching the last move */}
              {isEndOfGame && gameReport && (
                <div className="mt-2 pt-2.5 border-t border-[#81B64C]/30 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#9AD164]">
                      <Flag className="w-3 h-3" />
                      Конец партии — вердикт
                    </span>
                    {onOpenReportTab && (
                      <button
                        type="button"
                        onClick={onOpenReportTab}
                        className="text-[11px] font-semibold text-[#81B64C] hover:underline cursor-pointer"
                      >
                        Подробно
                      </button>
                    )}
                  </div>
                  <p className="text-xs font-bold text-[#F1F1EE] leading-snug">
                    {gameReport.headlineRu}
                  </p>
                  <p className="text-[12px] text-[#B9B7B1] leading-relaxed">
                    {gameReport.overviewRu}
                  </p>
                  {openingName && (
                    <p className="text-[11px] text-[#A88865]">
                      Дебют партии: {openingEco ? `${openingEco} · ` : ''}
                      {openingName}
                    </p>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-[#9C9A94]">
                <span className="font-semibold text-[#F1F1EE]">{persona.nameRu}</span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{persona.styleTagRu}</span>
              </div>
              <p className="text-[12.5px] text-[#9C9A94] leading-snug">
                Нажмите «Далее», чтобы начать разбор.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Real API error feedback */}
      {errorMessage && (
        <div className="text-xs text-[#FF8A7A] bg-[#FA412D]/12 border border-[#FA412D]/25 rounded-lg px-3 py-2">
          {errorMessage}
        </div>
      )}

      {/* Optional deep written commentary button */}
      <button
        type="button"
        onClick={onRequestCommentary}
        disabled={!move || loadingCommentary}
        className="w-full py-2.5 px-3 rounded-lg text-xs font-bold bg-[#302E2B] hover:bg-[#3A3732] text-[#F1F1EE] border border-white/10 transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
      >
        {loadingCommentary ? (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#81B64C]" />
            Подготовка комментария...
          </>
        ) : (
          <>
            <Sparkles className="w-3.5 h-3.5 text-[#81B64C]" />
            {aiCommentary
              ? `Обновить комментарий (${persona.nameRu.split(' ')[0]})`
              : `Комментарий гроссмейстера (${persona.nameRu.split(' ')[0]})`}
          </>
        )}
      </button>
    </section>
  );
}
