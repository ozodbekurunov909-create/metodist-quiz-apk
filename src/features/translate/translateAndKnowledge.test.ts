import test from 'node:test';
import assert from 'node:assert/strict';
import {
  KNOWLEDGE_WALLPAPERS,
  isKnowledgeWallpaperUnlocked,
  type AppLocale,
} from '../../data/knowledgeWallpapers';
import { SUPPORTED_LOCALES, TRANSLATIONS } from '../../data/translations';
import {
  TRANSLATE_HISTORY_KEY,
  clearTranslationHistory,
  loadTranslationHistory,
  removeTranslationRecord,
  saveTranslationRecord,
} from './translateStorage';

function installMemoryLocalStorage() {
  const store = new Map<string, string>();
  const mockStorage: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
  Object.defineProperty(globalThis, 'localStorage', {
    value: mockStorage,
    configurable: true,
    writable: true,
  });
  return store;
}

test('all 5 supported locales define complete, clean UI translations including Kyrgyz', () => {
  const codes = SUPPORTED_LOCALES.map((l) => l.code);
  assert.deepEqual(codes, ['tg', 'uz', 'ru', 'en', 'ky']);

  const requiredKeys = Object.keys(TRANSLATIONS.uz);
  for (const code of codes as AppLocale[]) {
    for (const key of requiredKeys) {
      const value = TRANSLATIONS[code][key];
      assert.ok(value && value.trim().length > 0, `Missing ${code}.${key}`);
      assert.ok(!value.includes('catalogs'), `Typo left in ${code}.${key}: ${value}`);
    }
  }
  assert.equal(TRANSLATIONS.ky.nav_vault, 'Каталар');
  assert.equal(TRANSLATIONS.ky.nav_wallpapers, 'Тушкагаздар');
});

test('KNOWLEDGE_WALLPAPERS covers tiers 0..5 and enforces accuracy + answered thresholds', () => {
  const tiers = new Set(KNOWLEDGE_WALLPAPERS.map((w) => w.tier));
  for (const tier of [0, 1, 2, 3, 4, 5]) {
    assert.ok(tiers.has(tier as 0 | 1 | 2 | 3 | 4 | 5), `Missing tier ${tier}`);
  }

  for (const wp of KNOWLEDGE_WALLPAPERS) {
    for (const locale of ['tg', 'uz', 'ru', 'en', 'ky'] as AppLocale[]) {
      assert.ok(wp.names[locale].trim().length > 0);
    }
  }

  const tier1 = KNOWLEDGE_WALLPAPERS.find((w) => w.id === 'wp_notebook_lines')!;
  assert.equal(isKnowledgeWallpaperUnlocked(tier1, 49, 10), false);
  assert.equal(isKnowledgeWallpaperUnlocked(tier1, 60, 4), false);
  assert.equal(isKnowledgeWallpaperUnlocked(tier1, 50, 5), true);

  const tier5 = KNOWLEDGE_WALLPAPERS.find((w) => w.tier === 5)!;
  assert.equal(isKnowledgeWallpaperUnlocked(tier5, 89, 50), false);
  assert.equal(isKnowledgeWallpaperUnlocked(tier5, 92, 40), true);
});

test('translateStorage persists records under quiz_translate_history_v1 and supports cap/remove/clear', () => {
  const backing = installMemoryLocalStorage();
  assert.equal(TRANSLATE_HISTORY_KEY, 'quiz_translate_history_v1');
  assert.deepEqual(loadTranslationHistory(), []);

  const after1 = saveTranslationRecord({
    sourceLang: 'tg',
    targetLang: 'uz',
    sourceText: 'Салом, донишҷӯ!',
    translatedText: 'Salom, talaba!',
  });
  assert.equal(after1.length, 1);
  assert.ok(backing.has(TRANSLATE_HISTORY_KEY));

  const idToRemove = after1[0].id;
  assert.equal(removeTranslationRecord(idToRemove).length, 0);

  for (let i = 0; i < 55; i += 1) {
    saveTranslationRecord({
      sourceLang: 'auto',
      targetLang: 'ky',
      sourceText: `Text ${i}`,
      translatedText: `Котормо ${i}`,
    });
  }
  assert.equal(loadTranslationHistory().length, 50);
  assert.equal(clearTranslationHistory().length, 0);
});
