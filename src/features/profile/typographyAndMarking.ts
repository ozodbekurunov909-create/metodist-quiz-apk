export type FontRole =
  | 'sans_clean'
  | 'serif_book'
  | 'handwriting_note'
  | 'mono_formula';

export type MarkingStyle =
  | 'radio_pill'
  | 'multi_chip'
  | 'highlight_span'
  | 'match_pair'
  | 'handwriting_decode';

export type QuestionMood =
  | 'standard'
  | 'inverse_trap' // "Qaysi biri NOTO'G'RI?"
  | 'case_scenario' // Hayotiy/amaliy holat
  | 'margin_note' // Hoshiyadagi pochrk eslatma
  | 'quick_recall'; // Qisqa eslash

export interface TypographyProfile {
  id: string;
  label: string;
  fontRole: FontRole;
  scaleMultiplier: number; // 0.92 .. 1.15
  letterSpacingEm: number;
  handwritingTiltDeg: number; // faqat handwriting_note uchun (-3..3)
  readableForOpenQa: boolean;
}

export interface MarkingConfig {
  style: MarkingStyle;
  allowUndoBeforeSubmit: boolean;
  showSelectionOrder: boolean; // 1, 2, 3 tartib raqami
  highlightTarget?: 'error_phrase' | 'key_condition';
}

export interface QuestionPresentationMeta {
  mood: QuestionMood;
  typography: TypographyProfile;
  marking: MarkingConfig;
  surpriseSlot?: 'none' | 'pochrk_challenge' | 'vault_throwback';
}

export const TYPOGRAPHY_PROFILES: Record<FontRole, TypographyProfile> = {
  sans_clean: {
    id: 'tp_sans',
    label: "Toza o'quv",
    fontRole: 'sans_clean',
    scaleMultiplier: 1,
    letterSpacingEm: 0,
    handwritingTiltDeg: 0,
    readableForOpenQa: true,
  },
  serif_book: {
    id: 'tp_serif',
    label: "Kitob / Ta'rif",
    fontRole: 'serif_book',
    scaleMultiplier: 1.04,
    letterSpacingEm: -0.01,
    handwritingTiltDeg: 0,
    readableForOpenQa: true,
  },
  handwriting_note: {
    id: 'tp_hand',
    label: "Qo'lyozma (Pochrk)",
    fontRole: 'handwriting_note',
    scaleMultiplier: 1.12,
    letterSpacingEm: 0.02,
    handwritingTiltDeg: -1.5,
    readableForOpenQa: false, // uzun javob yozishda emas, o'qish/belgilashda
  },
  mono_formula: {
    id: 'tp_mono',
    label: 'Formula / Kod',
    fontRole: 'mono_formula',
    scaleMultiplier: 0.96,
    letterSpacingEm: 0.01,
    handwritingTiltDeg: 0,
    readableForOpenQa: true,
  },
};

/**
 * Ketma-ket savollarda bir xil shrift va belgilash usuli takrorlanmasin.
 */
export function pickVariedPresentation(
  index: number,
  questionType: 'mcq' | 'open_qa',
  hasFormula: boolean,
): QuestionPresentationMeta {
  const moods: QuestionMood[] = [
    'standard',
    'case_scenario',
    'inverse_trap',
    'margin_note',
    'quick_recall',
  ];
  const mood = moods[index % moods.length];
  const isSurprise = index > 0 && index % 6 === 0;

  if (questionType === 'open_qa') {
    return {
      mood,
      typography: hasFormula
        ? TYPOGRAPHY_PROFILES.mono_formula
        : TYPOGRAPHY_PROFILES.serif_book,
      marking: {
        style: 'highlight_span',
        allowUndoBeforeSubmit: true,
        showSelectionOrder: false,
        highlightTarget: 'key_condition',
      },
      surpriseSlot: isSurprise ? 'vault_throwback' : 'none',
    };
  }

  const mcqStyles: MarkingStyle[] = [
    'radio_pill',
    'multi_chip',
    'handwriting_decode',
    'match_pair',
  ];
  const style = mcqStyles[index % mcqStyles.length];
  const fontRole: FontRole =
    style === 'handwriting_decode'
      ? 'handwriting_note'
      : hasFormula
        ? 'mono_formula'
        : index % 2 === 0
          ? 'sans_clean'
          : 'serif_book';

  return {
    mood,
    typography: TYPOGRAPHY_PROFILES[fontRole],
    marking: {
      style,
      allowUndoBeforeSubmit: true,
      showSelectionOrder: style === 'multi_chip' || style === 'match_pair',
      highlightTarget: mood === 'inverse_trap' ? 'error_phrase' : undefined,
    },
    surpriseSlot: isSurprise ? 'pochrk_challenge' : 'none',
  };
}

export function detectHasFormula(text: string): boolean {
  return /(?:x²|x₁|x₂|x₀|O\(n|lim\(|b²\s*-\s*4ac|H2O|CO2|NADH|FADH2|GET|POST|PUT|DELETE|304|401|403)/i.test(
    text,
  );
}

export function getMoodLabel(mood: QuestionMood): string | null {
  switch (mood) {
    case 'standard':
      return null;
    case 'inverse_trap':
      return 'Diqqat savol';
    case 'case_scenario':
      return 'Amaliy holat';
    case 'margin_note':
      return 'Hoshiya eslatma';
    case 'quick_recall':
      return 'Tezkor eslash';
  }
}

export function getMarkingStyleLabel(style: MarkingStyle): string {
  switch (style) {
    case 'radio_pill':
      return 'Bitta tanlov';
    case 'multi_chip':
      return 'Chip belgilash';
    case 'highlight_span':
      return 'Tayanch ibora';
    case 'match_pair':
      return 'Juftlash usuli';
    case 'handwriting_decode':
      return 'Pochrk o‘qish';
  }
}

export function getFontRoleClass(role: FontRole): string {
  switch (role) {
    case 'sans_clean':
      return 'font-sans';
    case 'serif_book':
      return 'font-serif';
    case 'handwriting_note':
      return 'font-handwriting';
    case 'mono_formula':
      return 'font-mono';
  }
}
