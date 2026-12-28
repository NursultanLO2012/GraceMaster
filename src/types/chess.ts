export type MoveClassification =
  | 'brilliant'
  | 'great'
  | 'best'
  | 'excellent'
  | 'good'
  | 'book'
  | 'inaccuracy'
  | 'mistake'
  | 'miss'
  | 'blunder'
  | 'forced';

export interface ClassificationMeta {
  id: MoveClassification;
  labelRu: string;
  shortLabelRu: string;
  symbol: string;
  color: string;
  textColor: string;
  bgSoft: string;
  descriptionRu: string;
}

export const CLASSIFICATION_META: Record<MoveClassification, ClassificationMeta> = {
  brilliant: {
    id: 'brilliant',
    labelRu: 'Бриллиант',
    shortLabelRu: 'Бриллиант',
    symbol: '!!',
    color: '#26C2A3',
    textColor: '#0A2520',
    bgSoft: 'rgba(38, 194, 163, 0.14)',
    descriptionRu: 'Гениальная жертва или решающий неочевидный ход',
  },
  great: {
    id: 'great',
    labelRu: 'Великолепный ход',
    shortLabelRu: 'Великолепно',
    symbol: '!',
    color: '#5C8BB0',
    textColor: '#FFFFFF',
    bgSoft: 'rgba(92, 139, 176, 0.16)',
    descriptionRu: 'Сильнейший ход, меняющий ход партии',
  },
  best: {
    id: 'best',
    labelRu: 'Лучший ход',
    shortLabelRu: 'Лучший',
    symbol: '★',
    color: '#81B64C',
    textColor: '#FFFFFF',
    bgSoft: 'rgba(129, 182, 76, 0.16)',
    descriptionRu: 'Самое точное продолжение по оценке движка',
  },
  excellent: {
    id: 'excellent',
    labelRu: 'Отличный ход',
    shortLabelRu: 'Отлично',
    symbol: '▲',
    color: '#96BC4B',
    textColor: '#FFFFFF',
    bgSoft: 'rgba(150, 188, 75, 0.14)',
    descriptionRu: 'Почти не уступает первой линии движка',
  },
  good: {
    id: 'good',
    labelRu: 'Хороший ход',
    shortLabelRu: 'Хорошо',
    symbol: '✓',
    color: '#95B776',
    textColor: '#192213',
    bgSoft: 'rgba(149, 183, 118, 0.14)',
    descriptionRu: 'Надёжный, добротный позиционный ход',
  },
  book: {
    id: 'book',
    labelRu: 'Теория',
    shortLabelRu: 'Теория',
    symbol: 'Б',
    color: '#A88865',
    textColor: '#FFFFFF',
    bgSoft: 'rgba(168, 136, 101, 0.16)',
    descriptionRu: 'Известный дебютный теоретический ход',
  },
  forced: {
    id: 'forced',
    labelRu: 'Вынужденный ход',
    shortLabelRu: 'Вынужденно',
    symbol: '□',
    color: '#96AF8B',
    textColor: '#1B2219',
    bgSoft: 'rgba(150, 175, 139, 0.14)',
    descriptionRu: 'Единственный допустимый ответ в позиции',
  },
  inaccuracy: {
    id: 'inaccuracy',
    labelRu: 'Неточность',
    shortLabelRu: 'Неточность',
    symbol: '?!',
    color: '#F7C631',
    textColor: '#2B2200',
    bgSoft: 'rgba(247, 198, 49, 0.15)',
    descriptionRu: 'Небольшая потеря преимущества',
  },
  mistake: {
    id: 'mistake',
    labelRu: 'Ошибка',
    shortLabelRu: 'Ошибка',
    symbol: '?',
    color: '#E58F2A',
    textColor: '#FFFFFF',
    bgSoft: 'rgba(229, 143, 42, 0.16)',
    descriptionRu: 'Серьёзное ухудшение позиции',
  },
  miss: {
    id: 'miss',
    labelRu: 'Упущенный шанс',
    shortLabelRu: 'Упущено',
    symbol: '×',
    color: '#CA3431',
    textColor: '#FFFFFF',
    bgSoft: 'rgba(202, 52, 49, 0.16)',
    descriptionRu: 'Упущена тактическая возможность или выигрыш',
  },
  blunder: {
    id: 'blunder',
    labelRu: 'Зевок',
    shortLabelRu: 'Зевок',
    symbol: '??',
    color: '#FA412D',
    textColor: '#FFFFFF',
    bgSoft: 'rgba(250, 65, 45, 0.18)',
    descriptionRu: 'Грубая ошибка, отдающая материал или партию',
  },
};

