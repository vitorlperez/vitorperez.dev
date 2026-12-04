import { RotateCcw } from "lucide-react";
import type { MouseEvent } from "react";
import { buttonClasses } from "@/components/ui/Button";
import { DURATION, EASE_OUT_SOFT } from "@/components/motion/transitions";

/** A4 ([EK] replay): o ícone dá uma volta (-360°) a cada reinício. Sem giro com reduced-motion. */
function spin(e: MouseEvent<HTMLButtonElement>) {
  const icon = e.currentTarget.querySelector("svg");
  if (!icon?.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  icon.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(-360deg)" }], {
    duration: DURATION.reveal * 1000,
    easing: EASE_OUT_SOFT,
  });
}

/** "Reiniciar demo" ([EK]). Volta a demo ao estado inicial. */
export function ResetButton({ label, onReset }: { label: string; onReset: () => void }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        spin(e);
        onReset();
      }}
      className={buttonClasses("ghost", "sm")}
    >
      <RotateCcw aria-hidden="true" className="size-4" strokeWidth={1.75} />
      {label}
    </button>
  );
}
