import type { ArenaMode, OptionItem, QuestionItem } from './types';

export function fisherYates<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Interleaves questions across topics (reducing consecutive duplicate topics)
 * and shuffles options with Fisher-Yates for anti-memorization.
 */
export function buildMixedSession(
  questions: readonly QuestionItem[],
  rng: () => number = Math.random,
): QuestionItem[] {
  const byTopic = new Map<string, QuestionItem[]>();
  for (const q of fisherYates(questions, rng)) {
    const key = q.topic.trim().toLowerCase();
    const bucket = byTopic.get(key) ?? [];
    bucket.push(q);
    byTopic.set(key, bucket);
  }

  const ordered: QuestionItem[] = [];
  let prevTopicKey: string | null = null;

  while (ordered.length < questions.length) {
    const entries = Array.from(byTopic.entries()).filter(
      ([, list]) => list.length > 0,
    );
    const nonSame = entries.filter(([k]) => k !== prevTopicKey);
    const pool = nonSame.length > 0 ? nonSame : entries;

    pool.sort((a, b) => b[1].length - a[1].length);
    const [pickedKey, pickedList] = pool[0];
    const nextItem = pickedList.shift()!;
    ordered.push(nextItem);
    prevTopicKey = pickedKey;
  }

  return ordered.map((q) => {
    if (
      (q.type === 'mcq' || q.type === 'single_choice' || q.type === 'multi_select') &&
      q.options &&
      q.options.length > 0
    ) {
      const shuffledOptions: OptionItem[] = fisherYates(q.options, rng);
      return { ...q, options: shuffledOptions };
    }
    return { ...q };
  });
}

/**
 * Builds a tailored session for any Arena mode while preserving anti-memorization.
 */
export function buildModeSession(
  questions: readonly QuestionItem[],
  mode: ArenaMode,
  rng: () => number = Math.random,
): QuestionItem[] {
  if (mode === 'open_qa') {
    const openOnly = questions.filter((q) => q.type === 'open_qa');
    return buildMixedSession(openOnly, rng);
  }
  if (mode === 'combo_sprint') {
    // Prioritize quick-checkable questions mixed with open items if needed.
    return buildMixedSession(questions, rng);
  }
  return buildMixedSession(questions, rng);
}
