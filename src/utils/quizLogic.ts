import type {
  DifficultyLevel,
  GroundingItemResult,
  GroundingReport,
  McqOption,
  McqQuestion,
  OpenQaQuestion,
  OptionId,
  QuizPayload,
  QuizQuestion,
  QuizStats,
  TopicViolation,
} from '../types/quiz';

const VALID_OPTION_IDS: readonly OptionId[] = ['A', 'B', 'C', 'D'];
const VALID_DIFFICULTIES: readonly DifficultyLevel[] = ['easy', 'medium', 'hard'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asNonEmptyString(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`Maydon "${field}" bo'sh bo'lmagan matn bo'lishi kerak.`);
  }
  return value.trim();
}

function parsePageOrSlide(value: unknown): number | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  if (typeof value === 'number' && Number.isInteger(value) && value >= 1) {
    return value;
  }
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) {
    const num = Number.parseInt(value.trim(), 10);
    return num >= 1 ? num : null;
  }
  return null;
}

function normalizeDifficulty(value: unknown): DifficultyLevel {
  if (typeof value === 'string') {
    const lower = value.trim().toLowerCase() as DifficultyLevel;
    if (VALID_DIFFICULTIES.includes(lower)) {
      return lower;
    }
  }
  return 'medium';
}

export function validateQuestion(raw: unknown, index: number): QuizQuestion {
  if (!isRecord(raw)) {
    throw new Error(`Savol #${index + 1} obyekt formatida emas.`);
  }

  const id =
    typeof raw.id === 'string' && raw.id.trim().length > 0
      ? raw.id.trim()
      : `q_${index + 1}`;
  const topic = asNonEmptyString(raw.topic, `questions[${index}].topic`);
  const difficulty = normalizeDifficulty(raw.difficulty);
  const question = asNonEmptyString(raw.question, `questions[${index}].question`);
  const source_chunk = asNonEmptyString(
    raw.source_chunk,
    `questions[${index}].source_chunk`,
  );
  const page_or_slide = parsePageOrSlide(raw.page_or_slide);

  if (raw.type === 'mcq') {
    if (!Array.isArray(raw.options) || raw.options.length !== 4) {
      throw new Error(
        `Savol "${id}" (mcq) aniq 4 ta variantga ega bo'lishi shart.`,
      );
    }

    const parsedOptions: McqOption[] = raw.options.map((opt, optIdx) => {
      if (!isRecord(opt)) {
        throw new Error(`Savol "${id}" varianti #${optIdx + 1} noto'g'ri.`);
      }
      const rawOptId =
        typeof opt.id === 'string' ? opt.id.trim().toUpperCase() : VALID_OPTION_IDS[optIdx];
      const optId = VALID_OPTION_IDS.includes(rawOptId as OptionId)
        ? (rawOptId as OptionId)
        : VALID_OPTION_IDS[optIdx];
      const text = asNonEmptyString(opt.text, `questions[${index}].options[${optIdx}].text`);
      return { id: optId, text };
    });

    const uniqueIds = new Set(parsedOptions.map((o) => o.id));
    if (uniqueIds.size !== 4) {
      parsedOptions.forEach((opt, i) => {
        opt.id = VALID_OPTION_IDS[i];
      });
    }

    const rawCorrect =
      typeof raw.correct_option_id === 'string'
        ? raw.correct_option_id.trim().toUpperCase()
        : '';
    if (!VALID_OPTION_IDS.includes(rawCorrect as OptionId)) {
      throw new Error(
        `Savol "${id}" uchun correct_option_id A, B, C yoki D bo'lishi kerak.`,
      );
    }

    const explanation = asNonEmptyString(
      raw.explanation,
      `questions[${index}].explanation`,
    );

    const mcq: McqQuestion = {
      id,
      type: 'mcq',
      topic,
      difficulty,
      question,
      options: parsedOptions as [McqOption, McqOption, McqOption, McqOption],
      correct_option_id: rawCorrect as OptionId,
      explanation,
      source_chunk,
      page_or_slide,
    };
    return mcq;
  }

  if (raw.type === 'open_qa') {
    if (!Array.isArray(raw.key_points) || raw.key_points.length < 2) {
      throw new Error(
        `Savol "${id}" (open_qa) kamida 2 ta (tavsiya: 3-5 ta) key_points nuqtasiga ega bo'lishi kerak.`,
      );
    }
    const key_points = raw.key_points
      .map((p) => (typeof p === 'string' ? p.trim() : ''))
      .filter((p) => p.length > 0)
      .slice(0, 5);

    if (key_points.length < 2) {
      throw new Error(`Savol "${id}" uchun key_points bo'sh bo'lmasligi kerak.`);
    }

    const openQa: OpenQaQuestion = {
      id,
      type: 'open_qa',
      topic,
      difficulty,
      question,
      key_points,
      source_chunk,
      page_or_slide,
    };
    return openQa;
  }

  throw new Error(
    `Savol "${id}" turi noto'g'ri: faqat "mcq" yoki "open_qa" ruxsat etiladi.`,
  );
}

