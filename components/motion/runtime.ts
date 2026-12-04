/**
 * M0 · runtime de movimento (direcao-motion.md §(b) "Base compartilhada"). Sem framer-motion, sem
 * listener de scroll: um IntersectionObserver para [data-reveal], um pointermove delegado (rAF)
 * para [data-spotlight]/[data-magnetic] e um clique delegado em [data-tec]. Iniciado pelo
 * ShellEffects; devolve a função de limpeza.
 *
 * O estado "escondido antes do reveal" só existe sob html[data-motion="on"], que o script do
 * <head> põe sem reduced-motion (MOTION_HEAD_SCRIPT). Aqui o runtime marca data-motion-ready;
 * se ele não subir em 4s, o próprio script tira data-motion e tudo aparece.
 */

/** Evento que a faixa de stack (S1) despacha e o ledger de Experiência escuta. */
export const FILTER_EVENT = "pa:filter";
/** Seção que o clique em [data-tec] rola até ela antes de filtrar. */
const FILTER_TARGET_ID = "experiencia";
/** Magnetismo (M5): deslocamento máximo e raio de captura (× o maior lado do botão). */
const MAG_MAX_PX = 6;
const MAG_RADIUS = 1.6;

/**
 * Script síncrono do <head>, antes da 1ª pintura: data-motion="on" (sem RM), failsafe de 4s e a
 * marca data-arrival="vt" quando a página chega por view transition (troca de idioma).
 */
export const MOTION_HEAD_SCRIPT =
  "(function(d){try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches){d.dataset.motion='on';" +
  "setTimeout(function(){if(!('motionReady' in d.dataset))delete d.dataset.motion},4e3)}}catch(e){}" +
  "addEventListener('pagereveal',function(e){if(e.viewTransition)d.dataset.arrival='vt'})})(document.documentElement)";

export function startMotion(): () => void {
  const root = document.documentElement;
  const cleanups: Array<() => void> = [];
  root.dataset.motionReady = "";
  cleanups.push(() => delete root.dataset.motionReady);

  // M1: revela uma vez ao entrar. Sem data-motion (RM, failsafe), nada está escondido: não observa.
  if (root.dataset.motion === "on" && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.setAttribute("data-revealed", "");
          io.unobserve(e.target);
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -10% 0px" },
    );
    document.querySelectorAll("[data-reveal]:not([data-revealed])").forEach((el) => io.observe(el));
    cleanups.push(() => io.disconnect());
  }

  // M3 + M5: só com ponteiro fino e sem RM (o CSS também exige isso para desenhar).
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (fine && !reduce) {
    let frame = 0;
    let x = 0;
    let y = 0;
    let target: Element | null = null;
    const magnets = new Set<HTMLElement>();
    const offset = (el: HTMLElement, prop: string) => parseFloat(el.style.getPropertyValue(prop)) || 0;
    const tick = () => {
      frame = 0;
      // Todas as leituras antes de qualquer escrita (sem layout forçado entre elementos).
      const spot = target?.closest<HTMLElement>("[data-spotlight]");
      const spotRect = spot?.getBoundingClientRect();
      const pulls = Array.from(document.querySelectorAll<HTMLElement>("[data-magnetic]"), (el) => {
        const r = el.getBoundingClientRect();
        // Centro sem o deslocamento atual: o botão não "foge" do cursor.
        const dx = x - (r.left + r.width / 2 - offset(el, "--mag-x"));
        const dy = y - (r.top + r.height / 2 - offset(el, "--mag-y"));
        const radius = Math.max(r.width, r.height) * MAG_RADIUS;
        return { el, dx, dy, radius, inside: Math.hypot(dx, dy) < radius };
      });
      if (spot && spotRect) {
        spot.style.setProperty("--mx", `${x - spotRect.left}px`);
        spot.style.setProperty("--my", `${y - spotRect.top}px`);
      }
      for (const { el, dx, dy, radius, inside } of pulls) {
        if (!inside) {
          if (magnets.has(el)) release(el);
          continue;
        }
        const k = MAG_MAX_PX / radius;
        el.style.setProperty("--mag-x", `${(dx * k).toFixed(2)}px`);
        el.style.setProperty("--mag-y", `${(dy * k).toFixed(2)}px`);
        el.dataset.magnet = "";
        magnets.add(el);
      }
    };
    const release = (el: HTMLElement) => {
      magnets.delete(el);
      delete el.dataset.magnet;
      el.style.removeProperty("--mag-x");
      el.style.removeProperty("--mag-y");
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      target = e.target as Element | null;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const onLeave = () => magnets.forEach(release);
    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    cleanups.push(() => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      onLeave();
    });
  }

  // Clique em [data-tec] (faixa de stack, S1): rola até Experiência e pede o filtro.
  const onClick = (e: MouseEvent) => {
    const el = (e.target as Element | null)?.closest?.<HTMLElement>("[data-tec]");
    const tec = el?.dataset.tec;
    if (!tec) return;
    document.getElementById(FILTER_TARGET_ID)?.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
    window.dispatchEvent(new CustomEvent(FILTER_EVENT, { detail: tec }));
  };
  document.addEventListener("click", onClick);
  cleanups.push(() => document.removeEventListener("click", onClick));

  return () => cleanups.forEach((fn) => fn());
}
