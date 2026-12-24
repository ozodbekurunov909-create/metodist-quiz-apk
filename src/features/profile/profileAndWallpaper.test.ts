import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_USER_PROFILE,
  WALLPAPER_CATALOG,
  getWallpaperStyle,
} from './profileAndWallpaper';
import {
  PROFILE_KEY,
  evaluateWallpaperUnlocks,
  loadUserProfile,
  saveUserProfile,
  selectWallpaper,
} from './profileStorage';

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

test('loadUserProfile seeds default profile under quiz_user_profile_v1', () => {
  const backing = installMemoryLocalStorage();
  assert.equal(PROFILE_KEY, 'quiz_user_profile_v1');

  const profile = loadUserProfile();
  assert.equal(profile.userId, DEFAULT_USER_PROFILE.userId);
  assert.equal(profile.activeWallpaperId, 'wp_snow_clean');
  assert.ok(backing.has(PROFILE_KEY));
});

test('evaluateWallpaperUnlocks unlocks streak and vault_cleared wallpapers accurately', () => {
  installMemoryLocalStorage();

  const initial = loadUserProfile();
  const afterDay1 = evaluateWallpaperUnlocks(initial);
  assert.ok(afterDay1.unlockedWallpaperIds.includes('wp_snow_clean'));
  assert.ok(afterDay1.unlockedWallpaperIds.includes('wp_sky_mist'));
  assert.ok(!afterDay1.unlockedWallpaperIds.includes('wp_math_draft'));
  assert.ok(!afterDay1.unlockedWallpaperIds.includes('wp_mint_prism'));
  assert.ok(!afterDay1.unlockedWallpaperIds.includes('wp_warm_paper'));

  const afterStreak2 = evaluateWallpaperUnlocks({ ...afterDay1, streakDays: 2 });
  assert.ok(afterStreak2.unlockedWallpaperIds.includes('wp_math_draft'));
  assert.ok(!afterStreak2.unlockedWallpaperIds.includes('wp_mint_prism'));

  const afterVault5 = evaluateWallpaperUnlocks({
    ...afterStreak2,
    vaultClearedCount: 5,
  });
  assert.ok(afterVault5.unlockedWallpaperIds.includes('wp_mint_prism'));
  assert.ok(!afterVault5.unlockedWallpaperIds.includes('wp_warm_paper'));

  const afterVault15 = evaluateWallpaperUnlocks({
    ...afterVault5,
    vaultClearedCount: 15,
  });
  assert.equal(afterVault15.unlockedWallpaperIds.length, WALLPAPER_CATALOG.length);
});

test('selectWallpaper enforces lock rules and persists active selection', () => {
  installMemoryLocalStorage();
  loadUserProfile();

  const missing = selectWallpaper('wp_nonexistent');
  assert.equal(missing.ok, false);
  assert.equal(missing.reason, 'Oboi topilmadi');

  const locked = selectWallpaper('wp_warm_paper');
  assert.equal(locked.ok, false);
  assert.equal(locked.reason, 'Bu oboi hali ochilmagan');

  const freeOk = selectWallpaper('wp_sky_mist');
  assert.equal(freeOk.ok, true);
  assert.equal(freeOk.profile.activeWallpaperId, 'wp_sky_mist');
  assert.equal(loadUserProfile().activeWallpaperId, 'wp_sky_mist');

  saveUserProfile({ ...freeOk.profile, streakDays: 3 });
  evaluateWallpaperUnlocks(loadUserProfile());
  const unlockedMath = selectWallpaper('wp_math_draft');
  assert.equal(unlockedMath.ok, true);
  assert.equal(getWallpaperStyle(unlockedMath.wallpaper!).backgroundSize, '20px 20px');
});
