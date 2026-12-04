import { CITATION_HIGHLIGHT_MS, DURATION } from "@/components/motion/transitions";

/** Evento para outras seções reagirem a uma citação (ex.: ledger abrir a empresa citada). */
export const ASK_CITE_EVENT = "pa:ask-cite";

const prefersReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Espera a rolagem suave terminar (scrollend quando existe; senão um teto de tempo). */
function afterScroll(cb: () => void) {
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    window.removeEventListener("scrollend", finish);
    cb();
  };
  window.addEventListener("scrollend", finish, { once: true });
  window.setTimeout(finish, 900);
}

/**
 * Sublinhado ocre que se desenha sob o título da seção citada e some depois de 1.2s (§3.2).
 * Feito com estilo inline + Web Animations para não depender do CSS de outras esteiras.
 */
function underline(heading: HTMLElement, reduce: boolean) {
  const range = document.createRange();
  range.selectNodeContents(heading);
  const width = Math.min(range.getBoundingClientRect().width, heading.clientWidth || Infinity);
  const prev = heading.getAttribute("style");
  Object.assign(heading.style, {
    backgroundImage: "linear-gradient(var(--color-barro-400), var(--color-barro-400))",
    backgroundRepeat: "no-repeat",
    backgroundPosition: "0 100%",
    backgroundSize: `${width}px 2px`,
  });
  const restore = () => {
    if (prev === null) heading.removeAttribute("style");
    else heading.setAttribute("style", prev);
  };
  if (reduce || typeof heading.animate !== "function") {
    window.setTimeout(restore, CITATION_HIGHLIGHT_MS);
    return;
  }
  heading.animate([{ backgroundSize: `0px 2px` }, { backgroundSize: `${width}px 2px` }], {
    duration: DURATION.reveal * 1000,
    easing: "cubic-bezier(0.16, 1, 0.3, 1)",
  });
  window.setTimeout(() => {
    heading
      .animate([{ backgroundSize: `${width}px 2px` }, { backgroundSize: `0px 2px`, backgroundPosition: "100% 100%" }], {
        duration: DURATION.ui * 1000,
        easing: "cubic-bezier(0.4, 0, 1, 1)",
      })
      .finished.then(restore, restore);
  }, CITATION_HIGHLIGHT_MS);
}

/**
 * Leva até a âncora citada: rola (suave ou instantâneo), grava o hash no histórico, move o
 * foco para a seção (leitor de tela acompanha) e destaca o título. Âncora inexistente → cai
 * para a seção-mãe (`#experiencia-x` → `#experiencia`). Retorna false se nada foi achado.
 */
export function goToCitation(href: string): boolean {
  const id = href.replace(/^#/, "");
  const target = document.getElementById(id) ?? document.getElementById(id.split("-")[0] ?? "");
  if (!target) return false;
  const reduce = prefersReduced();

  window.dispatchEvent(new CustomEvent(ASK_CITE_EVENT, { detail: { id: target.id } }));
  target.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
  if (window.location.hash !== `#${target.id}`) history.pushState(null, "", `#${target.id}`);
  window.dispatchEvent(new HashChangeEvent("hashchange"));

  if (!target.matches("a, button, input, select, textarea, [tabindex]")) target.setAttribute("tabindex", "-1");
  target.focus({ preventScroll: true });

  const heading = target.matches("h1, h2, h3, h4")
    ? target
    : (target.querySelector<HTMLElement>("h2, h3, h4") ?? target);
  if (reduce) underline(heading, true);
  else afterScroll(() => underline(heading, false));
  return true;
}
