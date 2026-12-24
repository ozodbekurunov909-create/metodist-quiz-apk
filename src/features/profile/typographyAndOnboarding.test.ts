import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TYPOGRAPHY_PROFILES,
  detectHasFormula,
  pickVariedPresentation,
} from './typographyAndMarking';
import {
  DEFAULT_ONBOARDING_STATE,
  ONBOARDING_KEY,
  loadOnboardingState,
  saveOnboardingPreferences,
} from './onboarding';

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

test('pickVariedPresentation varies styles across consecutive items and flags surprise slots', () => {
  const p0 = pickVariedPresentation(0, 'mcq', false);
  const p1 = pickVariedPresentation(1, 'mcq', false);
  const p2 = pickVariedPresentation(2, 'mcq', false);
  const p3 = pickVariedPresentation(3, 'mcq', true);
  const p6 = pickVariedPresentation(6, 'mcq', false);

  assert.equal(p0.marking.style, 'radio_pill');
  assert.equal(p0.typography.fontRole, 'sans_clean');
  assert.equal(p1.marking.style, 'multi_chip');
  assert.equal(p1.marking.showSelectionOrder, true);
  assert.equal(p2.marking.style, 'handwriting_decode');
  assert.equal(p2.typography.fontRole, 'handwriting_note');
  assert.equal(p2.typography.handwritingTiltDeg, -1.5);
  assert.equal(p3.marking.style, 'match_pair');
  assert.equal(p3.typography.fontRole, 'mono_formula');
  assert.equal(p6.surpriseSlot, 'pochrk_challenge');

  const openPlain = pickVariedPresentation(1, 'open_qa', false);
  assert.equal(openPlain.marking.style, 'highlight_span');
  assert.equal(openPlain.typography.id, TYPOGRAPHY_PROFILES.serif_book.id);

  const openFormula = pickVariedPresentation(6, 'open_qa', true);
  assert.equal(openFormula.typography.id, TYPOGRAPHY_PROFILES.mono_formula.id);
  assert.equal(openFormula.surpriseSlot, 'vault_throwback');
});

test('detectHasFormula identifies math, chemistry, and HTTP tokens accurately', () => {
  assert.equal(detectHasFormula('x² + px + q = 0 tenglama'), true);
  assert.equal(detectHasFormula('Merge Sort O(n log n) ishlaydi'), true);
  assert.equal(detectHasFormula('Oddiy tarixiy matn va tushuncha'), false);
});

test('onboarding storage persists preferences under quiz_onboarding_v1 and marks completion', () => {
  const backing = installMemoryLocalStorage();
  assert.equal(ONBOARDING_KEY, 'quiz_onboarding_v1');

  const init = loadOnboardingState();
  assert.deepEqual(init, DEFAULT_ONBOARDING_STATE);
  assert.equal(init.completed, false);

  const patched = saveOnboardingPreferences({
    preferredMode: 'mixed_mcq',
    pochrkTolerance: 'high',
    preferredFontRoles: ['serif_book', 'handwriting_note'],
  });
  assert.equal(patched.completed, false);
  assert.equal(patched.preferredMode, 'mixed_mcq');
  assert.ok(backing.has(ONBOARDING_KEY));

  const done = saveOnboardingPreferences({ sampleCompletedCount: 2 }, true);
  assert.equal(done.completed, true);
  assert.ok(Boolean(done.completedAt));
  assert.equal(loadOnboardingState().pochrkTolerance, 'high');
});
