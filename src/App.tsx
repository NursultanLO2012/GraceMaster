import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import {
  ChevronFirst,
  ChevronLast,
  ChevronLeft,
  ChevronRight,
  FlipVertical2,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Crosshair,
  Palette,
  BookOpen,
  Sparkles,
} from 'lucide-react';
import {
  BOARD_THEMES,
  CLASSIFICATION_META,
  COMMENTATORS,
  PIECE_STYLES,
  type AiCommentary,
  type AnalysisResult,
  type AnalyzedMove,
  type BoardThemeId,
  type CommentatorId,
  type MoveClassification,
  type PieceStyleId,
  type SavedAnalysis,
} from './types/chess';
import { analyzePosition, formatEval } from './chess/engine';
import { analyzeFullGame, parseGameInput } from './chess/gameAnalyzer';
import { buildGameReport } from './chess/gameReport';
import { inferSideOpenings } from './chess/openings';
import { CURATED_GAMES } from './chess/famousGames';
import { soundEngine } from './chess/sounds';
import { ChessBoard } from './components/ChessBoard';
import { EvalBar } from './components/EvalBar';
import { EvalGraph } from './components/EvalGraph';
import { CoachCard } from './components/CoachCard';
import { ReviewSummary } from './components/ReviewSummary';
import { MoveListPanel } from './components/MoveListPanel';
import { GameReportPanel } from './components/GameReportPanel';
import { SavedAnalysesView } from './components/SavedAnalysesView';
import { GameImportModal } from './components/GameImportModal';
import { ChessPiece } from './components/ChessPieces';

type AppPage = 'analysis' | 'archive';
type SidebarTab = 'report' | 'review' | 'moves';

const ARCHIVE_KEY = 'gm_saved_analyses_v2';
const PREFS_KEY = 'gm_board_prefs_v1';

function loadSavedAnalyses(): SavedAnalysis[] {
  try {
    const raw = localStorage.getItem(ARCHIVE_KEY);
    return raw ? (JSON.parse(raw) as SavedAnalysis[]) : [];
  } catch {
    return [];
  }
}

