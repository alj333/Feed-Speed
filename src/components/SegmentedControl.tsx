import type { ReactNode } from "react";

interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
}

interface SegmentedControlProps<T extends string> {
  label: string;
  value: T;
  options: SegmentedOption<T>[];
  onChange: (value: T) => void;
}

export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
}: SegmentedControlProps<T>) {
  return (
    <div className="min-w-0">
      <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-steel-600">
        {label}
      </div>
      <div
        className="grid min-h-11 gap-1 rounded-md border border-steel-200 bg-steel-100 p-1"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              className={`flex min-w-0 items-center justify-center gap-2 rounded px-2 py-2 text-sm font-semibold transition ${
                selected
                  ? "bg-white text-steel-950 shadow-sm"
                  : "text-steel-600 hover:bg-white/60 hover:text-steel-900"
              }`}
            >
              <span className="shrink-0">{option.icon}</span>
              <span className="min-w-0 break-words leading-tight">{option.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
