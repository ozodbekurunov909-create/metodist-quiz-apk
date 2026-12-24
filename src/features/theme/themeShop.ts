import type { AppLocale } from '../../data/knowledgeWallpapers';

export const WALLET_STORAGE_KEY = 'metodist_coin_wallet_v1';

export const COIN_REWARDS = {
  mcqCorrect: 5,
  openQaCorrect: 12,
  openQaPartial: 6,
  vaultClearedBonus: 10,
} as const;

export type ThemeTier = 'free' | 'starter' | 'mid' | 'premium' | 'legendary';
export type ThemeTone = 'dark' | 'light';

export interface ShopTheme {
  id: string;
  tier: ThemeTier;
  price: number;
  tone: ThemeTone;
  names: Record<AppLocale, string>;
  descriptions: Record<AppLocale, string>;
  previewBackground: string;
  backgroundCss: string;
  patternCss?: string;
  glassBg: string;
  glassSoftBg: string;
  glassBorder: string;
  glassHighlight: string;
  primaryBtnBg: string;
  primaryBtnText: string;
  primaryGlow: string;
  accentHex: string;
  inkPrimary: string;
  inkSecondary: string;
  inkSubtle: string;
  inputBg: string;
  inputBorder: string;
  progressBg: string;
}

export interface ThemeWalletState {
  balance: number;
  totalEarned: number;
  totalSpent: number;
  purchasedThemeIds: string[];
  activeThemeId: string;
}

export const DEFAULT_THEME_ID = 'firuza_shisha';

const GOLD_BTN = 'linear-gradient(180deg, #FEF08A 0%, #FACC15 52%, #F59E0B 100%)';
const BRIGHT_GLASS = 'rgba(255, 255, 255, 0.85)';
const BRIGHT_GLASS_SOFT = 'rgba(255, 255, 255, 0.72)';
const BRIGHT_BORDER = 'rgba(255, 255, 255, 0.84)';
const BRIGHT_HIGHLIGHT = 'rgba(255, 255, 255, 0.96)';
const NAVY_INK = '#0F172A';
const SLATE_INK = '#334155';
const SUBTLE_INK = '#475569';
const LIGHT_INPUT_BG = 'rgba(255, 255, 255, 0.92)';
const LIGHT_INPUT_BORDER = 'rgba(14, 165, 233, 0.24)';

