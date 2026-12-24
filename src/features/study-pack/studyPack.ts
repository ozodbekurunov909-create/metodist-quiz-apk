import type {
  LanguageCode,
  OptionId,
  QuizQuestion,
  SampleDocument,
} from '../../types/quiz';

export type OutputMode = 'test_only' | 'qa_only' | 'both';
export type TestSubtype = 'single_choice' | 'multiple_choice' | 'mixed';

export interface GenerationSelection {
  mode: OutputMode;           // 'test_only' | 'qa_only' | 'both'
  testSubtype?: TestSubtype;  // faqat 'test_only' yoki 'both' da ishlaydi
  questionCount: number;
  includeKeyPoints: boolean;
  includeKeyDates: boolean;
}

export interface TestItem {
  id: string;
  subtype: 'single_choice' | 'multiple_choice';
  question: string;
  options: string[];
  correctIndexes: number[];   // single_choice -> 1 ta, multiple_choice -> >= 2 ta
  sourceRef?: string;
}

export interface QaItem {
  id: string;
  question: string;
  answer: string;
  keyPoints?: string[];
  sourceRef?: string;
}

export interface GeneratedStudyPack {
  mode: OutputMode;
  tests: TestItem[];          // 'qa_only' bo'lsa bo'sh []
  qaList: QaItem[];           // 'test_only' bo'lsa bo'sh []
  keyPoints: string[];
  keyDates: { date: string; event: string; sourceRef?: string }[];
}

export const STUDY_PACK_JSON_SCHEMA = {
  type: 'object',
  properties: {
    tests: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          subtype: { type: 'string', enum: ['single_choice', 'multiple_choice'] },
          question: { type: 'string' },
          options: { type: 'array', items: { type: 'string' } },
          correctIndexes: { type: 'array', items: { type: 'integer' } },
          sourceRef: { type: 'string' },
        },
        required: ['id', 'subtype', 'question', 'options', 'correctIndexes'],
      },
    },
    qaList: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          question: { type: 'string' },
          answer: { type: 'string' },
          keyPoints: { type: 'array', items: { type: 'string' } },
          sourceRef: { type: 'string' },
        },
        required: ['id', 'question', 'answer'],
      },
    },
    keyPoints: {
      type: 'array',
      items: { type: 'string' },
    },
    keyDates: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          date: { type: 'string' },
          event: { type: 'string' },
          sourceRef: { type: 'string' },
        },
        required: ['date', 'event'],
      },
    },
  },
  required: ['tests', 'qaList', 'keyPoints', 'keyDates'],
};

const LANG_LABEL: Record<LanguageCode, string> = {
  uz: "O'zbek tili (Lotin yozuvi)",
  tg: 'Тоҷикӣ (Кириллица)',
  ru: 'Русский язык',
  en: 'English',
};

export function buildStudyPackPrompt(
  selection: GenerationSelection,
  language: LanguageCode,
): string {
  const subtype = selection.testSubtype ?? 'mixed';
  const count = Math.min(20, Math.max(1, Math.round(selection.questionCount)));

  const modeRule =
    selection.mode === 'test_only'
      ? `FAQAT "tests" massivini yarating (jami ${count} ta). "qaList" massivi QAT'IY BO'SH [] bo'lsin!`
      : selection.mode === 'qa_only'
        ? `FAQAT "qaList" massivini yarating (jami ${count} ta). "tests" massivi QAT'IY BO'SH [] bo'lsin!`
        : `Ham "tests", ham "qaList" yarating (jami ~${count} ta: yarmi test, yarmi savol-javob).`;

  const subtypeRule =
    selection.mode === 'qa_only'
      ? ''
      : subtype === 'single_choice'
        ? 'Barcha testlar "single_choice" bo‘lsin: 4 ta variant, correctIndexes da FAQAT 1 ta indeks.'
        : subtype === 'multiple_choice'
          ? 'Barcha testlar "multiple_choice" bo‘lsin: 4 ta variant, correctIndexes da KAMIDA 2 ta to‘g‘ri indeks.'
          : 'Testlar "single_choice" va "multiple_choice" aralash bo‘lsin (single_choice -> 1 indeks, multiple_choice -> >=2 indeks).';

  const extrasRule = [
    selection.includeKeyPoints
      ? '"keyPoints" ga manbadagi 4–7 ta eng muhim qisqa fikr/qoidani kiriting.'
      : '"keyPoints" massivi QAT\'IY BO\'SH [] bo\'lsin.',
    selection.includeKeyDates
      ? '"keyDates" ga manbada uchragan sana/yil/modda raqamlari va voqealarni kiriting (agar bo\'lmasa []).'
      : '"keyDates" massivi QAT\'IY BO\'SH [] bo\'lsin.',
  ].join('\n');

  return `Siz o'quv hujjatlari va OCR rasmlaridan qat'iy manbaga asoslangan material tuzuvchi metodistsiz.
Chiqish tili: ${LANG_LABEL[language] ?? LANG_LABEL.uz}.

QAT'IY QOIDALAR:
1. Faqat berilgan matn/hujjatdagi faktlarga tayaning. Tashqaridan hech narsa qo'shmang.
2. ${modeRule}
${subtypeRule ? `3. ${subtypeRule}\n` : ''}4. ${extrasRule}
5. Har bir elementda imkon qadar "sourceRef" (masalan, "Sahifa 2" yoki "Slayd 1") ko'rsating.
6. Javobni FAQAT JSON sxemasida qaytaring.`;
}

