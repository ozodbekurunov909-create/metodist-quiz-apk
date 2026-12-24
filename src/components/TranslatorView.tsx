import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  Check,
  Copy,
  Loader2,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { AppLocale } from '../data/knowledgeWallpapers';
import { SUPPORTED_LOCALES, TRANSLATIONS } from '../data/translations';
import {
  clearTranslationHistory,
  loadTranslationHistory,
  removeTranslationRecord,
  saveTranslationRecord,
  type TranslationRecord,
} from '../features/translate/translateStorage';

interface TranslatorViewProps {
  locale: AppLocale;
}

const LOCALE_COPY: Record<
  AppLocale,
  {
    subtitle: string;
    auto: string;
    sourceLabel: string;
    targetLabel: string;
    swapLabel: string;
    copy: string;
    copied: string;
    historyTitle: string;
    clear: string;
    emptyHistory: string;
    open: string;
    remove: string;
    errorFallback: string;
    networkError: string;
  }
> = {
  tg: {
    subtitle:
      'Тоҷикӣ · O‘zbekcha · Русский · English · Кыргызча — тарҷумаи фаврӣ бо нигоҳ доштани истилоҳҳо ва формулаҳо.',
    auto: 'Худкор',
    sourceLabel: 'Забони манбаъ',
    targetLabel: 'Забони тарҷума',
    swapLabel: 'Иваз кардани забонҳо',
    copy: 'Нусхабардорӣ',
    copied: 'Нусха шуд',
    historyTitle: 'Таърихи тарҷума',
    clear: 'Тоза кардан',
    emptyHistory: 'Ҳоло тарҷумаи сабтшуда нест.',
    open: 'Кушодан',
    remove: 'Нест кардан',
    errorFallback: 'Тарҷума иҷро нашуд.',
    networkError: 'Хатогии пайваст бо сервер.',
  },
  uz: {
    subtitle:
      'Тоҷикӣ · O‘zbekcha · Русский · English · Кыргызча — matn, atama va formulalarni saqlagan holda tezkor tarjima.',
    auto: 'Auto',
    sourceLabel: 'Manba tili',
    targetLabel: 'Maqsad tili',
    swapLabel: 'Tillarni almashtirish',
    copy: 'Nusxalash',
    copied: 'Nusxalandi',
    historyTitle: 'Tarjima tarixi',
    clear: 'Tozalash',
    emptyHistory: 'Hozircha saqlangan tarjimalar yo‘q.',
    open: 'Ochish',
    remove: 'O‘chirish',
    errorFallback: 'Tarjima amalga oshmadi.',
    networkError: 'Server bilan aloqa xatosi.',
  },
  ru: {
    subtitle:
      'Тоҷикӣ · O‘zbekcha · Русский · English · Кыргызча — быстрый перевод с сохранением терминов и формул.',
    auto: 'Авто',
    sourceLabel: 'Исходный язык',
    targetLabel: 'Язык перевода',
    swapLabel: 'Поменять языки',
    copy: 'Копировать',
    copied: 'Скопировано',
    historyTitle: 'История переводов',
    clear: 'Очистить',
    emptyHistory: 'Сохранённых переводов пока нет.',
    open: 'Открыть',
    remove: 'Удалить',
    errorFallback: 'Не удалось выполнить перевод.',
    networkError: 'Ошибка соединения с сервером.',
  },
  en: {
    subtitle:
      'Тоҷикӣ · O‘zbekcha · Русский · English · Кыргызча — fast translation preserving academic terms and formulas.',
    auto: 'Auto',
    sourceLabel: 'Source language',
    targetLabel: 'Target language',
    swapLabel: 'Swap languages',
    copy: 'Copy',
    copied: 'Copied',
    historyTitle: 'Translation history',
    clear: 'Clear',
    emptyHistory: 'No saved translations yet.',
    open: 'Open',
    remove: 'Delete',
    errorFallback: 'Translation failed.',
    networkError: 'Could not reach the server.',
  },
  ky: {
    subtitle:
      'Тоҷикӣ · O‘zbekcha · Русский · English · Кыргызча — терминдерди жана формулаларды сактаган ыкчам котормо.',
    auto: 'Авто',
    sourceLabel: 'Булак тили',
    targetLabel: 'Котормо тили',
    swapLabel: 'Тилдерди алмаштыруу',
    copy: 'Көчүрүү',
    copied: 'Көчүрүлдү',
    historyTitle: 'Котормо тарыхы',
    clear: 'Тазалоо',
    emptyHistory: 'Азырынча сакталган котормолор жок.',
    open: 'Ачуу',
    remove: 'Өчүрүү',
    errorFallback: 'Которуу ишке ашкан жок.',
    networkError: 'Сервер менен байланыш катасы.',
  },
};

function getLocaleLabel(code: AppLocale | 'auto', autoLabel: string): string {
  if (code === 'auto') return autoLabel;
  return (
    SUPPORTED_LOCALES.find((item) => item.code === code)?.nativeLabel ?? code
  );
}