export const SHOP_THEMES: ShopTheme[] = [
  // FREE (0 coins) — Locked in as primary bright frosted glass default
  {
    id: 'firuza_shisha',
    tier: 'free',
    price: 0,
    tone: 'light',
    names: {
      tg: 'Шишаи Фирӯза',
      uz: 'Firuza Shisha',
      ru: 'Бирюзовое стекло',
      en: 'Turquoise Glass',
      ky: 'Бирюза айнек',
    },
    descriptions: {
      tg: 'Фирӯза, осмонӣ ва сафеди шаффоф бо тугмаҳои тиллоӣ',
      uz: 'Firuza-moviy nur, muzdek oq shisha va oltin tugmalar',
      ru: 'Бирюзовое сияние, матовое белое стекло и золотые акценты',
      en: 'Signature luminous turquoise canvas with crisp frosted white glass',
      ky: 'Бирюза нуру, тунук ак айнек жана алтын баскычтар',
    },
    previewBackground:
      'linear-gradient(155deg, #00C9A7 0%, #00B4D8 52%, #0077B6 100%)',
    backgroundCss:
      'radial-gradient(circle at 12% 10%, rgba(255,255,255,0.42) 0%, transparent 28%), radial-gradient(circle at 86% 18%, rgba(165,243,252,0.45) 0%, transparent 32%), radial-gradient(circle at 82% 72%, rgba(253,224,71,0.22) 0%, transparent 26%), radial-gradient(circle at 16% 82%, rgba(56,189,248,0.45) 0%, transparent 34%), linear-gradient(160deg, #00C9A7 0%, #00B4D8 48%, #0077B6 100%)',
    patternCss:
      'radial-gradient(rgba(255,255,255,0.22) 1px, transparent 1px)',
    glassBg: BRIGHT_GLASS,
    glassSoftBg: BRIGHT_GLASS_SOFT,
    glassBorder: BRIGHT_BORDER,
    glassHighlight: BRIGHT_HIGHLIGHT,
    primaryBtnBg: GOLD_BTN,
    primaryBtnText: NAVY_INK,
    primaryGlow: 'rgba(245, 158, 11, 0.42)',
    accentHex: '#0284C7',
    inkPrimary: NAVY_INK,
    inkSecondary: SLATE_INK,
    inkSubtle: SUBTLE_INK,
    inputBg: LIGHT_INPUT_BG,
    inputBorder: LIGHT_INPUT_BORDER,
    progressBg: 'linear-gradient(90deg, #00B4D8 0%, #10B981 55%, #FACC15 100%)',
  },

  // STARTER TIER (25–40 coins)
  {
    id: 'pomir_tongi',
    tier: 'starter',
    price: 25,
    tone: 'light',
    names: {
      tg: 'Субҳи Помир',
      uz: 'Pomir Tongi',
      ru: 'Утро Памира',
      en: 'Pamir Dawn',
      ky: 'Памир таңы',
    },
    descriptions: {
      tg: 'Осмони баланди кӯҳӣ ва шафақи сабз',
      uz: 'Baland tog‘ tongi, moviy va pushti nurlar',
      ru: 'Горный рассвет в сине-лазурных тонах',
      en: 'High-altitude sky blue blended with soft sunrise glow',
      ky: 'Тоолуу таңкы көк жана жумшак шоола',
    },
    previewBackground:
      'linear-gradient(135deg, #38BDF8 0%, #2563EB 58%, #4F46E5 100%)',
    backgroundCss:
      'radial-gradient(circle at 18% 12%, rgba(255,255,255,0.40) 0%, transparent 32%), radial-gradient(circle at 84% 78%, rgba(251,191,36,0.24) 0%, transparent 34%), linear-gradient(155deg, #0EA5E9 0%, #2563EB 55%, #4338CA 100%)',
    patternCss:
      'radial-gradient(rgba(255,255,255,0.20) 1px, transparent 1px)',
    glassBg: 'rgba(255, 255, 255, 0.87)',
    glassSoftBg: 'rgba(255, 255, 255, 0.74)',
    glassBorder: BRIGHT_BORDER,
    glassHighlight: BRIGHT_HIGHLIGHT,
    primaryBtnBg: GOLD_BTN,
    primaryBtnText: NAVY_INK,
    primaryGlow: 'rgba(245, 158, 11, 0.42)',
    accentHex: '#2563EB',
    inkPrimary: NAVY_INK,
    inkSecondary: SLATE_INK,
    inkSubtle: SUBTLE_INK,
    inputBg: LIGHT_INPUT_BG,
    inputBorder: 'rgba(37, 99, 235, 0.22)',
    progressBg: 'linear-gradient(90deg, #38BDF8 0%, #6366F1 55%, #FACC15 100%)',
  },
  {
    id: 'yalpiz_nur',
    tier: 'starter',
    price: 30,
    tone: 'light',
    names: {
      tg: 'Нури Наъно',
      uz: 'Yalpiz Nur',
      ru: 'Мятное сияние',
      en: 'Mint Radiance',
      ky: 'Жалбыз нуру',
    },
    descriptions: {
      tg: 'Сабзи наъно ва тобиши зумрадии равшан',
      uz: 'Tetiklantiruvchi yalpiz va zumrad yorug‘ligi',
      ru: 'Свежая мята и изумрудное свечение',
      en: 'Fresh mint emerald canvas tuned for deep focus',
      ky: 'Сергиткен жалбыз жана зумруд нуру',
    },
    previewBackground:
      'linear-gradient(135deg, #34D399 0%, #10B981 55%, #0D9488 100%)',
    backgroundCss:
      'radial-gradient(circle at 14% 12%, rgba(236,253,245,0.45) 0%, transparent 32%), radial-gradient(circle at 86% 80%, rgba(253,224,71,0.22) 0%, transparent 34%), linear-gradient(155deg, #34D399 0%, #10B981 50%, #0F766E 100%)',
    patternCss:
      'radial-gradient(rgba(255,255,255,0.20) 1px, transparent 1px)',
    glassBg: 'rgba(255, 255, 255, 0.87)',
    glassSoftBg: 'rgba(255, 255, 255, 0.74)',
    glassBorder: BRIGHT_BORDER,
    glassHighlight: BRIGHT_HIGHLIGHT,
    primaryBtnBg: GOLD_BTN,
    primaryBtnText: NAVY_INK,
    primaryGlow: 'rgba(245, 158, 11, 0.40)',
    accentHex: '#059669',
    inkPrimary: NAVY_INK,
    inkSecondary: SLATE_INK,
    inkSubtle: SUBTLE_INK,
    inputBg: LIGHT_INPUT_BG,
    inputBorder: 'rgba(16, 185, 129, 0.25)',
    progressBg: 'linear-gradient(90deg, #10B981 0%, #06B6D4 55%, #FACC15 100%)',
  },
  {
    id: 'quyoshli_vodi',
    tier: 'starter',
    price: 40,
    tone: 'light',
    names: {
      tg: 'Водии Офтобӣ',
      uz: 'Quyoshli Vodi',
      ru: 'Солнечная долина',
      en: 'Sunny Valley',
      ky: 'Күнөстүү өрөөн',
    },
    descriptions: {
      tg: 'Оҳанги гарми лимӯӣ, тиллоӣ ва фирӯза',
      uz: 'Iliq quyoshli, oltin va moviy uyg‘unlik',
      ru: 'Тёплый солнечный градиент с нежной бирюзой',
      en: 'Bright sunlit amber blended with fresh sky tones',
      ky: 'Жылуу күндүн нуру жана көк түс айкалышы',
    },
    previewBackground:
      'linear-gradient(135deg, #FDE047 0%, #67E8F9 55%, #38BDF8 100%)',
    backgroundCss:
      'radial-gradient(circle at 12% 14%, rgba(254,240,138,0.65) 0%, transparent 40%), radial-gradient(circle at 86% 24%, rgba(103,232,249,0.58) 0%, transparent 42%), linear-gradient(155deg, #FEF08A 0%, #7DD3FC 54%, #38BDF8 100%)',
    glassBg: 'rgba(255, 255, 255, 0.86)',
    glassSoftBg: 'rgba(255, 255, 255, 0.72)',
    glassBorder: 'rgba(255, 255, 255, 0.90)',
    glassHighlight: BRIGHT_HIGHLIGHT,
    primaryBtnBg: GOLD_BTN,
    primaryBtnText: NAVY_INK,
    primaryGlow: 'rgba(245, 158, 11, 0.42)',
    accentHex: '#0284C7',
    inkPrimary: NAVY_INK,
    inkSecondary: SLATE_INK,
    inkSubtle: SUBTLE_INK,
    inputBg: LIGHT_INPUT_BG,
    inputBorder: 'rgba(14, 165, 233, 0.24)',
    progressBg: 'linear-gradient(90deg, #0284C7 0%, #F59E0B 100%)',
  },

  // MID TIER (60–90 coins)
  {
    id: 'kok_kristal',
    tier: 'mid',
    price: 60,
    tone: 'light',
    names: {
      tg: 'Кристалли Кабуд',
      uz: 'Ko‘k Kristal',
      ru: 'Синий кристалл',
      en: 'Blue Crystal',
      ky: 'Көк кристалл',
    },
    descriptions: {
      tg: 'Шишаи шаффофи булӯрӣ ва индиго',
      uz: 'Tiniq kristall ko‘k va chuqur sapfir',
      ru: 'Прозрачный сапфировый кристалл',
      en: 'Crisp crystalline cyan-cobalt glass facets',
      ky: 'Тунук кристалл көк жана сапфир',
    },
    previewBackground:
      'linear-gradient(135deg, #38BDF8 0%, #1D4ED8 58%, #312E81 100%)',
    backgroundCss:
      'radial-gradient(circle at 18% 18%, rgba(186,230,253,0.45) 0%, transparent 35%), radial-gradient(circle at 82% 72%, rgba(129,140,248,0.42) 0%, transparent 38%), linear-gradient(155deg, #0EA5E9 0%, #1D4ED8 56%, #1E3A8A 100%)',
    patternCss:
      'linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)',
    glassBg: 'rgba(255, 255, 255, 0.88)',
    glassSoftBg: 'rgba(255, 255, 255, 0.76)',
    glassBorder: BRIGHT_BORDER,
    glassHighlight: BRIGHT_HIGHLIGHT,
    primaryBtnBg: GOLD_BTN,
    primaryBtnText: NAVY_INK,
    primaryGlow: 'rgba(245, 158, 11, 0.42)',
    accentHex: '#1D4ED8',
    inkPrimary: NAVY_INK,
    inkSecondary: SLATE_INK,
    inkSubtle: SUBTLE_INK,
    inputBg: LIGHT_INPUT_BG,
    inputBorder: 'rgba(29, 78, 216, 0.22)',
    progressBg: 'linear-gradient(90deg, #38BDF8 0%, #6366F1 55%, #FACC15 100%)',
  },
  {
    id: 'bahoriy_qogoz',
    tier: 'mid',
    price: 70,
    tone: 'light',
    names: {
      tg: 'Қоғази Баҳорӣ',
      uz: 'Bahoriy Qog‘oz',
      ru: 'Весенняя бумага',
      en: 'Spring Paper',
      ky: 'Жазгы кагаз',
    },
    descriptions: {
      tg: 'Заминаи сабуки гулобӣ ва сабзи баҳорӣ',
      uz: 'Yengil bahoriy gullar va yalpiz shisha qatlami',
      ru: 'Нежная весенняя пастель с мятным оттенком',
      en: 'Soft blossom pastel blended with spring mint',
      ky: 'Жумшак жазгы түстөр жана жалбыз катмары',
    },
    previewBackground:
      'linear-gradient(135deg, #6EE7B7 0%, #BAE6FD 52%, #F9A8D4 100%)',
    backgroundCss:
      'radial-gradient(circle at 15% 18%, rgba(110,231,183,0.52) 0%, transparent 40%), radial-gradient(circle at 84% 78%, rgba(244,114,182,0.40) 0%, transparent 42%), linear-gradient(155deg, #A7F3D0 0%, #BAE6FD 52%, #FBCFE8 100%)',
    glassBg: 'rgba(255, 255, 255, 0.86)',
    glassSoftBg: 'rgba(255, 255, 255, 0.72)',
    glassBorder: 'rgba(255, 255, 255, 0.92)',
    glassHighlight: BRIGHT_HIGHLIGHT,
    primaryBtnBg: GOLD_BTN,
    primaryBtnText: NAVY_INK,
    primaryGlow: 'rgba(245, 158, 11, 0.38)',
    accentHex: '#047857',
    inkPrimary: NAVY_INK,
    inkSecondary: SLATE_INK,
    inkSubtle: SUBTLE_INK,
    inputBg: LIGHT_INPUT_BG,
    inputBorder: 'rgba(5, 150, 105, 0.20)',
    progressBg: 'linear-gradient(90deg, #10B981 0%, #EC4899 100%)',
  },
  {
    id: 'daftar_chizigi',
    tier: 'mid',
    price: 80,
    tone: 'light',
    names: {
      tg: 'Хати Дафтар',
      uz: 'Daftar Chizig‘i',
      ru: 'Тетрадная линейка',
      en: 'Notebook Grid',
      ky: 'Дептер сызыгы',
    },
    descriptions: {
      tg: 'Дафтари муҳандисӣ бо хатҳои фирӯза',
      uz: 'Aniq chiziqli akademik daftar uslubi',
      ru: 'Аккуратная учебная сетка в голубых тонах',
      en: 'Architectural turquoise grid inspired by study pads',
      ky: 'Так сызыктуу академиялык дептер стили',
    },
    previewBackground:
      'linear-gradient(135deg, #BAE6FD 0%, #99F6E4 60%, #7DD3FC 100%)',
    backgroundCss:
      'linear-gradient(155deg, #E0F2FE 0%, #99F6E4 56%, #7DD3FC 100%)',
    patternCss:
      'linear-gradient(rgba(2,132,199,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(2,132,199,0.14) 1px, transparent 1px)',
    glassBg: 'rgba(255, 255, 255, 0.88)',
    glassSoftBg: 'rgba(255, 255, 255, 0.74)',
    glassBorder: 'rgba(255, 255, 255, 0.92)',
    glassHighlight: BRIGHT_HIGHLIGHT,
    primaryBtnBg: GOLD_BTN,
    primaryBtnText: NAVY_INK,
    primaryGlow: 'rgba(245, 158, 11, 0.38)',
    accentHex: '#0369A1',
    inkPrimary: NAVY_INK,
    inkSecondary: SLATE_INK,
    inkSubtle: SUBTLE_INK,
    inputBg: LIGHT_INPUT_BG,
    inputBorder: 'rgba(2, 132, 199, 0.24)',
    progressBg: 'linear-gradient(90deg, #0284C7 0%, #10B981 100%)',
  },
  {
    id: 'oltin_ziyo',
    tier: 'mid',
    price: 90,
    tone: 'light',
    names: {
      tg: 'Зиёи Тиллоӣ',
      uz: 'Oltin Ziyo',
      ru: 'Золотое сияние',
      en: 'Golden Glow',
      ky: 'Алтын нур',
    },
    descriptions: {
      tg: 'Каҳрабои гарм бо кабуди чуқур',
      uz: 'Qimmatli oltin-qahrabo va chuqur ko‘k',
      ru: 'Тёплое золото в сочетании с глубоким сапфиром',
      en: 'Warm amber radiance paired with crisp white glass',
      ky: 'Жылуу алтын жана терең көк айкалышы',
    },
    previewBackground:
      'linear-gradient(135deg, #F59E0B 0%, #0D9488 52%, #0369A1 100%)',
    backgroundCss:
      'radial-gradient(circle at 14% 14%, rgba(253,224,71,0.52) 0%, transparent 38%), radial-gradient(circle at 86% 80%, rgba(14,165,233,0.45) 0%, transparent 40%), linear-gradient(155deg, #F59E0B 0%, #0D9488 55%, #0369A1 100%)',
    patternCss:
      'radial-gradient(rgba(255,255,255,0.22) 1px, transparent 1px)',
    glassBg: 'rgba(255, 255, 255, 0.88)',
    glassSoftBg: 'rgba(255, 255, 255, 0.74)',
    glassBorder: 'rgba(254, 240, 138, 0.75)',
    glassHighlight: BRIGHT_HIGHLIGHT,
    primaryBtnBg: GOLD_BTN,
    primaryBtnText: NAVY_INK,
    primaryGlow: 'rgba(245, 158, 11, 0.48)',
    accentHex: '#B45309',
    inkPrimary: NAVY_INK,
    inkSecondary: SLATE_INK,
    inkSubtle: SUBTLE_INK,
    inputBg: LIGHT_INPUT_BG,
    inputBorder: 'rgba(217, 119, 6, 0.25)',
    progressBg: 'linear-gradient(90deg, #FACC15 0%, #00B4D8 100%)',
  },

  // PREMIUM TIER (120–180 coins)
  {
    id: 'bilim_marvaridi',
    tier: 'premium',
    price: 120,
    tone: 'light',
    names: {
      tg: 'Марвариди Дониш',
      uz: 'Bilim Marvaridi',
      ru: 'Жемчужина знаний',
      en: 'Pearl of Knowledge',
      ky: 'Билим бермети',
    },
    descriptions: {
      tg: 'Садафии осмонӣ ва призмаи бунафш',
      uz: 'Sadaf rangli firuza va binafsha yog‘dular',
      ru: 'Перламутровое сияние и глубокий аквамарин',
      en: 'Iridescent pearl aquamarine over luminous lavender',
      ky: 'Берметтей бирюза жана кочкул көк',
    },
    previewBackground:
      'linear-gradient(135deg, #22D3EE 0%, #818CF8 55%, #4F46E5 100%)',
    backgroundCss:
      'radial-gradient(circle at 18% 12%, rgba(255,255,255,0.45) 0%, transparent 32%), radial-gradient(circle at 84% 78%, rgba(196,181,253,0.48) 0%, transparent 38%), linear-gradient(155deg, #22D3EE 0%, #818CF8 55%, #4338CA 100%)',
    glassBg: 'rgba(255, 255, 255, 0.88)',
    glassSoftBg: 'rgba(255, 255, 255, 0.74)',
    glassBorder: BRIGHT_BORDER,
    glassHighlight: BRIGHT_HIGHLIGHT,
    primaryBtnBg: GOLD_BTN,
    primaryBtnText: NAVY_INK,
    primaryGlow: 'rgba(245, 158, 11, 0.42)',
    accentHex: '#4F46E5',
    inkPrimary: NAVY_INK,
    inkSecondary: SLATE_INK,
    inkSubtle: SUBTLE_INK,
    inputBg: LIGHT_INPUT_BG,
    inputBorder: 'rgba(99, 102, 241, 0.24)',
    progressBg: 'linear-gradient(90deg, #22D3EE 0%, #818CF8 55%, #FACC15 100%)',
  },
  {
    id: 'kamalak_prizma',
    tier: 'premium',
    price: 150,
    tone: 'light',
    names: {
      tg: 'Призмаи Рангинкамон',
      uz: 'Kamalak Prizma',
      ru: 'Радужная призма',
      en: 'Rainbow Prism',
      ky: 'Көк желе призмасы',
    },
    descriptions: {
      tg: 'Рефраксияи шишагӣ ва рангҳои зинда',
      uz: 'Shishadan singan yorqin kamalak spektr nurlari',
      ru: 'Яркая призматическая дисперсия света',
      en: 'Vibrant refracted prism glass across cyan, rose, and gold',
      ky: 'Айнектен чагылган жаркын көк желе нуру',
    },
    previewBackground:
      'linear-gradient(135deg, #00C9A7 0%, #38BDF8 38%, #F472B6 74%, #FBBF24 100%)',
    backgroundCss:
      'radial-gradient(circle at 12% 16%, rgba(0,229,192,0.52) 0%, transparent 38%), radial-gradient(circle at 86% 18%, rgba(244,114,182,0.45) 0%, transparent 40%), radial-gradient(circle at 75% 88%, rgba(251,191,36,0.42) 0%, transparent 40%), linear-gradient(155deg, #00B4D8 0%, #6366F1 55%, #EC4899 100%)',
    glassBg: 'rgba(255, 255, 255, 0.88)',
    glassSoftBg: 'rgba(255, 255, 255, 0.74)',
    glassBorder: BRIGHT_BORDER,
    glassHighlight: BRIGHT_HIGHLIGHT,
    primaryBtnBg: GOLD_BTN,
    primaryBtnText: NAVY_INK,
    primaryGlow: 'rgba(245, 158, 11, 0.44)',
    accentHex: '#DB2777',
    inkPrimary: NAVY_INK,
    inkSecondary: SLATE_INK,
    inkSubtle: SUBTLE_INK,
    inputBg: LIGHT_INPUT_BG,
    inputBorder: 'rgba(236, 72, 153, 0.22)',
    progressBg: 'linear-gradient(90deg, #00C9A7 0%, #3B82F6 35%, #EC4899 70%, #FACC15 100%)',
  },
  {
    id: 'zumrad_qalqon',
    tier: 'premium',
    price: 180,
    tone: 'light',
    names: {
      tg: 'Сипари Зумрад',
      uz: 'Zumrad Qalqon',
      ru: 'Изумрудный щит',
      en: 'Emerald Shield',
      ky: 'Зумруд калкан',
    },
    descriptions: {
      tg: 'Зумради тобон бо канори тиллоӣ',
      uz: 'Quvvatli zumrad shisha va oltin yog‘du',
      ru: 'Роскошный изумруд с золотыми акцентами',
      en: 'Jewel-like emerald crystal accented with warm gold',
      ky: 'Жылтыраган зумруд жана алтын жарык',
    },
    previewBackground:
      'linear-gradient(135deg, #10B981 0%, #059669 52%, #065F46 100%)',
    backgroundCss:
      'radial-gradient(circle at 18% 12%, rgba(110,231,183,0.45) 0%, transparent 36%), radial-gradient(circle at 82% 84%, rgba(251,191,36,0.34) 0%, transparent 38%), linear-gradient(155deg, #10B981 0%, #047857 55%, #065F46 100%)',
    patternCss:
      'linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)',
    glassBg: 'rgba(255, 255, 255, 0.88)',
    glassSoftBg: 'rgba(255, 255, 255, 0.75)',
    glassBorder: BRIGHT_BORDER,
    glassHighlight: BRIGHT_HIGHLIGHT,
    primaryBtnBg: GOLD_BTN,
    primaryBtnText: NAVY_INK,
    primaryGlow: 'rgba(245, 158, 11, 0.44)',
    accentHex: '#047857',
    inkPrimary: NAVY_INK,
    inkSecondary: SLATE_INK,
    inkSubtle: SUBTLE_INK,
    inputBg: LIGHT_INPUT_BG,
    inputBorder: 'rgba(5, 150, 105, 0.24)',
    progressBg: 'linear-gradient(90deg, #10B981 0%, #FACC15 100%)',
  },

  // LEGENDARY TIER (250+ coins)
  {
    id: 'alochi_yogdusi',
    tier: 'legendary',
    price: 250,
    tone: 'light',
    names: {
      tg: 'Шӯълаи Аълочӣ',
      uz: 'A’lochi Yog‘dusi',
      ru: 'Сияние отличника',
      en: 'Scholar Aurora',
      ky: 'Мыктынын шооласы',
    },
    descriptions: {
      tg: 'Оҳанги шоҳонаи тилло, фирӯза ва сапфир',
      uz: 'Eng yaxshi talabalar uchun afsonaviy oltin-firuza aurora',
      ru: 'Легендарное сияние бирюзы, сапфира и золота',
      en: 'Legendary turquoise, royal blue, and minted gold aurora',
      ky: 'Мыкты окуучулар үчүн алтын-бирюза шооласы',
    },
    previewBackground:
      'linear-gradient(135deg, #FACC15 0%, #00C9A7 42%, #0284C7 75%, #4338CA 100%)',
    backgroundCss:
      'radial-gradient(circle at 12% 12%, rgba(253,224,71,0.52) 0%, transparent 38%), radial-gradient(circle at 52% 22%, rgba(0,229,192,0.45) 0%, transparent 40%), radial-gradient(circle at 86% 85%, rgba(99,102,241,0.45) 0%, transparent 42%), linear-gradient(155deg, #00B4D8 0%, #0284C7 52%, #4338CA 100%)',
    patternCss:
      'radial-gradient(rgba(255,255,255,0.28) 1px, transparent 1px)',
    glassBg: 'rgba(255, 255, 255, 0.89)',
    glassSoftBg: 'rgba(255, 255, 255, 0.76)',
    glassBorder: 'rgba(254, 240, 138, 0.82)',
    glassHighlight: BRIGHT_HIGHLIGHT,
    primaryBtnBg: GOLD_BTN,
    primaryBtnText: NAVY_INK,
    primaryGlow: 'rgba(245, 158, 11, 0.50)',
    accentHex: '#0284C7',
    inkPrimary: NAVY_INK,
    inkSecondary: SLATE_INK,
    inkSubtle: SUBTLE_INK,
    inputBg: LIGHT_INPUT_BG,
    inputBorder: 'rgba(245, 158, 11, 0.30)',
    progressBg: 'linear-gradient(90deg, #FACC15 0%, #00C9A7 50%, #0284C7 100%)',
  },
  {
    id: 'kosmokosmos_nur',
    tier: 'legendary',
    price: 320,
    tone: 'light',
    names: {
      tg: 'Нури Коинот',
      uz: 'Kosmokosmos Nur',
      ru: 'Космическое сияние',
      en: 'Cosmos Aurora',
      ky: 'Космос нуру',
    },
    descriptions: {
      tg: 'Бунафши кайҳонӣ, ситораҳои фирӯза ва тилло',
      uz: 'Afsonaviy koinot nuri: siyan, indigo va oltin chaqnoqlar',
      ru: 'Космическая туманность в неоновом циане и золоте',
      en: 'Ultra-rare cosmic glass with radiant cyan and gold nebulae',
      ky: 'Асман мейкиндигинин бирюза жана алтын жаркыроосу',
    },
    previewBackground:
      'linear-gradient(135deg, #06B6D4 0%, #7C3AED 55%, #1E1B4B 100%)',
    backgroundCss:
      'radial-gradient(circle at 18% 14%, rgba(34,211,238,0.48) 0%, transparent 38%), radial-gradient(circle at 82% 22%, rgba(192,132,252,0.46) 0%, transparent 40%), radial-gradient(circle at 60% 88%, rgba(251,191,36,0.28) 0%, transparent 40%), linear-gradient(155deg, #0891B2 0%, #6D28D9 56%, #1E1B4B 100%)',
    patternCss:
      'radial-gradient(rgba(255,255,255,0.26) 1px, transparent 1px)',
    glassBg: 'rgba(255, 255, 255, 0.90)',
    glassSoftBg: 'rgba(255, 255, 255, 0.78)',
    glassBorder: BRIGHT_BORDER,
    glassHighlight: BRIGHT_HIGHLIGHT,
    primaryBtnBg: GOLD_BTN,
    primaryBtnText: NAVY_INK,
    primaryGlow: 'rgba(245, 158, 11, 0.48)',
    accentHex: '#6D28D9',
    inkPrimary: NAVY_INK,
    inkSecondary: SLATE_INK,
    inkSubtle: SUBTLE_INK,
    inputBg: LIGHT_INPUT_BG,
    inputBorder: 'rgba(109, 40, 217, 0.24)',
    progressBg: 'linear-gradient(90deg, #22D3EE 0%, #C084FC 55%, #FACC15 100%)',
  },
];

