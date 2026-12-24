export type WallpaperUnlockRule =
  | { type: 'free' }
  | { type: 'vault_cleared'; minCleared: number }
  | { type: 'streak'; days: number };

export interface WallpaperItem {
  id: string;
  name: string;
  category: 'clean' | 'math_grid' | 'botanical' | 'academic';
  previewCss: string; // Yorqin/och fon yoki SVG naqsh CSS qiymati
  cardSurfaceAlpha: number; // Kartalar ustidagi oq/och qatlam zichligi (0.88..0.98)
  unlockRule: WallpaperUnlockRule;
}

export interface UserProfileData {
  userId: string;
  fullName: string;
  faculty: string;
  course: number;
  preferredLanguage: 'uz' | 'tg' | 'ru' | 'en';
  activeWallpaperId: string;
  unlockedWallpaperIds: string[];
  dailyGoalQuestions: number;
  streakDays: number;
  totalAnswered: number;
  totalCorrect: number;
  vaultClearedCount: number;
  updatedAt: string;
}

export const WALLPAPER_CATALOG: WallpaperItem[] = [
  {
    id: 'wp_snow_clean',
    name: 'Oq Tiniq (Standart)',
    category: 'clean',
    previewCss: 'linear-gradient(180deg, #ffffff 0%, #f4f7fb 100%)',
    cardSurfaceAlpha: 0.98,
    unlockRule: { type: 'free' },
  },
  {
    id: 'wp_sky_mist',
    name: 'Tonggi Osmon',
    category: 'clean',
    previewCss: 'linear-gradient(135deg, #eef6ff 0%, #f8fbff 60%, #e7f3ef 100%)',
    cardSurfaceAlpha: 0.95,
    unlockRule: { type: 'free' },
  },
  {
    id: 'wp_math_draft',
    name: 'Daftar Katagi (Yengil)',
    category: 'math_grid',
    previewCss:
      'radial-gradient(circle at 1px 1px, rgba(37, 99, 235, 0.14) 1px, transparent 0)',
    cardSurfaceAlpha: 0.92,
    unlockRule: { type: 'streak', days: 2 },
  },
  {
    id: 'wp_mint_prism',
    name: 'Yalpiz Nur',
    category: 'botanical',
    previewCss: 'linear-gradient(145deg, #ecfdf5 0%, #f0f9ff 55%, #fefce8 100%)',
    cardSurfaceAlpha: 0.93,
    unlockRule: { type: 'vault_cleared', minCleared: 5 },
  },
  {
    id: 'wp_warm_paper',
    name: 'Kitob Varaqasi',
    category: 'academic',
    previewCss: 'linear-gradient(180deg, #fffdf7 0%, #f7f2e7 100%)',
    cardSurfaceAlpha: 0.94,
    unlockRule: { type: 'vault_cleared', minCleared: 15 },
  },
];

export const DEFAULT_USER_PROFILE: UserProfileData = {
  userId: 'usr_local_1',
  fullName: 'Talaba Profili',
  faculty: 'Matematika',
  course: 1,
  preferredLanguage: 'uz',
  activeWallpaperId: 'wp_snow_clean',
  unlockedWallpaperIds: ['wp_snow_clean', 'wp_sky_mist'],
  dailyGoalQuestions: 15,
  streakDays: 1,
  totalAnswered: 0,
  totalCorrect: 0,
  vaultClearedCount: 0,
  updatedAt: new Date().toISOString(),
};

export function getWallpaperById(wallpaperId: string): WallpaperItem {
  return (
    WALLPAPER_CATALOG.find((w) => w.id === wallpaperId) ?? WALLPAPER_CATALOG[0]
  );
}

export function getWallpaperStyle(wallpaper: WallpaperItem): {
  backgroundColor: string;
  backgroundImage: string;
  backgroundSize?: string;
} {
  if (wallpaper.category === 'math_grid') {
    return {
      backgroundColor: '#f8fafc',
      backgroundImage: wallpaper.previewCss,
      backgroundSize: '20px 20px',
    };
  }
  return {
    backgroundColor: '#f6f7f9',
    backgroundImage: wallpaper.previewCss,
  };
}
