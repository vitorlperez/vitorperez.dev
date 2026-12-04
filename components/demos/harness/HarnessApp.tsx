"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { DEFAULT_LANE } from "@/content/demos/harness/events";
import type { HarnessCopy, HarnessEvent, LaneId } from "@/content/demos/harness/types";
import { fill, LANES, laneEvents, laneRejected } from "./engine";
import { HarnessView } from "./HarnessView";

/** Um evento por passo do replay (§3). */
const STEP_MS = 700;
/** Largura do container @2xl (42rem): daí para cima a lista de esteiras é vertical. */
const WIDE_PX = 672;

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function speak(e: HarnessEvent, copy: HarnessCopy) {
  const { ui } = copy;
  if (e.kind === "commit") return `${e.type} ${e.hash}: ${copy.commitSubjects[e.hash] ?? ""}`;
  const reason = copy.reasons[e.source];
  return `${ui.review[e.review]} ${fill(ui.round, { round: e.round })}: ${ui.verdict[e.verdict]}${reason ? `. ${reason}` : ""}`;
}

export type HarnessAppProps = { copy: HarnessCopy; title: string };

/** Replay só de leitura do registro: estado + timer. O markup é o HarnessView (o mesmo da réplica). */
export default function HarnessApp({ copy, title }: HarnessAppProps) {
  const { ui } = copy;
  const idBase = useId();
  const [lane, setLane] = useState<LaneId>(DEFAULT_LANE);
  const [active, setActive] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [animate, setAnimate] = useState(false);
  /** Texto do aria-live + contador: cada anúncio alterna um espaço fixo no fim, então a mesma frase
   *  dita de novo (Reproduzir 2× em RM, Reiniciar já em E4) muda o conteúdo e a região fala outra vez. */
  const [live, setLive] = useState({ text: "", n: 0 });
  const setAnnounce = (text: string) => setLive((p) => ({ text, n: p.n + 1 }));
  const [vertical, setVertical] = useState(true);
  const timer = useRef<number | undefined>(undefined);
  const rootRef = useRef<HTMLDivElement>(null);
  const tabs = useRef<Partial<Record<LaneId, HTMLButtonElement | null>>>({});

  const clear = () => window.clearTimeout(timer.current);
  useEffect(() => clear, []);

  // aria-orientation acompanha o layout: vertical na coluna (container ≥ @2xl), horizontal na grade.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([entry]) => entry && setVertical(entry.contentRect.width >= WIDE_PX));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  function laneAnnounce(l: LaneId) {
    const r = laneRejected(l);
    const rejected = r === 0 ? ui.rejectedCount.zero : r === 1 ? ui.rejectedCount.one : fill(ui.rejectedCount.other, { n: r });
    return fill(ui.laneAnnounce, { lane: `${l.toUpperCase()} ${copy.lanes[l]}`, events: laneEvents(l).length, rejected });
  }

  function stop() {
    clear();
    setPlaying(false);
  }

  function select(l: LaneId) {
    stop();
    setActive(-1);
    if (l === lane) return;
    setLane(l);
    setAnimate(true);
    setAnnounce(laneAnnounce(l));
  }

  function step(evs: HarnessEvent[], i: number) {
    setActive(i);
    const last = i === evs.length - 1;
    const line = speak(evs[i]!, copy);
    setAnnounce(last ? `${line}. ${fill(ui.replayDone, { events: evs.length })}` : line);
    if (last) {
      setPlaying(false);
      return;
    }
    timer.current = window.setTimeout(() => step(evs, i + 1), STEP_MS);
  }

  function play() {
    if (playing) return stop();
    const evs = laneEvents(lane);
    clear();
    if (reducedMotion()) {
      // RM: trilha inteira de uma vez, último evento destacado, anúncio do fim.
      setActive(evs.length - 1);
      setAnnounce(fill(ui.replayDone, { events: evs.length }));
      return;
    }
    setPlaying(true);
    step(evs, 0);
  }

  function reset() {
    stop();
    setActive(-1);
    setLane(DEFAULT_LANE);
    setAnnounce(laneAnnounce(DEFAULT_LANE));
  }

  // Esc para o replay, onde quer que esteja o foco.
  useEffect(() => {
    if (!playing) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        clear();
        setPlaying(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [playing]);

  function tabKey(e: KeyboardEvent<HTMLButtonElement>) {
    const i = LANES.indexOf(lane);
    const n = LANES.length;
    const next: Record<string, number> = {
      ArrowDown: i + 1,
      ArrowRight: i + 1,
      ArrowUp: i - 1,
      ArrowLeft: i - 1,
      Home: 0,
      End: n - 1,
    };
    if (!(e.key in next)) return;
    e.preventDefault();
    const l = LANES[(next[e.key]! + n) % n]!;
    select(l);
    tabs.current[l]?.focus();
  }

  return (
    <HarnessView
      copy={copy}
      title={title}
      lane={lane}
      active={active}
      playing={playing}
      animate={animate}
      announce={live.n % 2 ? live.text : `${live.text}\u00a0`}
      vertical={vertical}
      idBase={idBase}
      rootRef={rootRef}
      handlers={{
        select,
        tabKey,
        play,
        reset,
        tabRef: (l) => (el) => {
          tabs.current[l] = el;
        },
      }}
    />
  );
}
