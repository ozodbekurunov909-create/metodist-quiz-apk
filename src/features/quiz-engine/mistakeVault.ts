import type { GradingResult, QuestionItem } from './types';

export const VAULT_KEY = 'quiz_mistake_vault_v1';

export interface VaultEntry {
  question: QuestionItem;
  lastResult: GradingResult;
  wrongCount: number;
  updatedAt: string;
}

function getStorage(): Storage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

export function loadMistakeVault(): VaultEntry[] {
  const storage = getStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(VAULT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as VaultEntry[]) : [];
  } catch {
    return [];
  }
}

export function recordAttemptInVault(
  question: QuestionItem,
  result: GradingResult,
  nowIso: string = new Date().toISOString(),
): VaultEntry[] {
  const current = loadMistakeVault();
  const existingIdx = current.findIndex((e) => e.question.id === question.id);
  const storage = getStorage();

  if (result.verdict === 'correct') {
    const next =
      existingIdx >= 0
        ? current.filter((_, i) => i !== existingIdx)
        : current;
    try {
      storage?.setItem(VAULT_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
    return next;
  }

  const nextEntry: VaultEntry = {
    question,
    lastResult: result,
    wrongCount: existingIdx >= 0 ? current[existingIdx].wrongCount + 1 : 1,
    updatedAt: nowIso,
  };

  const next =
    existingIdx >= 0
      ? current.map((item, i) => (i === existingIdx ? nextEntry : item))
      : [nextEntry, ...current];

  try {
    storage?.setItem(VAULT_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota errors
  }

  return next;
}

export function removeFromMistakeVault(questionId: string): VaultEntry[] {
  const next = loadMistakeVault().filter((e) => e.question.id !== questionId);
  try {
    getStorage()?.setItem(VAULT_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota errors
  }
  return next;
}

export function clearMistakeVault(): VaultEntry[] {
  try {
    getStorage()?.setItem(VAULT_KEY, JSON.stringify([]));
  } catch {
    // Ignore quota errors
  }
  return [];
}
