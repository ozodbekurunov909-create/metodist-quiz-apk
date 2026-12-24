import type { AppLocale } from '../../data/knowledgeWallpapers';
import { SUPPORTED_LOCALES, TRANSLATIONS } from '../../data/translations';

export { SUPPORTED_LOCALES, TRANSLATIONS };

export function t(locale: AppLocale, key: string): string {
  return TRANSLATIONS[locale]?.[key] ?? TRANSLATIONS.tg[key] ?? key;
}
