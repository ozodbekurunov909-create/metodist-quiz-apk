import { useState } from 'react';
import { Check, CheckCircle2, Copy, Download } from 'lucide-react';
import type { UiStrings } from '../data/i18n';
import type {
  EvaluationResult,
  GroundingReport,
  QuizPayload,
  TopicViolation,
} from '../types/quiz';
import { formatStrictJson } from '../utils/quizLogic';

interface JsonViewProps {
  strings: UiStrings;
  payload: QuizPayload;
  evaluations: EvaluationResult[];
  grounding?: GroundingReport;
  topicViolations: TopicViolation[];
}

export function JsonView({
  strings,
  payload,
  evaluations,
  grounding,
  topicViolations,
}: JsonViewProps) {
  const [mode, setMode] = useState<'questions' | 'evaluations'>('questions');
  const [copied, setCopied] = useState(false);

  const formattedJson =
    mode === 'questions'
      ? formatStrictJson(payload)
      : JSON.stringify(
          evaluations.map((e) => ({
            question_id: e.question_id,
            mode: e.mode,
            verdict: e.verdict,
            score: e.score,
            feedback_short: e.feedback_short,
            matched_points: e.matched_points,
            missing_points: e.missing_points,
            citation: {
              file_name: e.citation.file_name,
              page_or_slide: e.citation.page_or_slide,
              excerpt: e.citation.excerpt,
            },
            next_hint: e.next_hint,
          })),
          null,
          2,
        );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedJson);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const area = document.createElement('textarea');
      area.value = formattedJson;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([formattedJson], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download =
      mode === 'questions'
        ? 'metodist_questions.json'
        : 'metodist_evaluations.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 border-b border-gray-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-gray-900 text-balance">
            {strings.jsonHeading}
          </h1>
          <p className="max-w-2xl text-[15px] text-gray-600">{strings.jsonLead}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 text-sm font-medium text-gray-800 hover:bg-gray-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          >
            {copied ? (
              <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{copied ? strings.copied : strings.copyJson}</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-800 px-4 text-sm font-medium text-white hover:bg-blue-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{strings.downloadJson}</span>
          </button>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 rounded-lg bg-gray-100 p-1">
          <button
            type="button"
            onClick={() => setMode('questions')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              mode === 'questions'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {strings.jsonModeQuestions}
          </button>
          <button
            type="button"
            onClick={() => setMode('evaluations')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
              mode === 'evaluations'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {strings.jsonModeEvaluations} ({evaluations.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-600">
          <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            {strings.schemaValidLabel}
          </span>
          {mode === 'questions' ? (
            <>
              <span aria-hidden="true" className="text-gray-300">
                ·
              </span>
              <span className="tabular-nums">
                {payload.questions.length} {strings.questionsUnit}
              </span>
              <span aria-hidden="true" className="text-gray-300">
                ·
              </span>
              <span>
                {topicViolations.length === 0
                  ? strings.adjacentOk
                  : `${strings.adjacentWarn} (${topicViolations.length})`}
              </span>
              {grounding ? (
                <>
                  <span aria-hidden="true" className="text-gray-300">
                    ·
                  </span>
                  <span className="tabular-nums">
                    {grounding.groundedCount}/{grounding.checkedCount}{' '}
                    {strings.groundedVerified}
                  </span>
                </>
              ) : null}
            </>
          ) : null}
        </div>
      </div>

      {mode === 'evaluations' && evaluations.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center text-sm text-gray-600">
          {strings.evalJsonEmpty}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-[#0F172A]">
          <pre
            data-testid="strict-json-output"
            className="max-h-[68vh] overflow-auto whitespace-pre-wrap break-words p-6 font-mono text-[13px] leading-relaxed text-slate-100"
          >
            <code>{formattedJson}</code>
          </pre>
        </div>
      )}
    </div>
  );
}
