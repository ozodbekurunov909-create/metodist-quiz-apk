import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Clock,
  Code2,
  Loader2,
  Play,
  RotateCcw,
  Shuffle,
  XCircle,
} from 'lucide-react';
import type {
  ArenaMode,
  GradingResult,
  QuestionItem,
} from '../features/quiz-engine/types';
import {
  gradeFillBlankInstant,
  gradeMatchingInstant,
  gradeMcqInstant,
  gradeMultiSelectInstant,
  gradeOrderingInstant,
  gradeTrueFalseInstant,
} from '../features/quiz-engine/grader';
import { buildModeSession, fisherYates } from '../features/quiz-engine/shuffle';
import {
  TYPOGRAPHY_PROFILES,
  detectHasFormula,
  getFontRoleClass,
  getMarkingStyleLabel,
  getMoodLabel,
  pickVariedPresentation,
} from '../features/profile/typographyAndMarking';
import type { OnboardingState } from '../features/profile/onboarding';
import { OnboardingPanel } from './OnboardingPanel';
import type { LanguageCode } from '../types/quiz';

const SPRINT_DURATION_SECONDS = 180;

interface ArenaProps {
  items: QuestionItem[];
  mistakeItems: QuestionItem[];
  language: LanguageCode;
  initialMode?: ArenaMode;
  onboarding: OnboardingState;
  onUpdateOnboarding: (
    patch: Partial<OnboardingState>,
    markCompleted?: boolean,
  ) => void;
  onGraded: (question: QuestionItem, result: GradingResult) => void;
  onOpenMistakeVault: () => void;
}

