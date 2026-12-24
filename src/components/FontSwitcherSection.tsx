import { useMemo, useState, type CSSProperties } from 'react';
import { Check, Type } from 'lucide-react';
import type { AppLocale } from '../data/knowledgeWallpapers';
import {
  FONT_CATALOG,
  type FontOption,
  type HandwritingFontId,
} from '../features/fonts/fontCatalog';

type FontFilter = 'all' | FontOption['category'];

interface FontSwitcherSectionProps {
  appLocale: AppLocale;
  activeFontId: HandwritingFontId;
  onSelectFont: (fontId: HandwritingFontId) => void;
}

const SECTION_COPY: Record<
  AppLocale,
  {
    title: string;
    subtitle: string;
    activeLabel: string;
    filters: Record<FontFilter, string>;
  }
> = {
  tg: {
    title: 'Ҳуруф ва дастхат услуби',
    subtitle: 'Ҳуруфи интихобшуда дар тамоми барнома фавран татбиқ мешавад ва захира мегардад.',
    activeLabel: 'Фаъол',
    filters: {
      all: 'Ҳама',
      robot: 'Стандарт',
      handwriting: 'Дастхат',
      editorial: 'Китобӣ',
      display: 'Муосир',
    },
  },
  uz: {
    title: 'Shrift va qo‘lyozma uslubi',
    subtitle: 'Tanlangan shrift butun ilovaga darhol qo‘llaniladi va saqlab qo‘yiladi.',
    activeLabel: 'Faol',
    filters: {
      all: 'Hammasi',
      robot: 'Standart',
      handwriting: 'Qo‘lyozma',
      editorial: 'Kitobiy / Serif',
      display: 'Zamonaviy',
    },
  },
  ru: {
    title: 'Шрифт и стиль почерка',
    subtitle: 'Выбранный шрифт сразу применяется ко всему приложению и сохраняется.',
    activeLabel: 'Активен',
    filters: {
      all: 'Все',
      robot: 'Стандарт',
      handwriting: 'Рукопись',
      editorial: 'Книжный',
      display: 'Современный',
    },
  },
  en: {
    title: 'Global font & handwriting',
    subtitle: 'The selected typeface applies instantly across the entire app and is saved.',
    activeLabel: 'Active',
    filters: {
      all: 'All',
      robot: 'Standard',
      handwriting: 'Handwriting',
      editorial: 'Editorial',
      display: 'Modern',
    },
  },
  ky: {
    title: 'Шрифт жана кол жазма',
    subtitle: 'Тандалган шрифт бүт колдонмого дароо колдонулат жана сакталат.',
    activeLabel: 'Активдүү',
    filters: {
      all: 'Баары',
      robot: 'Стандарт',
      handwriting: 'Кол жазма',
      editorial: 'Китептик',
      display: 'Заманбап',
    },
  },
};

export function FontSwitcherSection({
  appLocale,
  activeFontId,
  onSelectFont,
}: FontSwitcherSectionProps) {
  const [filter, setFilter] = useState<FontFilter>('all');
  const copy = SECTION_COPY[appLocale];
  const activeOption = useMemo(
    () => FONT_CATALOG.find((item) => item.id === activeFontId) ?? FONT_CATALOG[0],
    [activeFontId],
  );

  const visibleFonts = useMemo(
    () =>
      filter === 'all'
        ? FONT_CATALOG
        : FONT_CATALOG.filter((item) => item.category === filter),
    [filter],
  );

  return (
    <section
      data-testid="font-switcher-section"
      className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/90 bg-gradient-to-br from-amber-100 via-yellow-50 to-sky-100 text-[#0F172A] shadow-sm">
            <Type className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="space-y-0.5">
            <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A]">
              {copy.title}
            </h2>
            <p className="text-xs sm:text-[13px] text-[#475569]">
              {copy.subtitle}
            </p>
          </div>
        </div>

        <span
          data-testid="active-font-badge"
          className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-900 whitespace-nowrap"
        >
          <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
          <span>{activeOption.label}</span>
        </span>
      </div>

      {/* Category filter pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(['all', 'robot', 'handwriting', 'editorial', 'display'] as FontFilter[]).map(
          (cat) => {
            const active = filter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  active
                    ? 'btn-glow-primary text-[#0F172A]'
                    : 'btn-glass text-[#334155]'
                }`}
              >
                {copy.filters[cat]}
              </button>
            );
          },
        )}
      </div>

      {/* Font swatch grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {visibleFonts.map((opt) => {
          const isSelected = opt.id === activeFontId;
          return (
            <button
              key={opt.id}
              type="button"
              data-testid={`font-option-${opt.id}`}
              aria-pressed={isSelected}
              onClick={() => onSelectFont(opt.id)}
              className={`group flex flex-col justify-between gap-2.5 rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                isSelected
                  ? 'border-amber-400 bg-gradient-to-br from-amber-50/95 via-white/95 to-sky-50/90 ring-2 ring-amber-400/50 shadow-[0_10px_24px_rgba(245,158,11,0.18)]'
                  : 'border-white/90 bg-white/80 hover:bg-white/95 hover:border-sky-300/80 shadow-[0_6px_18px_rgba(0,119,182,0.08)]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold text-[#0F172A]">
                    {opt.label}
                  </p>
                  <p className="text-[11px] font-semibold text-[#475569]">
                    {copy.filters[opt.category]}
                  </p>
                </div>
                {isSelected ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white shadow-sm">
                    <Check className="h-3 w-3" aria-hidden="true" />
                    <span>{copy.activeLabel}</span>
                  </span>
                ) : null}
              </div>

              <div
                data-font-preview="true"
                style={{ '--preview-font': opt.cssFontFamily } as CSSProperties}
                className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-base sm:text-lg leading-snug text-[#0F172A]"
              >
                {opt.previewSample}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
