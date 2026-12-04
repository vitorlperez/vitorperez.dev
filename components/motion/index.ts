/**
 * CONTRATO DE MOVIMENTO (E1 · _vercel.md revisto em 2026-12-03)
 *
 * Framer Motion fica FORA do caminho inicial. Nada de MotionProvider em layout, Shell ou seção
 * server. Hero (digitação/streaming/sublinhado), ledger (abrir/fechar via grid-template-rows
 * 0fr→1fr) e copiar usam CSS + timers, com os tokens --duration-* / --ease-* do globals.css
 * e as constantes de ./transitions.
 *
 * Framer só dentro de ilhas carregadas por `next/dynamic` (demos, sheet mobile), cada uma com
 * o SEU <MotionProvider>, importado do arquivo direto, dentro do módulo carregado dinamicamente:
 *
 *   // components/demos/estoca/EstocaApp.tsx  (carregado por dynamic(..., { ssr:false }) no index.tsx)
 *   "use client";
 *   import { m } from "framer-motion";
 *   import { MotionProvider } from "@/components/motion/MotionProvider";
 *   import { transitions } from "@/components/motion/transitions";
 *
 *   export default function EstocaApp() {
 *     return (
 *       <MotionProvider features="max">          // "max" = domMax: necessário p/ layout, layoutId, drag
 *         <ul>{rows.map((r) => <m.li key={r.id} layout transition={transitions.ui}>…</m.li>)}</ul>
 *       </MotionProvider>
 *     );
 *   }
 *
 * - features="animation" (padrão, domAnimation): animate/exit/variants/whileHover. `layout` e
 *   `drag` viram no-op silencioso: o `strict` não avisa.
 * - features="max" (domMax): use quando a ilha precisa de `layout`/`layoutId`/`drag`.
 * - As features descem num chunk assíncrono no mount da ilha, que já está fora do First Load.
 *
 * Este index exporta só constantes (sem framer-motion em runtime), seguro para Server Components.
 */
export * from "./transitions";
