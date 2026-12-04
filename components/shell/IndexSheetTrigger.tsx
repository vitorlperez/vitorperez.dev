"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef, useState } from "react";
import type { SiteDict } from "@/content/site/types";

export type IndexSheetLabels = {
  items: SiteDict["nav"]["items"];
  label: string;
  openLabel: string;
  closeLabel: string;
};

// Framer Motion só entra aqui, num chunk baixado no primeiro toque/foco do botão (_vercel.md).
const loadSheet = () => import("./IndexSheet");
const IndexSheet = dynamic(loadSheet, { ssr: false });

export function IndexSheetTrigger({ items, label, openLabel, closeLabel }: IndexSheetLabels) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const close = useCallback((returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }, []);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={mounted ? "indice-sheet" : undefined}
        aria-label={openLabel}
        onPointerEnter={loadSheet}
        onFocus={loadSheet}
        onClick={() => {
          setMounted(true);
          setOpen(true);
        }}
        className="inline-flex min-h-11 items-center rounded-control px-3 text-sm font-semibold text-papel-50 transition-colors duration-(--duration-micro) ease-standard hover:bg-rio-800"
      >
        {label}
      </button>
      {mounted && <IndexSheet open={open} onClose={close} items={items} label={label} closeLabel={closeLabel} />}
    </>
  );
}
