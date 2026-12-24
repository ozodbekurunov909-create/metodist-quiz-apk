import { ArrowUpRight, Trash2 } from 'lucide-react';
import type { UiStrings } from '../data/i18n';
import { LANGUAGE_LABELS } from '../data/i18n';
import type { SavedQuizSet } from '../types/quiz';

interface HistoryViewProps {
  strings: UiStrings;
  items: SavedQuizSet[];
  onOpen: (item: SavedQuizSet) => void;
  onDelete: (id: string) => void;
}

export function HistoryView({
  strings,
  items,
  onOpen,
  onDelete,
}: HistoryViewProps) {
  return (
    <div className="space-y-6">
      <section className="space-y-1.5 border-b border-gray-200 pb-6">
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-gray-900">
          {strings.historyHeading}
        </h1>
        <p className="max-w-2xl text-[15px] text-gray-600">{strings.historyLead}</p>
      </section>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center">
          <p className="text-sm text-gray-600">{strings.historyEmpty}</p>
        </div>
      ) : (
        <div className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white">
          {items.map((item) => {
            const formattedDate = new Date(item.createdAt).toLocaleDateString(
              undefined,
              { year: 'numeric', month: 'short', day: 'numeric' },
            );
            return (
              <div
                key={item.id}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <h2 className="truncate text-[15px] font-semibold text-gray-900">
                    {item.title}
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-gray-500">
                    <span>{formattedDate}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {item.payload.questions.length} {strings.questionsUnit}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{LANGUAGE_LABELS[item.language]}</span>
                    {item.sourceLabel ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{item.sourceLabel}</span>
                      </>
                    ) : null}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpen(item)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3.5 text-xs font-medium text-gray-900 hover:bg-gray-50 whitespace-nowrap shrink-0"
                  >
                    <span>{strings.openSet}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`${strings.deleteSet}: ${item.title}`}
                    onClick={() => onDelete(item.id)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