export type CommentatorId = 'magnus' | 'kasparov' | 'tal' | 'polgar';

export interface CommentatorPersona {
  id: CommentatorId;
  nameRu: string;
  titleRu: string;
  styleTagRu: string;
  avatarUrl: string;
  accentColor: string;
  sampleLineRu: string;
}

export const COMMENTATORS: CommentatorPersona[] = [
  {
    id: 'magnus',
    nameRu: 'Магнус Карлсен',
    titleRu: '16-й чемпион мира',
    styleTagRu: 'Хладнокровная точность и тонкая ирония',
    avatarUrl: '/src/assets/images/coach_nordic_master_1798470756976.jpg',
    accentColor: '#5C8BB0',
    sampleLineRu: 'Хм, любопытно. Позиция просит простого и безжалостного усиления.',
  },
  {
    id: 'kasparov',
    nameRu: 'Гарри Каспаров',
    titleRu: '13-й чемпион мира',
    styleTagRu: 'Огненный напор и глубокий расчёт',
    avatarUrl: '/src/assets/images/coach_tactical_titan_1798470757553.jpg',
    accentColor: '#E58F2A',
    sampleLineRu: 'Это взрыв в центре! Здесь нельзя медлить ни секунды — инициатива решает всё!',
  },
  {
    id: 'tal',
    nameRu: 'Михаил Таль',
    titleRu: '8-й чемпион мира',
    styleTagRu: 'Романтика жертв и волшебные метафоры',
    avatarUrl: '/src/assets/images/coach_magician_riga_1798470757341.jpg',
    accentColor: '#26C2A3',
    sampleLineRu: 'Выведите фигуры в тёмный лес — и пусть соперник сам ищет из него дорогу.',
  },
  {
    id: 'polgar',
    nameRu: 'Юдит Полгар',
    titleRu: 'Легенда шахматной тактики',
    styleTagRu: 'Ясный разбор и острая тактика',
    avatarUrl: '/src/assets/images/coach_tactical_queen_1798470757315.jpg',
    accentColor: '#81B64C',
    sampleLineRu: 'Обратите внимание на слабое поле перед королём — вся тактика строится вокруг него.',
  },
];

export type PieceStyleId = 'neo' | 'classic' | 'alpha' | 'wood';

export interface PieceStyleMeta {
  id: PieceStyleId;
  nameRu: string;
  subtitleRu: string;
}

export const PIECE_STYLES: PieceStyleMeta[] = [
  { id: 'neo', nameRu: 'Neo (Chess.com)', subtitleRu: 'Современные мягкие' },
  { id: 'classic', nameRu: 'Классика', subtitleRu: 'Традиционные линии' },
  { id: 'alpha', nameRu: 'Альфа', subtitleRu: 'Турнирная геометрия' },
  { id: 'wood', nameRu: 'Дерево', subtitleRu: 'Слоновая кость и эбен' },
];

export type BoardThemeId = 'classic' | 'walnut' | 'tournament' | 'slate';

export interface BoardTheme {
  id: BoardThemeId;
  nameRu: string;
  light: string;
  dark: string;
  highlightLight: string;
  highlightDark: string;
  coordLight: string;
  coordDark: string;
}

export const BOARD_THEMES: BoardTheme[] = [
  {
    id: 'classic',
    nameRu: 'Классический',
    light: '#EBECD0',
    dark: '#779556',
    highlightLight: '#F5F682',
    highlightDark: '#B9CA43',
    coordLight: '#779556',
    coordDark: '#EBECD0',
  },
  {
    id: 'walnut',
    nameRu: 'Орех',
    light: '#F0D9B5',
    dark: '#B58863',
    highlightLight: '#F7EC74',
    highlightDark: '#DAC34B',
    coordLight: '#B58863',
    coordDark: '#F0D9B5',
  },
  {
    id: 'tournament',
    nameRu: 'Турнирный',
    light: '#DEE3E6',
    dark: '#708CA4',
    highlightLight: '#FFF587',
    highlightDark: '#A8B84E',
    coordLight: '#708CA4',
    coordDark: '#DEE3E6',
  },
  {
    id: 'slate',
    nameRu: 'Сланец',
    light: '#CBD0D6',
    dark: '#59636E',
    highlightLight: '#F0E587',
    highlightDark: '#9CA858',
    coordLight: '#59636E',
    coordDark: '#CBD0D6',
  },
];

