/**
 * M0 · runtime de movimento (direcao-motion.md §(b) "Base compartilhada"). Sem framer-motion, sem
 * listener de scroll: dois IntersectionObserver (reveal 1× de [data-reveal] e contagem 1× de
 * [data-count], X3; pausa de [data-loop]
 * fora da tela), um pointermove delegado (rAF) para [data-spotlight]/[data-magnetic], um clique
 * delegado em [data-tec], o relógio de [data-clock] (H4) e o fim da coreografia do hero (H2).
 * Iniciado pelo ShellEffects; devolve a função de limpeza.
 *
 * O estado "escondido antes do reveal" só existe sob html[data-motion="on"], que o script do
 * <head> põe sem reduced-motion (MOTION_HEAD_SCRIPT). O runtime só marca data-motion-ready
 * depois de o IO estar de pé; sem IntersectionObserver (ou se ele falhar) tira data-motion e
 * tudo aparece. Se o runtime nem subir em 4s, o próprio script do <head> faz o mesmo.
 */

/**
 * Evento que a faixa de stack (S1, hero/StackStrip) dispara via clique em [data-tec]; o Ledger de
 * Experiência (experience/Ledger.tsx) escuta e aplica o filtro daquela tecnologia.
 */
export const FILTER_EVENT = "pa:filter";
/** Evento da citação da caixa de pergunta (hero/cite.ts: ASK_CITE_EVENT), repetido aqui sem import. */
const CITE_EVENT = "pa:ask-cite";
/** X3: duração da contagem (espelha --duration-count). */
const COUNT_MS = 1200;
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

  // Dois IOs, sem listener de scroll. M1 revela [data-reveal] 1× ao entrar (limiar 0,15, faixa de
  // baixo de -10%). [data-loop] (halo H3, faixa S1, caixa H5) ganha data-offscreen só quando sai
  // da tela de todo (limiar 0, sem margem): com o limiar do reveal, a faixa no rodapé da 1ª dobra
  // a 1440 contaria como fora e ficaria parada. Sem data-motion (RM, failsafe) nada está escondido
  // nem em loop: não observa.
  if (root.dataset.motion === "on") {
    try {
      const counts = new Map<Element, () => void>();
      const reveal = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            if (e.target.hasAttribute("data-count")) {
              // X3 dentro de painel recolhido (altura 0, overflow oculto): a interseção vem vazia.
              if (e.intersectionRatio <= 0) continue;
              const finish = countUp(e.target as HTMLElement, root.lang, () => counts.delete(e.target));
              // countUp pode terminar na hora (sem número): aí não guarda a entrada.
              if (!e.target.hasAttribute("data-counted")) counts.set(e.target, finish);
            } else if (!e.target.hasAttribute("data-revealed")) {
              // Entrada já enfileirada não sobrescreve um data-revealed="cite" posto antes.
              e.target.setAttribute("data-revealed", "");
            }
            reveal.unobserve(e.target);
          }
        },
        { threshold: 0.15, rootMargin: "0px 0px -10% 0px" },
      );
      const loops = new IntersectionObserver((entries) => {
        for (const e of entries) e.target.toggleAttribute("data-offscreen", !e.isIntersecting);
      });
      document
        .querySelectorAll("[data-reveal]:not([data-revealed]), [data-count]:not([data-counted])")
        .forEach((el) => reveal.observe(el));
      document.querySelectorAll("[data-loop]").forEach((el) => loops.observe(el));

      // Citação da caixa de pergunta: o título citado chega já no estado final (data-revealed="cite",
      // sem animação), para o sublinhado ocre de cite.ts não se desenhar sobre um texto ainda
      // subindo da máscara (direcao-motion.md, Riscos). Mesmo alvo que cite.ts escolhe.
      const onCite = (e: Event) => {
        const id = (e as CustomEvent<{ id?: string }>).detail?.id;
        const target = id ? document.getElementById(id) : null;
        if (!target) return;
        const heading = target.matches("h1, h2, h3, h4") ? target : (target.querySelector("h2, h3, h4") ?? target);
        const el = heading.closest("[data-reveal]") ?? heading.querySelector("[data-reveal]");
        if (!el || el.hasAttribute("data-revealed")) return;
        el.setAttribute("data-revealed", "cite");
        reveal.unobserve(el);
      };
      window.addEventListener(CITE_EVENT, onCite);
      cleanups.push(() => {
        window.removeEventListener(CITE_EVENT, onCite);
        reveal.disconnect();
        loops.disconnect();
        // StrictMode/desmontagem no meio de uma contagem: vai ao valor final.
        counts.forEach((finish) => finish());
      });
    } catch {
      // Sem IntersectionObserver: nada pode ficar esperando um reveal que não vem.
      delete root.dataset.motion;
    }
  }
  root.dataset.motionReady = "";
  cleanups.push(() => delete root.dataset.motionReady);

  // H2: o 1º foco ou toque no hero encerra a coreografia (tudo vai ao estado final, e não volta a
  // animar quando o foco sai). data-done é pegajoso; a CSS só o lê sob data-motion.
  const hero = document.querySelector<HTMLElement>("[data-hero]");
  if (hero && !hero.hasAttribute("data-done")) {
    const unlisten = () => {
      hero.removeEventListener("focusin", done);
      hero.removeEventListener("pointerdown", done);
    };
    const done = () => {
      hero.setAttribute("data-done", "");
      unlisten();
    };
    hero.addEventListener("focusin", done);
    hero.addEventListener("pointerdown", done);
    if (hero.contains(document.activeElement)) done();
    // O cleanup só tira os listeners: em StrictMode (mount → cleanup → mount) a H2 ainda toca.
    cleanups.push(unlisten);
  }

  // H4: hora local de [data-clock="<fuso>"], no idioma da página, atualizada no minuto cheio.
  const clocks = document.querySelectorAll<HTMLElement>("[data-clock]");
  if (clocks.length) {
    let timer = 0;
    const tick = () => {
      const now = new Date();
      clocks.forEach((el) => {
        try {
          const fmt = new Intl.DateTimeFormat(root.lang || undefined, {
            timeZone: el.dataset.clock,
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23", // 24h também em EN (decisão do usuário, pendencias-e12.md)
          });
          el.textContent = `· ${fmt.format(now)}`;
        } catch {
          /* fuso desconhecido: fica o texto do server */
        }
      });
      timer = window.setTimeout(tick, 60_000 - (now.getTime() % 60_000) + 50);
    };
    tick();
    cleanups.push(() => window.clearTimeout(timer));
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
    // <a href="#experiencia" data-tec> é o fallback sem JS; com JS, a rolagem é daqui.
    e.preventDefault();
    document.getElementById(FILTER_TARGET_ID)?.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
    window.dispatchEvent(new CustomEvent(FILTER_EVENT, { detail: tec }));
  };
  document.addEventListener("click", onClick);
  cleanups.push(() => document.removeEventListener("click", onClick));

  return () => cleanups.forEach((fn) => fn());
}