export function TranslatorView({ locale }: TranslatorViewProps) {
  const t = TRANSLATIONS[locale];
  const copy = LOCALE_COPY[locale];
  const [sourceLang, setSourceLang] = useState<AppLocale | 'auto'>('auto');
  const [targetLang, setTargetLang] = useState<AppLocale>(
    locale === 'tg' ? 'uz' : 'tg',
  );
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<TranslationRecord[]>(() =>
    typeof window !== 'undefined' ? loadTranslationHistory() : [],
  );

  const handleSwap = () => {
    if (sourceLang === 'auto') return;
    const prevSource = sourceLang;
    setSourceLang(targetLang);
    setTargetLang(prevSource);
    if (translatedText) {
      setSourceText(translatedText);
      setTranslatedText(sourceText);
    }
  };

  const handleTranslate = async () => {
    const cleaned = sourceText.trim();
    if (!cleaned) {
      setErrorMessage(t.translate_placeholder);
      return;
    }

    setErrorMessage(null);
    setIsLoading(true);
    try {
      const response = await fetch('/api/translate-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceText: cleaned,
          sourceLang,
          targetLang,
        }),
      });
      const data = (await response.json()) as {
        translatedText?: string;
        error?: string;
      };
      if (!response.ok || !data.translatedText) {
        throw new Error(data.error || copy.errorFallback);
      }

      setTranslatedText(data.translatedText);
      const nextHistory = saveTranslationRecord({
        sourceLang,
        targetLang,
        sourceText: cleaned,
        translatedText: data.translatedText,
      });
      setHistory(nextHistory);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : copy.networkError,
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!translatedText) return;
    try {
      await navigator.clipboard.writeText(translatedText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-2 border-b border-gray-200 pb-6">
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-gray-900">
          {t.translate_title}
        </h1>
        <p className="max-w-2xl text-[15px] text-gray-600">
          {copy.subtitle}
        </p>
      </section>

      <section className="space-y-4">
        {/* Language selector bar */}
        <div className="flex flex-col gap-3 rounded-xl border border-gray-200 card-surface p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label={copy.sourceLabel}
              value={sourceLang}
              onChange={(e) =>
                setSourceLang(e.target.value as AppLocale | 'auto')
              }
              className="h-10 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800/15"
            >
              <option value="auto">{copy.auto}</option>
              {SUPPORTED_LOCALES.map((loc) => (
                <option key={loc.code} value={loc.code}>
                  {loc.nativeLabel}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleSwap}
              disabled={sourceLang === 'auto'}
              aria-label={copy.swapLabel}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40"
            >
              <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <select
              aria-label={copy.targetLabel}
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value as AppLocale)}
              className="h-10 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800/15"
            >
              {SUPPORTED_LOCALES.map((loc) => (
                <option key={loc.code} value={loc.code}>
                  {loc.nativeLabel}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            disabled={isLoading || !sourceText.trim()}
            onClick={handleTranslate}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-800 px-5 text-sm font-medium text-white hover:bg-blue-900 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : null}
            <span>{t.translate_action}</span>
          </button>
        </div>

        {/* Dual Pane */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="flex flex-col rounded-xl border border-gray-200 card-surface overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-2.5 text-xs text-gray-500">
              <span>{getLocaleLabel(sourceLang, copy.auto)}</span>
              <span className="font-mono tabular-nums">
                {sourceText.length}/8000
              </span>
            </div>
            <textarea
              aria-label={t.translate_placeholder}
              rows={8}
              maxLength={8000}
              value={sourceText}
              onChange={(e) => {
                setSourceText(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              placeholder={t.translate_placeholder}
              className="w-full flex-1 resize-none bg-transparent p-4 text-[15px] leading-relaxed text-gray-900 placeholder:text-gray-400 focus:outline-none"
            />
          </div>

          <div className="flex flex-col rounded-xl border border-gray-200 card-surface overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-2.5 text-xs text-gray-500">
              <span>{getLocaleLabel(targetLang, copy.auto)}</span>
              <button
                type="button"
                disabled={!translatedText}
                onClick={handleCopy}
                className="inline-flex items-center gap-1 font-medium text-gray-700 hover:text-gray-900 disabled:opacity-40"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{copied ? copy.copied : copy.copy}</span>
              </button>
            </div>
            <div className="min-h-[212px] flex-1 p-4 text-[15px] leading-relaxed text-gray-900 whitespace-pre-wrap break-words">
              {translatedText ? (
                translatedText
              ) : (
                <span className="text-gray-400">
                  {isLoading ? '...' : '—'}
                </span>
              )}
            </div>
          </div>
        </div>

        {errorMessage ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-rose-700"
              aria-hidden="true"
            />
            <span>{errorMessage}</span>
          </div>
        ) : null}
      </section>

      {/* Translation History */}
      <section className="space-y-3 border-t border-gray-200 pt-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-gray-900">
            {copy.historyTitle} ({history.length})
          </h2>
          {history.length > 0 ? (
            <button
              type="button"
              onClick={() => setHistory(clearTranslationHistory())}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-600 hover:text-rose-700"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.clear}</span>
            </button>
          ) : null}
        </div>

        {history.length === 0 ? (
          <p className="rounded-xl border border-dashed border-gray-300 card-surface p-8 text-center text-xs text-gray-500">
            {copy.emptyHistory}
          </p>
        ) : (
          <div className="divide-y divide-gray-200 rounded-xl border border-gray-200 card-surface">
            {history.map((item) => (
              <article
                key={item.id}
                data-testid={`translate-history-${item.id}`}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-gray-500">
                    <span className="font-mono text-gray-700">
                      {getLocaleLabel(item.sourceLang, copy.auto)} →{' '}
                      {getLocaleLabel(item.targetLang, copy.auto)}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 line-clamp-2">
                    {item.sourceText}
                  </p>
                  <p className="text-sm font-medium text-gray-900 line-clamp-2">
                    {item.translatedText}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setSourceLang(item.sourceLang);
                      setTargetLang(item.targetLang);
                      setSourceText(item.sourceText);
                      setTranslatedText(item.translatedText);
                    }}
                    className="h-8 rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                  >
                    {copy.open}
                  </button>
                  <button
                    type="button"
                    aria-label={copy.remove}
                    onClick={() => setHistory(removeTranslationRecord(item.id))}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
