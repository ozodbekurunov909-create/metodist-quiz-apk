import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import JSZip from 'jszip';
import { GoogleGenAI } from '@google/genai';
import {
  extractTextFromDocxXml,
  extractTextFromSlideXml,
  parseSlideNumber,
} from './src/utils/docParser';
import {
  formatStrictJson,
  interleaveTopics,
  parseJsonSafe,
  validateQuizPayload,
  verifySourceGrounding,
} from './src/utils/quizLogic';
import {
  formatStrictEvaluationJson,
  validateEvaluationResult,
} from './src/utils/evaluator';
import type {
  DifficultyLevel,
  EvaluationInput,
  LanguageCode,
  OptionId,
} from './src/types/quiz';
import type { AppLocale } from './src/data/knowledgeWallpapers';
import { buildTranslatePrompt } from './src/features/translate/translatePrompt';
import {
  STUDY_PACK_JSON_SCHEMA,
  buildStudyPackPrompt,
  normalizeStudyPack,
  type GenerationSelection,
  type OutputMode,
  type TestSubtype,
} from './src/features/study-pack/studyPack';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ALLOWED_ATTACHMENT_TYPES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
]);

const LANGUAGE_NAMES: Record<LanguageCode, string> = {
  uz: "O'zbek tili (Lotin yozuvi)",
  tg: 'Тоҷикӣ (Кириллица)',
  ru: 'Русский язык',
  en: 'English',
};

const QUIZ_JSON_SCHEMA = {
  type: 'object',
  properties: {
    questions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          type: { type: 'string', enum: ['mcq', 'open_qa'] },
          topic: { type: 'string' },
          difficulty: { type: 'string', enum: ['easy', 'medium', 'hard'] },
          question: { type: 'string' },
          options: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string', enum: ['A', 'B', 'C', 'D'] },
                text: { type: 'string' },
              },
              required: ['id', 'text'],
            },
          },
          correct_option_id: { type: 'string', enum: ['A', 'B', 'C', 'D'] },
          explanation: { type: 'string' },
          key_points: {
            type: 'array',
            items: { type: 'string' },
          },
          source_chunk: { type: 'string' },
          page_or_slide: { type: ['integer', 'null'] },
        },
        required: [
          'id',
          'type',
          'topic',
          'difficulty',
          'question',
          'source_chunk',
          'page_or_slide',
        ],
      },
    },
  },
  required: ['questions'],
};

const OPEN_EVAL_SCHEMA = {
  type: 'object',
  properties: {
    coveredIndexes: {
      type: 'array',
      items: { type: 'integer' },
    },
    feedback: { type: 'string' },
  },
  required: ['coveredIndexes', 'feedback'],
};

