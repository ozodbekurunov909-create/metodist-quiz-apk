import assert from 'node:assert/strict';
import test from 'node:test';
import {
  INTRO_STORAGE_KEY,
  completeFirstLaunchIntro,
  loadIntroState,
  markLocaleChosen,
  resetFirstLaunchIntro,
} from './firstLaunchIntro.ts';

function installMemoryStorage() {
  const store = new Map<string, string>();
  const mockStorage: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key) {
      store.delete(key);
    },
    setItem(key, value) {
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

test('firstLaunchIntro defaults to Tajik (tg), saves locale choice, completes, and resets cleanly', () => {
  const store = installMemoryStorage();

  const initial = loadIntroState();
  assert.deepEqual(initial, {
    localeSelected: false,
    introCompleted: false,
    locale: 'tg',
  });

  const chosen = markLocaleChosen('ky');
  assert.equal(chosen.locale, 'ky');
  assert.equal(chosen.localeSelected, true);
  assert.equal(chosen.introCompleted, false);
  assert.ok(store.has(INTRO_STORAGE_KEY));

  const completed = completeFirstLaunchIntro();
  assert.equal(completed.locale, 'ky');
  assert.equal(completed.localeSelected, true);
  assert.equal(completed.introCompleted, true);
  assert.ok(typeof completed.completedAt === 'string');

  const reloaded = loadIntroState();
  assert.equal(reloaded.introCompleted, true);
  assert.equal(reloaded.locale, 'ky');

  resetFirstLaunchIntro();
  assert.equal(store.has(INTRO_STORAGE_KEY), false);
  assert.equal(loadIntroState().introCompleted, false);
  assert.equal(loadIntroState().locale, 'tg');
});