function loadPrefs(): { boardThemeId: BoardThemeId; pieceStyle: PieceStyleId } {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { boardThemeId?: BoardThemeId; pieceStyle?: PieceStyleId };
      return {
        boardThemeId: BOARD_THEMES.some((t) => t.id === parsed.boardThemeId)
          ? parsed.boardThemeId!
          : 'classic',
        pieceStyle: PIECE_STYLES.some((s) => s.id === parsed.pieceStyle)
          ? parsed.pieceStyle!
          : 'neo',
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return { boardThemeId: 'classic', pieceStyle: 'neo' };
}

export default function App() {
  const initialPrefs = useMemo(() => loadPrefs(), []);
  const [page, setPage] = useState<AppPage>('analysis');
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [currentAnalysisId, setCurrentAnalysisId] = useState<string | null>(null);
  const [currentPly, setCurrentPly] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [boardThemeId, setBoardThemeId] = useState<BoardThemeId>(initialPrefs.boardThemeId);
  const [pieceStyle, setPieceStyle] = useState<PieceStyleId>(initialPrefs.pieceStyle);
  const [showStylePicker, setShowStylePicker] = useState(false);
  const [showBestMoveArrow, setShowBestMoveArrow] = useState(true);
  const [showSpecialArrows, setShowSpecialArrows] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>('report');
  const [importOpen, setImportOpen] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [defaultDepth, setDefaultDepth] = useState(3);

  // Analysis progress state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0, lastMove: '' });
  const analyzeAbortRef = useRef<AbortController | null>(null);

  // Exploration branch state (when user moves a piece directly on the board)
  const [exploreFen, setExploreFen] = useState<string | null>(null);
  const [exploreLastMove, setExploreLastMove] = useState<{ from: string; to: string } | null>(null);
  const [exploreEval, setExploreEval] = useState<{ cp: number; mate: number | null; bestUci: string | null } | null>(null);

  // Written grandmaster commentary state
  const [personaId, setPersonaId] = useState<CommentatorId>('magnus');
  const [loadingCommentary, setLoadingCommentary] = useState(false);
  const [commentaryError, setCommentaryError] = useState<string | null>(null);
  const [commentaryCache, setCommentaryCache] = useState<Record<string, AiCommentary>>({});

  // Saved analyses archive
  const [savedAnalyses, setSavedAnalyses] = useState<SavedAnalysis[]>(() => loadSavedAnalyses());
  const stylePickerRef = useRef<HTMLDivElement | null>(null);

  const persona = useMemo(
    () => COMMENTATORS.find((c) => c.id === personaId) || COMMENTATORS[0],
    [personaId]
  );

  const boardTheme = useMemo(
    () => BOARD_THEMES.find((t) => t.id === boardThemeId) || BOARD_THEMES[0],
    [boardThemeId]
  );

  const gameReport = useMemo(() => (analysis ? buildGameReport(analysis) : null), [analysis]);

  const sideOpenings = useMemo(() => {
    if (!analysis || analysis.moves.length === 0) return null;
    return inferSideOpenings(
      analysis.moves.map((m) => m.san),
      analysis.openingName,
      analysis.eco
    );
  }, [analysis]);

  const currentSavedRecord = useMemo(
    () => savedAnalyses.find((item) => item.id === currentAnalysisId) || null,
    [savedAnalyses, currentAnalysisId]
  );

  const activeMove: AnalyzedMove | null = useMemo(() => {
    if (!analysis || currentPly <= 0 || exploreFen) return null;
    return analysis.moves[currentPly - 1] ?? null;
  }, [analysis, currentPly, exploreFen]);

  const prevMove: AnalyzedMove | null = useMemo(() => {
    if (!analysis || currentPly <= 1 || exploreFen) return null;
    return analysis.moves[currentPly - 2] ?? null;
  }, [analysis, currentPly, exploreFen]);

  // Progressive openings shown beside the board — revealed ONLY after the move is played!
  const liveSideOpenings = useMemo(() => {
    if (!analysis || currentPly <= 0 || exploreFen) return null;
    const playedSoFar = analysis.moves.slice(0, currentPly);
    const currentMove = playedSoFar[playedSoFar.length - 1];
    return inferSideOpenings(
      playedSoFar.map((m) => m.san),
      currentMove?.openingName,
      currentMove?.eco
    );
  }, [analysis, currentPly, exploreFen]);

  const currentCacheKey = activeMove ? `${personaId}::${activeMove.fenAfter}::${activeMove.san}` : null;
  const activeAiCommentary =
    (currentCacheKey ? commentaryCache[currentCacheKey] : null) ??
    (activeMove && currentSavedRecord ? currentSavedRecord.moveComments[activeMove.ply] ?? null : null);

  // Persist board & piece style preferences
  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({ boardThemeId, pieceStyle }));
    } catch {
      // Ignore storage quota issues
    }
  }, [boardThemeId, pieceStyle]);

  // Persist saved analyses archive safely (if localStorage quota fills up, drop oldest cached analysisData first)
  useEffect(() => {
    try {
      localStorage.setItem(ARCHIVE_KEY, JSON.stringify(savedAnalyses));
    } catch {
      try {
        const trimmed = savedAnalyses.map((item, idx) =>
          idx < 5 ? item : { ...item, analysisData: undefined }
        );
        localStorage.setItem(ARCHIVE_KEY, JSON.stringify(trimmed));
      } catch {
        // Ignore hard quota limits
      }
    }
  }, [savedAnalyses]);

  // Close style picker on outside click
  useEffect(() => {
    if (!showStylePicker) return;
    const onClick = (e: MouseEvent) => {
      if (stylePickerRef.current && !stylePickerRef.current.contains(e.target as Node)) {
        setShowStylePicker(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [showStylePicker]);

  useEffect(() => {
    soundEngine.setEnabled(soundEnabled);
  }, [soundEnabled]);

  const playMoveSound = useCallback(
    (move: AnalyzedMove) => {
      if (!soundEnabled) return;
      if (move.isCheckmate) {
        soundEngine.playCheckmate();
      } else if (move.classification === 'brilliant') {
        soundEngine.playBrilliant();
      } else if (move.classification === 'blunder') {
        soundEngine.playBlunder();
      } else if (move.isCheck) {
        soundEngine.playCheck();
      } else if (move.isCastle) {
        soundEngine.playCastle();
      } else if (move.isCapture) {
        soundEngine.playCapture();
      } else {
        soundEngine.playMove();
      }
    },
    [soundEnabled]
  );

  // Load & analyze a PGN or FEN and store into Saved Analyses list
  const runAnalysis = useCallback(
    async (
      rawInput: string,
      depth = defaultDepth,
      options?: { existingId?: string; switchToReport?: boolean; jumpToPly?: number }
    ) => {
      // Validate synchronously FIRST so invalid PGN/FEN stays in the modal with error,
      // while valid input closes the modal IMMEDIATELY so user sees live progress on the board!
      try {
        parseGameInput(rawInput);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Некорректный PGN или FEN.';
        setImportError(msg);
        return;
      }

      setIsAutoPlaying(false);
      setImportError(null);
      setImportOpen(false);
      setCommentaryError(null);
      setExploreFen(null);
      setExploreLastMove(null);
      setExploreEval(null);
      setDefaultDepth(depth);
      setPage('analysis');

      analyzeAbortRef.current?.abort();
      const controller = new AbortController();
      analyzeAbortRef.current = controller;

      setIsAnalyzing(true);
      setProgress({ current: 0, total: 0, lastMove: '' });

      try {
        const result = await analyzeFullGame(rawInput, {
          depth,
          signal: controller.signal,
          onProgress: (current, total, lastMove) => {
            setProgress({ current, total, lastMove: lastMove || '' });
          },
        });
        if (controller.signal.aborted) return;

        const report = buildGameReport(result);
        setAnalysis(result);
        setCurrentPly(options?.jumpToPly ?? 0);
        if (options?.switchToReport !== false) {
          setSidebarTab('report');
        }

        if (options?.existingId) {
          setCurrentAnalysisId(options.existingId);
          setSavedAnalyses((prev) =>
            prev.map((item) =>
              item.id === options.existingId
                ? {
                    ...item,
                    whiteAcc: result.white.accuracy,
                    blackAcc: result.black.accuracy,
                    whiteBlunders: result.white.counts.blunder,
                    blackBlunders: result.black.counts.blunder,
                    whiteBrilliants: result.white.counts.brilliant,
                    blackBrilliants: result.black.counts.brilliant,
                    summaryHeadlineRu: report.headlineRu,
                    summaryOverviewRu: report.overviewRu,
                    analysisData: result,
                  }
                : item
            )
          );
        } else {
          const newId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
          const nowStr = new Date().toLocaleDateString('ru-RU');
          const record: SavedAnalysis = {
            id: newId,
            title: `${result.metadata.white} — ${result.metadata.black}`,
            rawInput,
            createdAt: nowStr,
            updatedAt: nowStr,
            userNote: '',
            whiteName: result.metadata.white,
            blackName: result.metadata.black,
            whiteAcc: result.white.accuracy,
            blackAcc: result.black.accuracy,
            whiteElo: result.white.estimatedElo,
            blackElo: result.black.estimatedElo,
            result: result.metadata.result,
            openingName: result.openingName,
            eco: result.eco,
            movesCount: result.moves.length,
            whiteBlunders: result.white.counts.blunder,
            blackBlunders: result.black.counts.blunder,
            whiteBrilliants: result.white.counts.brilliant,
            blackBrilliants: result.black.counts.brilliant,
            summaryHeadlineRu: report.headlineRu,
            summaryOverviewRu: report.overviewRu,
            moveComments: {},
            analysisData: result,
          };
          setCurrentAnalysisId(newId);
          setSavedAnalyses((prev) => {
            const filtered = prev.filter((item) => item.rawInput.trim() !== rawInput.trim());
            return [record, ...filtered].slice(0, 20);
          });
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        const msg = err instanceof Error ? err.message : 'Не удалось проанализировать партию.';
        setImportError(msg);
      } finally {
        if (!controller.signal.aborted) {
          setIsAnalyzing(false);
        }
      }
    },
    [defaultDepth]
  );

  // Boot with Carlsen vs Karjakin 2016 Tiebreak Game 4 analyzed automatically
  const bootedRef = useRef(false);
  useEffect(() => {
    if (bootedRef.current) return;
    bootedRef.current = true;
    const showcase = CURATED_GAMES[0];
    const existing = savedAnalyses.find((s) => s.rawInput.trim() === showcase.pgn.trim());
    void runAnalysis(showcase.pgn, 2, {
      existingId: existing?.id,
      switchToReport: true,
      jumpToPly: 0,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Request written AI grandmaster commentary for the current move (NO TTS!)
  const requestMoveCommentary = useCallback(async () => {
    if (!activeMove) return;
    const key = `${personaId}::${activeMove.fenAfter}::${activeMove.san}`;
    setCommentaryError(null);
    setLoadingCommentary(true);

    try {
      const res = await fetch('/api/commentary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personaId,
          moveNumber: activeMove.moveNumber,
          color: activeMove.color,
          san: activeMove.san,
          classificationLabel: CLASSIFICATION_META[activeMove.classification].labelRu,
          evalBefore: formatEval(activeMove.evalBefore, activeMove.mateBefore),
          evalAfter: formatEval(activeMove.evalAfter, activeMove.mateAfter),
          bestMoveSan: activeMove.bestMoveSan,
          bestLineSan: activeMove.bestLineSan,
          openingName: activeMove.openingName,
          fenAfter: activeMove.fenAfter,
          isCheckmate: activeMove.isCheckmate,
          isCheck: activeMove.isCheck,
          isCapture: activeMove.isCapture,
          isCastle: activeMove.isCastle,
          whitePlayer: analysis?.metadata.white,
          blackPlayer: analysis?.metadata.black,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Не удалось получить комментарий гроссмейстера.');
      }
      const commentary = data as AiCommentary;
      setCommentaryCache((prev) => ({ ...prev, [key]: commentary }));

      // Also save this comment right inside the archive entry!
      if (currentAnalysisId) {
        setSavedAnalyses((prev) =>
          prev.map((item) =>
            item.id === currentAnalysisId
              ? {
                  ...item,
                  updatedAt: new Date().toLocaleDateString('ru-RU'),
                  moveComments: {
                    ...item.moveComments,
                    [activeMove.ply]: commentary,
                  },
                }
              : item
          )
        );
      }
    } catch (err) {
      setCommentaryError(err instanceof Error ? err.message : 'Ошибка ИИ-комментатора.');
    } finally {
      setLoadingCommentary(false);
    }
  }, [activeMove, analysis, currentAnalysisId, personaId]);

  const updateAnalysisNote = useCallback((id: string, note: string) => {
    setSavedAnalyses((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, userNote: note, updatedAt: new Date().toLocaleDateString('ru-RU') }
          : item
      )
    );
  }, []);

  const deleteAnalysis = useCallback(
    (id: string) => {
      setSavedAnalyses((prev) => prev.filter((item) => item.id !== id));
      if (currentAnalysisId === id) setCurrentAnalysisId(null);
    },
    [currentAnalysisId]
  );

  // Navigate to a specific ply
  const goToPly = useCallback(
    (ply: number, options?: { silent?: boolean; keepAutoPlay?: boolean }) => {
      if (!analysis) return;
      const clamped = Math.max(0, Math.min(analysis.moves.length, ply));
      if (!options?.keepAutoPlay) {
        setIsAutoPlaying(false);
      }
      setExploreFen(null);
      setExploreLastMove(null);
      setExploreEval(null);
      setCommentaryError(null);
      setCurrentPly(clamped);

      if (clamped > 0 && !options?.silent) {
        playMoveSound(analysis.moves[clamped - 1]);
      }
    },
    [analysis, playMoveSound]
  );

  const currentPlyRef = useRef(currentPly);
  currentPlyRef.current = currentPly;

  // Smooth autoplay loop (no voice, gentle tempo so sliding animations shine)
  useEffect(() => {
    if (!isAutoPlaying || !analysis || analysis.moves.length === 0) return;
    const timer = setInterval(() => {
      const next = currentPlyRef.current + 1;
      if (next > analysis.moves.length) {
        setIsAutoPlaying(false);
        return;
      }
      goToPly(next, { keepAutoPlay: true });
    }, 1050);
    return () => clearInterval(timer);
  }, [isAutoPlaying, analysis, goToPly]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT' || importOpen || page !== 'analysis') return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToPly(currentPly - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToPly(currentPly + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'Home') {
        e.preventDefault();
        goToPly(0);
      } else if (e.key === 'ArrowDown' || e.key === 'End') {
        e.preventDefault();
        if (analysis) goToPly(analysis.moves.length);
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsAutoPlaying((prev) => !prev);
      } else if (e.key.toLowerCase() === 'f') {
        setFlipped((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [analysis, currentPly, goToPly, importOpen, page]);

  // Display board state
  const displayFen = useMemo(() => {
    if (exploreFen) return exploreFen;
    if (!analysis) return 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
    if (currentPly === 0) return analysis.metadata.initialFen;
    return analysis.moves[currentPly - 1]?.fenAfter || analysis.metadata.initialFen;
  }, [analysis, currentPly, exploreFen]);

  const displayEval = useMemo(() => {
    if (exploreFen && exploreEval) return { cp: exploreEval.cp, mate: exploreEval.mate };
    if (!analysis) return { cp: 0, mate: null };
    if (currentPly === 0) return { cp: analysis.startEval, mate: analysis.startMate };
    const m = analysis.moves[currentPly - 1];
    return { cp: m.evalAfter, mate: m.mateAfter };
  }, [analysis, currentPly, exploreFen, exploreEval]);

  const bestMoveArrow = useMemo(() => {
    if (exploreFen) {
      const uci = exploreEval?.bestUci;
      return uci && uci.length >= 4 ? { from: uci.slice(0, 2), to: uci.slice(2, 4) } : null;
    }
    if (!activeMove) return null;

    // Never show engine suggestion arrow on Theory (book), Best, Great, Brilliant, Excellent, Good, or Forced moves!
    const shouldSuggestBetter =
      activeMove.classification === 'inaccuracy' ||
      activeMove.classification === 'mistake' ||
      activeMove.classification === 'miss' ||
      activeMove.classification === 'blunder';

    if (!shouldSuggestBetter) return null;

    const uci = activeMove.bestMoveUci;
    if (!uci || uci.length < 4 || activeMove.uci === uci) return null;
    return { from: uci.slice(0, 2), to: uci.slice(2, 4) };
  }, [activeMove, exploreEval, exploreFen]);

  // Interactive exploration on the board
  const handleUserMove = useCallback(
    (from: string, to: string, promotion?: string) => {
      setIsAutoPlaying(false);
      const chess = new Chess(displayFen);
      const moved = chess.move({ from, to, promotion });
      if (!moved) return;

      const nextFen = chess.fen();
      setExploreFen(nextFen);
      setExploreLastMove({ from: moved.from, to: moved.to });

      if (soundEnabled) {
        if (chess.isCheckmate()) soundEngine.playCheckmate();
        else if (chess.inCheck()) soundEngine.playCheck();
        else if (moved.flags.includes('k') || moved.flags.includes('q')) soundEngine.playCastle();
        else if (moved.captured) soundEngine.playCapture();
        else soundEngine.playMove();
      }

      const res = analyzePosition(nextFen, { depth: 2, timeLimitMs: 80, maxNodes: 20000 });
      setExploreEval({ cp: res.scoreWhite, mate: res.mateWhite, bestUci: res.bestMoveUci });
    },
    [displayFen, soundEnabled]
  );

  const jumpToClassification = useCallback(
    (color: 'w' | 'b', cls: MoveClassification) => {
      if (!analysis) return;
      const found = analysis.moves.find((m) => m.color === color && m.classification === cls);
      if (found) goToPly(found.ply);
    },
    [analysis, goToPly]
  );

  const topPlayer = flipped
    ? { name: analysis?.metadata.white || 'Белые', elo: analysis?.metadata.whiteElo, isWhite: true }
    : { name: analysis?.metadata.black || 'Чёрные', elo: analysis?.metadata.blackElo, isWhite: false };

  const bottomPlayer = flipped
    ? { name: analysis?.metadata.black || 'Чёрные', elo: analysis?.metadata.blackElo, isWhite: false }
    : { name: analysis?.metadata.white || 'Белые', elo: analysis?.metadata.whiteElo, isWhite: true };

  const progressPct =
    progress.total > 0 ? Math.min(100, Math.round((progress.current / progress.total) * 100)) : 8;

  return (
    <div className="min-h-screen bg-[#302E2B] text-[#F1F1EE] flex flex-col">
      {/* Clean 3-Zone Header (only Brand, Analysis / Saved Analyses, Load PGN/FEN) */}
      <header className="h-14 px-4 sm:px-6 bg-[#262421] border-b border-white/8 flex items-center justify-between gap-8 shrink-0">
        <button
          type="button"
          onClick={() => setPage('analysis')}
          className="font-display text-lg font-extrabold tracking-tight text-[#F1F1EE] whitespace-nowrap shrink-0 cursor-pointer"
        >
          Гроссмейстер
        </button>

        <nav className="flex items-center gap-6 text-sm font-medium text-[#B9B7B1]">
          <button
            type="button"
            onClick={() => setPage('analysis')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              page === 'analysis' ? 'text-white font-semibold' : 'hover:text-white'
            }`}
          >
            Анализ
          </button>
          <button
            type="button"
            onClick={() => setPage('archive')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              page === 'archive' ? 'text-white font-semibold' : 'hover:text-white'
            }`}
          >
            Список анализов
          </button>
        </nav>

        <button
          type="button"
          onClick={() => {
            setImportError(null);
            setImportOpen(true);
          }}
          className="px-4 py-2 rounded-lg bg-[#81B64C] hover:bg-[#93C85C] text-[#17210D] font-display text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Загрузить PGN / FEN
        </button>
      </header>

      {/* PAGE: SAVED ANALYSES LIST */}
      {page === 'archive' ? (
        <main className="flex-1 w-full">
          <SavedAnalysesView
            items={savedAnalyses}
            onOpenAnalysis={(item) => {
              // Instant open from cache without re-running the engine!
              if (item.analysisData) {
                analyzeAbortRef.current?.abort();
                setIsAnalyzing(false);
                setIsAutoPlaying(false);
                setExploreFen(null);
                setExploreLastMove(null);
                setExploreEval(null);
                setCommentaryError(null);
                setAnalysis(item.analysisData);
                setCurrentAnalysisId(item.id);
                setCurrentPly(0);
                setSidebarTab('report');
                setPage('analysis');
                return;
              }
              void runAnalysis(item.rawInput, defaultDepth, {
                existingId: item.id,
                switchToReport: true,
                jumpToPly: 0,
              });
            }}
            onDeleteAnalysis={deleteAnalysis}
            onUpdateNote={updateAnalysisNote}
            onOpenImportModal={() => {
              setImportError(null);
              setImportOpen(true);
            }}
            onRunPreset={(pgn) => {
              void runAnalysis(pgn, defaultDepth, { switchToReport: true, jumpToPly: 0 });
            }}
          />
        </main>
      ) : (
        /* PAGE: ACTIVE CHESS.COM ANALYSIS STUDIO */
        <main className="flex-1 w-full max-w-[1380px] mx-auto px-3 sm:px-6 py-4 sm:py-6 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_420px] gap-5 items-start">
          {/* LEFT COLUMN: Board + Eval Bar + Player Bars + Controls */}
          <section className="flex flex-col items-center w-full">
            <div className="w-full max-w-[680px] flex flex-col gap-2">
              {/* Top Player Strip */}
              <div className="flex items-center justify-between px-1 min-h-[28px]">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-4 h-4 rounded-[3px] shrink-0 border ${
                      topPlayer.isWhite
                        ? 'bg-[#F1F1EE] border-black/40'
                        : 'bg-[#262421] border-white/30'
                    }`}
                  />
                  <span className="font-display font-bold text-sm text-[#F1F1EE] truncate">
                    {topPlayer.name}
                  </span>
                  {topPlayer.elo && (
                    <span className="font-mono text-xs text-[#9C9A94] tabular-nums">
                      ({topPlayer.elo})
                    </span>
                  )}
                </div>

                {liveSideOpenings && (topPlayer.isWhite || currentPly >= 2) && (
                  <div className="hidden sm:flex items-center gap-1.5 text-xs text-[#A8A6A0] truncate max-w-[56%]">
                    <BookOpen className="w-3.5 h-3.5 text-[#A88865] shrink-0" />
                    <span className="truncate">
                      {topPlayer.isWhite ? liveSideOpenings.white : liveSideOpenings.black}
                    </span>
                  </div>
                )}
              </div>

              {/* Eval Bar + Chessboard */}
              <div className="flex items-stretch gap-2 w-full">
                <div className="flex self-stretch">
                  <EvalBar evalCp={displayEval.cp} mate={displayEval.mate} flipped={flipped} />
                </div>
                <div className="flex-1 min-w-0">
                  <ChessBoard
                    fen={displayFen}
                    theme={boardTheme}
                    pieceStyle={pieceStyle}
                    flipped={flipped}
                    lastMove={
                      exploreFen
                        ? exploreLastMove
                        : activeMove
                          ? { from: activeMove.from, to: activeMove.to }
                          : null
                    }
                    classification={exploreFen ? null : activeMove?.classification || null}
                    bestMoveArrow={bestMoveArrow}
                    showBestMoveArrow={showBestMoveArrow}
                    showSpecialArrows={showSpecialArrows}
                    onUserMove={handleUserMove}
                  />
                </div>
              </div>

              {/* Bottom Player Strip */}
              <div className="flex items-center justify-between px-1 min-h-[28px]">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-4 h-4 rounded-[3px] shrink-0 border ${
                      bottomPlayer.isWhite
                        ? 'bg-[#F1F1EE] border-black/40'
                        : 'bg-[#262421] border-white/30'
                    }`}
                  />
                  <span className="font-display font-bold text-sm text-[#F1F1EE] truncate">
                    {bottomPlayer.name}
                  </span>
                  {bottomPlayer.elo && (
                    <span className="font-mono text-xs text-[#9C9A94] tabular-nums">
                      ({bottomPlayer.elo})
                    </span>
                  )}
                </div>

                {exploreFen ? (
                  <button
                    type="button"
                    onClick={() => {
                      setExploreFen(null);
                      setExploreLastMove(null);
                      setExploreEval(null);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#81B64C] hover:text-[#98CA63] cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Вернуться к партии
                  </button>
                ) : (
                  <div className="flex items-center gap-2 min-w-0 max-w-[58%]">
                    {liveSideOpenings && (bottomPlayer.isWhite || currentPly >= 2) && (
                      <span className="hidden sm:inline-flex items-center gap-1 text-xs text-[#A8A6A0] truncate">
                        <BookOpen className="w-3.5 h-3.5 text-[#A88865] shrink-0" />
                        <span className="truncate">
                          {bottomPlayer.isWhite ? liveSideOpenings.white : liveSideOpenings.black}
                        </span>
                      </span>
                    )}
                    <span className="text-[11px] text-[#8A8882] font-mono tabular-nums shrink-0">
                      {analysis ? `${currentPly}/${analysis.moves.length}` : ''}
                    </span>
                  </div>
                )}
              </div>

              {/* Playback & Board Utility Bar */}
              <div className="mt-1 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#262421] p-2 border border-white/8">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => goToPly(0)}
                    disabled={!analysis || currentPly === 0}
                    className="p-2.5 rounded-md bg-[#1F1E1B] hover:bg-[#34322E] text-[#EAEAE5] disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-not-allowed"
                    title="В начало (↑)"
                    aria-label="В начало партии"
                  >
                    <ChevronFirst className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => goToPly(currentPly - 1)}
                    disabled={!analysis || currentPly === 0}
                    className="p-2.5 rounded-md bg-[#1F1E1B] hover:bg-[#34322E] text-[#EAEAE5] disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-not-allowed"
                    title="Предыдущий ход (←)"
                    aria-label="Предыдущий ход"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAutoPlaying((prev) => !prev)}
                    disabled={!analysis || analysis.moves.length === 0}
                    className={`px-3.5 py-2.5 rounded-md font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed whitespace-nowrap ${
                      isAutoPlaying
                        ? 'bg-[#E58F2A] text-[#1F1604] hover:bg-[#F39F3A]'
                        : 'bg-[#81B64C] text-[#17210D] hover:bg-[#93C85C]'
                    }`}
                    title="Автопросмотр партии (Пробел)"
                  >
                    {isAutoPlaying ? (
                      <>
                        <Pause className="w-3.5 h-3.5 fill-current" />
                        Пауза
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" />
                        Автоплей
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => goToPly(currentPly + 1)}
                    disabled={!analysis || currentPly >= analysis.moves.length}
                    className="p-2.5 rounded-md bg-[#1F1E1B] hover:bg-[#34322E] text-[#EAEAE5] disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-not-allowed"
                    title="Следующий ход (→)"
                    aria-label="Следующий ход"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => analysis && goToPly(analysis.moves.length)}
                    disabled={!analysis || currentPly >= analysis.moves.length}
                    className="p-2.5 rounded-md bg-[#1F1E1B] hover:bg-[#34322E] text-[#EAEAE5] disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-not-allowed"
                    title="В конец (↓)"
                    aria-label="В конец партии"
                  >
                    <ChevronLast className="w-4 h-4" />
                  </button>
                </div>

                {/* Right Board Controls: Flip, Best Arrow, Move Sounds, Style Picker (Board + Pieces) */}
                <div className="flex items-center gap-1 relative" ref={stylePickerRef}>
                  <button
                    type="button"
                    onClick={() => setFlipped((f) => !f)}
                    className="p-2.5 rounded-md bg-[#1F1E1B] hover:bg-[#34322E] text-[#B9B7B1] hover:text-white transition-colors cursor-pointer"
                    title="Перевернуть доску (F)"
                    aria-label="Перевернуть доску"
                  >
                    <FlipVertical2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowBestMoveArrow((v) => !v)}
                    className={`p-2.5 rounded-md transition-colors cursor-pointer ${
                      showBestMoveArrow
                        ? 'bg-[#81B64C]/22 text-[#9AD164]'
                        : 'bg-[#1F1E1B] text-[#8A8882] hover:text-white'
                    }`}
                    title="Стрелка лучшего хода при неточностях, ошибках и зевках"
                    aria-label="Стрелка лучшего хода"
                  >
                    <Crosshair className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSpecialArrows((v) => !v)}
                    className={`p-2.5 rounded-md transition-colors cursor-pointer ${
                      showSpecialArrows
                        ? 'bg-[#26C2A3]/22 text-[#26C2A3]'
                        : 'bg-[#1F1E1B] text-[#8A8882] hover:text-white'
                    }`}
                    title="Особая стрелка для бриллиантовых (!!) и великолепных (!) ходов"
                    aria-label="Особые стрелки"
                  >
                    <Sparkles className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSoundEnabled((s) => !s)}
                    className={`p-2.5 rounded-md transition-colors cursor-pointer ${
                      soundEnabled
                        ? 'bg-[#1F1E1B] text-[#EAEAE5] hover:bg-[#34322E]'
                        : 'bg-[#1F1E1B] text-[#6E6C67] hover:text-white'
                    }`}
                    title="Звуки фигур"
                    aria-label="Звуки фигур"
                  >
                    {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowStylePicker((v) => !v)}
                    className={`px-2.5 py-2 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                      showStylePicker
                        ? 'bg-[#81B64C]/22 text-[#9AD164]'
                        : 'bg-[#1F1E1B] text-[#B9B7B1] hover:text-white hover:bg-[#34322E]'
                    }`}
                    title="Стиль фигур и тема доски"
                  >
                    <Palette className="w-4 h-4" />
                    Стиль
                  </button>

                  {showStylePicker && (
                    <div className="absolute right-0 bottom-12 z-40 p-3 rounded-xl bg-[#262421] border border-white/12 shadow-[0_18px_40px_rgba(0,0,0,0.65)] w-[252px] flex flex-col gap-3">
                      {/* Piece Styles */}
                      <div>
                        <div className="text-[11px] font-semibold text-[#9C9A94] mb-1.5 px-1">
                          Стиль фигур
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {PIECE_STYLES.map((s) => (
                            <button
                              key={s.id}
                              type="button"
                              onClick={() => setPieceStyle(s.id)}
                              className={`flex items-center gap-2 p-2 rounded-lg text-left transition-colors cursor-pointer border ${
                                s.id === pieceStyle
                                  ? 'bg-[#302E2B] border-[#81B64C]/70 text-white'
                                  : 'bg-[#1F1E1B] border-transparent text-[#C2C0BA] hover:bg-[#2C2A27]'
                              }`}
                            >
                              <div className="w-7 h-7 shrink-0">
                                <ChessPiece color="w" type="n" style={s.id} />
                              </div>
                              <div className="min-w-0">
                                <div className="text-[11px] font-bold truncate leading-tight">
                                  {s.nameRu.split(' ')[0]}
                                </div>
                                <div className="text-[9.5px] text-[#8A8882] truncate">
                                  {s.id === 'neo' ? 'Chess.com' : s.subtitleRu.split(' ')[0]}
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Board Themes */}
                      <div className="pt-2 border-t border-white/8">
                        <div className="text-[11px] font-semibold text-[#9C9A94] mb-1.5 px-1">
                          Тема доски
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {BOARD_THEMES.map((t) => (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => setBoardThemeId(t.id)}
                              className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors border ${
                                t.id === boardThemeId
                                  ? 'bg-[#302E2B] border-[#81B64C]/70 text-white'
                                  : 'bg-[#1F1E1B] border-transparent text-[#C8C6C0] hover:bg-[#2C2A27]'
                              }`}
                            >
                              <span className="flex w-5 h-5 rounded-[3px] overflow-hidden border border-black/30 shrink-0">
                                <span className="w-1/2 h-full" style={{ backgroundColor: t.light }} />
                                <span className="w-1/2 h-full" style={{ backgroundColor: t.dark }} />
                              </span>
                              <span className="truncate text-[11px]">{t.nameRu}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* RIGHT COLUMN: Coach Card, Eval Graph, Tabs (Итоги | Обзор | Ходы) */}
          <aside className="w-full flex flex-col gap-4">
            {/* Live Analysis Progress */}
            {isAnalyzing && (
              <div className="rounded-lg bg-[#262421] p-4 border border-[#81B64C]/40">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#F1F1EE] mb-2">
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 text-[#81B64C] animate-spin" />
                    Разбор партии движком...
                  </span>
                  <span className="font-mono text-[#9AD164] tabular-nums">
                    {progress.total > 0 ? `${progress.current}/${progress.total} (${progressPct}%)` : '...'}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#1F1E1B] overflow-hidden">
                  <div
                    className="h-full bg-[#81B64C] transition-[width] duration-150"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}

            {/* Written Grandmaster Coach Card */}
            <CoachCard
              persona={persona}
              onSelectPersona={(id) => {
                setCommentaryError(null);
                setPersonaId(id);
              }}
              move={activeMove}
              aiCommentary={activeAiCommentary}
              loadingCommentary={loadingCommentary}
              onRequestCommentary={() => void requestMoveCommentary()}
              errorMessage={commentaryError}
              openingName={activeMove?.openingName}
              openingEco={activeMove?.eco}
              prevOpeningName={prevMove?.openingName}
              isEndOfGame={Boolean(
                analysis &&
                  analysis.moves.length > 0 &&
                  currentPly === analysis.moves.length &&
                  !exploreFen
              )}
              gameReport={gameReport}
              onOpenReportTab={() => setSidebarTab('report')}
            />

            {/* Interactive Evaluation Graph */}
            {analysis && analysis.moves.length > 0 && (
              <div className="rounded-lg bg-[#262421] p-3 border border-white/8">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-[#B9B7B1]">График перевеса</span>
                  <span className="font-mono text-[#8A8882] tabular-nums">
                    {formatEval(displayEval.cp, displayEval.mate)}
                    {analysis.metadata.result ? ` · ${analysis.metadata.result}` : ''}
                  </span>
                </div>
                <EvalGraph
                  startEval={analysis.startEval}
                  startMate={analysis.startMate}
                  moves={analysis.moves}
                  currentPly={currentPly}
                  onSelectPly={(p) => goToPly(p)}
                />
              </div>
            )}

            {/* Analysis Tabs: Итоги и советы | Точность | Ходы */}
            <div className="rounded-lg bg-[#262421] border border-white/8 overflow-hidden">
              <div className="grid grid-cols-3 p-1 bg-[#1F1E1B] border-b border-white/6 gap-1">
                {(
                  [
                    { id: 'report', label: 'Итоги' },
                    { id: 'review', label: 'Точность' },
                    { id: 'moves', label: 'Ходы' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSidebarTab(tab.id)}
                    className={`py-2 px-2 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      sidebarTab === tab.id
                        ? 'bg-[#302E2B] text-white'
                        : 'text-[#9C9A94] hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="p-3 max-h-[540px] overflow-y-auto chess-scroll">
                {sidebarTab === 'report' && analysis && gameReport && (
                  <GameReportPanel
                    report={gameReport}
                    whiteName={analysis.metadata.white}
                    blackName={analysis.metadata.black}
                    whiteOpening={sideOpenings?.white}
                    blackOpening={sideOpenings?.black}
                    onJumpToPly={(p) => goToPly(p)}
                    userNote={currentSavedRecord?.userNote || ''}
                    onSaveUserNote={(note) => {
                      if (currentAnalysisId) {
                        updateAnalysisNote(currentAnalysisId, note);
                      }
                    }}
                  />
                )}

                {sidebarTab === 'review' && analysis && (
                  <ReviewSummary
                    analysis={analysis}
                    whiteOpening={sideOpenings?.white}
                    blackOpening={sideOpenings?.black}
                    onJumpToClassification={jumpToClassification}
                  />
                )}

                {sidebarTab === 'moves' && analysis && (
                  <MoveListPanel
                    moves={analysis.moves}
                    currentPly={currentPly}
                    onSelectPly={(p) => goToPly(p)}
                  />
                )}

                {!analysis && !isAnalyzing && (
                  <div className="p-6 text-center text-xs text-[#9C9A94]">
                    Нажмите «Загрузить PGN / FEN», чтобы начать разбор.
                  </div>
                )}
              </div>
            </div>
          </aside>
        </main>
      )}

      {/* PGN / FEN Import Modal */}
      <GameImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onLoadInput={(raw, depth) => {
          void runAnalysis(raw, depth, { switchToReport: true, jumpToPly: 0 });
        }}
        defaultDepth={defaultDepth}
        error={importError}
      />
    </div>
  );
}