const STRICT_EVAL_SCHEMA = {
  type: 'object',
  properties: {
    question_id: { type: 'string' },
    mode: { type: 'string', enum: ['mcq', 'open_qa'] },
    verdict: { type: 'string', enum: ['correct', 'partial', 'incorrect'] },
    score: { type: 'number' },
    feedback_short: { type: 'string' },
    matched_points: { type: 'array', items: { type: 'string' } },
    missing_points: { type: 'array', items: { type: 'string' } },
    citation: {
      type: 'object',
      properties: {
        file_name: { type: 'string' },
        page_or_slide: { type: ['integer', 'null'] },
        excerpt: { type: 'string' },
      },
      required: ['file_name', 'page_or_slide', 'excerpt'],
    },
    next_hint: { type: 'string' },
  },
  required: [
    'question_id',
    'mode',
    'verdict',
    'score',
    'feedback_short',
    'matched_points',
    'missing_points',
    'citation',
    'next_hint',
  ],
};

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim().length === 0) {
    throw Object.assign(
      new Error(
        'Serverda GEMINI_API_KEY sozlanmagan. Iltimos, Settings > Secrets bo‘limini tekshiring.',
      ),
      { status: 503 },
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function mapGeminiError(error: unknown): { status: number; message: string } {
  if (error && typeof error === 'object') {
    const err = error as { status?: number; message?: string; code?: number };
    const status =
      typeof err.status === 'number' && err.status >= 400 && err.status < 600
        ? err.status
        : typeof err.code === 'number' && err.code >= 400 && err.code < 600
          ? err.code
          : 500;
    const rawMsg = typeof err.message === 'string' ? err.message : String(error);

    if (status === 429 || rawMsg.includes('RESOURCE_EXHAUSTED')) {
      return {
        status: 429,
        message:
          'So‘rovlar limiti tugadi (429). Biroz kutib qayta urinib ko‘ring yoki tarifingizni tekshiring.',
      };
    }
    if (
      status === 403 ||
      rawMsg.includes('PERMISSION_DENIED') ||
      rawMsg.includes('API_KEY_INVALID')
    ) {
      return {
        status: 403,
        message:
          'API kalitida ruxsat yoki yaroqlilik xatosi. Iltimos, Settings > Secrets bo‘limidan kalitni tekshiring.',
      };
    }
    return { status, message: rawMsg || 'AI serverida kutilmagan xatolik yuz berdi.' };
  }
  return { status: 500, message: 'Server xatosi yuz berdi.' };
}

function sanitizeBase64(input: string): string {
  const commaIdx = input.indexOf(',');
  return commaIdx >= 0 ? input.slice(commaIdx + 1).trim() : input.trim();
}

function buildMethodologistPrompt(opts: {
  questionCount: number;
  mcqCount: number;
  openCount: number;
  difficulty: 'mixed' | DifficultyLevel;
  language: LanguageCode;
}): string {
  const langLabel = LANGUAGE_NAMES[opts.language] ?? LANGUAGE_NAMES.uz;
  const difficultyInstruction =
    opts.difficulty === 'mixed'
      ? 'Qiyinlik darajalari "easy", "medium" va "hard" o‘rtasida muvozanatli taqsimlansin.'
      : `Barcha savollar asosan "${opts.difficulty}" qiyinlik darajasida bo‘lsin.`;

  return `Siz o‘quv materiallaridan test va mazmuniy savol-javob tuzuvchi tajribali metodistsiz.
Chiqish tili (barcha savollar, variantlar, izohlar, key_points va topic maydonlari): ${langLabel}.

Qat’iy qoidalar:
1. Faqat berilgan matn yoki hujjat/rasmdagi fakt va mantiqqa tayaning. Tashqaridan hech qanday ma’lumot qo‘shmang.
2. Har bir savolga "source_chunk" (aynan o‘sha javob topiladigan qisqa iqtibos/parcha, hujjatning o‘z tilida) va "page_or_slide" (agar sahifa/slayd raqami ko‘rsatilgan yoki aniqlansa — butun son, aks holda null) biriktiring.
3. Jami aniq ${opts.questionCount} ta savol tuzing:
   - ${opts.mcqCount} ta "mcq": aniq 4 ta variant ("A", "B", "C", "D"), chalg‘ituvchi variantlar (distractor) mantiqiy va ishonarli bo‘lsin; "correct_option_id" va "explanation" (nima uchun to‘g‘ri variant to‘g‘ri va qolganlari nega xato) majburiy.
   - ${opts.openCount} ta "open_qa": mavzuning eng muhim sabab-oqibat yoki ta’rif qismini tekshiruvchi mazmuniy savol + "key_points" (3–5 ta asosiy mazmun nuqtasi).
4. Bir xil mavzudagi ("topic") savollar ketma-ket kelmasin; "topic" maydonini qisqa va aniq to‘ldiring.
5. ${difficultyInstruction}
6. Javobni FAQAT berilgan JSON sxemasida qaytaring — qo‘shimcha tushuntirish matnisiz.`;
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  // Extract plain text from DOCX or PPTX files while preserving page/slide markers.
  app.post('/api/extract-document', async (req: Request, res: Response) => {
    try {
      const { fileName, base64Data } = req.body ?? {};
      if (typeof fileName !== 'string' || typeof base64Data !== 'string' || !base64Data.trim()) {
        res.status(400).json({ error: 'Fayl nomi va ma’lumotlari yuborilishi shart.' });
        return;
      }

      const lowerName = fileName.toLowerCase();
      const buffer = Buffer.from(sanitizeBase64(base64Data), 'base64');
      if (buffer.byteLength === 0 || buffer.byteLength > 20 * 1024 * 1024) {
        res.status(400).json({ error: 'Fayl hajmi noto‘g‘ri yoki 20 MB dan katta.' });
        return;
      }

      const zip = await JSZip.loadAsync(buffer);

      if (lowerName.endsWith('.docx')) {
        const docEntry = zip.file('word/document.xml');
        if (!docEntry) {
          res.status(400).json({ error: 'DOCX hujjatida word/document.xml topilmadi.' });
          return;
        }
        const xml = await docEntry.async('text');
        const extracted = extractTextFromDocxXml(xml);
        if (!extracted.text) {
          res.status(400).json({ error: 'DOCX hujjatidan matn topilmadi.' });
          return;
        }
        res.json({
          text: extracted.text,
          pageCount: extracted.pageCount,
          kind: 'docx',
        });
        return;
      }

      if (lowerName.endsWith('.pptx')) {
        const slidePaths = Object.keys(zip.files)
          .filter((entry) => /^ppt\/slides\/slide\d+\.xml$/i.test(entry))
          .sort((a, b) => parseSlideNumber(a) - parseSlideNumber(b));

        if (slidePaths.length === 0) {
          res.status(400).json({ error: 'PPTX taqdimotida slaydlar topilmadi.' });
          return;
        }

        const chunks: string[] = [];
        for (const slidePath of slidePaths) {
          const xml = await zip.file(slidePath)!.async('text');
          const slideNum = parseSlideNumber(slidePath);
          const slideText = extractTextFromSlideXml(xml);
          if (slideText) {
            chunks.push(`[Slayd ${slideNum}]\n${slideText}`);
          }
        }

        const combined = chunks.join('\n\n').trim();
        if (!combined) {
          res.status(400).json({ error: 'PPTX slaydlaridan matn ajratib bo‘lmadi.' });
          return;
        }

        res.json({
          text: combined,
          pageCount: slidePaths.length,
          kind: 'pptx',
        });
        return;
      }

      res.status(400).json({
        error: 'Faqat .docx va .pptx fayllari ushbu yo‘l orqali ajratiladi.',
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Faylni o‘qishda xatolik.';
      res.status(400).json({ error: msg });
    }
  });

  // Generate strictly grounded mixed MCQ + open_qa JSON via Gemini Interactions API.
  app.post('/api/generate-quiz', async (req: Request, res: Response) => {
    try {
      const body = req.body ?? {};
      const sourceText = typeof body.sourceText === 'string' ? body.sourceText.trim() : '';
      const attachment =
        body.attachment && typeof body.attachment === 'object' ? body.attachment : null;

      if (!sourceText && !attachment) {
        res.status(400).json({
          error: 'Iltimos, matn kiriting yoki PDF/rasm faylini yuklang.',
        });
        return;
      }

      const rawCount = Number(body.questionCount ?? 6);
      const questionCount = Number.isFinite(rawCount)
        ? Math.min(16, Math.max(2, Math.round(rawCount)))
        : 6;

      const rawRatio = Number(body.mcqRatio ?? 50);
      const mcqRatio = Number.isFinite(rawRatio)
        ? Math.min(80, Math.max(20, Math.round(rawRatio)))
        : 50;

      const mcqCount = Math.max(1, Math.min(questionCount - 1, Math.round((questionCount * mcqRatio) / 100)));
      const openCount = questionCount - mcqCount;

      const rawDiff = typeof body.difficulty === 'string' ? body.difficulty : 'mixed';
      const difficulty: 'mixed' | DifficultyLevel =
        rawDiff === 'easy' || rawDiff === 'medium' || rawDiff === 'hard' ? rawDiff : 'mixed';

      const rawLang = typeof body.language === 'string' ? body.language : 'uz';
      const language: LanguageCode =
        rawLang === 'tg' || rawLang === 'ru' || rawLang === 'en' ? rawLang : 'uz';

      const systemInstruction = buildMethodologistPrompt({
        questionCount,
        mcqCount,
        openCount,
        difficulty,
        language,
      });

      const contentBlocks: Array<
        | { type: 'text'; text: string }
        | { type: 'document'; mime_type: string; data: string }
        | { type: 'image'; mime_type: string; data: string }
      > = [];

      if (attachment) {
        const mimeType = typeof attachment.mimeType === 'string' ? attachment.mimeType : '';
        const base64Data =
          typeof attachment.base64Data === 'string' ? sanitizeBase64(attachment.base64Data) : '';
        if (!ALLOWED_ATTACHMENT_TYPES.has(mimeType) || !base64Data) {
          res.status(400).json({ error: 'Biriktirilgan fayl turi qo‘llab-quvvatlanmaydi.' });
          return;
        }
        if (mimeType === 'application/pdf') {
          contentBlocks.push({
            type: 'document',
            mime_type: mimeType,
            data: base64Data,
          });
        } else {
          contentBlocks.push({
            type: 'image',
            mime_type: mimeType,
            data: base64Data,
          });
        }
      }

      const promptText = sourceText
        ? `MATN:\n<<<\n${sourceText.slice(0, 60000)}\n>>>`
        : 'Biriktirilgan hujjat yoki rasmni diqqat bilan o‘qib, undagi fakt va mantiqqa asoslanib savollar to‘plamini yarating.';

      contentBlocks.push({ type: 'text', text: promptText });

      const ai = getGeminiClient();
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: contentBlocks,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: QUIZ_JSON_SCHEMA,
        },
        generation_config: {
          thinking_level: 'medium',
        },
        store: false,
      });

      const rawOutput = interaction.output_text?.trim();
      if (!rawOutput) {
        res.status(502).json({
          error: 'Model bo‘sh javob qaytardi. Iltimos, qayta urinib ko‘ring.',
        });
        return;
      }

      const parsed = parseJsonSafe(rawOutput);
      const validated = validateQuizPayload(parsed);
      const interleavedQuestions = interleaveTopics(validated.questions);
      const strictPayload = JSON.parse(formatStrictJson({ questions: interleavedQuestions }));
      const grounding = sourceText
        ? verifySourceGrounding(interleavedQuestions, sourceText)
        : undefined;

      res.json({
        payload: strictPayload,
        grounding,
      });
    } catch (error) {
      const { status, message } = mapGeminiError(error);
      res.status(status).json({ error: message });
    }
  });

  // Strict separate generation modes: test_only | qa_only | both + optional keyPoints & keyDates.
  app.post('/api/generate-study-pack', async (req: Request, res: Response) => {
    try {
      const body = req.body ?? {};
      const sourceText = typeof body.sourceText === 'string' ? body.sourceText.trim() : '';
      const attachment =
        body.attachment && typeof body.attachment === 'object' ? body.attachment : null;

      if (!sourceText && !attachment) {
        res.status(400).json({
          error: 'Iltimos, matn kiriting yoki PDF/rasm faylini yuklang.',
        });
        return;
      }

      const rawMode = body.mode;
      const mode: OutputMode =
        rawMode === 'test_only' || rawMode === 'qa_only' || rawMode === 'both'
          ? rawMode
          : 'both';
      const rawSubtype = body.testSubtype;
      const testSubtype: TestSubtype =
        rawSubtype === 'single_choice' ||
        rawSubtype === 'multiple_choice' ||
        rawSubtype === 'mixed'
          ? rawSubtype
          : 'mixed';
      const rawCount = Number(body.questionCount ?? 6);
      const questionCount = Number.isFinite(rawCount)
        ? Math.min(20, Math.max(1, Math.round(rawCount)))
        : 6;
      const selection: GenerationSelection = {
        mode,
        testSubtype: mode === 'qa_only' ? undefined : testSubtype,
        questionCount,
        includeKeyPoints: Boolean(body.includeKeyPoints),
        includeKeyDates: Boolean(body.includeKeyDates),
      };
      const rawLang = typeof body.language === 'string' ? body.language : 'uz';
      const language: LanguageCode =
        rawLang === 'tg' || rawLang === 'ru' || rawLang === 'en' ? rawLang : 'uz';

      const systemInstruction = buildStudyPackPrompt(selection, language);
      const contentBlocks: Array<
        | { type: 'text'; text: string }
        | { type: 'document'; mime_type: string; data: string }
        | { type: 'image'; mime_type: string; data: string }
      > = [];

      if (attachment) {
        const mimeType = typeof attachment.mimeType === 'string' ? attachment.mimeType : '';
        const base64Data =
          typeof attachment.base64Data === 'string' ? sanitizeBase64(attachment.base64Data) : '';
        if (!ALLOWED_ATTACHMENT_TYPES.has(mimeType) || !base64Data) {
          res.status(400).json({ error: 'Biriktirilgan fayl turi qo‘llab-quvvatlanmaydi.' });
          return;
        }
        contentBlocks.push(
          mimeType === 'application/pdf'
            ? { type: 'document', mime_type: mimeType, data: base64Data }
            : { type: 'image', mime_type: mimeType, data: base64Data },
        );
      }

      contentBlocks.push({
        type: 'text',
        text: sourceText
          ? `MATN:\n<<<\n${sourceText.slice(0, 60000)}\n>>>`
          : 'Biriktirilgan hujjat yoki rasm asosida qat’iy belgilangan rejimda material yarating.',
      });

      const ai = getGeminiClient();
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: contentBlocks,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: STUDY_PACK_JSON_SCHEMA,
        },
        generation_config: {
          thinking_level: 'medium',
        },
        store: false,
      });

      const rawOutput = interaction.output_text?.trim();
      if (!rawOutput) {
        res.status(502).json({
          error: 'Model bo‘sh javob qaytardi. Iltimos, qayta urinib ko‘ring.',
        });
        return;
      }

      const parsed = parseJsonSafe(rawOutput);
      const studyPack = normalizeStudyPack(parsed, selection);
      res.json({ studyPack });
    } catch (error) {
      const { status, message } = mapGeminiError(error);
      res.status(status).json({ error: message });
    }
  });

  // Strict teacher evaluator matching the exact EvaluationInput -> EvaluationResult JSON schema.
  app.post('/api/evaluate-answer', async (req: Request, res: Response) => {
    try {
      const body = req.body ?? {};
      const question_id =
        typeof body.question_id === 'string' && body.question_id.trim()
          ? body.question_id.trim()
          : '';
      const type = body.type === 'mcq' || body.type === 'open_qa' ? body.type : null;
      const question = typeof body.question === 'string' ? body.question.trim() : '';
      const source_chunk =
        typeof body.source_chunk === 'string' ? body.source_chunk.trim() : '';
      const file_name =
        typeof body.file_name === 'string' && body.file_name.trim()
          ? body.file_name.trim()
          : 'MATN';
      const student_answer =
        typeof body.student_answer === 'string' ? body.student_answer.trim() : '';
      const page_or_slide =
        typeof body.page_or_slide === 'number' &&
        Number.isInteger(body.page_or_slide) &&
        body.page_or_slide >= 1
          ? body.page_or_slide
          : null;
      const correct_option_id: OptionId | null =
        body.correct_option_id === 'A' ||
        body.correct_option_id === 'B' ||
        body.correct_option_id === 'C' ||
        body.correct_option_id === 'D'
          ? body.correct_option_id
          : null;
      const key_points = Array.isArray(body.key_points)
        ? body.key_points.map((p: unknown) => String(p).trim()).filter(Boolean)
        : [];
      const langKey: LanguageCode =
        body.language === 'tg' || body.language === 'ru' || body.language === 'en'
          ? body.language
          : 'uz';
      const langLabel = LANGUAGE_NAMES[langKey];

      if (!question_id || !type || !question || !source_chunk || !student_answer) {
        res.status(400).json({
          error:
            'Baholash uchun question_id, type, question, source_chunk va student_answer majburiy.',
        });
        return;
      }

      const evalInput: EvaluationInput = {
        question_id,
        type,
        question,
        correct_option_id,
        key_points,
        source_chunk,
        file_name,
        page_or_slide,
        student_answer,
      };

      const systemInstruction = `Siz o‘quv materiallari asosida test va mazmuniy savol-javobni baholovchi qat’iy, adolatli va rag‘batlantiruvchi o‘qituvchisiz.
Chiqish matnlari tili (feedback_short, matched_points, missing_points, next_hint): ${langLabel}.

Qoidalar:
1. Faqat "source_chunk" ichidagi ma’lumotga tayaning. Tashqi bilimlarni haqiqat deb qabul qilmang.
2. Agar type == "mcq" bo‘lsa:
   - student_answer ni correct_option_id bilan solishtiring.
   - To‘g‘ri bo‘lsa verdict: "correct", score: 1; noto‘g‘ri bo‘lsa verdict: "incorrect", score: 0.
   - feedback_short da nima uchun to‘g‘ri/noto‘g‘riligini qisqa tushuntiring.
3. Agar type == "open_qa" bo‘lsa:
   - So‘zma-so‘z moslikni talab qilmang; mantiq, sabab-oqibat va key_points qamrovini baholang.
   - verdict faqat "correct", "partial" yoki "incorrect" bo‘lsin.
   - score 0 dan 1 gacha son bo‘lsin (masalan, 0.65).
   - matched_points da to‘g‘ri tushunilgan fikrlarni, missing_points da tushib qolgan muhim shart yoki g‘oyalarni yozing.
4. next_hint da talabani kamsitmasdan, keyingi urinishda nimaga e’tibor berish kerakligini 1 jumlada ayting.
5. citation.file_name, citation.page_or_slide va citation.excerpt ni kirish ma’lumotlaridan aynan oling.
6. Javobni FAQAT berilgan JSON sxemasida qaytaring (tushuntirish matnisiz).`;

      const ai = getGeminiClient();
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: `KIRISH MA'LUMOTLARI:\n${JSON.stringify(evalInput, null, 2)}`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: STRICT_EVAL_SCHEMA,
        },
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      });

      const rawOutput = interaction.output_text?.trim();
      if (!rawOutput) {
        res.status(502).json({ error: 'Baholash natijasi bo‘sh qaytdi.' });
        return;
      }

      const parsed = parseJsonSafe(rawOutput);
      const validated = validateEvaluationResult(parsed, evalInput);
      const strictResult = JSON.parse(formatStrictEvaluationJson(validated));
      res.json(strictResult);
    } catch (error) {
      const { status, message } = mapGeminiError(error);
      res.status(status).json({ error: message });
    }
  });

  // Evaluate a student's written answer to an open_qa question against rubric key_points.
  app.post('/api/evaluate-open-answer', async (req: Request, res: Response) => {
    try {
      const { question, keyPoints, sourceChunk, userAnswer, language } = req.body ?? {};
      if (
        typeof question !== 'string' ||
        !Array.isArray(keyPoints) ||
        keyPoints.length === 0 ||
        typeof userAnswer !== 'string' ||
        userAnswer.trim().length < 3
      ) {
        res.status(400).json({ error: 'Tekshirish uchun javob matnini kiriting.' });
        return;
      }

      const langKey: LanguageCode =
        language === 'tg' || language === 'ru' || language === 'en' ? language : 'uz';
      const langLabel = LANGUAGE_NAMES[langKey];

      const numberedPoints = keyPoints
        .map((pt, i) => `${i}: ${String(pt)}`)
        .join('\n');

      const ai = getGeminiClient();
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: `Siz metodist-baholovchisiz. Talaba javobini FAQAT berilgan asosiy nuqtalar (key_points) va manba parchasi (source_chunk) asosida xolis baholang. Izohni ${langLabel} tilida qisqa va aniq (1–2 gap) yozing. coveredIndexes ga talaba javobida mazmunan yoritilgan nuqtalarning 0-dan boshlanuvchi indekslarini kiriting.`,
        input: `Savol: ${question}\n\nManba parchasi: ${String(sourceChunk ?? '')}\n\nAsosiy nuqtalar:\n${numberedPoints}\n\nTalaba javobi:\n${userAnswer.trim()}`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: OPEN_EVAL_SCHEMA,
        },
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      });

      const rawOutput = interaction.output_text?.trim();
      if (!rawOutput) {
        res.status(502).json({ error: 'Baholash natijasi bo‘sh qaytdi.' });
        return;
      }

      const parsed = parseJsonSafe(rawOutput) as {
        coveredIndexes?: number[];
        feedback?: string;
      };
      const coveredIndexes = Array.isArray(parsed.coveredIndexes)
        ? parsed.coveredIndexes.filter(
            (n) => Number.isInteger(n) && n >= 0 && n < keyPoints.length,
          )
        : [];

      res.json({
        coveredIndexes,
        feedback: typeof parsed.feedback === 'string' ? parsed.feedback.trim() : '',
      });
    } catch (error) {
      const { status, message } = mapGeminiError(error);
      res.status(status).json({ error: message });
    }
  });

  // Real server-side text translator supporting tg, uz, ru, en, and ky via Gemini Interactions API.
  app.post('/api/translate-text', async (req: Request, res: Response) => {
    try {
      const body = req.body ?? {};
      const sourceText =
        typeof body.sourceText === 'string' ? body.sourceText.trim() : '';
      const targetLangRaw =
        typeof body.targetLang === 'string' ? body.targetLang.trim() : 'uz';
      const sourceLangRaw =
        typeof body.sourceLang === 'string' ? body.sourceLang.trim() : 'auto';

      const validTargets = new Set<AppLocale>(['tg', 'uz', 'ru', 'en', 'ky']);
      const targetLang: AppLocale = validTargets.has(targetLangRaw as AppLocale)
        ? (targetLangRaw as AppLocale)
        : 'uz';
      const sourceLang: AppLocale | 'auto' =
        sourceLangRaw === 'auto' || validTargets.has(sourceLangRaw as AppLocale)
          ? (sourceLangRaw as AppLocale | 'auto')
          : 'auto';

      if (!sourceText) {
        res.status(400).json({ error: 'Tarjima qilish uchun matn kiriting.' });
        return;
      }
      if (sourceText.length > 8000) {
        res.status(400).json({
          error: 'Matn hajmi 8000 belgidan oshmasligi kerak.',
        });
        return;
      }

      const ai = getGeminiClient();
      const prompt = buildTranslatePrompt(sourceText, sourceLang, targetLang);
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction:
          'You are an accurate academic and legal translator. Preserve legal article citations (e.g., 130¹, №1096), formulas, numbers, and paragraph breaks faithfully. Output ONLY the translated text.',
        input: prompt,
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      });

      const translatedText = interaction.output_text?.trim();
      if (!translatedText) {
        res.status(502).json({
          error: 'Tarjima natijasi bo‘sh qaytdi. Qayta urinib ko‘ring.',
        });
        return;
      }

      res.json({
        translatedText,
        sourceLang,
        targetLang,
      });
    } catch (error) {
      const { status, message } = mapGeminiError(error);
      res.status(status).json({ error: message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get(/.*/, (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Metodist server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
