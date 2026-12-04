"use client";

import { LazyMotion, MotionConfig } from "framer-motion";
import type { ReactNode } from "react";
import { transitions } from "./transitions";

// domAnimation (~25 KB gz) vem num chunk assíncrono: o First Load leva só o núcleo do `m`.
const loadFeatures = () => import("./features").then((mod) => mod.default);

/**
 * LazyMotion (features assíncronas) + strict: só componentes `m.*` são permitidos — `motion.*` quebra
 * em runtime, o que protege o orçamento de JS (§3). reducedMotion="user" segue o SO.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user" transition={transitions.ui}>
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
