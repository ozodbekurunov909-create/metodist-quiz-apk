import type {
  EvaluationInput,
  EvaluationResult,
  EvaluationVerdict,
  LanguageCode,
  McqQuestion,
  OptionId,
} from '../types/quiz';

const VALID_VERDICTS: readonly EvaluationVerdict[] = [
  'correct',
  'partial',
  'incorrect',
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function clampScore(value: unknown): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) {
    return 0;
  }
  return Number(Math.min(1, Math.max(0, num)).toFixed(2));
}

function parsePage(value: unknown): number | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  if (typeof value === 'number' && Number.isInteger(value) && value >= 1) {
    return value;
  }
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) {
    const parsed = Number.parseInt(value.trim(), 10);
    return parsed >= 1 ? parsed : null;
  }
  return null;
}

export function deriveVerdictFromScore(score: number): EvaluationVerdict {
  if (score >= 0.85) return 'correct';
  if (score >= 0.35) return 'partial';
  return 'incorrect';
}

/**
 * Deterministically evaluates an MCQ answer strictly per Rules 1, 2, 4, and 5
 * using only the question's source_chunk and correct_option_id.
 */
export function evaluateMcqDeterministic(
  question: McqQuestion,
  selectedOptionId: OptionId,
  fileName: string,
  language: LanguageCode = 'uz',
): EvaluationResult {
  const isCorrect = selectedOptionId === question.correct_option_id;
  const correctOption = question.options.find(
    (o) => o.id === question.correct_option_id,
  );
  const selectedOption = question.options.find(
    (o) => o.id === selectedOptionId,
  );

  const hintByLang: Record<LanguageCode, { ok: string; retry: string }> = {
    uz: {
      ok: 'Ajoyib natija — shu tushunchani keyingi savollarda sabab-oqibat nuqtayi nazaridan ham qo‘llab ko‘ring.',
      retry: `Keyingi urinishda ${question.page_or_slide !== null ? `${question.page_or_slide}-sahifa/slayddagi ` : ''}manba parchasining asosiy shartiga diqqat bilan qarang.`,
    },
    tg: {
      ok: 'Натиҷаи хуб — ҳамин мафҳумро дар саволҳои оянда низ аз нигоҳи сабабу натиҷа истифода баред.',
      retry: `Дар кӯшиши оянда ба шарти асосии иқтибоси ${question.page_or_slide !== null ? `саҳифа/слайди ${question.page_or_slide}` : 'манбаъ'} диққат диҳед.`,
    },
    ru: {
      ok: 'Отличный результат — используйте это понимание и в следующих вопросах на причинно-следственные связи.',
      retry: `В следующий раз внимательно сверьте ключевое условие в цитате${question.page_or_slide !== null ? ` (стр./слайд ${question.page_or_slide})` : ''}.`,
    },
    en: {
      ok: 'Solid work — carry this concept forward when analyzing cause-and-effect in the next items.',
      retry: `Next time, double-check the exact condition stated in the cited excerpt${question.page_or_slide !== null ? ` (page/slide ${question.page_or_slide})` : ''}.`,
    },
  };

  const hintPack = hintByLang[language] ?? hintByLang.uz;

  const matchedText = correctOption
    ? `${correctOption.id}: ${correctOption.text}`
    : question.correct_option_id;
  const wrongText = selectedOption
    ? `${selectedOption.id}: ${selectedOption.text}`
    : selectedOptionId;

  return {
    question_id: question.id,
    mode: 'mcq',
    verdict: isCorrect ? 'correct' : 'incorrect',
    score: isCorrect ? 1 : 0,
    feedback_short: question.explanation,
    matched_points: isCorrect ? [matchedText] : [],
    missing_points: isCorrect ? [] : [matchedText, `Tanlangan noto‘g‘ri variant — ${wrongText}`],
    citation: {
      file_name: fileName || 'MATN',
      page_or_slide: question.page_or_slide,
      excerpt: question.source_chunk,
    },
    next_hint: isCorrect ? hintPack.ok : hintPack.retry,
  };
}

