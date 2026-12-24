import { useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ClipboardList,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type { AppLocale } from '../data/knowledgeWallpapers';
import type {
  GeneratedStudyPack,
  GenerationSelection,
  TestItem,
} from '../features/study-pack/studyPack';

type ResultTab = 'tests' | 'qa' | 'key_points' | 'key_dates';

interface StudyPackResultsProps {
  appLocale: AppLocale;
  selection: GenerationSelection;
  studyPack: GeneratedStudyPack;
}

const COPY: Record<
  AppLocale,
  {
    heading: string;
    tabTests: string;
    tabQa: string;
    tabPoints: string;
    tabDates: string;
    singleBadge: string;
    multiBadge: string;
    checkBtn: string;
    resetBtn: string;
    correctMsg: string;
    incorrectMsg: string;
    strictTestOnly: string;
    strictQaOnly: string;
    emptyTests: string;
    emptyQa: string;
    emptyPoints: string;
    emptyDates: string;
    answerLabel: string;
    keyPointsLabel: string;
    sourceLabel: string;
  }
> = {
  tg: {
    heading: 'Натиҷаи таҳия',
    tabTests: 'Тестҳо',
    tabQa: 'Савол-ҷавоб',
    tabPoints: 'Нуқтаҳои муҳим',
    tabDates: 'Санаҳои муҳим',
    singleBadge: 'Як ҷавоб',
    multiBadge: 'Чанд ҷавоб',
    checkBtn: 'Санҷидан',
    resetBtn: 'Аз нав',
    correctMsg: 'Офарин! Ҷавоби дуруст.',
    incorrectMsg: 'Нодуруст. Ҷавобҳои сабз нишон дода шуданд.',
    strictTestOnly: 'Реҷаи қатъӣ: Танҳо тестҳо таҳия шуданд (Савол-ҷавоб: 0).',
    strictQaOnly: 'Реҷаи қатъӣ: Танҳо савол-ҷавоб таҳия шуд (Тестҳо: 0).',
    emptyTests: 'Тестҳо интихоб нашудаанд.',
    emptyQa: 'Савол-ҷавоб интихоб нашудааст.',
    emptyPoints: 'Нуқтаҳои муҳим пайдо нашуданд.',
    emptyDates: 'Санаҳои муҳим дар манбаъ ёфт нашуданд.',
    answerLabel: 'Ҷавоб',
    keyPointsLabel: 'Асосӣ',
    sourceLabel: 'Манбаъ',
  },
  uz: {
    heading: 'Tayyorlangan natijalar',
    tabTests: 'Testlar',
    tabQa: 'Savol-javob',
    tabPoints: 'Muhim nuqtalar',
    tabDates: 'Muhim sanalar',
    singleBadge: 'Bitta javobli',
    multiBadge: 'Ko‘p javobli',
    checkBtn: 'Tekshirish',
    resetBtn: 'Qayta',
    correctMsg: 'To‘g‘ri javob!',
    incorrectMsg: 'Noto‘g‘ri. To‘g‘ri variantlar yashil rangda belgilandi.',
    strictTestOnly: 'Qat’iy rejim: faqat testlar yaratildi (Savol-javob: 0).',
    strictQaOnly: 'Qat’iy rejim: faqat savol-javob yaratildi (Testlar: 0).',
    emptyTests: 'Testlar tanlanmagan (0 ta).',
    emptyQa: 'Savol-javob tanlanmagan (0 ta).',
    emptyPoints: 'Muhim nuqtalar topilmadi.',
    emptyDates: 'Manbada muhim sanalar topilmadi.',
    answerLabel: 'Javob',
    keyPointsLabel: 'Asosiy nuqtalar',
    sourceLabel: 'Manba',
  },
  ru: {
    heading: 'Результаты генерации',
    tabTests: 'Тесты',
    tabQa: 'Вопрос-ответ',
    tabPoints: 'Важные пункты',
    tabDates: 'Важные даты',
    singleBadge: 'Один ответ',
    multiBadge: 'Несколько ответов',
    checkBtn: 'Проверить',
    resetBtn: 'Сброс',
    correctMsg: 'Верно!',
    incorrectMsg: 'Неверно. Правильные варианты отмечены зелёным.',
    strictTestOnly: 'Строгий режим: созданы только тесты (Вопрос-ответ: 0).',
    strictQaOnly: 'Строгий режим: создан только вопрос-ответ (Тесты: 0).',
    emptyTests: 'Тесты не выбраны (0).',
    emptyQa: 'Вопрос-ответ не выбран (0).',
    emptyPoints: 'Важные пункты не найдены.',
    emptyDates: 'В источнике даты не найдены.',
    answerLabel: 'Ответ',
    keyPointsLabel: 'Ключевые тезисы',
    sourceLabel: 'Источник',
  },
  en: {
    heading: 'Generated results',
    tabTests: 'Tests',
    tabQa: 'Q&A',
    tabPoints: 'Key points',
    tabDates: 'Key dates',
    singleBadge: 'Single choice',
    multiBadge: 'Multiple choice',
    checkBtn: 'Check',
    resetBtn: 'Reset',
    correctMsg: 'Correct answer!',
    incorrectMsg: 'Incorrect. Correct options are highlighted in green.',
    strictTestOnly: 'Strict mode: tests only (Q&A: 0).',
    strictQaOnly: 'Strict mode: Q&A only (Tests: 0).',
    emptyTests: 'Tests are disabled (0).',
    emptyQa: 'Q&A is disabled (0).',
    emptyPoints: 'No key points found.',
    emptyDates: 'No key dates found in source.',
    answerLabel: 'Answer',
    keyPointsLabel: 'Key points',
    sourceLabel: 'Source',
  },
  ky: {
    heading: 'Даярдалган жыйынтыктар',
    tabTests: 'Тесттер',
    tabQa: 'Суроо-жооп',
    tabPoints: 'Маанилүү ойлор',
    tabDates: 'Маанилүү даталар',
    singleBadge: 'Бир жооп',
    multiBadge: 'Көп жооп',
    checkBtn: 'Текшерүү',
    resetBtn: 'Кайра',
    correctMsg: 'Туура жооп!',
    incorrectMsg: 'Туура эмес. Туура варианттар жашыл түстө.',
    strictTestOnly: 'Катуу режим: тесттер гана түзүлдү (Суроо-жооп: 0).',
    strictQaOnly: 'Катуу режим: суроо-жооп гана түзүлдү (Тесттер: 0).',
    emptyTests: 'Тесттер тандалган эмес (0).',
    emptyQa: 'Суроо-жооп тандалган эмес (0).',
    emptyPoints: 'Маанилүү ойлор табылган жок.',
    emptyDates: 'Булакта даталар табылган жок.',
    answerLabel: 'Жооп',
    keyPointsLabel: 'Негизги пункттар',
    sourceLabel: 'Булак',
  },
};

function arraysMatchExact(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false;
  const sa = [...a].sort((x, y) => x - y);
  const sb = [...b].sort((x, y) => x - y);
  return sa.every((val, i) => val === sb[i]);
}

function TestItemCard({
  item,
  index,
  copy,
}: {
  item: TestItem;
  index: number;
  copy: (typeof COPY)['uz'];
}) {
  const [selected, setSelected] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);

  const isMulti = item.subtype === 'multiple_choice';
  const isCorrect = checked && arraysMatchExact(selected, item.correctIndexes);

  const toggleOption = (idx: number) => {
    if (checked) return;
    if (isMulti) {
      setSelected((prev) =>
        prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx],
      );
    } else {
      setSelected([idx]);
    }
  };

  return (
    <article
      data-testid={`study-test-card-${item.id}`}
      data-subtype={item.subtype}
      className="glass-panel rounded-3xl p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-slate-900 px-2.5 py-0.5 font-mono text-white tabular-nums">
            #{index + 1}
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 ${
              isMulti
                ? 'bg-amber-100 text-amber-900 border border-amber-300/70'
                : 'bg-sky-100 text-sky-900 border border-sky-200'
            }`}
          >
            {isMulti ? copy.multiBadge : copy.singleBadge}
          </span>
        </div>
        {item.sourceRef ? (
          <span className="font-mono text-[#475569] truncate max-w-[240px]">
            {item.sourceRef}
          </span>
        ) : null}
      </div>

      <h3 className="text-[14.5px] font-extrabold leading-snug text-[#0F172A]">
        {item.question}
      </h3>

      <div className="space-y-2">
        {item.options.map((optText, optIdx) => {
          const isPicked = selected.includes(optIdx);
          const isAnswer = item.correctIndexes.includes(optIdx);

          let rowCls =
            'border-slate-200/90 bg-white/85 text-[#0F172A] hover:border-sky-300 hover:bg-white';
          if (checked) {
            if (isAnswer) {
              rowCls = 'border-emerald-400 bg-emerald-50 text-emerald-950 font-bold';
            } else if (isPicked && !isAnswer) {
              rowCls = 'border-rose-400 bg-rose-50 text-rose-950';
            }
          } else if (isPicked) {
            rowCls =
              'border-amber-400 bg-amber-50/95 text-[#0F172A] ring-2 ring-amber-300/50 font-semibold';
          }

          return (
            <label
              key={optIdx}
              className={`flex items-start gap-2.5 rounded-2xl border px-3 py-2 text-[13px] transition-all cursor-pointer ${rowCls}`}
            >
              <input
                type={isMulti ? 'checkbox' : 'radio'}
                name={`test_${item.id}`}
                checked={isPicked}
                disabled={checked}
                onChange={() => toggleOption(optIdx)}
                className="mt-0.5 h-4 w-4 accent-amber-500 shrink-0"
              />
              <span className="leading-snug">{optText}</span>
            </label>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        {!checked ? (
          <button
            type="button"
            disabled={selected.length === 0}
            onClick={() => setChecked(true)}
            className="btn-glow-primary inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-extrabold text-[#0F172A] cursor-pointer disabled:opacity-50"
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.checkBtn}</span>
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-extrabold ${
                isCorrect ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {isCorrect ? (
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <XCircle className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{isCorrect ? copy.correctMsg : copy.incorrectMsg}</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setSelected([]);
                setChecked(false);
              }}
              className="btn-glass inline-flex h-8 items-center gap-1 rounded-full px-3 text-[11px] font-bold text-[#0F172A] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>{copy.resetBtn}</span>
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

export function StudyPackResults({
  appLocale,
  selection,
  studyPack,
}: StudyPackResultsProps) {
  const copy = COPY[appLocale];

  const defaultTab: ResultTab =
    studyPack.mode === 'qa_only' ? 'qa' : 'tests';
  const [activeTab, setActiveTab] = useState<ResultTab>(defaultTab);

  useEffect(() => {
    if (studyPack.mode === 'test_only' && activeTab === 'qa') {
      setActiveTab('tests');
    } else if (studyPack.mode === 'qa_only' && activeTab === 'tests') {
      setActiveTab('qa');
    } else if (activeTab === 'key_points' && !selection.includeKeyPoints) {
      setActiveTab(defaultTab);
    } else if (activeTab === 'key_dates' && !selection.includeKeyDates) {
      setActiveTab(defaultTab);
    }
  }, [
    activeTab,
    defaultTab,
    selection.includeKeyDates,
    selection.includeKeyPoints,
    studyPack.mode,
  ]);

  const tabs: {
    id: ResultTab;
    label: string;
    count: number;
    icon: typeof ClipboardList;
    show: boolean;
  }[] = [
    {
      id: 'tests',
      label: copy.tabTests,
      count: studyPack.tests.length,
      icon: ClipboardList,
      show: studyPack.mode !== 'qa_only',
    },
    {
      id: 'qa',
      label: copy.tabQa,
      count: studyPack.qaList.length,
      icon: HelpCircle,
      show: studyPack.mode !== 'test_only',
    },
    {
      id: 'key_points',
      label: copy.tabPoints,
      count: studyPack.keyPoints.length,
      icon: Lightbulb,
      show: selection.includeKeyPoints,
    },
    {
      id: 'key_dates',
      label: copy.tabDates,
      count: studyPack.keyDates.length,
      icon: Calendar,
      show: selection.includeKeyDates,
    },
  ];

  return (
    <section
      data-testid="study-pack-results"
      data-mode={studyPack.mode}
      data-tests-count={studyPack.tests.length}
      data-qa-count={studyPack.qaList.length}
      className="space-y-4"
    >
      {/* Header + Tabs Bar */}
      <div className="glass-panel rounded-3xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
            {copy.heading}
          </h2>
          {studyPack.mode === 'test_only' ? (
            <span
              data-testid="strict-mode-badge"
              className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-900"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              <span>{copy.strictTestOnly}</span>
            </span>
          ) : null}
          {studyPack.mode === 'qa_only' ? (
            <span
              data-testid="strict-mode-badge"
              className="inline-flex w-fit items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-[11px] font-bold text-sky-900"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
              <span>{copy.strictQaOnly}</span>
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {tabs
            .filter((t) => t.show)
            .map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-testid={`result-tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-extrabold transition-all whitespace-nowrap cursor-pointer ${
                    isSelected
                      ? 'btn-glow-primary text-[#0F172A]'
                      : 'btn-glass text-[#334155]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                  <span className="rounded-full bg-white/75 px-1.5 py-0.5 font-mono text-[10px] text-[#0F172A] tabular-nums">
                    {tab.count}
                  </span>
                </button>
              );
            })}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'tests' ? (
        studyPack.tests.length > 0 ? (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {studyPack.tests.map((item, idx) => (
              <TestItemCard key={item.id} item={item} index={idx} copy={copy} />
            ))}
          </div>
        ) : (
          <div className="glass-panel rounded-3xl p-6 text-center text-sm font-semibold text-[#475569]">
            {copy.emptyTests}
          </div>
        )
      ) : null}

      {activeTab === 'qa' ? (
        studyPack.qaList.length > 0 ? (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {studyPack.qaList.map((qa, idx) => (
              <article
                key={qa.id}
                data-testid={`study-qa-card-${qa.id}`}
                className="glass-panel rounded-3xl p-4 sm:p-5 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
                  <span className="rounded-full bg-sky-100 px-2.5 py-0.5 font-mono text-sky-900 tabular-nums">
                    Q&A #{idx + 1}
                  </span>
                  {qa.sourceRef ? (
                    <span className="font-mono text-[#475569] truncate max-w-[240px]">
                      {qa.sourceRef}
                    </span>
                  ) : null}
                </div>
                <h3 className="text-[14.5px] font-extrabold leading-snug text-[#0F172A]">
                  {qa.question}
                </h3>
                <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/75 p-3 text-[13px] leading-relaxed text-[#0F172A]">
                  <span className="block text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 mb-1">
                    {copy.answerLabel}
                  </span>
                  {qa.answer}
                </div>
                {qa.keyPoints && qa.keyPoints.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {qa.keyPoints.map((kp, i) => (
                      <span
                        key={i}
                        className="rounded-full border border-slate-200 bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-[#334155]"
                      >
                        • {kp}
                      </span>
                    ))}
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        ) : (
          <div className="glass-panel rounded-3xl p-6 text-center text-sm font-semibold text-[#475569]">
            {copy.emptyQa}
          </div>
        )
      ) : null}

      {activeTab === 'key_points' ? (
        studyPack.keyPoints.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {studyPack.keyPoints.map((point, idx) => (
              <div
                key={idx}
                className="glass-panel flex items-start gap-3 rounded-2xl p-4"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-100 font-mono text-xs font-extrabold text-amber-900">
                  {idx + 1}
                </span>
                <p className="text-[13.5px] font-semibold leading-snug text-[#0F172A]">
                  {point}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-panel rounded-3xl p-6 text-center text-sm font-semibold text-[#475569]">
            {copy.emptyPoints}
          </div>
        )
      ) : null}

      {activeTab === 'key_dates' ? (
        studyPack.keyDates.length > 0 ? (
          <div className="space-y-2.5">
            {studyPack.keyDates.map((d, idx) => (
              <div
                key={idx}
                className="glass-panel flex flex-col gap-2 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <span className="shrink-0 rounded-full bg-sky-100 border border-sky-200 px-3 py-1 font-mono text-xs font-extrabold text-sky-900 tabular-nums">
                    {d.date}
                  </span>
                  <p className="text-[13.5px] font-semibold leading-snug text-[#0F172A]">
                    {d.event}
                  </p>
                </div>
                {d.sourceRef ? (
                  <span className="shrink-0 font-mono text-[11px] font-semibold text-[#475569]">
                    {d.sourceRef}
                  </span>
                ) : null}
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-panel rounded-3xl p-6 text-center text-sm font-semibold text-[#475569]">
            {copy.emptyDates}
          </div>
        )
      ) : null}
    </section>
  );
}
