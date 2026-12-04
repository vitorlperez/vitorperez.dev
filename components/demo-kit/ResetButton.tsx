import { RotateCcw } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";

/** "Reiniciar demo" ([EK]). Volta a demo ao estado inicial. */
export function ResetButton({ label, onReset }: { label: string; onReset: () => void }) {
  return (
    <button type="button" onClick={onReset} className={buttonClasses("ghost", "sm")}>
      <RotateCcw aria-hidden="true" className="size-4" strokeWidth={1.75} />
      {label}
    </button>
  );
}