function clampIndexes(indexes: unknown, optionCount: number): number[] {
  if (!Array.isArray(indexes)) return [0];
  const valid = Array.from(
    new Set(
      indexes
        .map((n) => Number(n))
        .filter((n) => Number.isInteger(n) && n >= 0 && n < optionCount),
    ),
  ).sort((a, b) => a - b);
  return valid;
}

export function normalizeStudyPack(
  raw: unknown,
  selection: GenerationSelection,
): GeneratedStudyPack {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const desiredSubtype = selection.testSubtype ?? 'mixed';

  // Strict enforcement: NEVER leak Q&A when test_only, NEVER leak tests when qa_only
  const tests: TestItem[] =
    selection.mode === 'qa_only' || !Array.isArray(obj.tests)
      ? []
      : obj.tests
          .map((item, idx): TestItem | null => {
            if (!item || typeof item !== 'object') return null;
            const rec = item as Record<string, unknown>;
            const question = typeof rec.question === 'string' ? rec.question.trim() : '';
            const options = Array.isArray(rec.options)
              ? rec.options.map((o) => String(o).trim()).filter(Boolean)
              : [];
            if (!question || options.length < 2) return null;

            const rawSubtype =
              rec.subtype === 'multiple_choice' || rec.subtype === 'single_choice'
                ? rec.subtype
                : 'single_choice';
            const subtype: 'single_choice' | 'multiple_choice' =
              desiredSubtype === 'single_choice'
                ? 'single_choice'
                : desiredSubtype === 'multiple_choice'
                  ? 'multiple_choice'
                  : rawSubtype;

            let correctIndexes = clampIndexes(rec.correctIndexes, options.length);
            if (subtype === 'single_choice') {
              correctIndexes = [correctIndexes[0] ?? 0];
            } else if (correctIndexes.length < 2) {
              const fallbackSecond = correctIndexes[0] === 0 ? 1 : 0;
              correctIndexes = Array.from(
                new Set([correctIndexes[0] ?? 0, Math.min(options.length - 1, fallbackSecond)]),
              ).sort((a, b) => a - b);
            }

            return {
              id:
                typeof rec.id === 'string' && rec.id.trim()
                  ? rec.id.trim()
                  : `t_${idx + 1}`,
              subtype,
              question,
              options,
              correctIndexes,
              sourceRef:
                typeof rec.sourceRef === 'string' && rec.sourceRef.trim()
                  ? rec.sourceRef.trim()
                  : undefined,
            };
          })
          .filter((x): x is TestItem => x !== null);

  const qaList: QaItem[] =
    selection.mode === 'test_only' || !Array.isArray(obj.qaList)
      ? []
      : obj.qaList
          .map((item, idx): QaItem | null => {
            if (!item || typeof item !== 'object') return null;
            const rec = item as Record<string, unknown>;
            const question = typeof rec.question === 'string' ? rec.question.trim() : '';
            const answer = typeof rec.answer === 'string' ? rec.answer.trim() : '';
            if (!question || !answer) return null;
            const keyPoints = Array.isArray(rec.keyPoints)
              ? rec.keyPoints.map((k) => String(k).trim()).filter(Boolean)
              : undefined;
            return {
              id:
                typeof rec.id === 'string' && rec.id.trim()
                  ? rec.id.trim()
                  : `qa_${idx + 1}`,
              question,
              answer,
              keyPoints: keyPoints && keyPoints.length > 0 ? keyPoints : undefined,
              sourceRef:
                typeof rec.sourceRef === 'string' && rec.sourceRef.trim()
                  ? rec.sourceRef.trim()
                  : undefined,
            };
          })
          .filter((x): x is QaItem => x !== null);

  const keyPoints =
    selection.includeKeyPoints && Array.isArray(obj.keyPoints)
      ? obj.keyPoints.map((p) => String(p).trim()).filter(Boolean)
      : [];

  const keyDates: { date: string; event: string; sourceRef?: string }[] =
    selection.includeKeyDates && Array.isArray(obj.keyDates)
      ? obj.keyDates
          .map((d): { date: string; event: string; sourceRef?: string } | null => {
            if (!d || typeof d !== 'object') return null;
            const rec = d as Record<string, unknown>;
            const date = typeof rec.date === 'string' ? rec.date.trim() : '';
            const event = typeof rec.event === 'string' ? rec.event.trim() : '';
            if (!date || !event) return null;
            return {
              date,
              event,
              sourceRef:
                typeof rec.sourceRef === 'string' && rec.sourceRef.trim()
                  ? rec.sourceRef.trim()
                  : undefined,
            };
          })
          .filter((x): x is { date: string; event: string; sourceRef?: string } => x !== null)
      : [];

  return {
    mode: selection.mode,
    tests,
    qaList,
    keyPoints,
    keyDates,
  };
}

