// Adaptado de Document-AI/frontend/app/ui/{chat.tsx, use-reduced-motion.ts, skeleton.tsx, loading.tsx} @ c2d495af (MIT, © 2026 Vitor Perez). Sem API; dados fictícios.
// Cópia direta, sem o joinClass/motion-logic (só o que a demo usa).
"use client";

import { useSyncExternalStore, type ReactNode } from "react";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void): () => void {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const media = window.matchMedia(REDUCED_MOTION_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}
const snapshot = () => typeof window !== "undefined" && !!window.matchMedia && window.matchMedia(REDUCED_MOTION_QUERY).matches;

/** true quando o usuário pede menos movimento. No SSR é false (o CSS já cobre o caso real). */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, snapshot, () => false);
}

/** Três pontos de "pensando". Altura fixa (sem layout shift); `label` fica como texto acessível. */
export function TypingIndicator({ label }: { label: string }) {
  return (
    <span role="status" aria-live="polite" className="mo-typing">
      <i aria-hidden="true" />
      <i aria-hidden="true" />
      <i aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </span>
  );
}

/** Cursor do texto em streaming: sólido enquanto chega, some no fim. */
export function StreamingCaret({ done }: { done: boolean }) {
  return done ? null : <span aria-hidden="true" className="mo-caret" data-state="streaming" />;
}

/** Texto em shimmer (ex.: "Lendo Drive…"). */
export function Shimmer({ children }: { children: ReactNode }) {
  return (
    <span className="mo-shimmer" data-variant="text">
      {children}
    </span>
  );
}

const WIDTHS = ["92%", "84%", "68%", "76%", "58%"];

/** Parágrafo: `lines` linhas com larguras determinísticas (última mais curta). */
export function SkeletonText({ lines = 3 }: { lines?: number }) {
  return (
    <span aria-hidden="true" className="mo-skeleton-stack">
      {Array.from({ length: lines }, (_, i) => (
        <span key={i} className="mo-skeleton" style={{ width: i === lines - 1 ? "48%" : WIDTHS[i % WIDTHS.length] }} />
      ))}
    </span>
  );
}

/** Envelope acessível: role=status + aria-busy + texto só para leitor de tela. */
export function LoadingBlock({ label, children, className }: { label: string; children?: ReactNode; className?: string }) {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}
