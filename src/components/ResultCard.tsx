import type { ReactNode } from "react";

interface ResultCardProps {
  label: string;
  value: string;
  unit?: string;
  icon?: ReactNode;
  tone?: "primary" | "neutral" | "amber";
}

export function ResultCard({
  label,
  value,
  unit,
  icon,
  tone = "neutral",
}: ResultCardProps) {
  const toneClasses = {
    primary: "border-coolant-500/35 bg-coolant-500/10",
    neutral: "border-steel-200 bg-white",
    amber: "border-amber-300 bg-amber-50",
  };

  return (
    <div className={`min-w-0 rounded-md border p-4 shadow-sm ${toneClasses[tone]}`}>
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-steel-600">
        {icon ? <span className="shrink-0 text-steel-500">{icon}</span> : null}
        <span className="min-w-0 break-words leading-tight">{label}</span>
      </div>
      <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="min-w-0 break-words text-2xl font-black leading-none text-steel-950 md:text-3xl">
          {value}
        </span>
        {unit ? <span className="text-sm font-bold text-steel-500">{unit}</span> : null}
      </div>
    </div>
  );
}
