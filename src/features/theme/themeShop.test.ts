import assert from 'node:assert/strict';
import test from 'node:test';
import {
  COIN_REWARDS,
  DEFAULT_THEME_ID,
  SHOP_THEMES,
  WALLET_STORAGE_KEY,
  activateTheme,
  calculateAttemptCoins,
  earnCoins,
  loadWallet,
  purchaseTheme,
} from './themeShop.ts';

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

test('SHOP_THEMES contains 13 localized themes covering all 5 tiers', () => {
  assert.equal(SHOP_THEMES.length, 13);
  const tiers = new Set(SHOP_THEMES.map((t) => t.tier));
  assert.deepEqual(tiers, new Set(['free', 'starter', 'mid', 'premium', 'legendary']));
  assert.equal(SHOP_THEMES[0].id, DEFAULT_THEME_ID);
  assert.equal(SHOP_THEMES[0].price, 0);
  for (const theme of SHOP_THEMES) {
    assert.ok(theme.names.tg && theme.names.uz && theme.names.ru && theme.names.en && theme.names.ky);
  }
});

test('calculateAttemptCoins applies exact coin rewards and Mistake Vault bonus', () => {
  assert.equal(calculateAttemptCoins({ mode: 'mcq', verdict: 'correct' }), COIN_REWARDS.mcqCorrect);
  assert.equal(calculateAttemptCoins({ mode: 'mcq', verdict: 'incorrect' }), 0);
  assert.equal(calculateAttemptCoins({ mode: 'open_qa', verdict: 'correct' }), COIN_REWARDS.openQaCorrect);
  assert.equal(calculateAttemptCoins({ mode: 'open_qa', verdict: 'partial' }), COIN_REWARDS.openQaPartial);
  assert.equal(calculateAttemptCoins({ mode: 'open_qa', verdict: 'incorrect' }), 0);
  assert.equal(
    calculateAttemptCoins({ mode: 'mcq', verdict: 'correct', clearedFromVault: true }),
    COIN_REWARDS.mcqCorrect + COIN_REWARDS.vaultClearedBonus,
  );
});

test('wallet persists earnings, enforces coin balance on purchase, and activates purchased themes', () => {
  const store = installMemoryStorage();
  const initial = loadWallet();
  assert.equal(initial.balance, 0);
  assert.equal(initial.activeThemeId, DEFAULT_THEME_ID);

  // Too expensive
  const failBuy = purchaseTheme(initial, 'pomir_tongi');
  assert.equal(failBuy.ok, false);
  assert.equal(failBuy.needed, 25);

  // Earn enough coins
  const funded = earnCoins(initial, 30);
  assert.equal(funded.balance, 30);
  assert.ok(store.has(WALLET_STORAGE_KEY));

  // Purchase Starter theme
  const bought = purchaseTheme(funded, 'pomir_tongi');
  assert.equal(bought.ok, true);
  assert.equal(bought.wallet.balance, 5);
  assert.equal(bought.wallet.totalSpent, 25);
  assert.equal(bought.wallet.activeThemeId, 'pomir_tongi');
  assert.ok(bought.wallet.purchasedThemeIds.includes('pomir_tongi'));

  // Switch back to free default without charging again
  const switched = activateTheme(bought.wallet, DEFAULT_THEME_ID);
  assert.equal(switched.activeThemeId, DEFAULT_THEME_ID);
  assert.equal(loadWallet().activeThemeId, DEFAULT_THEME_ID);
  assert.equal(loadWallet().balance, 5);
});
