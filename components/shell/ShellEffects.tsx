"use client";

import { useEffect } from "react";
import { LANG_STORAGE_KEY } from "@/lib/i18n/config";
import { ASK_FOCUS_EVENT, ASK_INPUT_ID, SPY_LINE } from "./contract";

/**
 * Comportamentos globais do shell, sem UI própria (renderiza null):
 * - scrollspy: marca aria-current nos links do índice e grava <html data-active-section>;
 * - seletor de idioma: mantém a âncora atual no href e grava localStorage.lang no clique;
 * - atalho "/": foca a caixa de pergunta (contrato em ./contract.ts).
 */
export default function ShellEffects({ ids }: { ids: readonly string[] }) {
  useEffect(() => {
    const root = document.documentElement;
    const sections = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => el !== null);
    let current = "";
    let frame = 0;
    // Âncora pedida por clique/hash: decide o ativo no fim da página até a próxima rolagem manual.
    let pinned: string | null = window.location.hash.slice(1) || null;

    const apply = (id: string) => {
      if (id === current) return;
      current = id;
      root.dataset.activeSection = id;
      document.querySelectorAll<HTMLAnchorElement>("a[data-spy]").forEach((a) => {
        if (a.dataset.spy === id) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      });
      document.querySelectorAll<HTMLAnchorElement>("a[data-lang-link]").forEach((a) => {
        a.setAttribute("href", `/${a.dataset.langLink}#${id}`);
      });
    };

    const compute = () => {
      frame = 0;
      const firstSection = sections[0];
      const lastSection = sections[sections.length - 1];
      if (!firstSection || !lastSection) return;
      const line = window.innerHeight * SPY_LINE;
      let active = firstSection.id;
      for (const s of sections) if (s.getBoundingClientRect().top <= line) active = s.id;
      // No fim da página as últimas seções podem não alcançar a linha: vale a âncora pedida
      // (se estiver na tela), senão a última seção.
      if (window.innerHeight + window.scrollY >= root.scrollHeight - 2) {
        const hashed = pinned ? sections.find((s) => s.id === pinned) : undefined;
        const top = hashed?.getBoundingClientRect().top ?? -1;
        active = hashed && top >= 0 && top < window.innerHeight ? hashed.id : lastSection.id;
      }
      apply(active);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(compute);
    };

    const onHash = () => {
      pinned = window.location.hash.slice(1) || null;
      schedule();
    };
    const unpin = () => {
      pinned = null;
    };
    const SCROLL_KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);
    const onScrollKey = (e: KeyboardEvent) => {
      if (SCROLL_KEYS.has(e.key)) unpin();
    };

    const onClick = (e: MouseEvent) => {
      const inPage = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href^="#"]');
      if (inPage) pinned = inPage.getAttribute("href")?.slice(1) || null;
      const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>("a[data-lang-link]");
      if (!a) return;
      try {
        localStorage.setItem(LANG_STORAGE_KEY, a.dataset.langLink ?? "");
      } catch {
        /* storage bloqueado (aba privada etc.): a troca de rota segue igual */
      }
      compute();
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (root.dataset.sheetOpen) return;
      e.preventDefault();
      if (!window.dispatchEvent(new CustomEvent(ASK_FOCUS_EVENT, { cancelable: true }))) return;
      const input = document.getElementById(ASK_INPUT_ID);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const target = input ?? sections[0];
      target?.scrollIntoView({ block: input ? "center" : "start", behavior: reduce ? "auto" : "smooth" });
      input?.focus({ preventScroll: true });
    };

    compute();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", onHash);
    window.addEventListener("wheel", unpin, { passive: true });
    window.addEventListener("touchstart", unpin, { passive: true });
    document.addEventListener("keydown", onScrollKey);
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("wheel", unpin);
      window.removeEventListener("touchstart", unpin);
      document.removeEventListener("keydown", onScrollKey);
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [ids]);

  return null;
}
