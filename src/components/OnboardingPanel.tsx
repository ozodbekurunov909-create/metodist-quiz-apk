import { Check, X } from 'lucide-react';
import {
  TYPOGRAPHY_PROFILES,
  getMarkingStyleLabel,
  type FontRole,
  type MarkingStyle,
} from '../features/profile/typographyAndMarking';
import type {
  OnboardingState,
  SessionModePreference,
} from '../features/profile/onboarding';

interface OnboardingPanelProps {
  state: OnboardingState;
  onSave: (patch: Partial<OnboardingState>, markCompleted?: boolean) => void;
  onSkip?: () => void;
  compact?: boolean;
}

const MODE_OPTIONS: Array<{ id: SessionModePreference; label: string }> = [
  { id: 'mixed_mcq', label: 'Aralash Test' },
  { id: 'open_qa', label: 'Mazmuniy Savol-Javob' },
  { id: 'combo_sprint', label: 'Combo (3 daqiqa)' },
];

const MARKING_OPTIONS: MarkingStyle[] = [
  'radio_pill',
  'multi_chip',
  'highlight_span',
  'match_pair',
  'handwriting_decode',
];

const TOLERANCE_OPTIONS: Array<{
  id: OnboardingState['pochrkTolerance'];
  label: string;
}> = [
  { id: 'low', label: 'Past (faqat aniq shrift)' },
  { id: 'medium', label: 'O‘rta' },
  { id: 'high', label: 'Yuqori (pochrk mashqlari bilan)' },
];

export function OnboardingPanel({
  state,
  onSave,
  onSkip,
  compact = false,
}: OnboardingPanelProps) {
  const toggleFont = (role: FontRole) => {
    const exists = state.preferredFontRoles.includes(role);
    const next = exists
      ? state.preferredFontRoles.filter((r) => r !== role)
      : [...state.preferredFontRoles, role];
    if (next.length === 0) return;
    onSave({ preferredFontRoles: next }, false);
  };

  const toggleMarking = (style: MarkingStyle) => {
    const exists = state.preferredMarkingStyles.includes(style);
    const next = exists
      ? state.preferredMarkingStyles.filter((s) => s !== style)
      : [...state.preferredMarkingStyles, style];
    if (next.length === 0) return;
    onSave({ preferredMarkingStyles: next }, false);
  };

  return (
    <section
      data-testid="onboarding-panel"
      className="space-y-4 rounded-xl border border-gray-200 card-surface p-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-gray-900">
            {compact
              ? 'Shrift va belgilash uslubi sozlamalari'
              : 'Mashq uslubini moslashtiring'}
          </h2>
          <p className="text-xs text-gray-600">
            Arena kartalaridagi shriftlar, belgilash usullari va qo‘lyozma
            (pochrk) eslatmalarini o‘zingizga moslang.
          </p>
        </div>
        {onSkip ? (
          <button
            type="button"
            aria-label="O‘tkazib yuborish"
            onClick={onSkip}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-800"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <span className="block text-xs font-medium text-gray-700">
            Afzal rejim
          </span>
          <div className="flex flex-wrap gap-1.5">
            {MODE_OPTIONS.map((opt) => {
              const active = state.preferredMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSave({ preferredMode: opt.id }, false)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'border-blue-800 bg-blue-50 text-blue-900'
                      : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-medium text-gray-700">
            Qo‘lyozma (pochrk) tayyorligi
          </span>
          <div className="flex flex-wrap gap-1.5">
            {TOLERANCE_OPTIONS.map((opt) => {
              const active = state.pochrkTolerance === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSave({ pochrkTolerance: opt.id }, false)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'border-blue-800 bg-blue-50 text-blue-900'
                      : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-medium text-gray-700">
            Shrift rollari
          </span>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(TYPOGRAPHY_PROFILES) as FontRole[]).map((role) => {
              const prof = TYPOGRAPHY_PROFILES[role];
              const active = state.preferredFontRoles.includes(role);
              return (
                <button
                  key={role}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleFont(role)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'border-blue-800 bg-blue-50 text-blue-900'
                      : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {prof.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-medium text-gray-700">
            Belgilash usullari
          </span>
          <div className="flex flex-wrap gap-1.5">
            {MARKING_OPTIONS.map((style) => {
              const active = state.preferredMarkingStyles.includes(style);
              return (
                <button
                  key={style}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleMarking(style)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'border-blue-800 bg-blue-50 text-blue-900'
                      : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {getMarkingStyleLabel(style)}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {!compact ? (
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-gray-100 pt-3">
          {onSkip ? (
            <button
              type="button"
              onClick={onSkip}
              className="inline-flex h-9 items-center rounded-lg border border-gray-300 bg-white px-4 text-xs font-medium text-gray-700 hover:bg-gray-50"
            >
              O‘tkazib yuborish
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => onSave({}, true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-800 px-4 text-xs font-medium text-white hover:bg-blue-900"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Saqlab boshlash</span>
          </button>
        </div>
      ) : null}
    </section>
  );
}
