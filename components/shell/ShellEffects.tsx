"use client";

import { useEffect } from "react";
import { startMotion } from "@/components/motion/runtime";
import { LANG_STORAGE_KEY } from "@/lib/i18n/config";
import { ASK_FOCUS_EVENT, ASK_INPUT_ID, SPY_LINE } from "./contract";

/** Janela em que a âncora pedida vale mesmo fora da tela (cobre a rolagem suave). */
const PIN_GRACE_MS = 1500;

/**
 * Comportamentos globais do shell, sem UI própria (renderiza null):
 * - scrollspy: marca aria-current nos links do índice e grava <html data-active-section>.
 *   Usa scroll+rAF e não IntersectionObserver porque a regra é "última seção cujo topo cruzou a
 *   linha de leitura" com exceções de topo/fim/âncora pedida, o que IO não expressa sem estado extra;
 *   5 getBoundingClientRect por frame (só quando rola) e um ResizeObserver para mudanças de altura;
 * - seletor de idioma: mantém a âncora atual no href e grava localStorage.lang no clique;
 * - atalho "/": foca a caixa de pergunta (contrato em ./contract.ts);
 * - runtime de movimento M0 (components/motion/runtime.ts): reveals, spotlight, magnetismo, data-tec.
 */
export default function ShellEffects({ ids }: { ids: readonly string[] }) {
  useEffect(() => startMotion(), []);

  useEffect(() => {
    const root = document.documentElement;
    const sections = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => el !== null);
    let current = "";
    let frame = 0;
    // Âncora pedida (clique em link interno, hash, atalho "/"): vale como ativo até a próxima
    // rolagem manual. Nos primeiros PIN_GRACE_MS vale mesmo fora da tela (rolagem suave em curso,
    // sem piscar os itens intermediários); depois, só enquanto a seção estiver visível.
    let pinned: string | null = window.location.hash.slice(1) || null;
    let pinnedAt = performance.now();
    const pin = (id: string | null) => {
      pinned = id;
      pinnedAt = performance.now();
      schedule();
    };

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
      const vh = window.innerHeight;
      const target = pinned ? sections.find((s) => s.id === pinned) : undefined;
      if (target) {
        const r = target.getBoundingClientRect();
        if (performance.now() - pinnedAt < PIN_GRACE_MS || (r.top < vh && r.bottom > 0)) return apply(target.id);
      }
      // Topo e fim da página: a primeira/última seção podem ser curtas demais para a linha.
      if (window.scrollY <= 2) return apply(firstSection.id);
      if (vh + window.scrollY >= root.scrollHeight - 2) return apply(lastSection.id);
      const line = vh * SPY_LINE;
      let active = firstSection.id;
      for (const s of sections) if (s.getBoundingClientRect().top <= line) active = s.id;
      apply(active);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(compute);
    };

    const onHash = () => pin(window.location.hash.slice(1) || null);
    const unpin = () => {
      pinned = null;
    };
    const SCROLL_KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);
    const onScrollKey = (e: KeyboardEvent) => {
      if (SCROLL_KEYS.has(e.key)) unpin();
    };

    const onClick = (e: MouseEvent) => {
      // Clique com modificador/botão do meio abre outra aba: não muda a aba atual nem o idioma salvo.
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const inPage = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href^="#"]');
      if (inPage) pin(inPage.getAttribute("href")?.slice(1) || null);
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
      if (root.dataset.sheetOpen || document.querySelector("dialog[open]")) return;
      e.preventDefault();
      if (!window.dispatchEvent(new CustomEvent(ASK_FOCUS_EVENT, { cancelable: true }))) return;
      pin(sections[0]?.id ?? null);
      const input = document.getElementById(ASK_INPUT_ID);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const target = input ?? sections[0];
      target?.scrollIntoView({ block: input ? "center" : "start", behavior: reduce ? "auto" : "smooth" });
      input?.focus({ preventScroll: true });
    };

    // Altura do conteúdo muda sem rolagem (ledger expande, demo lazy monta): recalcula.
    const resizeObserver = new ResizeObserver(schedule);
    resizeObserver.observe(document.body);

    compute();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", onHash);
    window.addEventListener("wheel", unpin, { passive: true });
    window.addEventListener("touchstart", unpin, { passive: true });
    // Arrastar a barra de rolagem/selecionar texto também é intenção manual (o pointerdown de
    // um link interno vem antes do click, que fixa a âncora de novo).
    document.addEventListener("pointerdown", unpin);
    document.addEventListener("keydown", onScrollKey);
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("wheel", unpin);
      window.removeEventListener("touchstart", unpin);
      document.removeEventListener("pointerdown", unpin);
      document.removeEventListener("keydown", onScrollKey);
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [ids]);

  return null;
}
