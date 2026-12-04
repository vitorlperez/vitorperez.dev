import { CITATION_HIGHLIGHT_MS, DURATION } from "@/components/motion/transitions";

/** Evento para outras seções reagirem a uma citação (ex.: ledger abrir a empresa citada). */
export const ASK_CITE_EVENT = "pa:ask-cite";

const prefersReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Propriedades inline que o sublinhado usa; só elas são tocadas e devolvidas. */
const PROPS = ["background-image", "background-repeat", "background-position", "background-size"] as const;

type Mark = { saved: Map<string, [string, string]>; timers: number[]; anims: Animation[] };

/** Um sublinhado vivo por elemento: um novo clique cancela o anterior e começa de novo. */
const marks = new WeakMap<HTMLElement, Mark>();

function clearMark(el: HTMLElement) {
  const mark = marks.get(el);
  if (!mark) return;
  mark.timers.forEach((t) => window.clearTimeout(t));
  mark.anims.forEach((a) => a.cancel());
  for (const [prop, [value, priority]] of mark.saved) {
    if (value) el.style.setProperty(prop, value, priority);
    else el.style.removeProperty(prop);
  }
  if (el.getAttribute("style") === "") el.removeAttribute("style");
  marks.delete(el);
}

/** Espera a rolagem suave terminar (scrollend quando existe; senão um teto de tempo). */
function afterScroll(cb: () => void): number {
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    window.removeEventListener("scrollend", finish);
    cb();
  };
  window.addEventListener("scrollend", finish, { once: true });
  return window.setTimeout(finish, 900);
}

/**
 * Sublinhado ocre que se desenha sob o título da seção citada e some depois de 1.2s (§3.2).
 * Estilo inline + Web Animations para não depender do CSS de outras esteiras. Idempotente:
 * guarda os valores originais na 1ª vez e devolve exatamente eles, mesmo com cliques seguidos.
 */
function underline(heading: HTMLElement, reduce: boolean, mark: Mark) {
  const range = document.createRange();
  range.selectNodeContents(heading);
  const width = Math.min(range.getBoundingClientRect().width, heading.clientWidth || Infinity);
  const size = `${width}px 2px`;
  const values: Record<(typeof PROPS)[number], string> = {
    "background-image": "linear-gradient(var(--color-barro-400), var(--color-barro-400))",
    "background-repeat": "no-repeat",
    "background-position": "0 100%",
    "background-size": size,
  };
  for (const prop of PROPS) heading.style.setProperty(prop, values[prop]);

  const done = () => clearMark(heading);
  if (reduce || typeof heading.animate !== "function") {
    mark.timers.push(window.setTimeout(done, CITATION_HIGHLIGHT_MS));
    return;
  }
  mark.anims.push(
    heading.animate([{ backgroundSize: "0px 2px" }, { backgroundSize: size }], {
      duration: DURATION.reveal * 1000,
      easing: "cubic-bezier(0.16, 1, 0.3, 1)",
    }),
  );
  mark.timers.push(
    window.setTimeout(() => {
      const out = heading.animate(
        [{ backgroundSize: size }, { backgroundSize: "0px 2px", backgroundPosition: "100% 100%" }],
        { duration: DURATION.ui * 1000, easing: "cubic-bezier(0.4, 0, 1, 1)" },
      );
      mark.anims.push(out);
      out.finished.then(done, () => {
        /* cancelada por um clique novo: quem cancelou já restaurou */
      });
    }, CITATION_HIGHLIGHT_MS),
  );
}

/** Começa (ou recomeça) o destaque de um título. */
function highlight(heading: HTMLElement, reduce: boolean) {
  clearMark(heading);
  const saved = new Map<string, [string, string]>();
  for (const prop of PROPS) {
    saved.set(prop, [heading.style.getPropertyValue(prop), heading.style.getPropertyPriority(prop)]);
  }
  const mark: Mark = { saved, timers: [], anims: [] };
  marks.set(heading, mark);
  if (reduce) underline(heading, true, mark);
  else mark.timers.push(afterScroll(() => marks.get(heading) === mark && underline(heading, false, mark)));
}

/**
 * Foco programático na seção, para o leitor de tela acompanhar. A seção não é controle, então
 * não ganha o anel ocre (§2.1: ocre grande só 1× por tela); o destaque visual é o sublinhado.
 * Ao perder o foco, tudo volta como estava.
 */
function focusQuietly(target: HTMLElement) {
  const hadTabindex = target.hasAttribute("tabindex");
  const isControl = target.matches("a[href], button, input, select, textarea");
  if (!hadTabindex && !isControl) target.setAttribute("tabindex", "-1");
  if (target.getAttribute("tabindex") === "-1") {
    const prev = [target.style.getPropertyValue("outline"), target.style.getPropertyPriority("outline")] as const;
    target.style.setProperty("outline", "none");
    target.addEventListener(
      "blur",
      () => {
        if (prev[0]) target.style.setProperty("outline", prev[0], prev[1]);
        else target.style.removeProperty("outline");
        if (target.getAttribute("style") === "") target.removeAttribute("style");
        if (!hadTabindex) target.removeAttribute("tabindex");
      },
      { once: true },
    );
  }
  target.focus({ preventScroll: true });
}

/**
 * Leva até a âncora citada: rola (suave ou instantâneo), grava o hash no histórico, move o
 * foco para a seção e destaca o título. Âncora inexistente → cai para a seção-mãe
 * (`#experiencia-x` → `#experiencia`). Retorna false se nada foi achado.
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

  if (document.activeElement !== target) focusQuietly(target);

  const heading = target.matches("h1, h2, h3, h4")
    ? target
    : (target.querySelector<HTMLElement>("h2, h3, h4") ?? target);
  highlight(heading, reduce);
  return true;
}