export function extractDatesFromSourceText(
  sourceText: string,
  fileName: string,
): { date: string; event: string; sourceRef?: string }[] {
  const results: { date: string; event: string; sourceRef?: string }[] = [];
  const seen = new Set<string>();
  const sentences = sourceText
    .replace(/\r\n/g, '\n')
    .split(/(?<=[.!?])\s+|\n+/);

  let currentRef = fileName;
  const dateRegex =
    /\b((?:19|20)\d{2}(?:-yil|\s*сол|\s*г\.?)?|\d{1,2}[./]\d{1,2}[./](?:19|20)\d{2}|№\s*\d+|130¹|modda\s*\d+)\b/i;

  for (const rawLine of sentences) {
    const marker = rawLine.match(/\[(Sahifa|Slayd|Саҳифа|Слайд)\s+(\d+)\]/i);
    if (marker) {
      currentRef = `${fileName} · ${marker[1]} ${marker[2]}`;
    }
    const clean = rawLine.replace(/\[(Sahifa|Slayd|Саҳифа|Слайд)\s+\d+\]/gi, '').trim();
    const match = clean.match(dateRegex);
    if (match && clean.length >= 16) {
      const date = match[1].trim();
      const key = `${date}|${clean.slice(0, 40)}`;
      if (!seen.has(key)) {
        seen.add(key);
        results.push({
          date,
          event: clean.slice(0, 160),
          sourceRef: currentRef,
        });
      }
    }
    if (results.length >= 6) break;
  }
  return results;
}

export function buildStudyPackFromQuestions(
  questions: QuizQuestion[],
  sourceLabel: string,
  sourceText: string,
  selection: GenerationSelection,
): GeneratedStudyPack {
  const desiredSubtype = selection.testSubtype ?? 'mixed';
  const letterToIndex: Record<OptionId, number> = { A: 0, B: 1, C: 2, D: 3 };

  const rawTests: TestItem[] = [];
  const rawQa: QaItem[] = [];

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const sourceRef =
      q.page_or_slide !== null
        ? `${sourceLabel} · Sahifa/Slayd ${q.page_or_slide}`
        : sourceLabel;

    if (q.type === 'mcq') {
      const correctIdx = letterToIndex[q.correct_option_id] ?? 0;
      const subtype: 'single_choice' | 'multiple_choice' =
        desiredSubtype === 'multiple_choice'
          ? 'multiple_choice'
          : desiredSubtype === 'single_choice'
            ? 'single_choice'
            : i % 3 === 2
              ? 'multiple_choice'
              : 'single_choice';

      let correctIndexes = [correctIdx];
      if (subtype === 'multiple_choice') {
        const extra = (correctIdx + 1) % q.options.length;
        correctIndexes = [correctIdx, extra].sort((a, b) => a - b);
      }

      rawTests.push({
        id: `t_${rawTests.length + 1}`,
        subtype,
        question: q.question,
        options: q.options.map((o) => o.text),
        correctIndexes,
        sourceRef,
      });
    } else {
      rawQa.push({
        id: `qa_${rawQa.length + 1}`,
        question: q.question,
        answer: q.source_chunk,
        keyPoints: q.key_points,
        sourceRef,
      });
    }
  }

  // If user requested only tests and we also have open_qa items, keep strict test list
  const keyPoints = selection.includeKeyPoints
    ? Array.from(
        new Set(
          questions.flatMap((q) =>
            q.type === 'open_qa' ? q.key_points.slice(0, 2) : [q.topic],
          ),
        ),
      ).slice(0, 6)
    : [];

  const keyDates = selection.includeKeyDates
    ? extractDatesFromSourceText(sourceText, sourceLabel)
    : [];

  return normalizeStudyPack(
    {
      tests: selection.mode === 'qa_only' ? [] : rawTests,
      qaList: selection.mode === 'test_only' ? [] : rawQa,
      keyPoints,
      keyDates,
    },
    selection,
  );
}

export function buildSampleStudyPack(
  sample: SampleDocument,
  selection: GenerationSelection,
): GeneratedStudyPack {
  return buildStudyPackFromQuestions(
    sample.quiz.questions,
    sample.sourceLabel,
    sample.sourceText,
    selection,
  );
}