export function getThemeById(themeId: string): ShopTheme {
  return (
    SHOP_THEMES.find((theme) => theme.id === themeId) ?? SHOP_THEMES[0]
  );
}

export function getDefaultWalletState(): ThemeWalletState {
  return {
    balance: 0,
    totalEarned: 0,
    totalSpent: 0,
    purchasedThemeIds: [DEFAULT_THEME_ID],
    activeThemeId: DEFAULT_THEME_ID,
  };
}

export function loadWallet(): ThemeWalletState {
  try {
    const raw = localStorage.getItem(WALLET_STORAGE_KEY);
    if (!raw) return getDefaultWalletState();
    const parsed = JSON.parse(raw) as Partial<ThemeWalletState>;
    const purchased = Array.isArray(parsed.purchasedThemeIds)
      ? Array.from(new Set([DEFAULT_THEME_ID, ...parsed.purchasedThemeIds]))
      : [DEFAULT_THEME_ID];
    const activeId =
      parsed.activeThemeId && purchased.includes(parsed.activeThemeId)
        ? parsed.activeThemeId
        : DEFAULT_THEME_ID;
    return {
      balance: Math.max(0, Number(parsed.balance) || 0),
      totalEarned: Math.max(0, Number(parsed.totalEarned) || 0),
      totalSpent: Math.max(0, Number(parsed.totalSpent) || 0),
      purchasedThemeIds: purchased,
      activeThemeId: activeId,
    };
  } catch {
    return getDefaultWalletState();
  }
}