export function validateQuizPayload(raw: unknown): QuizPayload {
  if (!isRecord(raw)) {
    throw new Error('JSON javob obyekt formatida bo\'lishi kerak.');
  }
  if (!Array.isArray(raw.questions) || raw.questions.length === 0) {
    throw new Error('"questions" ro\'yxati bo\'sh bo\'lmasligi kerak.');
  }
  const questions = raw.questions.map((item, idx) => validateQuestion(item, idx));
  return { questions };
}

/**
 * Finds adjacent questions that share the same normalized topic (Rule 4).
 */
export function hasAdjacentDuplicateTopics(
  questions: readonly QuizQuestion[],
): TopicViolation[] {
  const violations: TopicViolation[] = [];
  for (let i = 1; i < questions.length; i += 1) {
    const prevTopic = questions[i - 1].topic.trim().toLowerCase();
    const currTopic = questions[i].topic.trim().toLowerCase();
    if (prevTopic === currTopic) {
      violations.push({
        indexA: i - 1,
        indexB: i,
        topic: questions[i].topic,
      });
    }
  }
  return violations;
}

/**
 * Reorders questions so that the same topic never appears consecutively whenever
 * mathematically possible, while also keeping mcq and open_qa evenly mixed.
 */
export function interleaveTopics(
  questions: readonly QuizQuestion[],
): QuizQuestion[] {
  if (questions.length <= 1) {
    return questions.map((q, i) => ({ ...q, id: `q_${i + 1}` }));
  }

  // Group by normalized topic key, preserving original order inside each topic.
  const buckets = new Map<string, QuizQuestion[]>();
  for (const q of questions) {
    const key = q.topic.trim().toLowerCase();
    const list = buckets.get(key) ?? [];
    list.push(q);
    buckets.set(key, list);
  }

  const result: QuizQuestion[] = [];
  let prevTopicKey: string | null = null;
  let prevType: string | null = null;

  while (result.length < questions.length) {
    const candidates = Array.from(buckets.entries()).filter(
      ([, list]) => list.length > 0,
    );

    // Prefer topics different from the previous one, with largest remaining count first.
    const nonSameTopic = candidates.filter(([key]) => key !== prevTopicKey);
    const pool = nonSameTopic.length > 0 ? nonSameTopic : candidates;

    pool.sort((a, b) => {
      // First prioritize largest remaining bucket so we never paint ourselves into a corner.
      if (b[1].length !== a[1].length) {
        return b[1].length - a[1].length;
      }
      // Tie-breaker: prefer alternating question type (mcq <-> open_qa).
      const aAlt = a[1][0].type !== prevType ? 1 : 0;
      const bAlt = b[1][0].type !== prevType ? 1 : 0;
      return bAlt - aAlt;
    });

    const [chosenKey, chosenList] = pool[0];
    const nextItem = chosenList.shift()!;
    result.push(nextItem);
    prevTopicKey = chosenKey;
    prevType = nextItem.type;
  }

  return result.map((q, idx) => ({
    ...q,
    id: `q_${idx + 1}`,
  }));
}

