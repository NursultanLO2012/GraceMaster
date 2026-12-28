import { useRef, useState } from 'react';
import { FileText, Upload, X, Play } from 'lucide-react';
import { CURATED_GAMES, type FamousGame } from '../chess/famousGames';

interface GameImportModalProps {
  open: boolean;
  onClose: () => void;
  onLoadInput: (raw: string, depth: number) => void;
  defaultDepth: number;
  error?: string | null;
}

export function GameImportModal({
  open,
  onClose,
  onLoadInput,
  defaultDepth,
  error,
}: GameImportModalProps) {
  const [text, setText] = useState('');
  const [depth, setDepth] = useState(defaultDepth);
  const [localError, setLocalError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const handleSubmit = () => {
    const trimmed = text.trim();
    if (!trimmed) {
      setLocalError('Вставьте PGN партии, FEN позиции или выберите готовую партию справа.');
      return;
    }
    setLocalError(null);
    onLoadInput(trimmed, depth);
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setText(content);
      setLocalError(null);
    };
    reader.readAsText(file);
  };

  const pickFamous = (game: FamousGame) => {
    setLocalError(null);
    onLoadInput(game.pgn, depth);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Загрузить партию PGN или FEN"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto chess-scroll rounded-xl bg-[#262421] border border-white/10 shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/8">
          <div className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-[#81B64C]" />
            <h2 className="font-display text-lg font-bold text-[#F1F1EE]">
              Загрузить партию или позицию
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#B9B7B1] hover:text-white hover:bg-white/8 transition-colors cursor-pointer"
            aria-label="Закрыть окно"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6">
          {/* Left: PGN / FEN Paste */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <label
                htmlFor="pgn-fen-input"
                className="text-sm font-semibold text-[#F1F1EE]"
              >
                Вставьте PGN партии или строку FEN
              </label>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#81B64C] hover:text-[#98CA63] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                Открыть .pgn
              </button>
              <input
                ref={fileRef}
                type="file"
                accept=".pgn,.txt"
                onChange={handleFile}
                className="hidden"
              />
            </div>

            <textarea
              id="pgn-fen-input"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (localError) setLocalError(null);
              }}
              placeholder={`Пример PGN:\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 ...\n\nИли пример FEN:\nr1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4`}
              className="w-full h-56 p-3.5 rounded-lg bg-[#1F1E1B] border border-white/10 text-sm font-mono text-[#F1F1EE] placeholder:text-[#6E6C67] focus:outline-none focus:border-[#81B64C] resize-none chess-scroll"
              spellCheck={false}
            />

            {/* Depth selector */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="text-xs font-medium text-[#B9B7B1]">Глубина разбора:</span>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-[#1F1E1B]">
                {[
                  { val: 2, label: 'Быстро' },
                  { val: 3, label: 'Стандарт' },
                  { val: 4, label: 'Глубокий' },
                ].map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => setDepth(opt.val)}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      depth === opt.val
                        ? 'bg-[#81B64C] text-[#17210D]'
                        : 'text-[#B9B7B1] hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {(localError || error) && (
              <p className="text-xs font-medium text-[#FF7B6B] bg-[#FA412D]/12 border border-[#FA412D]/25 rounded-lg px-3 py-2">
                {localError || error}
              </p>
            )}

            <button
              type="button"
              onClick={handleSubmit}
              className="w-full py-3 px-4 rounded-lg bg-[#81B64C] hover:bg-[#93C85C] text-[#17210D] font-display font-bold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              Начать полный разбор
            </button>
          </div>

          {/* Right: Famous Games Library */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            <div className="text-sm font-semibold text-[#F1F1EE]">
              Легендарные партии для теста
            </div>
            <div className="flex flex-col gap-2">
              {CURATED_GAMES.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => pickFamous(g)}
                  className="text-left p-3 rounded-lg bg-[#1F1E1B] hover:bg-[#302E2B] border border-white/6 hover:border-[#81B64C]/50 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#F1F1EE] group-hover:text-white truncate">
                      {g.titleRu}
                    </span>
                    <span className="font-mono text-[11px] font-bold text-[#26C2A3] shrink-0">
                      {g.tagRu}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-[#9C9A94] truncate">
                    {g.playersRu} · {g.year}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
