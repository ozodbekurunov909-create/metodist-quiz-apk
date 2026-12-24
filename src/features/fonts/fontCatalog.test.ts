import assert from 'node:assert/strict';
import test from 'node:test';
import {
  FONT_CATALOG,
  FONT_STORAGE_KEY,
  applyFontGlobally,
  loadSavedFontId,
} from './fontCatalog.ts';

test('FONT_CATALOG defaults to robot and includes 12+ varied Cyrillic/Latin fonts', () => {
  assert.equal(FONT_CATALOG[0].id, 'robot');
  assert.ok(FONT_CATALOG.length >= 12);
  const ids = new Set(FONT_CATALOG.map((f) => f.id));
  assert.ok(ids.has('caveat'));
  assert.ok(ids.has('marck'));
  assert.ok(ids.has('bad_script'));
  assert.ok(ids.has('merriweather'));
  assert.ok(ids.has('lora'));
  assert.ok(ids.has('eb_garamond'));
  assert.ok(ids.has('jetbrains'));
  assert.ok(ids.has('inter'));
});

test('applyFontGlobally persists font id to localStorage and falls back safely', () => {
  const store = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', {
    value: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
      clear: () => store.clear(),
      key: () => null,
      length: 0,
    },
    configurable: true,
    writable: true,
  });

  const applied = applyFontGlobally('caveat');
  assert.equal(applied.id, 'caveat');
  assert.equal(store.get(FONT_STORAGE_KEY), 'caveat');
  assert.equal(loadSavedFontId(), 'caveat');

  store.set(FONT_STORAGE_KEY, 'unknown_font');
  assert.equal(loadSavedFontId(), 'robot');
});
