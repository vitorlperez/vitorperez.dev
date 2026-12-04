// Adaptado de Document-AI/frontend/app/product/shell.tsx + brand.tsx @ c2d495af (MIT, © 2026 Vitor Perez). Sem API; dados fictícios.
// Cabeçalho real: marca "arquivio." (Layers3 + ponto em --brand), organização, abas Conversa/Biblioteca com a
// barra deslizante (só transform). Saem: e-mail, menu de conta, sino, plano, busca ⌘K, tema e as demais abas;
// a organização é fictícia e não abre menu. No lugar do menu de conta fica o selo "Dados fictícios" e, na
// janela larga, "Nova conversa" (no real, de 1024px para cima ele mora na coluna do histórico, que a demo não tem).
"use client";

import { FolderOpen, Layers3, Sparkles } from "lucide-react";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import type { ArquivioRealUi } from "@/content/demos/arquivio/types";
import { fill } from "./model";

export type ShellTab = "chat" | "library";

/** Barra sob a aba ativa: mede o botão ativo e desliza com translateX + scaleX (sem animar na 1ª medida). */
function useTabIndicator(active: ShellTab) {
  const nav = useRef<HTMLElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const placed = useRef(false);
  useLayoutEffect(() => {
    const navEl = nav.current;
    const el = bar.current;
    if (!navEl || !el) return;
    const place = (animate: boolean) => {
      const tab = navEl.querySelector<HTMLElement>(`[data-tab="${active}"]`);
      if (!tab) return;
      el.dataset.animate = animate ? "true" : "false";
      el.style.setProperty("--tab-x", `${tab.offsetLeft}px`);
      el.style.setProperty("--tab-w", String(tab.offsetWidth));
      el.dataset.ready = "true";
    };
    place(placed.current);
    placed.current = true;
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => place(false));
    observer?.observe(navEl);
    return () => observer?.disconnect();
  }, [active]);
  return { nav, bar };
}

export function Shell({ ui, org, fictional, tab, onTab, actions, children }: { ui: ArquivioRealUi; org: string; fictional: string; tab: ShellTab; onTab: (tab: ShellTab) => void; actions?: ReactNode; children: ReactNode }) {
  const { nav, bar } = useTabIndicator(tab);
  const tabs = [
    { key: "chat" as const, label: ui.shell.chat, icon: Sparkles },
    { key: "library" as const, label: ui.shell.library, icon: FolderOpen },
  ];
  return (
    <>
      <header className="product-header">
        <div className="product-header-inner">
          <div className="product-header-start">
            <button type="button" onClick={() => onTab("chat")} className="product-brand-button" aria-label={ui.shell.brandLabel}>
              <span className="arquivio-brand">
                <Layers3 size={24} aria-hidden="true" />
                <span>
                  arquivio<span className="arquivio-brand-period">.</span>
                </span>
              </span>
            </button>
            <span className="organization-name" aria-label={fill(ui.shell.orgLabel, { name: org })} title={org}>
              <span aria-hidden="true">{org}</span>
            </span>
          </div>
          <nav ref={nav} aria-label={ui.shell.navLabel} className="primary-tabs">
            {tabs.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                data-tab={key}
                aria-current={key === tab ? "page" : undefined}
                onClick={() => onTab(key)}
                className="primary-tab"
              >
                <Icon size={18} aria-hidden="true" />
                <span className="primary-tab-label">{label}</span>
              </button>
            ))}
            <span ref={bar} aria-hidden="true" className="primary-tab-indicator" data-ready="false" />
          </nav>
          <div className="product-header-end">
            {actions}
            <span className="fictional-badge">{fictional}</span>
          </div>
        </div>
      </header>
      {children}
    </>
  );
}