export function saveWallet(wallet: ThemeWalletState): ThemeWalletState {
  try {
    localStorage.setItem(WALLET_STORAGE_KEY, JSON.stringify(wallet));
  } catch {
    // ignore storage errors
  }
  return wallet;
}

export function calculateAttemptCoins(input: {
  mode: 'mcq' | 'open_qa';
  verdict: 'correct' | 'partial' | 'incorrect';
  clearedFromVault?: boolean;
}): number {
  let coins = 0;
  if (input.mode === 'mcq') {
    if (input.verdict === 'correct') coins += COIN_REWARDS.mcqCorrect;
  } else {
    if (input.verdict === 'correct') coins += COIN_REWARDS.openQaCorrect;
    else if (input.verdict === 'partial') coins += COIN_REWARDS.openQaPartial;
  }
  if (input.clearedFromVault && input.verdict === 'correct') {
    coins += COIN_REWARDS.vaultClearedBonus;
  }
  return coins;
}

export function earnCoins(
  wallet: ThemeWalletState,
  amount: number,
): ThemeWalletState {
  const safe = Math.max(0, Math.trunc(amount));
  if (safe === 0) return wallet;
  const next: ThemeWalletState = {
    ...wallet,
    balance: wallet.balance + safe,
    totalEarned: wallet.totalEarned + safe,
  };
  return saveWallet(next);
}

