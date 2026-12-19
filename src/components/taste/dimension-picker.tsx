"use client";

export function DimensionPicker({
  action,
  name,
  value,
  options,
  hidden,
  label = "Dimension",
}: {
  action: string;
  name: string;
  value: string;
  options: { value: string; label: string }[];
  hidden: Record<string, string>;
  label?: string;
}) {
  return (
    <form className="taste-controls" action={action} method="get">
      {Object.entries(hidden).map(([key, entry]) => (
        <input key={key} type="hidden" name={key} value={entry} />
      ))}
      <label className="control-label">
        {label}{" "}
        <select name={name} defaultValue={value} onChange={(event) => event.currentTarget.form?.requestSubmit()}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    </form>
  );
}
