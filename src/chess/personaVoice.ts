import { formatEval } from './engine';
import { getOpeningCommentaryRu } from './openings';
import type { AnalyzedMove, CommentatorId } from '../types/chess';

/**
 * Strips the leading classification phrase from quickSummaryRu (e.g. "Зевок Nf3! ")
 * so each grandmaster persona can wrap the exact concrete engine fact in their own voice.
 */
function extractCoreFact(move: AnalyzedMove): string {
  const s = move.quickSummaryRu.trim();
  const patterns = [
    /^Зевок\s+[^!]+!\s*/i,
    /^Упущенный шанс\s*\([^)]+\)\.\s*/i,
    /^Ошибка\s+[^.]+\.\s*/i,
    /^Неточность\s+[^.]+\.\s*/i,
  ];
  for (const re of patterns) {
    if (re.test(s)) {
      return s.replace(re, '').trim();
    }
  }
  return '';
}

function formatLine(move: AnalyzedMove): string {
  return move.bestLineSan.length > 0 ? ` Идея: ${move.bestLineSan.slice(0, 3).join(' ')}.` : '';
}

/**
 * Generates short, clear Russian commentary tailored unmistakably to the selected
 * grandmaster persona (Magnus, Kasparov, Tal, or Polgar).
 */
export function formatMoveCommentByPersona(
  move: AnalyzedMove,
  personaId: CommentatorId,
  isNewOpeningReached: boolean
): { primary: string; secondary: string } {
  const evalAfter = formatEval(move.evalAfter, move.mateAfter);
  const evalBefore = formatEval(move.evalBefore, move.mateBefore);
  const san = move.san;
  const best = move.bestMoveSan && move.bestMoveSan !== san ? move.bestMoveSan : null;

  // Theory / Opening move
  if (move.classification === 'book') {
    if (move.openingName && isNewOpeningReached) {
      return {
        primary: getOpeningCommentaryRu(move.openingName, move.eco, personaId),
        secondary:
          personaId === 'magnus'
            ? `Теория (${evalAfter}).`
            : personaId === 'kasparov'
              ? `Книга — держите темп (${evalAfter}).`
              : personaId === 'tal'
                ? `Знакомый сюжет (${evalAfter}).`
                : `Надёжная теория (${evalAfter}).`,
      };
    }

    const castleNote = move.isCastle;
    switch (personaId) {
      case 'magnus':
        return {
          primary: castleNote
            ? `Король в укрытие — разумно.`
            : `Спокойная теория: ${san}. Ничего лишнего.`,
          secondary: `Баланс (${evalAfter}).`,
        };
      case 'kasparov':
        return {
          primary: castleNote
            ? `Рокировка ${san} — пора переходить к давлению!`
            : `Теория ${san} — борьба за каждый темп!`,
          secondary: `Держите инициативу (${evalAfter}).`,
        };
      case 'tal':
        return {
          primary: castleNote
            ? `Король прячется за пешки — скоро станет жарко.`
            : `Классика ${san}: фигуры ещё только готовят спектакль.`,
          secondary: `Тишина перед бурей (${evalAfter}).`,
        };
      case 'polgar':
        return {
          primary: castleNote
            ? `Рокировка ${san} — король в безопасности, ладья готова.`
            : `Грамотная теория: ${san} укрепляет позицию.`,
          secondary: `Хорошее развитие (${evalAfter}).`,
        };
    }
  }

  // Brilliant (!!)
  if (move.classification === 'brilliant') {
    const line = formatLine(move);
    switch (personaId) {
      case 'magnus':
        return {
          primary: `Хм, ${san} — очень сильно. Неожиданно, но абсолютно точно (${evalAfter}).${line}`,
          secondary: 'Жертва полностью оправдана.',
        };
      case 'kasparov':
        return {
          primary: `Взрыв на доске! ${san} — сокрушительный расчёт ради инициативы!${line}`,
          secondary: `Максимальный напор (${evalAfter}).`,
        };
      case 'tal':
        return {
          primary: `Браво, ${san}! Вот она, чистая магия — жертва ведёт соперника в тёмный лес!${line}`,
          secondary: `Красота превыше материала (${evalAfter}).`,
        };
      case 'polgar':
        return {
          primary: `Бриллиант ${san}! Чёткая тактическая жертва вскрывает защиту короля.${line}`,
          secondary: `Решающая инициатива (${evalAfter}).`,
        };
    }
  }

  // Great (!)
  if (move.classification === 'great') {
    switch (personaId) {
      case 'magnus':
        return {
          primary: `${san} — безжалостное усиление. Позиция сразу стала намного проще (${evalAfter}).`,
          secondary: 'Других равных ходов не было.',
        };
      case 'kasparov':
        return {
          primary: `Мощнейший удар ${san}! Перехват инициативы — соперник прижат!`,
          secondary: `Оценка: ${evalBefore} → ${evalAfter}.`,
        };
      case 'tal':
        return {
          primary: `Изящно найдено: ${san}! Одним росчерком зажгли искру атаки.`,
          secondary: `Перелом в партии (${evalAfter}).`,
        };
      case 'polgar':
        return {
          primary: `Отличная тактика — ${san}! Единственный ход, дающий перевес.`,
          secondary: `Оценка: ${evalBefore} → ${evalAfter}.`,
        };
    }
  }

  // Errors: Blunder / Miss / Mistake / Inaccuracy
  if (
    move.classification === 'blunder' ||
    move.classification === 'miss' ||
    move.classification === 'mistake' ||
    move.classification === 'inaccuracy'
  ) {
    const core = extractCoreFact(move);
    const tail = move.reasonRu || '';

    if (move.classification === 'blunder') {
      switch (personaId) {
        case 'magnus':
          return {
            primary: `Увы, ${san} — подарок сопернику. ${core}`.trim(),
            secondary: tail,
          };
        case 'kasparov':
          return {
            primary: `Катастрофа! ${san} отдаёт инициативу и ломает позицию! ${core}`.trim(),
            secondary: tail,
          };
        case 'tal':
          return {
            primary: `Ох, ${san} — прогулка по краю пропасти обернулась падением. ${core}`.trim(),
            secondary: tail,
          };
        case 'polgar':
          return {
            primary: `Зевок ${san}: пропущена прямая тактика. ${core}`.trim(),
            secondary: tail,
          };
      }
    }

    if (move.classification === 'miss') {
      switch (personaId) {
        case 'magnus':
          return {
            primary: `Слишком мягко: ${san}. Шанс был на блюдечке. ${core}`.trim(),
            secondary: tail,
          };
        case 'kasparov':
          return {
            primary: `Нельзя так медлить! ${san} упускает добивание! ${core}`.trim(),
            secondary: tail,
          };
        case 'tal':
          return {
            primary: `Эх, ${san} — ушёл красивый финал из-под самых пальцев. ${core}`.trim(),
            secondary: tail,
          };
        case 'polgar':
          return {
            primary: `Упущенный шанс (${san}): не увидели решающий удар. ${core}`.trim(),
            secondary: tail,
          };
      }
    }

    if (move.classification === 'mistake') {
      switch (personaId) {
        case 'magnus':
          return {
            primary: `Небрежно: ${san}. Позиция поплыла. ${core}`.trim(),
            secondary: tail,
          };
        case 'kasparov':
          return {
            primary: `Ошибка ${san}! Энергия потеряна — соперник получает шанс! ${core}`.trim(),
            secondary: tail,
          };
        case 'tal':
          return {
            primary: `${san} — неверный поворот в лабиринте. ${core}`.trim(),
            secondary: tail,
          };
        case 'polgar':
          return {
            primary: `Ошибка ${san}: появилась опасная слабость. ${core}`.trim(),
            secondary: tail,
          };
      }
    }

    // Inaccuracy
    switch (personaId) {
      case 'magnus':
        return {
          primary: `Чуть лениво: ${san}. Можно было точнее. ${core}`.trim(),
          secondary: tail,
        };
      case 'kasparov':
        return {
          primary: `Потеря темпа! ${san} ослабляет нажим. ${core}`.trim(),
          secondary: tail,
        };
      case 'tal':
        return {
          primary: `Скромновато, ${san} — позиция просила больше фантазии. ${core}`.trim(),
          secondary: tail,
        };
      case 'polgar':
        return {
          primary: `Неточность ${san}: есть более активный план. ${core}`.trim(),
          secondary: tail,
        };
    }
  }

  // Forced
  if (move.classification === 'forced') {
    switch (personaId) {
      case 'magnus':
        return { primary: `Выбора нет — ${san} (${evalAfter}).`, secondary: '' };
      case 'kasparov':
        return { primary: `Вынуждено! Только ${san} (${evalAfter}).`, secondary: '' };
      case 'tal':
        return { primary: `Судьба оставила лишь одну тропу: ${san} (${evalAfter}).`, secondary: '' };
      case 'polgar':
        return { primary: `Единственный ход по правилам: ${san} (${evalAfter}).`, secondary: '' };
    }
  }

  // Best
  if (move.classification === 'best') {
    if (move.isCheckmate) {
      switch (personaId) {
        case 'magnus':
          return { primary: `Мат ${san}. Чисто и без лишних эмоций.`, secondary: '' };
        case 'kasparov':
          return { primary: `Мат ${san}! Блестящий напор до самой точки!`, secondary: '' };
        case 'tal':
          return { primary: `Мат ${san}! Занавес — прекрасный финал!`, secondary: '' };
        case 'polgar':
          return { primary: `Мат ${san}! Безупречный тактический расчёт.`, secondary: '' };
      }
    }

    switch (personaId) {
      case 'magnus':
        return { primary: `Точно: ${san}. Просто лучший ход (${evalAfter}).`, secondary: '' };
      case 'kasparov':
        return { primary: `Сильнейший ход ${san}! Давление нарастает! (${evalAfter})`, secondary: '' };
      case 'tal':
        return { primary: `Как по нотам: ${san}! Фигуры заиграли (${evalAfter}).`, secondary: '' };
      case 'polgar':
        return { primary: `Лучший ход ${san}: чёткий контроль угроз (${evalAfter}).`, secondary: '' };
    }
  }

  // Excellent
  if (move.classification === 'excellent') {
    switch (personaId) {
      case 'magnus':
        return { primary: `Солидно: ${san}. Почти идеально (${evalAfter}).`, secondary: '' };
      case 'kasparov':
        return { primary: `Отлично, ${san}! Темп сохранён! (${evalAfter})`, secondary: '' };
      case 'tal':
        return { primary: `Хорошая искра — ${san} держит напряжение (${evalAfter}).`, secondary: '' };
      case 'polgar':
        return { primary: `Отличный ход ${san}: без слабостей (${evalAfter}).`, secondary: '' };
    }
  }

  // Good
  switch (personaId) {
    case 'magnus':
      return {
        primary: `Нормально: ${san}.${best ? ` Точнее ${best}.` : ''} (${evalAfter})`,
        secondary: '',
      };
    case 'kasparov':
      return {
        primary: `Добротно, ${san}, но можно острее!${best ? ` (${best})` : ''} (${evalAfter})`,
        secondary: '',
      };
    case 'tal':
      return {
        primary: `Спокойно, ${san} — пока копим дрова для костра (${evalAfter}).`,
        secondary: '',
      };
    case 'polgar':
      return {
        primary: `Надёжный ход ${san}.${best ? ` Сильнее ${best}.` : ''} (${evalAfter})`,
        secondary: '',
      };
  }
}
