import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import type { WarningLevel } from "../types";

interface WarningItem {
  level: WarningLevel;
  text: string;
}

interface WarningBannerProps {
  items: WarningItem[];
  okText: string;
}

export function WarningBanner({ items, okText }: WarningBannerProps) {
  if (!items.length) {
    return (
      <div className="flex items-start gap-3 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
        <span className="leading-snug">{okText}</span>
      </div>
    );
  }

  const topLevel = items.some((item) => item.level === "danger") ? "danger" : "warning";
  const Icon = topLevel === "danger" ? AlertTriangle : Info;
  const classes =
    topLevel === "danger"
      ? "border-red-200 bg-red-50 text-red-950"
      : "border-amber-200 bg-amber-50 text-amber-950";

  return (
    <div className={`rounded-md border p-3 text-sm ${classes}`}>
      <div className="flex items-start gap-3">
        <Icon className="mt-0.5 h-4 w-4 shrink-0" />
        <div className="grid gap-1">
          {items.map((item) => (
            <div key={item.text} className="leading-snug">
              {item.text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