/**
 * X3 · contador ([GNK]): o número de [data-count] vai de 0 ao valor em COUNT_MS, out-expo, no
 * [data-count-num] de uma cópia aria-hidden sobreposta ao valor real (que fica no DOM, transparente, para
 * o leitor de tela e para reservar a largura final: sem salto de layout). Formata no idioma da
 * página (Intl), com as casas decimais e o agrupamento que o texto original usa; o último quadro
 * devolve exatamente o texto do servidor. Devolve a função que encerra no valor final.
 */
function countUp(el: HTMLElement, lang: string, onEnd: () => void): () => void {
  const out = el.querySelector<HTMLElement>("[data-count-num]");
  const to = Number(el.dataset.count);
  const final = out?.textContent ?? "";
  let frame = 0;
  const finish = () => {
    cancelAnimationFrame(frame);
    if (out) out.textContent = final;
    el.removeAttribute("data-counting");
    el.setAttribute("data-counted", "");
    onEnd();
  };
  if (!out || !Number.isFinite(to)) {
    finish();
    return finish;
  }
  const dec = Number(el.dataset.countDec) || 0;
  let fmt: Intl.NumberFormat;
  try {
    fmt = new Intl.NumberFormat(lang || undefined, {
      minimumFractionDigits: dec,
      maximumFractionDigits: dec,
      useGrouping: el.hasAttribute("data-count-group"),
    });
  } catch {
    finish();
    return finish;
  }
  const t0 = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - t0) / COUNT_MS);
    if (t >= 1) return finish();
    out.textContent = fmt.format(to * (1 - Math.pow(2, -10 * t)));
    frame = requestAnimationFrame(step);
  };
  out.textContent = fmt.format(0);
  el.setAttribute("data-counting", "");
  frame = requestAnimationFrame(step);
  return finish;
}