/**
 * Validates and normalizes an EvaluationResult returned from the Gemini teacher
 * endpoint, enforcing Rule 2 (MCQ binary score) and Rule 3 (open_qa 0..1 score).
 */
export function validateEvaluationResult(
  raw: unknown,
  input: EvaluationInput,
): EvaluationResult {
  if (!isRecord(raw)) {
    throw new Error('Baholash JSON obyekt formatida bo‘lishi kerak.');
  }

  const mode = input.type;
  let score = clampScore(raw.score);
  let verdict: EvaluationVerdict;

  if (mode === 'mcq') {
    const selected = input.student_answer.trim().toUpperCase();
    const expected = (input.correct_option_id ?? '').trim().toUpperCase();
    const isCorrect = selected.length > 0 && selected === expected;
    verdict = isCorrect ? 'correct' : 'incorrect';
    score = isCorrect ? 1 : 0;
  } else {
    const rawVerdict =
      typeof raw.verdict === 'string'
        ? (raw.verdict.trim().toLowerCase() as EvaluationVerdict)
        : deriveVerdictFromScore(score);
    verdict = VALID_VERDICTS.includes(rawVerdict)
      ? rawVerdict
      : deriveVerdictFromScore(score);
  }

  const feedback_short =
    typeof raw.feedback_short === 'string' && raw.feedback_short.trim().length > 0
      ? raw.feedback_short.trim()
      : '';

  if (!feedback_short) {
    throw new Error('Baholash natijasida "feedback_short" bo‘sh bo‘lmasligi kerak.');
  }

  const matched_points = Array.isArray(raw.matched_points)
    ? raw.matched_points
        .map((p) => (typeof p === 'string' ? p.trim() : ''))
        .filter(Boolean)
    : [];

  const missing_points = Array.isArray(raw.missing_points)
    ? raw.missing_points
        .map((p) => (typeof p === 'string' ? p.trim() : ''))
        .filter(Boolean)
    : [];

  const rawCitation = isRecord(raw.citation) ? raw.citation : {};
  const citation = {
    file_name:
      typeof rawCitation.file_name === 'string' && rawCitation.file_name.trim()
        ? rawCitation.file_name.trim()
        : input.file_name || 'MATN',
    page_or_slide: parsePage(rawCitation.page_or_slide ?? input.page_or_slide),
    excerpt:
      typeof rawCitation.excerpt === 'string' && rawCitation.excerpt.trim()
        ? rawCitation.excerpt.trim()
        : input.source_chunk,
  };

  const next_hint =
    typeof raw.next_hint === 'string' && raw.next_hint.trim().length > 0
      ? raw.next_hint.trim()
      : '';

  if (!next_hint) {
    throw new Error('Baholash natijasida "next_hint" bo‘sh bo‘lmasligi kerak.');
  }

  return {
    question_id: input.question_id,
    mode,
    verdict,
    score,
    feedback_short,
    matched_points,
    missing_points,
    citation,
    next_hint,
  };
}

/**
 * Serializes a single evaluation strictly to the exact schema specified in Rule 5.
 */
export function formatStrictEvaluationJson(result: EvaluationResult): string {
  return JSON.stringify(
    {
      question_id: result.question_id,
      mode: result.mode,
      verdict: result.verdict,
      score: result.score,
      feedback_short: result.feedback_short,
      matched_points: result.matched_points,
      missing_points: result.missing_points,
      citation: {
        file_name: result.citation.file_name,
        page_or_slide: result.citation.page_or_slide,
        excerpt: result.citation.excerpt,
      },
      next_hint: result.next_hint,
    },
    null,
    2,
  );
}

/**
 * Computes average numeric score (0..1) across evaluated items.
 */
export function computeAverageEvaluationScore(
  evaluations: readonly EvaluationResult[],
): number | null {
  if (evaluations.length === 0) return null;
  const total = evaluations.reduce((acc, item) => acc + item.score, 0);
  return Number((total / evaluations.length).toFixed(2));
}
