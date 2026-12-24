import { Play, RotateCcw, Trash2 } from 'lucide-react';
import { SEED_TOPICS } from '../data/seedStudyData';
import type { VaultEntry } from '../features/quiz-engine/mistakeVault';

interface MistakeVaultViewProps {
  entries: VaultEntry[];
  onStartRetrySession: () => void;
  onRemoveEntry: (questionId: string) => void;
  onClearAll: () => void;
}

export function MistakeVaultView({
  entries,
  onStartRetrySession,
  onRemoveEntry,
  onClearAll,
}: MistakeVaultViewProps) {
  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 border-b border-gray-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-gray-900">
            Xato banki
          </h1>
          <p className="max-w-2xl text-[15px] text-gray-600">
            Bu yerda faqat xato yoki qisman javob berilgan savollar saqlanadi.
            Savolga to‘g‘ri javob berganingizda u avtomatik ravishda ro‘yxatdan
            chiqariladi.
          </p>
        </div>

        {entries.length > 0 ? (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 hover:bg-gray-50 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Tozalash</span>
            </button>
            <button
              type="button"
              onClick={onStartRetrySession}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-800 px-4 text-sm font-medium text-white hover:bg-blue-900 whitespace-nowrap shrink-0"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>Qayta ishlash ({entries.length})</span>
            </button>
          </div>
        ) : null}
      </section>

      {entries.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center space-y-2">
          <p className="text-sm font-medium text-gray-800">
            Xato banki hozircha bo‘sh.
          </p>
          <p className="text-xs text-gray-500">
            Arena bo‘limida xato yoki qisman baholangan savollar shu yerda
            avtomatik yig‘iladi.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white">
          {entries.map((entry) => (
            <article
              key={entry.question.id}
              data-testid={`vault-item-${entry.question.id}`}
              className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-gray-500">
                  <span
                    className={`font-semibold ${
                      entry.lastResult.verdict === 'partial'
                        ? 'text-amber-700'
                        : 'text-rose-700'
                    }`}
                  >
                    {entry.lastResult.verdict === 'partial'
                      ? 'Qisman'
                      : 'Noto‘g‘ri'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    Ball: {entry.lastResult.score.toFixed(2)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{entry.question.topic}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{entry.wrongCount} xato</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">
                    {entry.question.citation.fileName}
                    {entry.question.citation.pageOrSlide !== null
                      ? ` · Bet/Slayd ${entry.question.citation.pageOrSlide}`
                      : ''}
                  </span>
                </div>

                <h2 className="text-[15px] font-semibold leading-snug text-gray-900">
                  {entry.question.question}
                </h2>

                <p className="text-xs italic text-gray-500 leading-relaxed">
                  “{entry.question.citation.excerpt}”
                </p>
              </div>

              <button
                type="button"
                aria-label={`O‘chirish: ${entry.question.topic}`}
                onClick={() => onRemoveEntry(entry.question.id)}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>
      )}

      <section className="border-t border-gray-200 pt-6 space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-sm font-semibold text-gray-900">
            Mavzular bo‘yicha maqsadli o‘zlashtirish
          </h2>
          <span className="text-xs text-gray-500 tabular-nums">
            {SEED_TOPICS.length} asosiy mavzu
          </span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {SEED_TOPICS.map((topic) => {
            const topicMistakes = entries.filter(
              (entry) => entry.question.topic === topic.name,
            ).length;
            return (
              <div
                key={topic.id}
                className="rounded-xl border border-gray-200 bg-white p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-gray-500">
                  <span>{topic.subject}</span>
                  <span className="font-mono tabular-nums text-gray-700">
                    Maqsad: {topic.targetMastery}%
                  </span>
                </div>
                <p className="text-sm font-medium text-gray-900 leading-snug">
                  {topic.name}
                </p>
                <p className="text-xs text-gray-500 tabular-nums">
                  {topicMistakes > 0
                    ? `${topicMistakes} ta savol qayta ko‘rib chiqishda`
                    : 'Xato bankida ochiq savol yo‘q'}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