export function purchaseTheme(
  wallet: ThemeWalletState,
  themeId: string,
): { ok: boolean; wallet: ThemeWalletState; needed?: number; reason?: string } {
  const theme = SHOP_THEMES.find((item) => item.id === themeId);
  if (!theme) {
    return { ok: false, wallet, reason: 'Mavzu topilmadi.' };
  }
  if (wallet.purchasedThemeIds.includes(theme.id)) {
    return { ok: true, wallet: activateTheme(wallet, theme.id) };
  }
  if (wallet.balance < theme.price) {
    return {
      ok: false,
      wallet,
      needed: theme.price - wallet.balance,
      reason: `Yana ${theme.price - wallet.balance} tanga kerak.`,
    };
  }
  const next: ThemeWalletState = {
    ...wallet,
    balance: wallet.balance - theme.price,
    totalSpent: wallet.totalSpent + theme.price,
    purchasedThemeIds: [...wallet.purchasedThemeIds, theme.id],
    activeThemeId: theme.id,
  };
  return { ok: true, wallet: saveWallet(next) };
}

export function activateTheme(
  wallet: ThemeWalletState,
  themeId: string,
): ThemeWalletState {
  if (!wallet.purchasedThemeIds.includes(themeId)) {
    return wallet;
  }
  const next: ThemeWalletState = {
    ...wallet,
    activeThemeId: themeId,
  };
  return saveWallet(next);
}
