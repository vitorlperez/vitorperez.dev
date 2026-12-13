import type { FactLine } from "@/content/site/types";

/** Ledger valor + rótulo (números do case), tabular-nums, sem contador animado (regra da v2). */
export function FactList({ items }: { items: FactLine[] }) {
  return (
    <ul className="mt-4 border-b border-linha-700">
      {items.map((f) => (
        <li
          key={f.label}
          className="grid gap-x-6 gap-y-1 border-t border-linha-700 py-4 sm:grid-cols-[10.5rem_minmax(0,1fr)] sm:items-baseline"
        >
          <span className="text-lg font-semibold text-papel-50 tabular-nums">{f.value}</span>
          <p className="text-papel-300">{f.label}</p>
        </li>
      ))}
    </ul>
  );
}
