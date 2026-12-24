import { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Calendar,
  ClipboardList,
  HelpCircle,
  Layers,
  Lightbulb,
  Loader2,
  Plus,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import type { UiStrings } from '../data/i18n';
import { LANGUAGE_LABELS } from '../data/i18n';
import { SAMPLE_DOCUMENTS } from '../data/samples';
import { SEED_SAMPLE_DOCUMENT } from '../data/seedStudyData';
import type {
  DifficultyLevel,
  GenerationOptions,
  GroundingReport,
  LanguageCode,
  QuizQuestion,
  SampleDocument,
  TopicViolation,
  UploadedAttachment,
} from '../types/quiz';
import type { DocumentChunk } from '../features/ingestion/chunks';
import type { ImageQualityReport } from '../features/quiz-engine/types';
import type { AppLocale } from '../data/knowledgeWallpapers';
import type {
  GeneratedStudyPack,
  GenerationSelection,
  OutputMode,
  TestSubtype,
} from '../features/study-pack/studyPack';
import { StudyPackResults } from './StudyPackResults';
import { analyzeSourceText } from '../utils/docParser';

const ALL_SAMPLES: SampleDocument[] = [
  ...SAMPLE_DOCUMENTS,
  SEED_SAMPLE_DOCUMENT,
];

const PASTEL_CHIP_CLASSES = [
  'bg-emerald-100/95 border-emerald-200/90 text-emerald-950 hover:bg-emerald-100',
  'bg-orange-100/95 border-orange-200/90 text-orange-950 hover:bg-orange-100',
  'bg-sky-100/95 border-sky-200/90 text-sky-950 hover:bg-sky-100',
  'bg-indigo-100/95 border-indigo-200/90 text-indigo-950 hover:bg-indigo-100',
];

const LANGUAGE_FLAGS: Record<LanguageCode, string> = {
  uz: '🇺🇿',
  tg: '🇹🇯',
  ru: '🇷🇺',
  en: '🇬🇧',
};

const MODE_COPY: Record<
  AppLocale,
  {
    outputMode: string;
    testOnly: string;
    qaOnly: string;
    both: string;
    subtypeLabel: string;
    single: string;
    multiple: string;
    mixed: string;
    extrasLabel: string;
    keyPoints: string;
    keyDates: string;
  }
> = {
  tg: {
    outputMode: 'Намуди натиҷа',
    testOnly: 'Тест',
    qaOnly: 'Савол-ҷавоб',
    both: 'Ҳарду',
    subtypeLabel: 'Навъи тест',
    single: 'Як ҷавоб',
    multiple: 'Чанд ҷавоб',
    mixed: 'Омехта',
    extrasLabel: 'Иловагӣ',
    keyPoints: 'Нуқтаҳои муҳим',
    keyDates: 'Санаҳои муҳим',
  },
  uz: {
    outputMode: 'Yaratish turi',
    testOnly: 'Test',
    qaOnly: 'Savol-javob',
    both: 'Ikkalasi',
    subtypeLabel: 'Test turi',
    single: 'Bitta javobli',
    multiple: 'Ko‘p javobli',
    mixed: 'Aralash',
    extrasLabel: 'Qo‘shimcha',
    keyPoints: 'Muhim nuqtalar',
    keyDates: 'Muhim sanalar',
  },
  ru: {
    outputMode: 'Тип генерации',
    testOnly: 'Тест',
    qaOnly: 'Вопрос-ответ',
    both: 'Оба варианта',
    subtypeLabel: 'Формат теста',
    single: 'Один ответ',
    multiple: 'Несколько ответов',
    mixed: 'Смешанный',
    extrasLabel: 'Дополнительно',
    keyPoints: 'Важные пункты',
    keyDates: 'Важные даты',
  },
  en: {
    outputMode: 'Output mode',
    testOnly: 'Test',
    qaOnly: 'Q&A',
    both: 'Both',
    subtypeLabel: 'Test subtype',
    single: 'Single choice',
    multiple: 'Multiple choice',
    mixed: 'Mixed',
    extrasLabel: 'Extras',
    keyPoints: 'Key points',
    keyDates: 'Key dates',
  },
  ky: {
    outputMode: 'Түзүү түрү',
    testOnly: 'Тест',
    qaOnly: 'Суроо-жооп',
    both: 'Экөө тең',
    subtypeLabel: 'Тест түрү',
    single: 'Бир жооп',
    multiple: 'Көп жооп',
    mixed: 'Аралаш',
    extrasLabel: 'Кошумча',
    keyPoints: 'Маанилүү ойлор',
    keyDates: 'Маанилүү даталар',
  },
};

interface EditorViewProps {
  strings: UiStrings;
  appLocale: AppLocale;
  uiLanguage: LanguageCode;
  sourceLabel: string;
  sourceText: string;
  onChangeSourceText: (value: string) => void;
  onChangeSourceLabel: (label: string) => void;
  studyChunks: DocumentChunk[];
  attachment: UploadedAttachment | null;
  imageQuality: ImageQualityReport | null;
  onChangeAttachment: (attachment: UploadedAttachment | null) => void;
  onFileSelected: (file: File) => Promise<void>;
  isExtractingFile: boolean;
  options: GenerationOptions;
  onChangeOptions: (next: GenerationOptions) => void;
  selection: GenerationSelection;
  onChangeSelection: (next: GenerationSelection) => void;
  studyPack: GeneratedStudyPack;
  onLoadSample: (sample: SampleDocument) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  errorMessage: string | null;
  questions: QuizQuestion[];
  grounding?: GroundingReport;
  topicViolations: TopicViolation[];
  onFixTopicOrder: () => void;
  onOpenQuiz: () => void;
}

export function EditorView({
  strings,
  appLocale,
  uiLanguage,
  sourceLabel,
  sourceText,
  onChangeSourceText,
  onChangeSourceLabel,
  studyChunks,
  attachment,
  imageQuality,
  onChangeAttachment,
  onFileSelected,
  isExtractingFile,
  options,
  onChangeOptions,
  selection,
  onChangeSelection,
  studyPack,
  onLoadSample,
  onGenerate,
  isGenerating,
  errorMessage,
  onOpenQuiz,
}: EditorViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const mc = MODE_COPY[appLocale];
  const textStats = analyzeSourceText(sourceText);
  const mcqEstimate = Math.max(
    1,
    Math.min(
      options.questionCount - 1,
      Math.round((options.questionCount * options.mcqRatio) / 100),
    ),
  );
  const openEstimate = options.questionCount - mcqEstimate;
  const countPct = Math.round(((options.questionCount - 2) / (16 - 2)) * 100);
  const ratioPct = Math.round(((options.mcqRatio - 20) / (80 - 20)) * 100);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      await onFileSelected(file);
    }
    event.target.value = '';
  };

  const handleDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      await onFileSelected(file);
    }
  };

  return (
    <div className="mx-auto max-w-[780px] space-y-6">
      {/* Main High-Contrast Frosted White Glass Center Card */}
      <section className="glass-panel relative rounded-3xl p-5 sm:p-7 space-y-5">
        {/* Card Header Row */}
        <div className="flex items-start gap-3.5 sm:gap-4">
          <div className="relative flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-2xl border border-white/90 bg-gradient-to-br from-sky-50 via-cyan-100 to-blue-200 shadow-[0_8px_20px_rgba(2,132,199,0.22)]">
            <BookOpen className="h-6 w-6 sm:h-7 sm:w-7 text-sky-700" aria-hidden="true" />
            <span
              aria-hidden="true"
              className="absolute -top-1 right-2 h-3.5 w-2 rounded-b-sm bg-gradient-to-b from-amber-300 to-orange-500 shadow-sm"
            />
          </div>
          <div className="min-w-0 space-y-1">
            <h1 className="text-[clamp(1.35rem,3vw,1.85rem)] font-extrabold leading-[1.18] tracking-tight text-[#0F172A] text-balance">
              {strings.editorHeading}
            </h1>
            <p className="text-[13.5px] sm:text-sm leading-relaxed text-[#334155]">
              {strings.editorLead}
            </p>
          </div>
        </div>

        {/* Sample Materials Pastel Pill Chips */}
        <div className="space-y-2">
          <span className="block text-xs font-bold text-[#475569]">
            {strings.samplesHeading}:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {ALL_SAMPLES.map((sample, idx) => {
              const isSelected = sourceLabel === sample.sourceLabel;
              const toneCls = PASTEL_CHIP_CLASSES[idx % PASTEL_CHIP_CLASSES.length];
              return (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => onLoadSample(sample)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${toneCls} ${
                    isSelected
                      ? 'ring-2 ring-sky-500/70 shadow-sm scale-[1.01]'
                      : 'opacity-90 hover:opacity-100'
                  }`}
                >
                  {sample.title[uiLanguage]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Inner Frosted White Upload + Text Preview Container */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`rounded-2xl border bg-white/75 p-3.5 sm:p-4 space-y-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_8px_22px_rgba(0,119,182,0.08)] transition-all ${
            isDragging
              ? 'border-sky-500 ring-2 ring-sky-400/50 bg-sky-50/70'
              : 'border-white/90'
          }`}
        >
          {/* Upload Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-gradient-to-b from-white to-sky-100 text-sky-600 shadow-sm">
                {isExtractingFile ? (
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                ) : (
                  <Upload className="h-5 w-5" aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#0F172A]">
                  {sourceLabel || strings.uploadLabel}
                </p>
                <p className="text-xs font-medium text-[#475569] tabular-nums">
                  {textStats.words} {strings.wordsUnit} · {Math.max(1, textStats.detectedMarkers || studyChunks.length)}{' '}
                  {strings.pageLabel.toLowerCase()}
                </p>
              </div>
            </div>

            <div className="shrink-0">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.pptx,.txt,.md,.png,.jpg,.jpeg,.webp"
                onChange={handleFileChange}
                className="hidden"
                tabIndex={-1}
                aria-hidden="true"
              />
              <button
                type="button"
                disabled={isExtractingFile}
                onClick={() => fileInputRef.current?.click()}
                className="btn-glow-primary inline-flex h-9 sm:h-10 items-center gap-1.5 rounded-full px-3.5 sm:px-4 text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                <span>{strings.uploadLabel}</span>
              </button>
            </div>
          </div>

          {attachment ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 rounded-xl border border-sky-200/80 bg-white/90 px-3 py-2 text-xs text-[#0F172A]">
                <span className="truncate font-semibold">
                  {attachment.name} · {attachment.kind.toUpperCase()} ·{' '}
                  {Math.max(1, Math.round(attachment.sizeBytes / 1024))} KB
                  {imageQuality
                    ? ` · ${imageQuality.metrics.width}×${imageQuality.metrics.height}px`
                    : ''}
                </span>
                <button
                  type="button"
                  onClick={() => onChangeAttachment(null)}
                  aria-label={`${strings.removeFile}: ${attachment.name}`}
                  className="inline-flex items-center gap-1 font-bold text-rose-600 hover:text-rose-700 shrink-0 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{strings.removeFile}</span>
                </button>
              </div>

              {imageQuality?.isLowQuality ? (
                <div
                  role="alert"
                  data-testid="image-quality-warning"
                  className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                  <div>
                    <p className="font-bold">OCR rasm sifati past bo‘lishi mumkin</p>
                    <ul className="mt-0.5 space-y-0.5">
                      {imageQuality.warnings.map((w, i) => (
                        <li key={i}>• {w}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          {/* High-Contrast Text Preview / Editor Box */}
          <label htmlFor="source-text-input" className="sr-only">
            {strings.sourceLabel}
          </label>
          <textarea
            id="source-text-input"
            value={sourceText}
            onChange={(e) => {
              onChangeSourceText(e.target.value);
              if (!e.target.value.trim()) {
                onChangeSourceLabel('');
              }
            }}
            placeholder={strings.sourcePlaceholder}
            rows={5}
            className="w-full rounded-2xl border border-sky-200/80 bg-white/95 p-3.5 text-[13.5px] leading-relaxed text-[#0F172A] placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-400/25 resize-y"
          />

          {errorMessage ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          ) : null}
        </div>

        {/* Tuzish parametrlari (Generation Controls) */}
        <div className="space-y-3.5 pt-1">
          <h2 className="text-base font-extrabold text-[#0F172A]">
            {strings.settingsHeading}
          </h2>

          {/* Output Mode Selector: Test / Savol-javob / Ikkalasi */}
          <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[180px_1fr]">
            <span className="text-sm font-semibold text-[#334155]">
              {mc.outputMode}:
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'test_only', label: mc.testOnly, icon: ClipboardList },
                  { id: 'qa_only', label: mc.qaOnly, icon: HelpCircle },
                  { id: 'both', label: mc.both, icon: Layers },
                ] as { id: OutputMode; label: string; icon: typeof ClipboardList }[]
              ).map((m) => {
                const Icon = m.icon;
                const active = selection.mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    data-testid={`mode-btn-${m.id}`}
                    aria-pressed={active}
                    onClick={() =>
                      onChangeSelection({ ...selection, mode: m.id })
                    }
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition-all whitespace-nowrap cursor-pointer ${
                      active
                        ? 'btn-glow-primary text-[#0F172A]'
                        : 'btn-glass text-[#334155]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Conditional Test Subtype Selector (only for test_only / both) */}
          {selection.mode !== 'qa_only' ? (
            <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[180px_1fr]">
              <span className="text-sm font-semibold text-[#334155]">
                {mc.subtypeLabel}:
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'single_choice', label: mc.single },
                    { id: 'multiple_choice', label: mc.multiple },
                    { id: 'mixed', label: mc.mixed },
                  ] as { id: TestSubtype; label: string }[]
                ).map((sub) => {
                  const active = (selection.testSubtype ?? 'mixed') === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      data-testid={`subtype-btn-${sub.id}`}
                      aria-pressed={active}
                      onClick={() =>
                        onChangeSelection({ ...selection, testSubtype: sub.id })
                      }
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-emerald-500 text-white shadow-sm'
                          : 'btn-glass text-[#334155]'
                      }`}
                    >
                      {sub.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* Optional Toggles: Key Points & Key Dates */}
          <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[180px_1fr]">
            <span className="text-sm font-semibold text-[#334155]">
              {mc.extrasLabel}:
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="toggle-key-points"
                aria-pressed={selection.includeKeyPoints}
                onClick={() =>
                  onChangeSelection({
                    ...selection,
                    includeKeyPoints: !selection.includeKeyPoints,
                  })
                }
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                  selection.includeKeyPoints
                    ? 'border-sky-400 bg-sky-100 text-sky-950'
                    : 'border-slate-200 bg-white/70 text-[#475569]'
                }`}
              >
                <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{mc.keyPoints}</span>
              </button>

              <button
                type="button"
                data-testid="toggle-key-dates"
                aria-pressed={selection.includeKeyDates}
                onClick={() =>
                  onChangeSelection({
                    ...selection,
                    includeKeyDates: !selection.includeKeyDates,
                  })
                }
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                  selection.includeKeyDates
                    ? 'border-amber-400 bg-amber-100 text-amber-950'
                    : 'border-slate-200 bg-white/70 text-[#475569]'
                }`}
              >
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{mc.keyDates}</span>
              </button>
            </div>
          </div>

          {/* Question Count Row */}
          <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[180px_1fr]">
            <label
              htmlFor="question-count-slider"
              className="text-sm font-semibold text-[#334155] tabular-nums"
            >
              {strings.questionCount}:{' '}
              <span className="font-extrabold text-[#0F172A]">
                {options.questionCount}
              </span>
            </label>
            <input
              id="question-count-slider"
              type="range"
              min={2}
              max={16}
              step={1}
              value={options.questionCount}
              onChange={(e) => {
                const nextCount = Number(e.target.value);
                onChangeOptions({
                  ...options,
                  questionCount: nextCount,
                });
                onChangeSelection({
                  ...selection,
                  questionCount: nextCount,
                });
              }}
              className="metodist-slider w-full cursor-pointer"
              style={{
                background: `linear-gradient(90deg, #00B4D8 0%, #10B981 ${countPct}%, rgba(148,163,184,0.32) ${countPct}%)`,
              }}
            />
          </div>

          {/* MCQ Share Row (only relevant when mode === 'both') */}
          {selection.mode === 'both' ? (
            <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[180px_1fr]">
              <label
                htmlFor="mcq-ratio-slider"
                className="text-sm font-semibold text-[#334155]"
              >
                {strings.mcqShare}:
              </label>
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-[#0F172A] tabular-nums whitespace-nowrap shrink-0">
                  {mcqEstimate} MCQ • {openEstimate} Open
                </span>
                <input
                  id="mcq-ratio-slider"
                  type="range"
                  min={20}
                  max={80}
                  step={10}
                  value={options.mcqRatio}
                  onChange={(e) =>
                    onChangeOptions({
                      ...options,
                      mcqRatio: Number(e.target.value),
                    })
                  }
                  className="metodist-slider hidden sm:block flex-1 cursor-pointer"
                  style={{
                    background: `linear-gradient(90deg, #00B4D8 0%, #FACC15 ${ratioPct}%, rgba(148,163,184,0.32) ${ratioPct}%)`,
                  }}
                />
              </div>
            </div>
          ) : null}

          {/* Difficulty Segmented Pills */}
          <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[180px_1fr]">
            <span className="text-sm font-semibold text-[#334155]">
              {strings.difficultyLabel}:
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'mixed', label: strings.diffMixed },
                  { id: 'easy', label: strings.diffEasy },
                  { id: 'medium', label: strings.diffMedium },
                  { id: 'hard', label: strings.diffHard },
                ] as Array<{ id: 'mixed' | DifficultyLevel; label: string }>
              ).map((item) => {
                const active = options.difficulty === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      onChangeOptions({ ...options, difficulty: item.id })
                    }
                    className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                      active ? 'btn-glow-primary text-[#0F172A]' : 'btn-glass text-slate-700'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Output Language Pill Dropdown */}
          <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[180px_1fr]">
            <label
              htmlFor="output-language-select"
              className="text-sm font-semibold text-[#334155]"
            >
              {strings.outputLangLabel}:
            </label>
            <div>
              <select
                id="output-language-select"
                value={options.language}
                onChange={(e) =>
                  onChangeOptions({
                    ...options,
                    language: e.target.value as LanguageCode,
                  })
                }
                className="btn-glass h-10 min-w-[190px] rounded-xl px-3.5 text-sm font-bold text-[#0F172A] cursor-pointer focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              >
                {(Object.keys(LANGUAGE_LABELS) as LanguageCode[]).map((code) => (
                  <option key={code} value={code}>
                    {LANGUAGE_FLAGS[code]} {LANGUAGE_LABELS[code]}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Bottom Dual Action Buttons */}
        <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
          <button
            type="button"
            onClick={onGenerate}
            disabled={isGenerating}
            className="btn-glow-primary inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl px-6 text-[15px] font-extrabold text-[#0F172A] cursor-pointer disabled:opacity-70"
          >
            {isGenerating ? (
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            )}
            <span>{isGenerating ? strings.generating : strings.primaryGenerate}</span>
          </button>

          <button
            type="button"
            onClick={onOpenQuiz}
            className="btn-glass inline-flex h-12 items-center justify-center gap-2 rounded-2xl px-6 text-[15px] font-bold text-[#0F172A] whitespace-nowrap cursor-pointer"
          >
            <span>{strings.navQuiz}</span>
            <ArrowRight className="h-4 w-4 stroke-[2.4]" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Collapsible Source Chunks */}
      {studyChunks.length > 0 ? (
        <details className="glass-panel rounded-3xl px-5 py-3.5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-bold text-[#0F172A]">
            <span>Manba parchalari (DocumentChunk)</span>
            <span
              data-testid="study-chunk-count"
              className="rounded-full bg-sky-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-sky-900 tabular-nums"
            >
              {studyChunks.length} ta parcha
            </span>
          </summary>
          <div className="mt-3 divide-y divide-slate-200/70 border-t border-slate-200/70 pt-2">
            {studyChunks.map((chunk) => (
              <div key={chunk.id} className="space-y-1 py-2.5">
                <div className="flex flex-wrap items-center gap-x-2 font-mono text-[11px] text-[#475569]">
                  <span className="font-bold text-[#0F172A]">{chunk.fileName}</span>
                  <span>·</span>
                  <span>
                    {chunk.pageOrSlide !== null
                      ? `${strings.pageLabel} ${chunk.pageOrSlide}`
                      : strings.slideNullLabel}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[#334155] line-clamp-2">
                  {chunk.text}
                </p>
              </div>
            ))}
          </div>
        </details>
      ) : null}

      {/* Separate Results Tabs: Tests / Savol-javob / Muhim nuqtalar / Muhim sanalar */}
      <StudyPackResults
        appLocale={appLocale}
        selection={selection}
        studyPack={studyPack}
      />
    </div>
  );
}
