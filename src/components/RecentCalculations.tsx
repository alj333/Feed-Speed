import { Clock, History, RotateCcw, Trash2 } from "lucide-react";
import type { Locale, RecentCalculation } from "../types";
import type { TranslationKey } from "../lib/i18n";

interface RecentCalculationsProps {
  items: RecentCalculation[];
  locale: Locale;
  t: (key: TranslationKey) => string;
  onRestore: (item: RecentCalculation) => void;
  onClear: () => void;
}

export function RecentCalculations({
  items,
  locale,
  t,
  onRestore,
  onClear,
}: RecentCalculationsProps) {
  return (
    <section className="rounded-md border border-steel-200 bg-white p-4 shadow-panel">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-base font-black text-steel-950">
          <History className="h-5 w-5 text-coolant-700" />
          {t("recentCalculations")}
        </h2>
        {items.length ? (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex min-h-9 items-center gap-2 rounded border border-steel-200 px-3 text-sm font-semibold text-steel-700 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
          >
            <Trash2 className="h-4 w-4" />
            {t("clearRecent")}
          </button>
        ) : null}
      </div>

      {items.length ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <article key={item.id} className="rounded-md border border-steel-200 bg-steel-50 p-3">
              <div className="mb-2 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm font-black text-steel-950">{item.summary.primary}</div>
                  <div className="break-words text-sm font-semibold text-steel-700">
                    {item.summary.secondary}
                  </div>
                </div>
                <span className="rounded bg-white px-2 py-1 text-xs font-bold uppercase text-steel-600">
                  {t(item.unit)}
                </span>
              </div>
              <div className="mb-3 flex items-center gap-2 text-xs font-medium text-steel-500">
                <Clock className="h-3.5 w-3.5" />
                {new Intl.DateTimeFormat(locale === "th" ? "th-TH" : "en-US", {
                  dateStyle: "medium",
                  timeStyle: "short",
                }).format(new Date(item.savedAt))}
              </div>
              <div className="mb-3 text-xs leading-snug text-steel-600">{item.summary.detail}</div>
              <button
                type="button"
                onClick={() => onRestore(item)}
                className="inline-flex min-h-9 items-center gap-2 rounded bg-steel-900 px-3 text-sm font-semibold text-white hover:bg-steel-800"
              >
                <RotateCcw className="h-4 w-4" />
                {t("restore")}
              </button>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-md border border-dashed border-steel-300 bg-steel-50 p-5 text-sm font-medium text-steel-500">
          {t("noRecent")}
        </div>
      )}
    </section>
  );
}
