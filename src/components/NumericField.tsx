interface NumericFieldProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  unit?: string;
  helper?: string;
  min?: number;
  step?: number;
}

export function NumericField({
  label,
  value,
  onChange,
  unit,
  helper,
  min = 0,
  step = 0.01,
}: NumericFieldProps) {
  return (
    <label className="grid min-w-0 gap-1 rounded-md border border-steel-200 bg-white p-3">
      <span className="text-sm font-semibold leading-snug text-steel-800">{label}</span>
      <div className="flex min-h-11 items-center overflow-hidden rounded border border-steel-300 bg-steel-50 focus-within:border-coolant-500 focus-within:ring-2 focus-within:ring-coolant-500/15">
        <input
          type="number"
          min={min}
          step={step}
          value={Number.isFinite(value) ? value : ""}
          onChange={(event) => onChange(Number(event.target.value))}
          className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base font-semibold text-steel-950 outline-none"
        />
        {unit ? (
          <span className="shrink-0 border-l border-steel-200 px-2 text-xs font-bold text-steel-600">
            {unit}
          </span>
        ) : null}
      </div>
      {helper ? <span className="text-xs leading-snug text-steel-500">{helper}</span> : null}
    </label>
  );
}