function formatTimer(seconds: number): string {
  const clamped = Math.max(0, seconds);
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function questionTypeLabel(type: QuestionItem['type']): string {
  switch (type) {
    case 'mcq':
    case 'single_choice':
      return 'MCQ';
    case 'multi_select':
      return 'Ko‘p tanlovli';
    case 'true_false':
      return 'To‘g‘ri / Noto‘g‘ri';
    case 'matching':
      return 'Moslashtirish';
    case 'ordering':
      return 'Ketma-ketlik';
    case 'fill_blank':
      return 'Bo‘sh o‘rin';
    case 'open_qa':
      return 'Mazmuniy';
  }
}

export function Arena({
  items,
  mistakeItems,
  language,
  initialMode = 'mixed',
  onboarding,
  onUpdateOnboarding,
  onGraded,
  onOpenMistakeVault,
}: ArenaProps) {
  const [mode, setMode] = useState<ArenaMode>(initialMode);
  const [sessionSeed, setSessionSeed] = useState(1);
  const [sessionItems, setSessionItems] = useState<QuestionItem[]>(() =>
    buildModeSession(
      initialMode === 'mistake_vault' ? mistakeItems : items,
      initialMode,
    ),
  );

  // Sync when switching into Arena with a specific mode (e.g. from Mistake Vault retry button).
  useEffect(() => {
    setMode(initialMode);
    const pool = initialMode === 'mistake_vault' ? mistakeItems : items;
    setSessionItems(buildModeSession(pool, initialMode));
    setResults({});
    setSelectedMcq({});
    setSelectedMulti({});
    setSelectedBool({});
    setFillInputs({});
    setMatchInputs({});
    setOrderInputs({});
    setOpenDrafts({});
    setExpandedJson({});
    setEvalError({});
    setSprintSeconds(SPRINT_DURATION_SECONDS);
    setSprintRunning(initialMode === 'combo_sprint');
  }, [initialMode, items, sessionSeed]);

  const [results, setResults] = useState<Record<string, GradingResult>>({});
  const [selectedMcq, setSelectedMcq] = useState<Record<string, string>>({});
  const [selectedMulti, setSelectedMulti] = useState<Record<string, string[]>>({});
  const [selectedBool, setSelectedBool] = useState<Record<string, boolean>>({});
  const [fillInputs, setFillInputs] = useState<Record<string, string>>({});
  const [matchInputs, setMatchInputs] = useState<
    Record<string, Record<string, string>>
  >({});
  const [orderInputs, setOrderInputs] = useState<Record<string, string[]>>({});
  const [openDrafts, setOpenDrafts] = useState<Record<string, string>>({});
  const [evalLoading, setEvalLoading] = useState<Record<string, boolean>>({});
  const [evalError, setEvalError] = useState<Record<string, string>>({});
  const [expandedJson, setExpandedJson] = useState<Record<string, boolean>>({});

  // Combo 3-minute sprint timer
  const [sprintSeconds, setSprintSeconds] = useState(SPRINT_DURATION_SECONDS);
  const [sprintRunning, setSprintRunning] = useState(false);

  useEffect(() => {
    if (mode !== 'combo_sprint' || !sprintRunning || sprintSeconds <= 0) {
      return;
    }
    const timer = window.setInterval(() => {
      setSprintSeconds((prev) => {
        if (prev <= 1) {
          setSprintRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mode, sprintRunning, sprintSeconds]);

  const sprintExpired = mode === 'combo_sprint' && sprintSeconds === 0;

  const summary = useMemo(() => {
    const list = Object.values(results);
    const totalScore = list.reduce((sum, r) => sum + r.score, 0);
    const avg = list.length > 0 ? totalScore / list.length : null;
    const correctCount = list.filter((r) => r.verdict === 'correct').length;
    const partialCount = list.filter((r) => r.verdict === 'partial').length;
    const wrongCount = list.filter((r) => r.verdict === 'incorrect').length;
    return { answered: list.length, avg, correctCount, partialCount, wrongCount };
  }, [results]);

  const startMode = (nextMode: ArenaMode) => {
    setMode(nextMode);
    const pool = nextMode === 'mistake_vault' ? mistakeItems : items;
    setSessionItems(buildModeSession(pool, nextMode));
    setResults({});
    setSelectedMcq({});
    setSelectedMulti({});
    setSelectedBool({});
    setFillInputs({});
    setMatchInputs({});
    setOrderInputs({});
    setOpenDrafts({});
    setExpandedJson({});
    setEvalError({});
    setSprintSeconds(SPRINT_DURATION_SECONDS);
    setSprintRunning(nextMode === 'combo_sprint');
  };

  const commitGrade = (q: QuestionItem, result: GradingResult) => {
    if (sprintExpired) return;
    setResults((prev) => ({ ...prev, [q.id]: result }));
    onGraded(q, result);
  };

  const handleOpenEvaluate = async (q: QuestionItem) => {
    if (sprintExpired) return;
    const draft = (openDrafts[q.id] ?? '').trim();
    if (draft.length < 3) {
      setEvalError((prev) => ({
        ...prev,
        [q.id]: 'Baholash uchun kamida bir necha so‘zlik javob yozing.',
      }));
      return;
    }

    setEvalLoading((prev) => ({ ...prev, [q.id]: true }));
    setEvalError((prev) => ({ ...prev, [q.id]: '' }));

    try {
      const response = await fetch('/api/evaluate-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question_id: q.id,
          type: 'open_qa',
          question: q.question,
          correct_option_id: null,
          key_points: q.keyPoints ?? [],
          source_chunk: q.citation.excerpt,
          file_name: q.citation.fileName,
          page_or_slide: q.citation.pageOrSlide,
          student_answer: draft,
          language,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.verdict) {
        throw new Error(data.error || 'Baholashda xatolik yuz berdi.');
      }

      const mapped: GradingResult = {
        questionId: data.question_id,
        mode: 'open_qa',
        verdict: data.verdict,
        score: data.score,
        feedbackShort: data.feedback_short,
        matchedPoints: data.matched_points ?? [],
        missingPoints: data.missing_points ?? [],
        citation: {
          fileName: data.citation?.file_name ?? q.citation.fileName,
          pageOrSlide: data.citation?.page_or_slide ?? q.citation.pageOrSlide,
          excerpt: data.citation?.excerpt ?? q.citation.excerpt,
        },
        nextHint: data.next_hint,
      };
      commitGrade(q, mapped);
    } catch (err) {
      setEvalError((prev) => ({
        ...prev,
        [q.id]: err instanceof Error ? err.message : 'Server xatosi yuz berdi.',
      }));
    } finally {
      setEvalLoading((prev) => ({ ...prev, [q.id]: false }));
    }
  };

  const getInitialOrder = (q: QuestionItem): string[] => {
    if (orderInputs[q.id]) return orderInputs[q.id];
    const base = q.correctOrder ?? [];
    return fisherYates(base);
  };

  const moveOrderItem = (q: QuestionItem, idx: number, direction: -1 | 1) => {
    const current = [...getInitialOrder(q)];
    const target = idx + direction;
    if (target < 0 || target >= current.length) return;
    [current[idx], current[target]] = [current[target], current[idx]];
    setOrderInputs((prev) => ({ ...prev, [q.id]: current }));
  };

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 border-b border-gray-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1.5">
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-gray-900 text-balance">
            Aralash Test va Mazmuniy Savol-Javob
          </h1>
          <p className="max-w-2xl text-[15px] text-gray-600">
            Har sessiyada savollar va variantlar Fisher-Yates bilan aralashtiriladi,
            bir xil mavzular ketma-ket kelmaydi. Xato yoki qisman javoblar Xato
            bankiga saqlanadi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSessionSeed((s) => s + 1)}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 text-sm font-medium text-gray-800 hover:bg-gray-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          >
            <Shuffle className="h-4 w-4" aria-hidden="true" />
            <span>Qayta aralashtirish</span>
          </button>
          <button
            type="button"
            onClick={onOpenMistakeVault}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 text-sm font-medium text-gray-800 hover:bg-gray-50 whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          >
            <span>Xato banki ({mistakeItems.length})</span>
          </button>
        </div>
      </section>

      {/* Mode Switcher + Sprint Timer */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Mashq rejimlari"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-gray-100 p-1"
        >
          {(
            [
              { id: 'mixed', label: 'Aralash Test' },
              { id: 'open_qa', label: 'Mazmuniy Savol-Javob' },
              { id: 'combo_sprint', label: 'Combo (3 daqiqalik sprint)' },
              ...(mistakeItems.length > 0 || mode === 'mistake_vault'
                ? [{ id: 'mistake_vault' as const, label: 'Xato banki mashqi' }]
                : []),
            ] as Array<{ id: ArenaMode; label: string }>
          ).map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => startMode(tab.id)}
                className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                  active
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {mode === 'combo_sprint' ? (
          <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-2">
            <Clock
              className={`h-4 w-4 ${sprintSeconds <= 30 ? 'text-rose-700' : 'text-blue-800'}`}
              aria-hidden="true"
            />
            <span
              data-testid="sprint-timer"
              className={`font-mono text-lg font-medium tabular-nums ${sprintSeconds <= 30 ? 'text-rose-700' : 'text-gray-900'}`}
            >
              {formatTimer(sprintSeconds)}
            </span>
            <button
              type="button"
              onClick={() => {
                if (sprintExpired) {
                  startMode('combo_sprint');
                } else {
                  setSprintRunning((r) => !r);
                }
              }}
              className="inline-flex h-8 items-center gap-1 rounded-md border border-gray-200 px-2.5 text-xs font-medium text-gray-700 hover:bg-gray-50 whitespace-nowrap shrink-0"
            >
              {sprintExpired ? (
                <>
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Yangi sprint</span>
                </>
              ) : sprintRunning ? (
                <span>Pauza</span>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Davom ettirish</span>
                </>
              )}
            </button>
          </div>
        ) : null}
      </section>

      {/* Session Metrics Bar */}
      <section className="grid grid-cols-2 gap-4 rounded-xl border border-gray-200 bg-white p-5 sm:grid-cols-5">
        <div className="space-y-1">
          <p className="text-xs text-gray-500">Savollar</p>
          <p className="font-mono text-2xl font-medium text-gray-900 tabular-nums">
            {summary.answered}/{sessionItems.length}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-gray-500">To‘g‘ri</p>
          <p className="font-mono text-2xl font-medium text-emerald-700 tabular-nums">
            {summary.correctCount}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-gray-500">Qisman</p>
          <p className="font-mono text-2xl font-medium text-amber-700 tabular-nums">
            {summary.partialCount}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-gray-500">Noto‘g‘ri</p>
          <p className="font-mono text-2xl font-medium text-rose-700 tabular-nums">
            {summary.wrongCount}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-gray-500">O‘rtacha ball</p>
          <p className="font-mono text-2xl font-medium text-blue-800 tabular-nums">
            {summary.avg !== null ? summary.avg.toFixed(2) : '—'}
          </p>
        </div>
      </section>

      {!onboarding.completed && !onboarding.skippedAt ? (
        <OnboardingPanel
          state={onboarding}
          onSave={onUpdateOnboarding}
          onSkip={() =>
            onUpdateOnboarding({ skippedAt: new Date().toISOString() }, false)
          }
        />
      ) : null}

      {sprintExpired ? (
        <div
          role="status"
          className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950"
        >
          <p className="font-semibold">3 daqiqalik sprint yakunlandi.</p>
          <p className="mt-1 text-amber-900">
            Natija: {summary.correctCount} to‘g‘ri, {summary.partialCount} qisman,{' '}
            {summary.wrongCount} noto‘g‘ri. Xato yoki qisman javob berilgan
            savollarni Xato bankida qayta ishlashingiz mumkin.
          </p>
        </div>
      ) : null}

      {sessionItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center text-sm text-gray-600">
          Ushbu rejimda hozircha savollar yo‘q. Boshqa rejimni tanlang yoki
          Muharrirda yangi savollar yarating.
        </div>
      ) : (
        <div className="space-y-6">
          {sessionItems.map((q, idx) => {
            const res = results[q.id];
            const isJsonOpen = Boolean(expandedJson[q.id]);
            const rawPresentation = pickVariedPresentation(
              idx,
              q.type === 'open_qa' ? 'open_qa' : 'mcq',
              detectHasFormula(`${q.question} ${q.citation.excerpt}`),
            );
            const activeTypography =
              onboarding.pochrkTolerance === 'low' &&
              rawPresentation.typography.fontRole === 'handwriting_note'
                ? TYPOGRAPHY_PROFILES.sans_clean
                : rawPresentation.typography;
            const moodLabel = getMoodLabel(rawPresentation.mood);
            const fontClass = getFontRoleClass(activeTypography.fontRole);
            const isHandwriting = activeTypography.fontRole === 'handwriting_note';
            const promptStyle: React.CSSProperties = {
              fontSize: `${(1.06 * activeTypography.scaleMultiplier).toFixed(3)}rem`,
              letterSpacing: `${activeTypography.letterSpacingEm}em`,
              ...(isHandwriting && activeTypography.handwritingTiltDeg !== 0
                ? {
                    transform: `rotate(${activeTypography.handwritingTiltDeg}deg)`,
                    transformOrigin: 'center center',
                  }
                : {}),
            };

            const toneClass =
              res?.verdict === 'correct'
                ? 'border-emerald-200 bg-emerald-50/60'
                : res?.verdict === 'partial'
                  ? 'border-amber-200 bg-amber-50/60'
                  : 'border-rose-200 bg-rose-50/60';

            return (
              <article
                key={`${sessionSeed}-${q.id}`}
                data-testid={`arena-card-${q.id}`}
                data-font-role={activeTypography.fontRole}
                data-marking-style={rawPresentation.marking.style}
                className="space-y-5 rounded-xl border border-gray-200 card-surface p-6"
              >
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-gray-500">
                  <span className="font-mono font-medium text-gray-900 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-blue-800">
                    {questionTypeLabel(q.type)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-gray-700">{q.topic}</span>
                  {moodLabel ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          rawPresentation.mood === 'inverse_trap'
                            ? 'font-medium text-amber-800'
                            : 'text-gray-600'
                        }
                      >
                        {moodLabel}
                      </span>
                    </>
                  ) : null}
                  <span aria-hidden="true">·</span>
                  <span className="text-gray-500">
                    {activeTypography.label}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-gray-500">
                    {getMarkingStyleLabel(rawPresentation.marking.style)}
                  </span>
                  {rawPresentation.surpriseSlot &&
                  rawPresentation.surpriseSlot !== 'none' ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-blue-800">
                        {rawPresentation.surpriseSlot === 'pochrk_challenge'
                          ? 'Qo‘lyozma chaqirig‘i'
                          : 'Qayta eslash'}
                      </span>
                    </>
                  ) : null}
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {q.citation.fileName}
                    {q.citation.pageOrSlide !== null
                      ? ` · Bet/Slayd ${q.citation.pageOrSlide}`
                      : ''}
                  </span>
                </div>

                <h2
                  style={promptStyle}
                  className={`${fontClass} font-semibold leading-relaxed text-gray-900 ${
                    isHandwriting
                      ? 'my-4 rounded-lg border border-amber-200/70 bg-amber-50/40 px-4 py-3'
                      : ''
                  }`}
                >
                  {q.question}
                </h2>

                {/* MCQ / single_choice */}
                {(q.type === 'mcq' || q.type === 'single_choice') && q.options ? (
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {q.options.map((opt, optIdx) => {
                      const labelLetter = String.fromCharCode(65 + optIdx);
                      const chosen = selectedMcq[q.id];
                      const isPicked = chosen === opt.id;
                      const isAnswer = opt.id === q.correctOptionId;

                      let cls =
                        'border-gray-200 bg-white text-gray-800 hover:border-gray-300 hover:bg-gray-50';
                      if (chosen) {
                        if (isAnswer) {
                          cls = 'border-emerald-600 bg-emerald-50 text-emerald-950';
                        } else if (isPicked) {
                          cls = 'border-rose-500 bg-rose-50 text-rose-950';
                        } else {
                          cls = 'border-gray-100 bg-gray-50/70 text-gray-500';
                        }
                      }

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={sprintExpired}
                          onClick={() => {
                            setSelectedMcq((prev) => ({ ...prev, [q.id]: opt.id }));
                            commitGrade(q, gradeMcqInstant(q, opt.id));
                          }}
                          className={`flex min-h-[48px] items-start gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${cls}`}
                        >
                          <span className="font-mono text-xs font-medium mt-0.5 shrink-0">
                            {labelLetter}.
                          </span>
                          <span className="flex-1 leading-snug">{opt.text}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : null}

                {/* true_false */}
                {q.type === 'true_false' ? (
                  <div className="grid grid-cols-2 gap-3 max-w-md">
                    {[
                      { val: true, label: 'To‘g‘ri' },
                      { val: false, label: 'Noto‘g‘ri' },
                    ].map((choice) => {
                      const picked = selectedBool[q.id];
                      const isSelected = picked === choice.val;
                      const isAnswer = choice.val === q.correctBoolean;
                      let cls =
                        'border-gray-200 bg-white text-gray-800 hover:bg-gray-50';
                      if (picked !== undefined) {
                        if (isAnswer)
                          cls = 'border-emerald-600 bg-emerald-50 text-emerald-950';
                        else if (isSelected)
                          cls = 'border-rose-500 bg-rose-50 text-rose-950';
                      }
                      return (
                        <button
                          key={String(choice.val)}
                          type="button"
                          disabled={sprintExpired}
                          onClick={() => {
                            setSelectedBool((prev) => ({
                              ...prev,
                              [q.id]: choice.val,
                            }));
                            commitGrade(q, gradeTrueFalseInstant(q, choice.val));
                          }}
                          className={`h-11 rounded-lg border text-sm font-medium transition-colors disabled:opacity-60 ${cls}`}
                        >
                          {choice.label}
                        </button>
                      );
                    })}
                  </div>
                ) : null}

                {/* multi_select */}
                {q.type === 'multi_select' && q.options ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {q.options.map((opt) => {
                        const list = selectedMulti[q.id] ?? [];
                        const orderIdx = list.indexOf(opt.id);
                        const active = orderIdx >= 0;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={sprintExpired}
                            onClick={() => {
                              setSelectedMulti((prev) => {
                                const cur = prev[q.id] ?? [];
                                const next = cur.includes(opt.id)
                                  ? cur.filter((x) => x !== opt.id)
                                  : [...cur, opt.id];
                                return { ...prev, [q.id]: next };
                              });
                            }}
                            className={`flex min-h-[44px] items-center gap-3 rounded-lg border px-4 py-2.5 text-left text-sm transition-colors ${
                              active
                                ? 'border-blue-800 bg-blue-50 text-blue-950 font-medium'
                                : 'border-gray-200 bg-white text-gray-800 hover:bg-gray-50'
                            }`}
                          >
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border text-[10px] font-mono tabular-nums ${
                                active
                                  ? 'border-blue-800 bg-blue-800 text-white'
                                  : 'border-gray-300 bg-white'
                              }`}
                            >
                              {active
                                ? rawPresentation.marking.showSelectionOrder
                                  ? orderIdx + 1
                                  : '✓'
                                : ''}
                            </span>
                            <span>{opt.text}</span>
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      disabled={sprintExpired || (selectedMulti[q.id] ?? []).length === 0}
                      onClick={() =>
                        commitGrade(
                          q,
                          gradeMultiSelectInstant(q, selectedMulti[q.id] ?? []),
                        )
                      }
                      className="inline-flex h-10 items-center rounded-lg bg-blue-800 px-4 text-xs font-medium text-white hover:bg-blue-900 disabled:opacity-50"
                    >
                      Tekshirish
                    </button>
                  </div>
                ) : null}

                {/* matching */}
                {q.type === 'matching' && q.matchingPairs ? (
                  <div className="space-y-3">
                    {(() => {
                      const rights = q.matchingPairs.map((p) => p.right);
                      const selections = matchInputs[q.id] ?? {};
                      return (
                        <div className="space-y-2.5">
                          {q.matchingPairs.map((pair) => (
                            <div
                              key={pair.id}
                              className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
                            >
                              <span className="text-sm font-medium text-gray-800">
                                {pair.left}
                              </span>
                              <select
                                aria-label={pair.left}
                                value={selections[pair.id] ?? ''}
                                onChange={(e) =>
                                  setMatchInputs((prev) => ({
                                    ...prev,
                                    [q.id]: {
                                      ...(prev[q.id] ?? {}),
                                      [pair.id]: e.target.value,
                                    },
                                  }))
                                }
                                className="h-10 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 sm:w-72"
                              >
                                <option value="">Tanlang...</option>
                                {rights.map((r) => (
                                  <option key={r} value={r}>
                                    {r}
                                  </option>
                                ))}
                              </select>
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                    <button
                      type="button"
                      disabled={sprintExpired}
                      onClick={() =>
                        commitGrade(
                          q,
                          gradeMatchingInstant(q, matchInputs[q.id] ?? {}),
                        )
                      }
                      className="inline-flex h-10 items-center rounded-lg bg-blue-800 px-4 text-xs font-medium text-white hover:bg-blue-900 disabled:opacity-50"
                    >
                      Tekshirish
                    </button>
                  </div>
                ) : null}

                {/* ordering */}
                {q.type === 'ordering' && q.correctOrder ? (
                  <div className="space-y-3">
                    <ol className="space-y-2">
                      {getInitialOrder(q).map((stepText, stepIdx, arr) => (
                        <li
                          key={stepText}
                          className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-gray-50/70 px-3.5 py-2.5 text-sm text-gray-900"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="font-mono text-xs text-gray-500 tabular-nums">
                              {stepIdx + 1}.
                            </span>
                            <span className="truncate sm:whitespace-normal">
                              {stepText}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              aria-label="Yuqoriga"
                              disabled={stepIdx === 0}
                              onClick={() => moveOrderItem(q, stepIdx, -1)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded border border-gray-200 bg-white text-gray-700 hover:bg-gray-100 disabled:opacity-30"
                            >
                              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              aria-label="Pastga"
                              disabled={stepIdx === arr.length - 1}
                              onClick={() => moveOrderItem(q, stepIdx, 1)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded border border-gray-200 bg-white text-gray-700 hover:bg-gray-100 disabled:opacity-30"
                            >
                              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </li>
                      ))}
                    </ol>
                    <button
                      type="button"
                      disabled={sprintExpired}
                      onClick={() =>
                        commitGrade(q, gradeOrderingInstant(q, getInitialOrder(q)))
                      }
                      className="inline-flex h-10 items-center rounded-lg bg-blue-800 px-4 text-xs font-medium text-white hover:bg-blue-900 disabled:opacity-50"
                    >
                      Tekshirish
                    </button>
                  </div>
                ) : null}

                {/* fill_blank */}
                {q.type === 'fill_blank' ? (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <input
                      type="text"
                      value={fillInputs[q.id] ?? ''}
                      onChange={(e) =>
                        setFillInputs((prev) => ({
                          ...prev,
                          [q.id]: e.target.value,
                        }))
                      }
                      placeholder="Javobni kiriting..."
                      className="h-10 flex-1 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800/15"
                    />
                    <button
                      type="button"
                      disabled={sprintExpired || !(fillInputs[q.id] ?? '').trim()}
                      onClick={() =>
                        commitGrade(
                          q,
                          gradeFillBlankInstant(q, fillInputs[q.id] ?? ''),
                        )
                      }
                      className="inline-flex h-10 items-center justify-center rounded-lg bg-blue-800 px-5 text-xs font-medium text-white hover:bg-blue-900 disabled:opacity-50 whitespace-nowrap shrink-0"
                    >
                      Tekshirish
                    </button>
                  </div>
                ) : null}

                {/* open_qa */}
                {q.type === 'open_qa' ? (
                  <div className="space-y-3">
                    <textarea
                      rows={3}
                      value={openDrafts[q.id] ?? ''}
                      onChange={(e) =>
                        setOpenDrafts((prev) => ({
                          ...prev,
                          [q.id]: e.target.value,
                        }))
                      }
                      placeholder="Javobingizni sabab-oqibat va asosiy ta’riflarni keltirib yozing..."
                      className="w-full rounded-lg border border-gray-200 bg-white p-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800/15"
                    />
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        disabled={sprintExpired || Boolean(evalLoading[q.id])}
                        onClick={() => handleOpenEvaluate(q)}
                        className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-800 px-4 text-xs font-medium text-white hover:bg-blue-900 disabled:opacity-60"
                      >
                        {evalLoading[q.id] ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : null}
                        <span>
                          {evalLoading[q.id] ? 'Baholanmoqda...' : 'Javobni baholash'}
                        </span>
                      </button>
                      {evalError[q.id] ? (
                        <span role="alert" className="text-xs text-rose-700">
                          {evalError[q.id]}
                        </span>
                      ) : null}
                    </div>
                  </div>
                ) : null}

                {/* Grading Result */}
                {res ? (
                  <div
                    data-testid={`arena-result-${q.id}`}
                    className={`space-y-3 rounded-lg border p-4 text-sm ${toneClass}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-gray-900">
                        {res.verdict === 'correct' ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                        ) : res.verdict === 'partial' ? (
                          <AlertCircle className="h-4 w-4 text-amber-700" aria-hidden="true" />
                        ) : (
                          <XCircle className="h-4 w-4 text-rose-700" aria-hidden="true" />
                        )}
                        <span>
                          {res.verdict === 'correct'
                            ? 'To‘g‘ri'
                            : res.verdict === 'partial'
                              ? 'Qisman to‘g‘ri'
                              : 'Noto‘g‘ri'}
                        </span>
                        <span aria-hidden="true" className="text-gray-400">
                          ·
                        </span>
                        <span className="font-mono tabular-nums">
                          Ball: {res.score.toFixed(2)}
                        </span>
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedJson((prev) => ({
                            ...prev,
                            [q.id]: !prev[q.id],
                          }))
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-gray-700 underline decoration-gray-300 underline-offset-4 hover:text-gray-900"
                      >
                        <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isJsonOpen ? 'JSON yopish' : 'Baholash JSON'}</span>
                      </button>
                    </div>

                    <p className="leading-relaxed text-gray-900">{res.feedbackShort}</p>

                    {res.matchedPoints.length > 0 || res.missingPoints.length > 0 ? (
                      <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
                        {res.matchedPoints.length > 0 ? (
                          <div className="space-y-1">
                            <p className="text-xs font-semibold text-emerald-800">
                              Mos kelgan nuqtalar
                            </p>
                            <ul className="space-y-1 text-xs text-gray-800">
                              {res.matchedPoints.map((pt, i) => (
                                <li key={i}>+ {pt}</li>
                              ))}
                            </ul>
                          </div>
                        ) : null}
                        {res.missingPoints.length > 0 ? (
                          <div className="space-y-1">
                            <p className="text-xs font-semibold text-amber-800">
                              Tushib qolgan nuqtalar
                            </p>
                            <ul className="space-y-1 text-xs text-gray-800">
                              {res.missingPoints.map((pt, i) => (
                                <li key={i}>− {pt}</li>
                              ))}
                            </ul>
                          </div>
                        ) : null}
                      </div>
                    ) : null}

                    <div className="border-t border-black/10 pt-2.5 text-xs text-gray-700 space-y-1">
                      <p>
                        <span className="font-semibold">Tavsiya:</span> {res.nextHint}
                      </p>
                      <p className="italic text-gray-600">
                        <span className="not-italic font-medium text-gray-800">
                          {res.citation.fileName}
                          {res.citation.pageOrSlide !== null
                            ? `, ${res.citation.pageOrSlide}-bet/slayd`
                            : ''}
                          :
                        </span>{' '}
                        “{res.citation.excerpt}”
                      </p>
                    </div>

                    {isJsonOpen ? (
                      <pre className="overflow-auto whitespace-pre-wrap break-words rounded-lg bg-[#0F172A] p-4 font-mono text-xs text-slate-100">
                        <code>{JSON.stringify(res, null, 2)}</code>
                      </pre>
                    ) : null}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
