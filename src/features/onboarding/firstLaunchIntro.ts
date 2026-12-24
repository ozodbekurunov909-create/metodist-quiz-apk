import type { AppLocale } from '../../data/knowledgeWallpapers';

export const INTRO_STORAGE_KEY = 'quiz_first_launch_intro_v1';

export interface FirstLaunchIntroState {
  localeSelected: boolean;
  introCompleted: boolean;
  locale: AppLocale;
  completedAt?: string;
}

const VALID_LOCALES: AppLocale[] = ['tg', 'uz', 'ru', 'en', 'ky'];

export function loadIntroState(): FirstLaunchIntroState {
  try {
    const raw = localStorage.getItem(INTRO_STORAGE_KEY);
    if (!raw) {
      return { localeSelected: false, introCompleted: false, locale: 'tg' };
    }
    const parsed = JSON.parse(raw) as Partial<FirstLaunchIntroState>;
    const safeLocale =
      parsed.locale && VALID_LOCALES.includes(parsed.locale)
        ? parsed.locale
        : 'tg';
    return {
      localeSelected: Boolean(parsed.localeSelected),
      introCompleted: Boolean(parsed.introCompleted),
      locale: safeLocale,
      completedAt: parsed.completedAt,
    };
  } catch {
    return { localeSelected: false, introCompleted: false, locale: 'tg' };
  }
}

export function markLocaleChosen(locale: AppLocale): FirstLaunchIntroState {
  const current = loadIntroState();
  const next: FirstLaunchIntroState = {
    ...current,
    locale,
    localeSelected: true,
  };
  try {
    localStorage.setItem(INTRO_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}

export function completeFirstLaunchIntro(): FirstLaunchIntroState {
  const current = loadIntroState();
  const next: FirstLaunchIntroState = {
    ...current,
    localeSelected: true,
    introCompleted: true,
    completedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(INTRO_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}

export function resetFirstLaunchIntro(): void {
  try {
    localStorage.removeItem(INTRO_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}