export interface AnalyzedMove {
  ply: number; // 1-based half-move index
  moveNumber: number;
  color: 'w' | 'b';
  san: string;
  uci: string;
  from: string;
  to: string;
  piece: string;
  captured?: string;
  promotion?: string;
  fenBefore: string;
  fenAfter: string;
  /** Centipawn score from White's perspective AFTER the move */
  evalAfter: number;
  /** Centipawn score from White's perspective BEFORE the move */
  evalBefore: number;
  /** Mate in N moves from White's perspective (positive = White mates, negative = Black mates) */
  mateAfter: number | null;
  mateBefore: number | null;
  /** Win probability for the moving side (0..100) before/after */
  winProbBefore: number;
  winProbAfter: number;
  winProbLoss: number;
  /** Move accuracy score (0..100) */
  accuracy: number;
  classification: MoveClassification;
  bestMoveUci: string | null;
  bestMoveSan: string | null;
  bestLineSan: string[];
  openingName?: string;
  eco?: string;
  isCheck: boolean;
  isCheckmate: boolean;
  isCapture: boolean;
  isCastle: boolean;
  quickSummaryRu: string;
  /** Specific chess explanation of WHY the move got this classification (hanging piece, missed mate, eval drop, threat, etc.) */
  reasonRu?: string;
  /** Opponent's strongest threat/reply after this move */
  opponentThreatSan?: string | null;
}

export interface GameMetadata {
  white: string;
  black: string;
  whiteElo?: string;
  blackElo?: string;
  event?: string;
  site?: string;
  date?: string;
  result?: string;
  openingName?: string;
  eco?: string;
  initialFen: string;
}

export interface SideSummary {
  accuracy: number;
  estimatedElo: number;
  counts: Record<MoveClassification, number>;
}

export interface AnalysisResult {
  metadata: GameMetadata;
  moves: AnalyzedMove[];
  startEval: number;
  startMate: number | null;
  white: SideSummary;
  black: SideSummary;
  openingName?: string;
  eco?: string;
}

export interface PhaseAccuracy {
  phaseRu: string;
  whiteAcc: number | null;
  blackAcc: number | null;
  movesCount: number;
}

export interface KeyMoment {
  ply: number;
  moveNumber: number;
  color: 'w' | 'b';
  san: string;
  classification: MoveClassification;
  evalBeforeStr: string;
  evalAfterStr: string;
  winProbLoss: number;
  bestMoveSan: string | null;
  noteRu: string;
}

export interface GameReport {
  headlineRu: string;
  overviewRu: string;
  turningPoint: KeyMoment | null;
  criticalErrors: KeyMoment[];
  highlights: KeyMoment[];
  phases: PhaseAccuracy[];
  whiteImprovementsRu: string[];
  blackImprovementsRu: string[];
}

export interface AiCommentary {
  headline: string;
  commentary: string;
  verdict: string;
  tacticalTip: string;
}

export interface SavedAnalysis {
  id: string;
  title: string;
  rawInput: string;
  createdAt: string;
  updatedAt: string;
  userNote: string;
  whiteName: string;
  blackName: string;
  whiteAcc: number;
  blackAcc: number;
  whiteElo: number;
  blackElo: number;
  result?: string;
  openingName?: string;
  eco?: string;
  movesCount: number;
  whiteBlunders: number;
  blackBlunders: number;
  whiteBrilliants: number;
  blackBrilliants: number;
  summaryHeadlineRu: string;
  summaryOverviewRu: string;
  /** Saved grandmaster move comments keyed by ply -> AiCommentary */
  moveComments: Record<number, AiCommentary>;
  /** Cached complete analysis result so opening from the archive is instant (0ms, no re-analysis!) */
  analysisData?: AnalysisResult;
}

export interface BoardArrow {
  from: string;
  to: string;
  color: string;
  opacity?: number;
}
