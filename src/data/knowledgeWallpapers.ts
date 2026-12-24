export type AppLocale = 'tg' | 'uz' | 'ru' | 'en' | 'ky';

export interface KnowledgeWallpaper {
  id: string;
  tier: 0 | 1 | 2 | 3 | 4 | 5;
  requiredAccuracy: number; // 0..100
  requiredAnswered: number;
  category: 'clean' | 'math_grid' | 'botanical' | 'academic' | 'prism';
  previewCss: string;
  cardSurfaceAlpha: number;
  names: Record<AppLocale, string>;
}

export const KNOWLEDGE_WALLPAPERS: KnowledgeWallpaper[] = [
  {
    id: 'wp_snow_clean',
    tier: 0,
    requiredAccuracy: 0,
    requiredAnswered: 0,
    category: 'clean',
    previewCss: 'linear-gradient(180deg, #ffffff 0%, #f4f7fb 100%)',
    cardSurfaceAlpha: 0.98,
    names: {
      tg: 'Сафеди соф',
      uz: 'Oq Tiniq',
      ru: 'Чистый свет',
      en: 'Pure Snow',
      ky: 'Таза ак',
    },
  },
  {
    id: 'wp_pamir_dawn',
    tier: 0,
    requiredAccuracy: 0,
    requiredAnswered: 0,
    category: 'clean',
    previewCss: 'linear-gradient(135deg, #eef6ff 0%, #f8fbff 60%, #e7f3ef 100%)',
    cardSurfaceAlpha: 0.96,
    names: {
      tg: 'Субҳи Помир',
      uz: 'Pomir Tongi',
      ru: 'Утро Памира',
      en: 'Pamir Dawn',
      ky: 'Памир таңы',
    },
  },
  {
    id: 'wp_notebook_lines',
    tier: 1,
    requiredAccuracy: 50,
    requiredAnswered: 5,
    category: 'math_grid',
    previewCss:
      'repeating-linear-gradient(180deg, #ffffff 0px, #ffffff 23px, rgba(37,99,235,0.14) 24px)',
    cardSurfaceAlpha: 0.94,
    names: {
      tg: 'Хатчаи дафтар',
      uz: 'Daftar Chizig‘i',
      ru: 'Линии тетради',
      en: 'Ruled Sheet',
      ky: 'Дептер сызыгы',
    },
  },
  {
    id: 'wp_mint_glow',
    tier: 1,
    requiredAccuracy: 50,
    requiredAnswered: 5,
    category: 'botanical',
    previewCss: 'linear-gradient(145deg, #ecfdf5 0%, #f0f9ff 60%, #fefce8 100%)',
    cardSurfaceAlpha: 0.94,
    names: {
      tg: 'Нури пудина',
      uz: 'Yalpiz Nur',
      ru: 'Мятный свет',
      en: 'Mint Glow',
      ky: 'Жалбыз нуру',
    },
  },
  {
    id: 'wp_book_leaf',
    tier: 1,
    requiredAccuracy: 50,
    requiredAnswered: 5,
    category: 'academic',
    previewCss: 'linear-gradient(180deg, #fffdf7 0%, #f7f2e7 100%)',
    cardSurfaceAlpha: 0.95,
    names: {
      tg: 'Варақи китоб',
      uz: 'Kitob Varaqasi',
      ru: 'Книжный лист',
      en: 'Book Leaf',
      ky: 'Китеп барагы',
    },
  },
  {
    id: 'wp_dot_matrix',
    tier: 2,
    requiredAccuracy: 60,
    requiredAnswered: 10,
    category: 'math_grid',
    previewCss:
      'radial-gradient(circle at 1px 1px, rgba(30,64,175,0.16) 1px, transparent 0)',
    cardSurfaceAlpha: 0.93,
    names: {
      tg: 'Шабакаи нуқта',
      uz: 'Nuqtali To‘r',
      ru: 'Точечная сетка',
      en: 'Dot Matrix',
      ky: 'Чекиттүү тор',
    },
  },
  {
    id: 'wp_warm_parchment',
    tier: 3,
    requiredAccuracy: 70,
    requiredAnswered: 18,
    category: 'academic',
    previewCss: 'linear-gradient(160deg, #fffbf2 0%, #f5efe0 55%, #eef2f6 100%)',
    cardSurfaceAlpha: 0.94,
    names: {
      tg: 'Қоғази қадимӣ',
      uz: 'Iliq Pergament',
      ru: 'Тёплый пергамент',
      en: 'Warm Parchment',
      ky: 'Жылуу пергамент',
    },
  },
  {
    id: 'wp_glacial_prism',
    tier: 4,
    requiredAccuracy: 80,
    requiredAnswered: 25,
    category: 'prism',
    previewCss: 'linear-gradient(135deg, #eff6ff 0%, #f5f3ff 50%, #ecfeff 100%)',
    cardSurfaceAlpha: 0.92,
    names: {
      tg: 'Призмаи яхӣ',
      uz: 'Muz Prizmasi',
      ru: 'Ледяная призма',
      en: 'Glacial Prism',
      ky: 'Муз призмасы',
    },
  },
  {
    id: 'wp_indigo_horizon',
    tier: 5,
    requiredAccuracy: 90,
    requiredAnswered: 40,
    category: 'prism',
    previewCss: 'linear-gradient(145deg, #eef2ff 0%, #f0fdf4 45%, #fefce8 100%)',
    cardSurfaceAlpha: 0.92,
    names: {
      tg: 'Уфуқи нилӣ',
      uz: 'Moviy Ufq',
      ru: 'Индиго горизонт',
      en: 'Indigo Horizon',
      ky: 'Индиго горизонт',
    },
  },
];

export function isKnowledgeWallpaperUnlocked(
  wp: KnowledgeWallpaper,
  accuracyPct: number,
  answeredCount: number,
): boolean {
  return (
    answeredCount >= wp.requiredAnswered && accuracyPct >= wp.requiredAccuracy
  );
}

export function getKnowledgeWallpaperStyle(wp: KnowledgeWallpaper): {
  backgroundColor: string;
  backgroundImage: string;
  backgroundSize?: string;
} {
  if (wp.id === 'wp_dot_matrix') {
    return {
      backgroundColor: '#f8fafc',
      backgroundImage: wp.previewCss,
      backgroundSize: '20px 20px',
    };
  }
  return {
    backgroundColor: '#f6f7f9',
    backgroundImage: wp.previewCss,
  };
}
