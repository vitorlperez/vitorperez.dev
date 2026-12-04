import { cx } from "@/components/ui/cx";

/** Selo visível "Dados fictícios" (§6) — obrigatório em toda demo. */
export function FictionalBadge({ label, className }: { label: string; className?: string }) {
  return (
    <span
      className={cx(
        "inline-flex items-center rounded-control border border-linha-700 px-2 py-0.5 text-xs text-papel-400",
        className,
      )}
    >
      {label}
    </span>
  );
}
