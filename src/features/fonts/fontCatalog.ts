export type HandwritingFontId =
  | 'robot'
  | 'inter'
  | 'jetbrains'
  | 'caveat'
  | 'marck'
  | 'bad_script'
  | 'pacifico'
  | 'merriweather'
  | 'lora'
  | 'eb_garamond'
  | 'rubik'
  | 'comfortaa'
  | 'montserrat';

export interface FontOption {
  id: HandwritingFontId;
  label: string;
  category: 'robot' | 'handwriting' | 'editorial' | 'display';
  cssFontFamily: string;
  previewSample: string;
}

export const FONT_STORAGE_KEY = 'metodist_font_id';

export const FONT_CATALOG: FontOption[] = [
  { id: 'robot', label: 'Robot (Standart)', category: 'robot', cssFontFamily: '"Roboto", "Noto Sans", system-ui, sans-serif', previewSample: 'Абвг • Abc 123' },
  { id: 'caveat', label: 'Daftar Qo‘lyozma', category: 'handwriting', cssFontFamily: '"Caveat", "Marck Script", cursive', previewSample: 'Конспект ва саналар' },
  { id: 'marck', label: 'Siyoh Qalam', category: 'handwriting', cssFontFamily: '"Marck Script", "Bad Script", cursive', previewSample: 'Ҳуҷҷат таҳлили' },
  { id: 'bad_script', label: 'Kirill Dastxat', category: 'handwriting', cssFontFamily: '"Bad Script", cursive', previewSample: 'Савол ва ҷавоб' },
  { id: 'merriweather', label: 'Darslik Serif', category: 'editorial', cssFontFamily: '"Merriweather", Georgia, serif', previewSample: 'Муҳим нуқталар' },
  { id: 'lora', label: 'Ilmiy Matn', category: 'editorial', cssFontFamily: '"Lora", Georgia, serif', previewSample: 'Таърихий саналар' },
  { id: 'eb_garamond', label: 'Arxiv Kitob', category: 'editorial', cssFontFamily: '"EB Garamond", Georgia, serif', previewSample: 'Маълумотнома' },
  { id: 'rubik', label: 'Yumaloq O‘quv', category: 'display', cssFontFamily: '"Rubik", sans-serif', previewSample: 'Тест ва машқ' },
  { id: 'comfortaa', label: 'Mayin Shisha', category: 'display', cssFontFamily: '"Comfortaa", sans-serif', previewSample: 'Осон ёдлаш' },
  { id: 'montserrat', label: 'Zamonaviy Sarlavha', category: 'display', cssFontFamily: '"Montserrat", sans-serif', previewSample: 'Натижалар' },
  { id: 'jetbrains', label: 'Kod / Formula', category: 'robot', cssFontFamily: '"JetBrains Mono", monospace', previewSample: 'x^2 + y^2 = r^2' },
  { id: 'inter', label: 'Toza UI', category: 'robot', cssFontFamily: '"Inter", sans-serif', previewSample: 'Филтр ва қидирув' },
];

export function getFontOption(fontId: string | null | undefined): FontOption {
  return FONT_CATALOG.find((f) => f.id === fontId) ?? FONT_CATALOG[0];
}

export function loadSavedFontId(): HandwritingFontId {
  try {
    const saved = localStorage.getItem(FONT_STORAGE_KEY);
    return getFontOption(saved).id;
  } catch {
    return 'robot';
  }
}

export function applyFontGlobally(fontId: HandwritingFontId): FontOption {
  const found = FONT_CATALOG.find((f) => f.id === fontId) ?? FONT_CATALOG[0];
  if (typeof document !== 'undefined') {
    document.documentElement.style.setProperty('--app-font-family', found.cssFontFamily);
    document.documentElement.dataset.fontId = found.id;
  }
  try {
    localStorage.setItem(FONT_STORAGE_KEY, found.id);
  } catch {
    // Ignore storage errors
  }
  return found;
}
