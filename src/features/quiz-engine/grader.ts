import type {
  GradingResult,
  MistakeVaultEntry,
  QuestionItem,
} from './types';

export function gradeMcqInstant(
  question: QuestionItem,
  selectedOptionId: string,
): GradingResult {
  const isCorrect = selectedOptionId === question.correctOptionId;
  return {
    questionId: question.id,
    mode: 'mcq',
    verdict: isCorrect ? 'correct' : 'incorrect',
    score: isCorrect ? 1 : 0,
    feedbackShort: isCorrect
      ? question.explanation ?? "To'g'ri javob."
      : question.explanation ?? 'Tanlangan variant mos kelmadi.',
    matchedPoints: isCorrect ? [question.topic] : [],
    missingPoints: isCorrect ? [] : [question.topic],
    citation: question.citation,
    nextHint: isCorrect
      ? "Keyingi savolga o'ting yoki sababini o'zingizcha 1 jumlada izohlang."
      : `${question.citation.pageOrSlide ?? 'Tegishli'} betdagi manba parchasini qayta ko'ring.`,
  };
}

export function gradeMultiSelectInstant(
  question: QuestionItem,
  selectedIds: readonly string[],
): GradingResult {
  const expected = new Set(question.correctOptionIds ?? []);
  const chosen = new Set(selectedIds);
  if (expected.size === 0) {
    return gradeMcqInstant(question, selectedIds[0] ?? '');
  }

  let truePos = 0;
  let falsePos = 0;
  for (const id of chosen) {
    if (expected.has(id)) truePos += 1;
    else falsePos += 1;
  }

  const rawScore = Math.max(0, (truePos - falsePos * 0.5) / expected.size);
  const score = Number(Math.min(1, rawScore).toFixed(2));
  const isExact = truePos === expected.size && falsePos === 0;
  const verdict = isExact ? 'correct' : score >= 0.35 ? 'partial' : 'incorrect';

  const optMap = new Map((question.options ?? []).map((o) => [o.id, o.text]));
  const matchedPoints = Array.from(chosen)
    .filter((id) => expected.has(id))
    .map((id) => optMap.get(id) ?? id);
  const missingPoints = Array.from(expected)
    .filter((id) => !chosen.has(id))
    .map((id) => optMap.get(id) ?? id);

  return {
    questionId: question.id,
    mode: 'mcq',
    verdict,
    score,
    feedbackShort:
      question.explanation ??
      (isExact
        ? 'Barcha to‘g‘ri variantlar aniq tanlandi.'
        : `${truePos}/${expected.size} ta to‘g‘ri variant topildi.`),
    matchedPoints,
    missingPoints,
    citation: question.citation,
    nextHint: isExact
      ? 'Barakalla — barcha shartlarni to‘g‘ri ajratdingiz.'
      : 'Manbadagi har bir shartni alohida tekshirib, noto‘g‘ri qo‘shimcha variantlarni chiqarib tashlang.',
  };
}

export function gradeTrueFalseInstant(
  question: QuestionItem,
  selectedValue: boolean,
): GradingResult {
  const isCorrect = selectedValue === question.correctBoolean;
  return {
    questionId: question.id,
    mode: 'mcq',
    verdict: isCorrect ? 'correct' : 'incorrect',
    score: isCorrect ? 1 : 0,
    feedbackShort:
      question.explanation ??
      (isCorrect
        ? 'Hukm manbaga muvofiq to‘g‘ri baholandi.'
        : 'Ushbu hukm manbadagi faktga zid.'),
    matchedPoints: isCorrect ? [question.topic] : [],
    missingPoints: isCorrect ? [] : [question.topic],
    citation: question.citation,
    nextHint: isCorrect
      ? 'Keyingi savolda ham faktning aniq chegarasiga e’tibor bering.'
      : 'Iqtibosdagi fe’l va shartlarni ("faqat", "emas", "talab qilmaydi") qayta o‘qing.',
  };
}

