import type { AppLocale } from '../../data/knowledgeWallpapers';

const LOCALE_NAMES: Record<AppLocale, string> = {
  tg: 'Tajik (Тоҷикӣ)',
  uz: "Uzbek (O'zbekcha)",
  ru: 'Russian (Русский)',
  en: 'English',
  ky: 'Kyrgyz (Кыргызча)',
};

export function buildTranslatePrompt(
  text: string,
  sourceLang: AppLocale | 'auto',
  targetLang: AppLocale,
): string {
  const srcLabel =
    sourceLang === 'auto' ? 'auto-detected language' : LOCALE_NAMES[sourceLang];
  const tgtLabel = LOCALE_NAMES[targetLang];
  return [
    `Translate the following study text from ${srcLabel} into ${tgtLabel}.`,
    'Preserve formulas, numbers, proper nouns, and academic tone.',
    'Return ONLY the translated text with no extra commentary.',
    '---',
    text.trim(),
  ].join('\n');
}
