"use client";

import { LazyMotion, MotionConfig } from "framer-motion";
import type { ReactNode } from "react";
import { transitions } from "./transitions";

export type MotionFeatures = "animation" | "max";

// Cada conjunto vira um chunk próprio, baixado só quando a ilha monta.
const loaders = {
  animation: () => import("./features").then((mod) => mod.default),
  max: () => import("./features-max").then((mod) => mod.default),
} as const;

/**
 * Provider de movimento POR ILHA — nunca no layout (ver contrato em ./index.ts).
 * LazyMotion strict: só `m.*` (usar `motion.*` lança erro). reducedMotion="user" segue o SO.
 */
export function MotionProvider({ children, features = "animation" }: { children: ReactNode; features?: MotionFeatures }) {
  return (
    <LazyMotion features={loaders[features]} strict>
      <MotionConfig reducedMotion="user" transition={transitions.ui}>
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
