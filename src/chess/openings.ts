import type { CommentatorId } from '../types/chess';

export interface OpeningEntry {
  eco: string;
  name: string;
  moves: string; // space-separated SAN prefix
}

// Expanded opening book with Russian names and ECO codes (handles major lines & transpositions)
export const OPENING_BOOK: OpeningEntry[] = [
  // Open Games (1. e4 e5)
  { eco: 'C20', name: 'Дебют королевской пешки', moves: 'e4 e5' },
  { eco: 'C40', name: 'Дебют королевского коня', moves: 'e4 e5 Nf3' },
  { eco: 'C44', name: 'Шотландская партия', moves: 'e4 e5 Nf3 Nc6 d4' },
  { eco: 'C45', name: 'Шотландская партия: главный вариант', moves: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4' },
  { eco: 'C45', name: 'Шотландская партия: вариант Шмидта', moves: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6' },
  { eco: 'C45', name: 'Шотландская партия: вариант с 4...Bc5', moves: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5' },
  { eco: 'C46', name: 'Дебют трёх коней', moves: 'e4 e5 Nf3 Nc6 Nc3' },
  { eco: 'C47', name: 'Дебют четырёх коней', moves: 'e4 e5 Nf3 Nc6 Nc3 Nf6' },
  { eco: 'C48', name: 'Дебют четырёх коней: испанский вариант', moves: 'e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5' },
  { eco: 'C50', name: 'Итальянская партия', moves: 'e4 e5 Nf3 Nc6 Bc4' },
  { eco: 'C50', name: 'Итальянская партия: Джиоко Пьяно', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5' },
  { eco: 'C53', name: 'Итальянская партия: тишайшая игра', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3' },
  { eco: 'C54', name: 'Итальянская партия: классический вариант', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3' },
  { eco: 'C54', name: 'Итальянская партия: атака в центре', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+' },
  { eco: 'C54', name: 'Итальянская партия: гамбит с 7.Bd2', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Bd2' },
  { eco: 'C51', name: 'Гамбит Эванса', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4' },
  { eco: 'C55', name: 'Защита двух коней', moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6' },
  { eco: 'C57', name: 'Атака Фегателло (Жареная печень)', moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7' },
  { eco: 'C58', name: 'Защита двух коней: вариант Польрио', moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5' },
  { eco: 'C60', name: 'Испанская партия (Руй Лопес)', moves: 'e4 e5 Nf3 Nc6 Bb5' },
  { eco: 'C65', name: 'Испанская партия: берлинская защита', moves: 'e4 e5 Nf3 Nc6 Bb5 Nf6' },
  { eco: 'C67', name: 'Испанская партия: берлинский эндшпиль', moves: 'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8' },
  { eco: 'C70', name: 'Испанская партия: защита Морфи', moves: 'e4 e5 Nf3 Nc6 Bb5 a6' },
  { eco: 'C78', name: 'Испанская партия: вариант Морфи', moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O' },
  { eco: 'C84', name: 'Испанская партия: закрытый вариант', moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7' },
  { eco: 'C88', name: 'Испанская партия: главный вариант', moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6' },
  { eco: 'C89', name: 'Испанская партия: контратака Маршалла', moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5' },
  { eco: 'C42', name: 'Русская партия (защита Петрова)', moves: 'e4 e5 Nf3 Nf6' },
  { eco: 'C42', name: 'Русская партия: классика', moves: 'e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5' },
  { eco: 'C41', name: 'Защита Филидора', moves: 'e4 e5 Nf3 d6 d4' },
  { eco: 'C30', name: 'Королевский гамбит', moves: 'e4 e5 f4' },
  { eco: 'C33', name: 'Королевский гамбит: гамбит слона', moves: 'e4 e5 f4 exf4 Bc4' },
  { eco: 'C34', name: 'Королевский гамбит: гамбит коня', moves: 'e4 e5 f4 exf4 Nf3' },
  { eco: 'C39', name: 'Королевский гамбит: гамбит Кизерицкого', moves: 'e4 e5 f4 exf4 Nf3 g5 h4 g4 Ne5' },
  { eco: 'C37', name: 'Королевский гамбит: гамбит Муцио', moves: 'e4 e5 f4 exf4 Nf3 g5 Bc4 g4 O-O' },
  { eco: 'C25', name: 'Венская партия', moves: 'e4 e5 Nc3' },
  { eco: 'C23', name: 'Дебют слона', moves: 'e4 e5 Bc4' },
  { eco: 'C24', name: 'Дебют слона: берлинская защита', moves: 'e4 e5 Bc4 Nf6' },

  // Sicilian Defense
  { eco: 'B20', name: 'Сицилианская защита', moves: 'e4 c5' },
  { eco: 'B21', name: 'Сицилианская защита: гамбит Смит-Морра', moves: 'e4 c5 d4 cxd4 c3' },
  { eco: 'B22', name: 'Сицилианская защита: вариант Алапина', moves: 'e4 c5 c3' },
  { eco: 'B23', name: 'Сицилианская защита: закрытый вариант', moves: 'e4 c5 Nc3' },
  { eco: 'B27', name: 'Сицилианская защита: открытый вариант', moves: 'e4 c5 Nf3' },
  { eco: 'B30', name: 'Сицилианская защита: вариант Россолимо', moves: 'e4 c5 Nf3 Nc6 Bb5' },
  { eco: 'B32', name: 'Сицилианская защита: открытая с 2...Nc6', moves: 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4' },
  { eco: 'B33', name: 'Сицилианская защита: челябинский вариант', moves: 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5' },
  { eco: 'B40', name: 'Сицилианская защита: вариант Кана / Паульсена', moves: 'e4 c5 Nf3 e6' },
  { eco: 'B44', name: 'Сицилианская защита: вариант Тайманова', moves: 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6' },
  { eco: 'B50', name: 'Сицилианская защита: вариант с 2...d6', moves: 'e4 c5 Nf3 d6' },
  { eco: 'B54', name: 'Сицилианская защита: система Принса / Мароци', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 f3 e5' },
  { eco: 'B54', name: 'Сицилианская защита: система Мароци (Карлсен)', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 f3 e5 Nb3 Be7 c4' },
  { eco: 'B56', name: 'Сицилианская защита: классический вариант', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3' },
  { eco: 'B70', name: 'Сицилианская защита: вариант дракона', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6' },
  { eco: 'B76', name: 'Сицилианская защита: дракон, югославская атака', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6' },
  { eco: 'B80', name: 'Сицилианская защита: схевенингенский вариант', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6' },
  { eco: 'B90', name: 'Сицилианская защита: вариант Найдорфа', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6' },
  { eco: 'B92', name: 'Сицилианская защита: Найдорф, 6. Be2', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2 e5' },
  { eco: 'B96', name: 'Сицилианская защита: Найдорф, 6. Bg5', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 e6 f4' },

  // Caro-Kann
  { eco: 'B10', name: 'Защита Каро-Канн', moves: 'e4 c6' },
  { eco: 'B12', name: 'Защита Каро-Канн: закрытый вариант', moves: 'e4 c6 d4 d5 e5' },
  { eco: 'B12', name: 'Защита Каро-Канн: вариант Шорта', moves: 'e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2' },
  { eco: 'B13', name: 'Защита Каро-Канн: разменный вариант', moves: 'e4 c6 d4 d5 exd5 cxd5' },
  { eco: 'B14', name: 'Защита Каро-Канн: атака Панова', moves: 'e4 c6 d4 d5 exd5 cxd5 c4' },
  { eco: 'B15', name: 'Защита Каро-Канн: вариант Тартаковера', moves: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6' },
  { eco: 'B18', name: 'Защита Каро-Канн: классический вариант', moves: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5' },
  { eco: 'B17', name: 'Защита Каро-Канн: вариант Смыслова', moves: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7' },

  // French Defense
  { eco: 'C00', name: 'Французская защита', moves: 'e4 e6' },
  { eco: 'C01', name: 'Французская защита: разменный вариант', moves: 'e4 e6 d4 d5 exd5 exd5' },
  { eco: 'C02', name: 'Французская защита: закрытый вариант', moves: 'e4 e6 d4 d5 e5 c5 c3' },
  { eco: 'C03', name: 'Французская защита: вариант Тарраша', moves: 'e4 e6 d4 d5 Nd2' },
  { eco: 'C11', name: 'Французская защита: классический вариант', moves: 'e4 e6 d4 d5 Nc3 Nf6' },
  { eco: 'C15', name: 'Французская защита: вариант Винавера', moves: 'e4 e6 d4 d5 Nc3 Bb4' },
  { eco: 'C18', name: 'Французская защита: Винавер, главный вариант', moves: 'e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3' },

  // Other 1. e4 defenses
  { eco: 'B01', name: 'Скандинавская защита', moves: 'e4 d5' },
  { eco: 'B01', name: 'Скандинавская защита: главный вариант', moves: 'e4 d5 exd5 Qxd5 Nc3 Qa5' },
  { eco: 'B02', name: 'Защита Алехина', moves: 'e4 Nf6' },
  { eco: 'B06', name: 'Современная защита', moves: 'e4 g6' },
  { eco: 'B07', name: 'Защита Пирца-Уфимцева', moves: 'e4 d6 d4 Nf6 Nc3 g6' },
  { eco: 'B08', name: 'Защита Пирца-Уфимцева: классика', moves: 'e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7' },
  { eco: 'B09', name: 'Защита Пирца-Уфимцева: австрийская атака', moves: 'e4 d6 d4 Nf6 Nc3 g6 f4' },
  { eco: 'B07', name: 'Защита Пирца-Уфимцева: система 150', moves: 'e4 d6 d4 Nf6 Nc3 g6 Be3 Bg7 Qd2 c6 f3' },
  { eco: 'B00', name: 'Дебют королевской пешки', moves: 'e4' },

  // 1. d4 Games
  { eco: 'D00', name: 'Дебют ферзевых пешек', moves: 'd4 d5' },
  { eco: 'D02', name: 'Лондонская система', moves: 'd4 d5 Bf4' },
  { eco: 'D02', name: 'Лондонская система', moves: 'd4 d5 Nf3 Nf6 Bf4' },
  { eco: 'D02', name: 'Лондонская система', moves: 'd4 Nf6 Nf3 d5 Bf4' },
  { eco: 'D06', name: 'Ферзевый гамбит', moves: 'd4 d5 c4' },
  { eco: 'D10', name: 'Славянская защита', moves: 'd4 d5 c4 c6' },
  { eco: 'D15', name: 'Славянская защита: главный вариант', moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3' },
  { eco: 'D20', name: 'Принятый ферзевый гамбит', moves: 'd4 d5 c4 dxc4' },
  { eco: 'D30', name: 'Отказанный ферзевый гамбит', moves: 'd4 d5 c4 e6' },
  { eco: 'D37', name: 'Отказанный ферзевый гамбит: классика', moves: 'd4 d5 c4 e6 Nc3 Nf6 Nf3' },
  { eco: 'D43', name: 'Полуславянская защита', moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 e6' },
  { eco: 'D80', name: 'Защита Грюнфельда', moves: 'd4 Nf6 c4 g6 Nc3 d5' },
  { eco: 'D85', name: 'Защита Грюнфельда: разменный вариант', moves: 'd4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7' },
  { eco: 'D90', name: 'Защита Грюнфельда: русский вариант', moves: 'Nf3 Nf6 c4 g6 Nc3 Bg7 d4 O-O Bf4 d5' },
  { eco: 'D90', name: 'Защита Грюнфельда: классическая система', moves: 'Nf3 Nf6 c4 g6 Nc3 Bg7 d4 O-O Bf4 d5 Qb3 dxc4 Qxc4' },
  { eco: 'E00', name: 'Каталонское начало', moves: 'd4 Nf6 c4 e6 g3' },
  { eco: 'E04', name: 'Каталонское начало: открытый вариант', moves: 'd4 Nf6 c4 e6 g3 d5 Bg2 dxc4' },
  { eco: 'E20', name: 'Защита Нимцовича', moves: 'd4 Nf6 c4 e6 Nc3 Bb4' },
  { eco: 'E12', name: 'Новоиндийская защита', moves: 'd4 Nf6 c4 e6 Nf3 b6' },
  { eco: 'E60', name: 'Староиндийская защита', moves: 'd4 Nf6 c4 g6 Nc3 Bg7' },
  { eco: 'E97', name: 'Староиндийская защита: Мар-дель-Плата', moves: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6' },
  { eco: 'A45', name: 'Индийская защита', moves: 'd4 Nf6' },
  { eco: 'A80', name: 'Голландская защита', moves: 'd4 f5' },
  { eco: 'A43', name: 'Старый Бенони', moves: 'd4 c5' },
  { eco: 'A40', name: 'Дебют ферзевой пешки', moves: 'd4' },

  // Flank Openings
  { eco: 'A10', name: 'Английское начало', moves: 'c4' },
  { eco: 'A15', name: 'Английское начало: индийский вариант', moves: 'c4 Nf6' },
  { eco: 'A20', name: 'Английское начало: обращённая сицилианка', moves: 'c4 e5' },
  { eco: 'A04', name: 'Дебют Рети', moves: 'Nf3' },
  { eco: 'A05', name: 'Дебют Рети: индийская система', moves: 'Nf3 Nf6' },
  { eco: 'A05', name: 'Дебют Рети: с 2. c4', moves: 'Nf3 Nf6 c4 g6 Nc3 Bg7' },
  { eco: 'A00', name: 'Дебют Ларсена', moves: 'b3' },
  { eco: 'A02', name: 'Дебют Бёрда', moves: 'f4' },
  { eco: 'A07', name: 'Староиндийское начало', moves: 'Nf3 d5 g3' },
];

const bookMap = new Map<string, OpeningEntry>();
const bookPrefixes = new Set<string>();

for (const entry of OPENING_BOOK) {
  const parts = entry.moves.split(' ');
  const norm = parts.join(' ');
  if (!bookMap.has(norm)) {
    bookMap.set(norm, entry);
  }
  for (let i = 1; i <= parts.length; i++) {
    bookPrefixes.add(parts.slice(0, i).join(' '));
  }
}

export function lookupOpening(sanHistory: string[]): {
  isBook: boolean;
  opening?: OpeningEntry;
} {
  const key = sanHistory.join(' ');
  const exact = bookMap.get(key);
  if (exact) {
    return { isBook: true, opening: exact };
  }
  if (bookPrefixes.has(key)) {
    let best: OpeningEntry | undefined;
    for (let i = sanHistory.length - 1; i >= 1; i--) {
      const prefix = sanHistory.slice(0, i).join(' ');
      const found = bookMap.get(prefix);
      if (found) {
        best = found;
        break;
      }
    }
    return { isBook: true, opening: best };
  }

  let nearest: OpeningEntry | undefined;
  for (let i = sanHistory.length - 1; i >= 1; i--) {
    const prefix = sanHistory.slice(0, i).join(' ');
    const found = bookMap.get(prefix);
    if (found) {
      nearest = found;
      break;
    }
  }
  return { isBook: false, opening: nearest };
}

/**
 * Generates authentic, lively Russian opening commentary tailored to the exact opening
 * and selected grandmaster persona (e.g. "Хмм, защита Каро-Канн! Интересный выбор...").
 */
export function getOpeningCommentaryRu(
  openingName: string,
  eco: string | undefined,
  personaId: CommentatorId = 'magnus'
): string {
  const lower = openingName.toLowerCase();
  const ecoTag = eco ? ` (${eco})` : '';
  const label = `«${openingName}»${ecoTag}`;

  const byStyle = (m: string, k: string, t: string, p: string) => {
    if (personaId === 'kasparov') return k;
    if (personaId === 'tal') return t;
    if (personaId === 'polgar') return p;
    return m;
  };

  if (lower.includes('каро-канн')) {
    return byStyle(
      `Хм, ${label}. Солидно, но пора аккуратно давить.`,
      `${label} — чёрные строят стену, значит белые обязаны атаковать центр!`,
      `${label} — крепкий замок. Тем веселее его штурмовать!`,
      `${label}: надёжная структура, ключ в контроле центральных полей.`
    );
  }

  if (lower.includes('сицилианск')) {
    return byStyle(
      `${label} — асимметрично и любопытно. Хорошая проверка техники.`,
      `${label}! Огненная борьба за инициативу — каждый темп решает!`,
      `${label} — идеальный лес для жертв и острых диагоналей!`,
      `${label}: ждите прямой тактики и взаимных атак на королей.`
    );
  }

  if (lower.includes('итальянск')) {
    return byStyle(
      `${label} — классика. Всё просто и логично.`,
      `${label}! Сразу прицел на f7 — играем энергично!`,
      `${label} — знакомая сцена для красивых атак на f7.`,
      `${label}: внимание на пункт f7 и быстрое развитие.`
    );
  }

  if (lower.includes('испанск') || lower.includes('руй лопес')) {
    return byStyle(
      `${label} — чистая стратегия. Здесь любят терпение.`,
      `${label}! Глубокая классика — белые борются за центр с максимальной силой!`,
      `${label} — медленный танец, который часто взрывается жертвой.`,
      `${label}: следите за давлением на коня c6 и пешку e5.`
    );
  }

  if (lower.includes('французск')) {
    return byStyle(
      `Хм, ${label}. Прочно, хоть слон c8 и скучает.`,
      `${label} — чёрные провоцируют удар по центру!`,
      `${label} — тесная клетка, из которой чёрные готовят побег.`,
      `${label}: ключевой план — подрыв центра пешками c5 и f6.`
    );
  }

  if (lower.includes('ферзевый гамбит') || lower.includes('славянск')) {
    return byStyle(
      `${label} — классический тест на позиционное чутьё.`,
      `${label}! Настоящая битва за контроль над центром!`,
      `${label} — академично, но искра тактики прячется совсем рядом.`,
      `${label}: важно грамотно расставить лёгкие фигуры.`
    );
  }

  if (lower.includes('грюнфельд')) {
    return byStyle(
      `${label} — смело отдавать центр. Посмотрим, оправдается ли.`,
      `${label}! Чёрные бьют по центру со всей силой — огненный дебют!`,
      `${label} — отдать центр, чтобы потом взорвать его фигурами.`,
      `${label}: всё решит тактическая точность вокруг d4.`
    );
  }

  if (lower.includes('лондонск')) {
    return byStyle(
      `${label} — скучновато, зато без лишнего риска.`,
      `${label} — солидно, но чёрные обязаны искать активную контригру!`,
      `${label} — тихая гавань, хотя и здесь можно устроить бурю.`,
      `${label}: надёжная схема с ясным планом атаки на королевском фланге.`
    );
  }

  if (lower.includes('королевский гамбит')) {
    return byStyle(
      `${label} — рискованно, но для души неплохо.`,
      `${label}! Жертва пешки ради вихревого напора на короля!`,
      `${label} — вот это романтика! Отдаём пешку и зажигаем фейерверк!`,
      `${label}: острая тактика с первых ходов — не зевайте линию f!`
    );
  }

  if (lower.includes('скандинавск')) {
    return byStyle(
      `${label} — прямолинейно. Белые чуть впереди по темпам.`,
      `${label} — ранний выход ферзя, белые обязаны наказывать темпами!`,
      `${label} — дерзкий вызов с первого же хода.`,
      `${label}: выигрывайте темпы за счёт нападений на ферзя.`
    );
  }

  if (lower.includes('староиндийск')) {
    return byStyle(
      `${label} — любопытно. Позиция любит точную технику.`,
      `${label}! Встречные атаки на разных флангах — чистый адреналин!`,
      `${label} — костёр на королевском фланге уже разгорается.`,
      `${label}: следите за прорывами f5 и c5.`
    );
  }

  if (lower.includes('русс')) {
    return byStyle(
      `${label} — бетон. Придётся выжимать воду из камня.`,
      `${label} — чёрные ставят на симметрию, белые ищут трещину!`,
      `${label} — зеркальная броня, но и в ней найдётся щель для тактики.`,
      `${label}: строгая дисциплина — точный порядок ходов обязателен.`
    );
  }

  if (lower.includes('шотландск')) {
    return byStyle(
      `${label} — честно и без затягиваний.`,
      `${label}! Немедленное вскрытие центра — вперёд!`,
      `${label} — открытые линии зовут фигуры в бой!`,
      `${label}: быстрая игра на активных диагоналях.`
    );
  }

  if (lower.includes('пирца') || lower.includes('современн')) {
    return byStyle(
      `Хм, ${label}. Гибко — но центр пока за белыми.`,
      `${label} — дерзкая провокация! Белые должны захватить инициативу!`,
      `${label} — коварная засада из глубины доски.`,
      `${label}: контролируйте центр и следите за ударами на e5.`
    );
  }

  if (lower.includes('английск') || lower.includes('рети')) {
    return byStyle(
      `${label} — мой любимый формат: гибкость и тонкие перестановки.`,
      `${label} — позиционное сжатие с прицелом на мощный удар в центре!`,
      `${label} — хитрая партия теней до первой тактической вспышки.`,
      `${label}: следите за диагональю h1–a8 и полем d5.`
    );
  }

  return byStyle(
    `Хм, ${label}. Любопытный выбор — посмотрим на план.`,
    `${label}! Развиваемся активно и боремся за инициативу!`,
    `${label} — новая сцена, посмотрим, какая красота здесь родится.`,
    `${label}: следите за развитием и безопасностью короля.`
  );
}

export interface SideOpenings {
  white: string;
  black: string;
  whiteEco?: string;
  blackEco?: string;
}

/**
 * Determines both White's opening system and Black's defense from SAN history.
 * Works both for freshly analyzed games and cached archive records.
 */
export function inferSideOpenings(
  sanMoves: string[],
  overallOpeningName?: string,
  overallEco?: string
): SideOpenings {
  if (sanMoves.length === 0) {
    return {
      white: overallOpeningName || 'Не определён',
      black: overallOpeningName || 'Не определён',
      whiteEco: overallEco,
      blackEco: overallEco,
    };
  }

  const w1 = sanMoves[0];
  const b1 = sanMoves[1];
  const lower = (overallOpeningName || '').toLowerCase();

  // Default White opening from move 1
  let white = 'Дебют королевской пешки (e4)';
  if (w1 === 'e4') white = 'Дебют королевской пешки (e4)';
  else if (w1 === 'd4') white = 'Дебют ферзевой пешки (d4)';
  else if (w1 === 'c4') white = 'Английское начало (c4)';
  else if (w1 === 'Nf3') white = 'Дебют Рети (Nf3)';
  else if (w1 === 'b3') white = 'Дебют Ларсена (b3)';
  else if (w1 === 'f4') white = 'Дебют Бёрда (f4)';
  else white = `Дебют ${w1}`;

  // Refine White's opening when recognizable attacking/positional systems are played
  if (lower.includes('итальянск')) white = 'Итальянская партия';
  else if (lower.includes('гамбит эванса')) white = 'Гамбит Эванса';
  else if (lower.includes('испанск') || lower.includes('руй лопес')) white = 'Испанская партия (Руй Лопес)';
  else if (lower.includes('шотландск')) white = 'Шотландская партия';
  else if (lower.includes('королевский гамбит')) white = 'Королевский гамбит';
  else if (lower.includes('венск')) white = 'Венская партия';
  else if (lower.includes('дебют слона')) white = 'Дебют слона';
  else if (lower.includes('трёх коней')) white = 'Дебют трёх коней';
  else if (lower.includes('четырёх коней')) white = 'Дебют четырёх коней';
  else if (lower.includes('лондонск')) white = 'Лондонская система';
  else if (lower.includes('каталонск')) white = 'Каталонское начало';
  else if (lower.includes('ферзевый гамбит')) white = 'Ферзевый гамбит';
  else if (lower.includes('смит-морра')) white = 'Гамбит Смит-Морра';
  else if (lower.includes('алапина')) white = 'Сицилианка: вариант Алапина';
  else if (lower.includes('россолимо')) white = 'Вариант Россолимо';
  else if (lower.includes('мароци')) white = 'Система Мароци';
  else if (lower.includes('панова')) white = 'Атака Панова';
  else if (lower.includes('австрийская')) white = 'Австрийская атака';
  else if (lower.includes('фегателло')) white = 'Атака Фегателло';
  else if (overallOpeningName && !lower.includes('защита') && !lower.includes('оборон')) {
    white = overallOpeningName.split(':')[0].trim();
  }

  // Default Black defense from move 1 reply
  let black = 'Ответ не сделан';
  if (b1) {
    if (w1 === 'e4') {
      if (b1 === 'c5') black = 'Сицилианская защита';
      else if (b1 === 'c6') black = 'Защита Каро-Канн';
      else if (b1 === 'e6') black = 'Французская защита';
      else if (b1 === 'e5') black = 'Классический ответ (1...e5)';
      else if (b1 === 'd5') black = 'Скандинавская защита';
      else if (b1 === 'Nf6') black = 'Защита Алехина';
      else if (b1 === 'd6') black = 'Защита Пирца-Уфимцева';
      else if (b1 === 'g6') black = 'Современная защита';
      else black = `Ответ 1...${b1}`;
    } else if (w1 === 'd4') {
      if (b1 === 'd5') black = 'Симметричный ответ (1...d5)';
      else if (b1 === 'Nf6') black = 'Индийская защита';
      else if (b1 === 'f5') black = 'Голландская защита';
      else if (b1 === 'c5') black = 'Защита Бенони';
      else if (b1 === 'e6') black = 'Французский порядок (1...e6)';
      else if (b1 === 'g6') black = 'Современная защита';
      else black = `Ответ 1...${b1}`;
    } else if (w1 === 'c4') {
      if (b1 === 'e5') black = 'Обращённая сицилианка (1...e5)';
      else if (b1 === 'Nf6') black = 'Индийский ответ (1...Nf6)';
      else if (b1 === 'c5') black = 'Симметричный вариант (1...c5)';
      else black = `Ответ 1...${b1}`;
    } else {
      black = `Ответ 1...${b1}`;
    }
  }

  // Refine Black's specific defense / sub-variation
  if (lower.includes('найдорф')) black = 'Сицилианская: Найдорф';
  else if (lower.includes('дракон')) black = 'Сицилианская: дракон';
  else if (lower.includes('схевенинген')) black = 'Сицилианская: схевенинген';
  else if (lower.includes('челябинск')) black = 'Сицилианская: челябинский';
  else if (lower.includes('тайманов')) black = 'Сицилианская: Тайманов';
  else if (lower.includes('кана / паульсена')) black = 'Сицилианская: Кан / Паульсен';
  else if (lower.includes('каро-канн')) black = overallOpeningName || 'Защита Каро-Канн';
  else if (lower.includes('французск')) black = overallOpeningName || 'Французская защита';
  else if (lower.includes('полуславянск')) black = 'Полуславянская защита';
  else if (lower.includes('славянск')) black = 'Славянская защита';
  else if (lower.includes('принятый ферзевый гамбит')) black = 'Принятый ферзевый гамбит';
  else if (lower.includes('отказанный ферзевый гамбит')) black = 'Отказанный ферзевый гамбит';
  else if (lower.includes('грюнфельд')) black = 'Защита Грюнфельда';
  else if (lower.includes('нимцович')) black = 'Защита Нимцовича';
  else if (lower.includes('новоиндийск')) black = 'Новоиндийская защита';
  else if (lower.includes('староиндийск')) black = 'Староиндийская защита';
  else if (lower.includes('берлинск')) black = 'Берлинская защита';
  else if (lower.includes('маршалл')) black = 'Контратака Маршалла';
  else if (lower.includes('защита двух коней')) black = 'Защита двух коней';
  else if (lower.includes('русск')) black = 'Русская партия (Петров)';
  else if (lower.includes('филидор')) black = 'Защита Филидора';
  else if (lower.includes('морфи')) black = 'Защита Морфи';
  else if (lower.includes('скандинавск')) black = 'Скандинавская защита';
  else if (lower.includes('алехин')) black = 'Защита Алехина';
  else if (lower.includes('пирца')) black = 'Защита Пирца-Уфимцева';
  else if (lower.includes('голландск')) black = 'Голландская защита';
  else if (lower.includes('джиоко пьяно')) black = 'Джиоко Пьяно (1...Bc5)';

  return {
    white,
    black,
    whiteEco: overallEco,
    blackEco: overallEco,
  };
}
