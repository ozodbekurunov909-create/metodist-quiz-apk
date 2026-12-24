import type { AppLocale } from '../../data/knowledgeWallpapers';

export interface TranslationRecord {
  id: string;
  sourceLang: AppLocale | 'auto';
  targetLang: AppLocale;
  sourceText: string;
  translatedText: string;
  createdAt: string;
}

export const TRANSLATE_HISTORY_KEY = 'quiz_translate_history_v1';

function getStorage(): Storage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

export function loadTranslationHistory(): TranslationRecord[] {
  const storage = getStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(TRANSLATE_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as TranslationRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveTranslationRecord(
  record: Omit<TranslationRecord, 'id' | 'createdAt'>,
): TranslationRecord[] {
  const current = loadTranslationHistory();
  const nextItem: TranslationRecord = {
    ...record,
    id: `tr_${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  const next = [nextItem, ...current].slice(0, 50);
  try {
    getStorage()?.setItem(TRANSLATE_HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota errors
  }
  return next;
}

export function removeTranslationRecord(id: string): TranslationRecord[] {
  const next = loadTranslationHistory().filter((item) => item.id !== id);
  try {
    getStorage()?.setItem(TRANSLATE_HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota errors
  }
  return next;
}

export function clearTranslationHistory(): TranslationRecord[] {
  try {
    getStorage()?.setItem(TRANSLATE_HISTORY_KEY, JSON.stringify([]));
  } catch {
    // Ignore quota errors
  }
  return [];
}
