import { useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Loader2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import type { UiStrings } from '../data/i18n';
import type {
  EvaluationResult,
  GroundingReport,
  LanguageCode,
  OptionId,
  QuizQuestion,
} from '../types/quiz';
import { computeQuizStats } from '../utils/quizLogic';
import {
  computeAverageEvaluationScore,
  formatStrictEvaluationJson,
} from '../utils/evaluator';

interface QuizRunnerViewProps {
  strings: UiStrings;
  language: LanguageCode;
  fileName: string;
  questions: QuizQuestion[];
  grounding?: GroundingReport;
  mcqAnswers: Record<string, OptionId>;
  onSelectMcqAnswer: (questionId: string, optionId: OptionId) => void;
  openDrafts: Record<string, string>;
  onChangeOpenDraft: (questionId: string, value: string) => void;
  openCheckedPoints: Record<string, boolean[]>;
  onToggleOpenPoint: (questionId: string, pointIndex: number) => void;
  evaluations: Record<string, EvaluationResult>;
  onSetEvaluation: (questionId: string, result: EvaluationResult) => void;
  onResetQuiz: () => void;
}

function VerdictBadge({
  strings,
  verdict,
  score,
}: {
  strings: UiStrings;
  verdict: EvaluationResult['verdict'];
  score: number;
}) {
  if (verdict === 'correct') {
    return (
      <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-800">
        <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
        <span>{strings.verdictCorrect}</span>
        <span aria-hidden="true" className="text-emerald-400">
          ·
        </span>
        <span className="font-mono tabular-nums">
          {strings.scoreLabel}: {score.toFixed(2)}
        </span>
      </span>
    );
  }
  if (verdict === 'partial') {
    return (
      <span className="inline-flex items-center gap-1.5 font-semibold text-amber-800">
        <AlertCircle className="h-4 w-4 text-amber-700" aria-hidden="true" />
        <span>{strings.verdictPartial}</span>
        <span aria-hidden="true" className="text-amber-400">
          ·
        </span>
        <span className="font-mono tabular-nums">
          {strings.scoreLabel}: {score.toFixed(2)}
        </span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 font-semibold text-rose-800">
      <XCircle className="h-4 w-4 text-rose-700" aria-hidden="true" />
      <span>{strings.verdictIncorrect}</span>
      <span aria-hidden="true" className="text-rose-400">
        ·
      </span>
      <span className="font-mono tabular-nums">
        {strings.scoreLabel}: {score.toFixed(2)}
      </span>
    </span>
  );
}

export function QuizRunnerView({
  strings,
  language,
  fileName,
  questions,
  grounding,
  mcqAnswers,
  onSelectMcqAnswer,
  openDrafts,
  onChangeOpenDraft,
  openCheckedPoints,
  onToggleOpenPoint,
  evaluations,
  onSetEvaluation,
  onResetQuiz,
}: QuizRunnerViewProps) {
  const [revealedOpen, setRevealedOpen] = useState<Record<string, boolean>>({});
  const [showEvalJson, setShowEvalJson] = useState<Record<string, boolean>>({});
  const [evalLoading, setEvalLoading] = useState<Record<string, boolean>>({});
  const [evalError, setEvalError] = useState<Record<string, string>>({});

  const stats = computeQuizStats(questions, mcqAnswers, openCheckedPoints);
  const evaluationList = Object.values(evaluations);
  const avgScore = computeAverageEvaluationScore(evaluationList);

  const handleStrictEvaluate = async (
    q: Extract<QuizQuestion, { type: 'open_qa' }>,
  ) => {
    const draft = (openDrafts[q.id] ?? '').trim();
    if (draft.length < 3) {
      setEvalError((prev) => ({
        ...prev,
        [q.id]: strings.yourAnswerPlaceholder,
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
          key_points: q.key_points,
          source_chunk: q.source_chunk,
          file_name: fileName || 'MATN',
          page_or_slide: q.page_or_slide,
          student_answer: draft,
          language,
        }),
      });
      const data = (await response.json()) as EvaluationResult & {
        error?: string;
      };
      if (!response.ok || !data.verdict) {
        throw new Error(data.error || 'Baholashda xatolik yuz berdi.');
      }

      onSetEvaluation(q.id, data);
      setRevealedOpen((prev) => ({ ...prev, [q.id]: true }));
    } catch (err) {
      setEvalError((prev) => ({
        ...prev,
        [q.id]: err instanceof Error ? err.message : 'Xatolik yuz berdi',
      }));
    } finally {
      setEvalLoading((prev) => ({ ...prev, [q.id]: false }));
    }
  };

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 border-b border-gray-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-gray-900 text-balance">
            {strings.quizHeading}
          </h1>
          <p className="max-w-2xl text-[15px] text-gray-600">{strings.quizLead}</p>
        </div>

        <button
          type="button"
          onClick={() => {
            onResetQuiz();
            setRevealedOpen({});
            setShowEvalJson({});
            setEvalError({});
          }}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 text-sm font-medium text-gray-800 hover:bg-gray-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>{strings.resetQuiz}</span>
        </button>
      </section>

      {/* Clean Full-Width Metrics Row */}
      <section
        aria-label={strings.quizSummaryHeading}
        className="grid grid-cols-2 gap-4 rounded-xl border border-gray-200 bg-white p-5 sm:grid-cols-5"
      >
        <div className="space-y-1">
          <p className="text-xs text-gray-500">{strings.statTotal}</p>
          <p className="font-mono text-2xl font-medium text-gray-900 tabular-nums">
            {stats.total}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-gray-500">{strings.statTopics}</p>
          <p className="font-mono text-2xl font-medium text-gray-900 tabular-nums">
            {stats.topicCount}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-gray-500">{strings.statMcqScore}</p>
          <p className="font-mono text-2xl font-medium text-gray-900 tabular-nums">
            {stats.mcqCorrect}/{stats.mcqCount}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-gray-500">{strings.statAvgScore}</p>
          <p className="font-mono text-2xl font-medium text-blue-800 tabular-nums">
            {avgScore !== null ? avgScore.toFixed(2) : '—'}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-gray-500">{strings.statCitations}</p>
          <p className="font-mono text-2xl font-medium text-emerald-700 tabular-nums">
            {stats.citationsPresent}/{stats.total}
          </p>
        </div>
      </section>

      {/* Question Cards */}
      <div className="space-y-6">
        {questions.map((q, index) => {
          const gItem = grounding?.results[q.id];
          const chosen = q.type === 'mcq' ? mcqAnswers[q.id] : undefined;
          const evaluation = evaluations[q.id];
          const checkedPoints =
            q.type === 'open_qa'
              ? openCheckedPoints[q.id] ?? q.key_points.map(() => false)
              : [];
          const isRevealed = q.type === 'open_qa' && Boolean(revealedOpen[q.id]);
          const isJsonOpen = Boolean(showEvalJson[q.id]);

          const evalToneClasses =
            evaluation?.verdict === 'correct'
              ? 'border-emerald-200 bg-emerald-50/60'
              : evaluation?.verdict === 'partial'
                ? 'border-amber-200 bg-amber-50/60'
                : 'border-rose-200 bg-rose-50/60';

          return (
            <article
              key={q.id}
              data-testid={`question-card-${q.id}`}
              className="space-y-5 rounded-xl border border-gray-200 bg-white p-6"
            >
              {/* Quiet unboxed metadata header */}
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-gray-500">
                <span className="font-mono font-medium text-gray-900 tabular-nums">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-blue-800">
                  {q.type === 'mcq' ? strings.typeMcq : strings.typeOpen}
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-gray-700">{q.topic}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {q.difficulty === 'easy'
                    ? strings.diffEasy
                    : q.difficulty === 'hard'
                      ? strings.diffHard
                      : strings.diffMedium}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {q.page_or_slide !== null
                    ? `${strings.pageLabel}: ${q.page_or_slide}`
                    : strings.slideNullLabel}
                </span>
              </div>

              <h2 className="text-base font-semibold leading-relaxed text-gray-900 sm:text-[17px]">
                {q.question}
              </h2>

              {q.type === 'mcq' ? (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {q.options.map((opt) => {
                    const isSelected = chosen === opt.id;
                    const isAnswer = opt.id === q.correct_option_id;
                    let stateClasses =
                      'border-gray-200 bg-white text-gray-800 hover:border-gray-300 hover:bg-gray-50';

                    if (chosen) {
                      if (isAnswer) {
                        stateClasses =
                          'border-emerald-600 bg-emerald-50 text-emerald-950';
                      } else if (isSelected && !isAnswer) {
                        stateClasses =
                          'border-rose-500 bg-rose-50 text-rose-950';
                      } else {
                        stateClasses =
                          'border-gray-100 bg-gray-50/70 text-gray-500';
                      }
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onSelectMcqAnswer(q.id, opt.id)}
                        aria-pressed={isSelected}
                        className={`flex min-h-[48px] items-start gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${stateClasses}`}
                      >
                        <span className="font-mono text-xs font-medium mt-0.5 shrink-0">
                          {opt.id}.
                        </span>
                        <span className="flex-1 leading-snug">{opt.text}</span>
                        {chosen && isAnswer ? (
                          <CheckCircle2
                            className="h-4 w-4 shrink-0 text-emerald-700 mt-0.5"
                            aria-hidden="true"
                          />
                        ) : chosen && isSelected && !isAnswer ? (
                          <XCircle
                            className="h-4 w-4 shrink-0 text-rose-700 mt-0.5"
                            aria-hidden="true"
                          />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label
                      htmlFor={`open-draft-${q.id}`}
                      className="text-xs font-medium text-gray-600"
                    >
                      {strings.yourAnswerLabel}
                    </label>
                    <textarea
                      id={`open-draft-${q.id}`}
                      rows={3}
                      value={openDrafts[q.id] ?? ''}
                      onChange={(e) => onChangeOpenDraft(q.id, e.target.value)}
                      placeholder={strings.yourAnswerPlaceholder}
                      className="w-full rounded-lg border border-gray-200 bg-white p-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800/15"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled={Boolean(evalLoading[q.id])}
                      onClick={() => handleStrictEvaluate(q)}
                      className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-800 px-4 text-xs font-medium text-white hover:bg-blue-900 disabled:opacity-60 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                    >
                      {evalLoading[q.id] ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : null}
                      <span>
                        {evalLoading[q.id]
                          ? strings.checkingAnswer
                          : strings.checkWithAi}
                      </span>
                    </button>

                    <button
                      type="button"
                      aria-expanded={isRevealed}
                      onClick={() =>
                        setRevealedOpen((prev) => ({
                          ...prev,
                          [q.id]: !prev[q.id],
                        }))
                      }
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-4 text-xs font-medium text-gray-800 hover:bg-gray-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                    >
                      <span>
                        {isRevealed ? strings.hideKeyPoints : strings.showKeyPoints}
                      </span>
                      {isRevealed ? (
                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  {evalError[q.id] ? (
                    <p
                      role="alert"
                      className="inline-flex items-center gap-1.5 text-xs text-rose-700"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{evalError[q.id]}</span>
                    </p>
                  ) : null}

                  {isRevealed ? (
                    <div className="space-y-2.5 border-t border-gray-100 pt-4">
                      <p className="text-xs font-semibold text-gray-700">
                        {strings.keyPointsLabel} (
                        <span className="tabular-nums">
                          {checkedPoints.filter(Boolean).length}/{q.key_points.length}
                        </span>
                        )
                      </p>
                      <ul className="space-y-2">
                        {q.key_points.map((pt, ptIdx) => {
                          const checked = Boolean(checkedPoints[ptIdx]);
                          return (
                            <li key={ptIdx}>
                              <button
                                type="button"
                                onClick={() => onToggleOpenPoint(q.id, ptIdx)}
                                className={`flex w-full items-start gap-2.5 rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
                                  checked
                                    ? 'border-emerald-300 bg-emerald-50/70 text-emerald-950'
                                    : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                                }`}
                              >
                                <span
                                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                                    checked
                                      ? 'border-emerald-700 bg-emerald-700 text-white'
                                      : 'border-gray-300 bg-white'
                                  }`}
                                >
                                  {checked ? (
                                    <Check className="h-3 w-3" aria-hidden="true" />
                                  ) : null}
                                </span>
                                <span className="leading-snug">{pt}</span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ) : null}
                </div>
              )}

              {/* Strict Teacher Evaluation Result Block */}
              {evaluation ? (
                <div
                  data-testid={`evaluation-result-${q.id}`}
                  className={`space-y-3 rounded-lg border p-4 text-sm ${evalToneClasses}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <VerdictBadge
                      strings={strings}
                      verdict={evaluation.verdict}
                      score={evaluation.score}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowEvalJson((prev) => ({
                          ...prev,
                          [q.id]: !prev[q.id],
                        }))
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-gray-700 underline decoration-gray-300 underline-offset-4 hover:text-gray-900 whitespace-nowrap shrink-0"
                    >
                      <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {isJsonOpen ? strings.hideEvalJson : strings.viewEvalJson}
                      </span>
                    </button>
                  </div>

                  <p className="leading-relaxed text-gray-900">
                    {evaluation.feedback_short}
                  </p>

                  {evaluation.mode === 'open_qa' &&
                  (evaluation.matched_points.length > 0 ||
                    evaluation.missing_points.length > 0) ? (
                    <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
                      {evaluation.matched_points.length > 0 ? (
                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-emerald-800">
                            {strings.matchedPointsLabel}
                          </p>
                          <ul className="space-y-1 text-xs text-gray-800">
                            {evaluation.matched_points.map((pt, i) => (
                              <li key={i} className="flex gap-1.5">
                                <span aria-hidden="true" className="text-emerald-700">
                                  +
                                </span>
                                <span>{pt}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}

                      {evaluation.missing_points.length > 0 ? (
                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-amber-800">
                            {strings.missingPointsLabel}
                          </p>
                          <ul className="space-y-1 text-xs text-gray-800">
                            {evaluation.missing_points.map((pt, i) => (
                              <li key={i} className="flex gap-1.5">
                                <span aria-hidden="true" className="text-amber-700">
                                  −
                                </span>
                                <span>{pt}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                    </div>
                  ) : null}

                  <p className="border-t border-black/10 pt-2.5 text-xs text-gray-800">
                    <span className="font-semibold">{strings.nextHintLabel}: </span>
                    {evaluation.next_hint}
                  </p>

                  {isJsonOpen ? (
                    <pre className="overflow-auto whitespace-pre-wrap break-words rounded-lg bg-[#0F172A] p-4 font-mono text-xs leading-relaxed text-slate-100">
                      <code>{formatStrictEvaluationJson(evaluation)}</code>
                    </pre>
                  ) : null}
                </div>
              ) : null}

              {/* Source citation footer */}
              {q.type === 'open_qa' || chosen ? (
                <div className="flex flex-col gap-1 border-t border-gray-100 pt-3.5 text-xs text-gray-500">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-gray-700">
                      {strings.sourceQuoteLabel}:
                    </span>
                    <span className="font-mono text-gray-700">
                      {evaluation?.citation.file_name || fileName || 'MATN'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {q.page_or_slide !== null
                        ? `${strings.pageLabel} ${q.page_or_slide}`
                        : strings.slideNullLabel}
                    </span>
                    {gItem ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            gItem.grounded
                              ? 'text-emerald-700 font-medium'
                              : 'text-amber-700 font-medium'
                          }
                        >
                          {gItem.grounded
                            ? strings.groundedVerified
                            : `${strings.groundedPartial} (${Math.round(gItem.matchScore * 100)}%)`}
                        </span>
                      </>
                    ) : null}
                  </div>
                  <p className="italic leading-relaxed text-gray-600">
                    “{evaluation?.citation.excerpt || q.source_chunk}”
                  </p>
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
    </div>
  );
}
