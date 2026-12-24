import type { FontRole, MarkingStyle } from './typographyAndMarking';

export type SessionModePreference = 'mixed_mcq' | 'open_qa' | 'combo_sprint';

export interface OnboardingState {
  completed: boolean;
  skippedAt?: string;
  completedAt?: string;
  preferredMode: SessionModePreference;
  preferredFontRoles: FontRole[];
  preferredMarkingStyles: MarkingStyle[];
  pochrkTolerance: 'low' | 'medium' | 'high'; // qo'lyozma/pochrkka qanchalik tayyor
  sampleCompletedCount: number;
}

export const ONBOARDING_KEY = 'quiz_onboarding_v1';

export const DEFAULT_ONBOARDING_STATE: OnboardingState = {
  completed: false,
  preferredMode: 'combo_sprint',
  preferredFontRoles: ['sans_clean', 'serif_book'],
  preferredMarkingStyles: ['radio_pill', 'highlight_span'],
  pochrkTolerance: 'medium',
  sampleCompletedCount: 0,
};

function getStorage(): Storage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

export function loadOnboardingState(): OnboardingState {
  const storage = getStorage();
  if (!storage) return { ...DEFAULT_ONBOARDING_STATE };
  try {
    const raw = storage.getItem(ONBOARDING_KEY);
    if (!raw) return { ...DEFAULT_ONBOARDING_STATE };
    return {
      ...DEFAULT_ONBOARDING_STATE,
      ...(JSON.parse(raw) as Partial<OnboardingState>),
    };
  } catch {
    return { ...DEFAULT_ONBOARDING_STATE };
  }
}

export function saveOnboardingPreferences(
  patch: Partial<OnboardingState>,
  markCompleted = false,
): OnboardingState {
  const current = loadOnboardingState();
  const next: OnboardingState = {
    ...current,
    ...patch,
    completed: markCompleted ? true : current.completed,
    completedAt: markCompleted ? new Date().toISOString() : current.completedAt,
  };
  try {
    getStorage()?.setItem(ONBOARDING_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota errors
  }
  return next;
}