function normalizeTextForMatch(text: string): string {
  return text
    .toLowerCase()
    .replace(/[‘’`ʻʼ'"“”«»]/g, "'")
    .replace(/[^\p{L}\p{N}\s']/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Verifies how closely each question's source_chunk appears in the provided text.
 * Uses exact substring match first, then token-overlap ratio for minor OCR variance.
 */
export function verifySourceGrounding(
  questions: readonly QuizQuestion[],
  sourceText: string,
): GroundingReport {
  const normalizedSource = normalizeTextForMatch(sourceText);
  const sourceTokens = new Set(
    normalizedSource.split(' ').filter((w) => w.length >= 3),
  );

  const results: Record<string, GroundingItemResult> = {};
  let groundedCount = 0;

  for (const q of questions) {
    const normalizedChunk = normalizeTextForMatch(q.source_chunk);
    if (!normalizedSource || !normalizedChunk) {
      results[q.id] = { id: q.id, grounded: false, matchScore: 0 };
      continue;
    }

    if (normalizedSource.includes(normalizedChunk)) {
      results[q.id] = { id: q.id, grounded: true, matchScore: 1 };
      groundedCount += 1;
      continue;
    }

    const chunkTokens = normalizedChunk
      .split(' ')
      .filter((w) => w.length >= 3);
    if (chunkTokens.length === 0) {
      results[q.id] = { id: q.id, grounded: false, matchScore: 0 };
      continue;
    }

    let matched = 0;
    for (const token of chunkTokens) {
      if (sourceTokens.has(token)) {
        matched += 1;
      }
    }
    const score = Number((matched / chunkTokens.length).toFixed(2));
    const grounded = score >= 0.65;
    if (grounded) {
      groundedCount += 1;
    }
    results[q.id] = { id: q.id, grounded, matchScore: score };
  }

  return {
    checkedCount: questions.length,
    groundedCount,
    results,
  };
}

/**
 * Computes summary statistics across questions and active quiz session state.
 */
export function computeQuizStats(
  questions: readonly QuizQuestion[],
  mcqAnswers: Record<string, OptionId>,
  openCheckedPoints: Record<string, boolean[]>,
): QuizStats {
  const topicsSet = new Set<string>();
  const difficultyCounts: Record<DifficultyLevel, number> = {
    easy: 0,
    medium: 0,
    hard: 0,
  };

  let mcqCount = 0;
  let openCount = 0;
  let mcqAnswered = 0;
  let mcqCorrect = 0;
  let openEvaluated = 0;
  let openPointsChecked = 0;
  let openPointsTotal = 0;
  let citationsPresent = 0;

  for (const q of questions) {
    topicsSet.add(q.topic.trim());
    difficultyCounts[q.difficulty] += 1;
    if (q.source_chunk.trim().length > 0) {
      citationsPresent += 1;
    }

    if (q.type === 'mcq') {
      mcqCount += 1;
      const chosen = mcqAnswers[q.id];
      if (chosen) {
        mcqAnswered += 1;
        if (chosen === q.correct_option_id) {
          mcqCorrect += 1;
        }
      }
    } else {
      openCount += 1;
      openPointsTotal += q.key_points.length;
      const checks = openCheckedPoints[q.id];
      if (Array.isArray(checks) && checks.length > 0) {
        const countChecked = checks.filter(Boolean).length;
        openPointsChecked += countChecked;
        if (countChecked > 0) {
          openEvaluated += 1;
        }
      }
    }
  }

  return {
    total: questions.length,
    mcqCount,
    openCount,
    topicCount: topicsSet.size,
    topics: Array.from(topicsSet),
    difficultyCounts,
    mcqAnswered,
    mcqCorrect,
    openEvaluated,
    openPointsChecked,
    openPointsTotal,
    citationsPresent,
  };
}

/**
 * Serializes ONLY the exact schema specified in Rule 5 — zero wrapper prose.
 */
export function formatStrictJson(payload: QuizPayload): string {
  const cleanQuestions = payload.questions.map((q) => {
    if (q.type === 'mcq') {
      return {
        id: q.id,
        type: 'mcq' as const,
        topic: q.topic,
        difficulty: q.difficulty,
        question: q.question,
        options: q.options.map((o) => ({ id: o.id, text: o.text })),
        correct_option_id: q.correct_option_id,
        explanation: q.explanation,
        source_chunk: q.source_chunk,
        page_or_slide: q.page_or_slide,
      };
    }
    return {
      id: q.id,
      type: 'open_qa' as const,
      topic: q.topic,
      difficulty: q.difficulty,
      question: q.question,
      key_points: [...q.key_points],
      source_chunk: q.source_chunk,
      page_or_slide: q.page_or_slide,
    };
  });

  return JSON.stringify({ questions: cleanQuestions }, null, 2);
}

/**
 * Strips accidental markdown code fences if a raw model string includes them.
 */
export function parseJsonSafe(rawText: string): unknown {
  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;
  return JSON.parse(candidate);
}
