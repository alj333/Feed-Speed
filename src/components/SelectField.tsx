interface SelectOption<T extends string> {
  value: T;
  label: string;
}

interface SelectFieldProps<T extends string> {
  label: string;
  value: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
}

export function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
}: SelectFieldProps<T>) {
  return (
    <label className="grid min-w-0 gap-1">
      <span className="text-sm font-semibold leading-snug text-steel-800">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
        className="min-h-11 min-w-0 rounded-md border border-steel-300 bg-white px-3 py-2 text-sm font-semibold text-steel-900 outline-none transition focus:border-coolant-500 focus:ring-2 focus:ring-coolant-500/15"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
