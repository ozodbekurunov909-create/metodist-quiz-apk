import {
  DEFAULT_USER_PROFILE,
  type UserProfileData,
  WALLPAPER_CATALOG,
  type WallpaperItem,
} from './profileAndWallpaper';

export const PROFILE_KEY = 'quiz_user_profile_v1';

function getStorage(): Storage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

export function loadUserProfile(): UserProfileData {
  const storage = getStorage();
  if (!storage) return { ...DEFAULT_USER_PROFILE };
  try {
    const raw = storage.getItem(PROFILE_KEY);
    if (!raw) {
      const initial = {
        ...DEFAULT_USER_PROFILE,
        updatedAt: new Date().toISOString(),
      };
      storage.setItem(PROFILE_KEY, JSON.stringify(initial));
      return initial;
    }
    return { ...DEFAULT_USER_PROFILE, ...(JSON.parse(raw) as Partial<UserProfileData>) };
  } catch {
    return { ...DEFAULT_USER_PROFILE };
  }
}

export function saveUserProfile(profile: UserProfileData): UserProfileData {
  const next: UserProfileData = {
    ...profile,
    updatedAt: new Date().toISOString(),
  };
  try {
    getStorage()?.setItem(PROFILE_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota errors
  }
  return next;
}

export function evaluateWallpaperUnlocks(
  profile: UserProfileData,
): UserProfileData {
  const unlocked = new Set(profile.unlockedWallpaperIds);
  for (const wp of WALLPAPER_CATALOG) {
    const rule = wp.unlockRule;
    if (rule.type === 'free') unlocked.add(wp.id);
    if (rule.type === 'streak' && profile.streakDays >= rule.days) {
      unlocked.add(wp.id);
    }
    if (
      rule.type === 'vault_cleared' &&
      profile.vaultClearedCount >= rule.minCleared
    ) {
      unlocked.add(wp.id);
    }
  }
  return saveUserProfile({
    ...profile,
    unlockedWallpaperIds: Array.from(unlocked),
  });
}

export function selectWallpaper(wallpaperId: string): {
  ok: boolean;
  reason?: string;
  profile: UserProfileData;
  wallpaper?: WallpaperItem;
} {
  const profile = loadUserProfile();
  const wallpaper = WALLPAPER_CATALOG.find((w) => w.id === wallpaperId);
  if (!wallpaper) {
    return { ok: false, reason: 'Oboi topilmadi', profile };
  }
  if (!profile.unlockedWallpaperIds.includes(wallpaperId)) {
    return { ok: false, reason: 'Bu oboi hali ochilmagan', profile };
  }
  const updated = saveUserProfile({
    ...profile,
    activeWallpaperId: wallpaperId,
  });
  return { ok: true, profile: updated, wallpaper };
}