export function gradeFillBlankInstant(
  question: QuestionItem,
  userInput: string,
): GradingResult {
  const normalized = userInput
    .trim()
    .toLowerCase()
    .replace(/[‘’`ʻʼ]/g, "'")
    .replace(/\s+/g, ' ');
  const accepted = (question.acceptedAnswers ?? []).map((a) =>
    a
      .trim()
      .toLowerCase()
      .replace(/[‘’`ʻʼ]/g, "'")
      .replace(/\s+/g, ' '),
  );
  const isCorrect =
    normalized.length > 0 &&
    accepted.some((ans) => normalized === ans || normalized.includes(ans));

  return {
    questionId: question.id,
    mode: 'mcq',
    verdict: isCorrect ? 'correct' : 'incorrect',
    score: isCorrect ? 1 : 0,
    feedbackShort:
      question.explanation ??
      (isCorrect
        ? 'Bo‘sh o‘rin manbaga mos tarzda to‘ldirildi.'
        : `Kutilgan atama: ${(question.acceptedAnswers ?? []).slice(0, 2).join(' / ')}.`),
    matchedPoints: isCorrect ? [userInput.trim()] : [],
    missingPoints: isCorrect ? [] : question.acceptedAnswers?.slice(0, 1) ?? [],
    citation: question.citation,
    nextHint: isCorrect
      ? 'Ajoyib — muhim atamani aniq eslab qoldingiz.'
      : 'Manba parchasidagi tayanch atamaga yana bir bor e’tibor bering.',
  };
}

export function gradeOrderingInstant(
  question: QuestionItem,
  userOrder: readonly string[],
): GradingResult {
  const expected = question.correctOrder ?? [];
  if (expected.length === 0) {
    return gradeMcqInstant(question, '');
  }
  let matches = 0;
  for (let i = 0; i < expected.length; i += 1) {
    if (userOrder[i] === expected[i]) matches += 1;
  }
  const score = Number((matches / expected.length).toFixed(2));
  const verdict =
    matches === expected.length
      ? 'correct'
      : score >= 0.35
        ? 'partial'
        : 'incorrect';

  return {
    questionId: question.id,
    mode: 'mcq',
    verdict,
    score,
    feedbackShort:
      question.explanation ??
      `${matches}/${expected.length} ta bosqich o‘z o‘rnida joylashtirildi.`,
    matchedPoints: expected.filter((step, idx) => userOrder[idx] === step),
    missingPoints: expected.filter((step, idx) => userOrder[idx] !== step),
    citation: question.citation,
    nextHint:
      verdict === 'correct'
        ? 'Bosqichlar ketma-ketligini to‘liq o‘zlashtirdingiz.'
        : 'Har bir bosqichning boshlanish sharti va natijasini zanjir sifatida solishtiring.',
  };
}

export function gradeMatchingInstant(
  question: QuestionItem,
  selections: Record<string, string>,
): GradingResult {
  const pairs = question.matchingPairs ?? [];
  if (pairs.length === 0) return gradeMcqInstant(question, '');

  const matchedPoints: string[] = [];
  const missingPoints: string[] = [];

  for (const pair of pairs) {
    if (selections[pair.id] === pair.right) {
      matchedPoints.push(`${pair.left} → ${pair.right}`);
    } else {
      missingPoints.push(`${pair.left} → ${pair.right}`);
    }
  }

  const score = Number((matchedPoints.length / pairs.length).toFixed(2));
  const verdict =
    matchedPoints.length === pairs.length
      ? 'correct'
      : score >= 0.35
        ? 'partial'
        : 'incorrect';

  return {
    questionId: question.id,
    mode: 'mcq',
    verdict,
    score,
    feedbackShort:
      question.explanation ??
      `${matchedPoints.length}/${pairs.length} ta juftlik to‘g‘ri moslashtirildi.`,
    matchedPoints,
    missingPoints,
    citation: question.citation,
    nextHint:
      verdict === 'correct'
        ? 'Barcha tushuncha va vazifalar aniq bog‘landi.'
        : 'Noto‘g‘ri moslashtirilgan atamalarni manbadagi ta’riflari bilan solishtiring.',
  };
}

/**
 * Updates the Mistake Vault cleanly:
 * - "incorrect" or "partial" -> upsert into vault and increment attempts.
 * - "correct" -> graduate (remove) from vault.
 */
export function updateMistakeVault(
  vault: readonly MistakeVaultEntry[],
  question: QuestionItem,
  result: GradingResult,
  nowIso: string = new Date().toISOString(),
): MistakeVaultEntry[] {
  const idx = vault.findIndex((entry) => entry.question.id === question.id);

  if (result.verdict === 'correct') {
    if (idx === -1) return [...vault];
    return vault.filter((entry) => entry.question.id !== question.id);
  }

  if (idx === -1) {
    return [
      {
        question,
        lastResult: result,
        attempts: 1,
        updatedAt: nowIso,
      },
      ...vault,
    ];
  }

  const next = [...vault];
  next[idx] = {
    question,
    lastResult: result,
    attempts: next[idx].attempts + 1,
    updatedAt: nowIso,
  };
  return next;
}
