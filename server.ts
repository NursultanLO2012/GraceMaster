import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const PERSONA_PROMPTS: Record<string, string> = {
  magnus:
    'Ты — комментатор в стиле Магнуса Карлсена: хладнокровная точность и тонкая ирония. Говори спокойно, лаконично, слегка сухо и уверенно, без лишних восклицаний. Отмечай простоту, технику и практичность. Пиши коротко по-русски.',
  kasparov:
    'Ты — комментатор в стиле Гарри Каспарова: огненный напор и глубокий расчёт. Говори энергично, с восклицательными знаками, акцентируй инициативу, темпы, энергию фигур и конкретные угрозы. Пиши динамично и коротко по-русски.',
  tal:
    'Ты — комментатор в стиле Михаила Таля: романтика жертв и волшебные метафоры. Используй яркие образы (тёмный лес, искра, магия, спектакль, лабиринт), восхищайся смелостью и красотой. Пиши тепло, остроумно и коротко по-русски.',
  polgar:
    'Ты — комментатор в стиле Юдит Полгар: ясный разбор и острая тактика. Объясняй предельно чётко и по-тренерски: называй слабое поле, прямую угрозу, связку или защиту короля. Без лишних эмоций — только суть. Пиши коротко по-русски.',
};

function sanitizeCommentaryError(err: unknown): { status: number; message: string } {
  const e = err as { status?: number; message?: string };
  const msg = e?.message || 'Ошибка сервера Gemini API';
  const status = typeof e?.status === 'number' ? e.status : 500;
  if (msg.includes('API_KEY_INVALID') || status === 401) {
    return { status: 400, message: 'Проверьте ключ GEMINI_API_KEY в разделе Settings > Secrets.' };
  }
  if (msg.includes('PERMISSION_DENIED') || status === 403) {
    return { status: 403, message: 'Нет доступа к Gemini API. Проверьте ключ в Settings > Secrets.' };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || status === 429) {
    return { status: 429, message: 'Превышен лимит запросов к Gemini API. Попробуйте позже.' };
  }
  return { status, message: msg };
}

const app = express();
app.use(express.json({ limit: '1mb' }));

// Written grandmaster commentary for a single move (no voice/TTS)
app.post('/api/commentary', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'GEMINI_API_KEY не настроен. Добавьте ключ в Settings > Secrets для текстовых ИИ-комментариев.',
      });
      return;
    }

    const {
      personaId = 'magnus',
      moveNumber,
      color,
      san,
      classificationLabel,
      evalBefore,
      evalAfter,
      bestMoveSan,
      bestLineSan,
      openingName,
      fenAfter,
      isCheckmate,
      isCheck,
      isCapture,
      isCastle,
      whitePlayer,
      blackPlayer,
    } = req.body ?? {};

    if (!san || typeof san !== 'string') {
      res.status(400).json({ error: 'Не передан ход для комментария.' });
      return;
    }

    const systemPrompt = PERSONA_PROMPTS[personaId] || PERSONA_PROMPTS.magnus;
    const sideRu = color === 'w' ? 'Белые' : 'Чёрные';
    const bestLineStr = Array.isArray(bestLineSan) ? bestLineSan.join(' ') : '';

    const prompt = `Прокомментируй один шахматный ход (только текстом, по-русски).
Партия: ${whitePlayer || 'Белые'} — ${blackPlayer || 'Чёрные'}.
${openingName ? `Дебют: ${openingName}.` : ''}
Ход: ${moveNumber}${color === 'w' ? '.' : '...'} ${san} (${sideRu}).
Классификация Chess.com: ${classificationLabel || 'Ход'}.
Оценка позиции: до хода ${evalBefore}, после хода ${evalAfter}.
${bestMoveSan ? `Лучший ход движка до этого: ${bestMoveSan}.` : ''}
${bestLineStr ? `Сильнейший вариант: ${bestLineStr}.` : ''}
${isCheckmate ? 'ЭТО МАТ!' : isCheck ? 'Ход с шахом.' : ''}
${isCapture ? 'Есть взятие фигуры.' : ''}
${isCastle ? 'Сделана рокировка.' : ''}
FEN после хода: ${fenAfter || ''}.

Верни JSON:
- headline: короткий заголовок до 4 слов
- verdict: 1–2 слова (например: "Бриллиант", "Зевок")
- commentary: 1–2 коротких и понятных предложения о сути хода (без воды)
- tacticalTip: до 10 слов — главная идея или совет`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction: systemPrompt,
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            headline: { type: 'string' },
            verdict: { type: 'string' },
            commentary: { type: 'string' },
            tacticalTip: { type: 'string' },
          },
          required: ['headline', 'verdict', 'commentary', 'tacticalTip'],
        },
      },
      store: false,
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: 'Пустой ответ от модели комментатора.' });
      return;
    }

    res.json(JSON.parse(raw));
  } catch (err) {
    const { status, message } = sanitizeCommentaryError(err);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Grandmaster Chess Analyzer running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
