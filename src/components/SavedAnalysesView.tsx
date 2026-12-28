import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  MessageSquareText,
  Play,
  Plus,
  Trash2,
  BookOpen,
} from 'lucide-react';
import type { SavedAnalysis } from '../types/chess';
import { CURATED_GAMES } from '../chess/famousGames';

interface SavedAnalysesViewProps {
  items: SavedAnalysis[];
  onOpenAnalysis: (item: SavedAnalysis) => void;
  onDeleteAnalysis: (id: string) => void;
  onUpdateNote: (id: string, note: string) => void;
  onOpenImportModal: () => void;
  onRunPreset: (pgn: string) => void;
}

export function SavedAnalysesView({
  items,
  onOpenAnalysis,
  onDeleteAnalysis,
  onUpdateNote,
  onOpenImportModal,
  onRunPreset,
}: SavedAnalysesViewProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingNotes, setEditingNotes] = useState<Record<string, string>>({});

  return (
    <div className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 py-6 flex flex-col gap-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#F1F1EE] tracking-tight">
            Список анализов
          </h1>
          <p className="text-sm text-[#9C9A94] mt-1">
            Все разобранные партии, ваши заметки и сохранённые комментарии гроссмейстеров.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenImportModal}
          className="px-4 py-2.5 rounded-lg bg-[#81B64C] hover:bg-[#93C85C] text-[#17210D] font-display text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Новый анализ
        </button>
      </div>

      {/* Saved Items List */}
      {items.length === 0 ? (
        <div className="rounded-xl bg-[#262421] border border-white/8 p-10 text-center flex flex-col items-center gap-3">
          <MessageSquareText className="w-8 h-8 text-[#6E6C67]" />
          <div className="font-display text-base font-bold text-[#F1F1EE]">
            История анализов пока пуста
          </div>
          <p className="text-xs text-[#9C9A94] max-w-md">
            Загрузите PGN или FEN любой партии — разбор, точность, список ошибок и ваши комментарии автоматически сохранятся здесь.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((item) => {
            const isExpanded = expandedId === item.id;
            const commentEntries = Object.entries(item.moveComments || {}).sort(
              (a, b) => Number(a[0]) - Number(b[0])
            );
            const draftNote =
              editingNotes[item.id] !== undefined ? editingNotes[item.id] : item.userNote;

            return (
              <article
                key={item.id}
                className="rounded-xl bg-[#262421] border border-white/8 overflow-hidden"
              >
                <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Info */}
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <h2 className="font-display text-base font-bold text-[#F1F1EE] truncate">
                        {item.whiteName} — {item.blackName}
                      </h2>
                      {item.result && (
                        <span className="font-mono text-xs text-[#9C9A94]">
                          {item.result}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#9C9A94]">
                      <span>{item.createdAt}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{item.movesCount} полуходов</span>
                      {item.openingName && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-[#C2C0BA]">
                            <BookOpen className="w-3 h-3 text-[#A88865]" />
                            {item.eco ? `${item.eco} ` : ''}
                            {item.openingName}
                          </span>
                        </>
                      )}
                    </div>

                    <p className="text-xs text-[#C2C0BA] leading-relaxed pt-0.5">
                      {item.summaryHeadlineRu}. {item.summaryOverviewRu}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] pt-1 tabular-nums">
                      <span className="text-[#EAEAE5]">
                        Точность: <strong className="font-mono">{item.whiteAcc.toFixed(1)}%</strong> /{' '}
                        <strong className="font-mono">{item.blackAcc.toFixed(1)}%</strong>
                      </span>
                      <span className="text-[#26C2A3]">
                        Бриллианты: {item.whiteBrilliants + item.blackBrilliants}
                      </span>
                      <span className="text-[#FA412D]">
                        Зевки: {item.whiteBlunders + item.blackBlunders}
                      </span>
                      <span className="text-[#9C9A94]">
                        Комментариев ИИ: {commentEntries.length}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenAnalysis(item)}
                      className="px-3.5 py-2 rounded-lg bg-[#81B64C] hover:bg-[#93C85C] text-[#17210D] font-display text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      Открыть разбор
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : item.id)}
                      className="px-3 py-2 rounded-lg bg-[#1F1E1B] hover:bg-[#302E2B] text-[#EAEAE5] text-xs font-semibold flex items-center gap-1.5 border border-white/8 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Комментарии
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteAnalysis(item.id)}
                      className="p-2 rounded-lg bg-[#1F1E1B] hover:bg-[#FA412D]/20 text-[#9C9A94] hover:text-[#FF8A7A] border border-white/8 transition-colors cursor-pointer"
                      aria-label="Удалить анализ"
                      title="Удалить из списка"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Expanded Comments & Personal Note Drawer */}
                {isExpanded && (
                  <div className="px-4 sm:px-5 pb-5 pt-3 border-t border-white/8 bg-[#1F1E1B]/70 flex flex-col gap-4">
                    {/* User Note Editor */}
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-[#D6D4CE]">
                        Ваша заметка к партии
                      </label>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <textarea
                          value={draftNote}
                          onChange={(e) =>
                            setEditingNotes((prev) => ({
                              ...prev,
                              [item.id]: e.target.value,
                            }))
                          }
                          placeholder="Напишите свои выводы по партии, что улучшить или какой вариант повторить..."
                          className="flex-1 h-20 p-2.5 rounded-lg bg-[#262421] border border-white/10 text-xs text-[#F1F1EE] placeholder:text-[#6E6C67] focus:outline-none focus:border-[#81B64C] resize-none chess-scroll"
                        />
                        <button
                          type="button"
                          onClick={() => onUpdateNote(item.id, draftNote)}
                          className="sm:self-end px-4 py-2 rounded-lg bg-[#302E2B] hover:bg-[#3C3935] text-white text-xs font-semibold border border-white/10 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Сохранить заметку
                        </button>
                      </div>
                    </div>

                    {/* Saved Move Comments */}
                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-[#D6D4CE]">
                        Сохранённые комментарии по ходам ({commentEntries.length})
                      </div>
                      {commentEntries.length === 0 ? (
                        <p className="text-xs text-[#8A8882]">
                          Для этой партии пока нет сохранённых комментариев гроссмейстера. Откройте разбор и нажмите «Комментарий гроссмейстера» на интересующем ходе.
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          {commentEntries.map(([plyStr, comment]) => (
                            <div
                              key={plyStr}
                              className="p-3 rounded-lg bg-[#262421] border border-white/6 space-y-1"
                            >
                              <div className="flex items-center justify-between gap-2 text-xs">
                                <span className="font-mono font-bold text-[#81B64C]">
                                  Полуход #{plyStr}
                                </span>
                                <span className="text-[#9C9A94] font-semibold">
                                  {comment.verdict}
                                </span>
                              </div>
                              <div className="text-xs font-bold text-[#F1F1EE]">
                                {comment.headline}
                              </div>
                              <p className="text-[11.5px] text-[#B9B7B1] leading-relaxed">
                                {comment.commentary}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Quick Presets Section at Bottom of Archive */}
      <section className="pt-4 border-t border-white/8">
        <h2 className="font-display text-sm font-bold text-[#D6D4CE] mb-3">
          Разобрать известную партию
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {CURATED_GAMES.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => onRunPreset(g.pgn)}
              className="text-left p-3.5 rounded-lg bg-[#262421] hover:bg-[#302E2B] border border-white/8 hover:border-[#81B64C]/50 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#F1F1EE] truncate">{g.titleRu}</span>
                <span className="font-mono text-[11px] font-bold text-[#26C2A3] shrink-0">
                  {g.tagRu}
                </span>
              </div>
              <div className="text-xs text-[#9C9A94] mt-1 truncate">
                {g.playersRu} · {g.year}
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
