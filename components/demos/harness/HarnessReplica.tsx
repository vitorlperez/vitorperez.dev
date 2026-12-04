import { DEFAULT_LANE } from "@/content/demos/harness/events";
import { copy as en } from "@/content/demos/harness/en";
import { copy as pt } from "@/content/demos/harness/pt";
import type { Lang } from "@/lib/i18n/config";
import { HarnessView } from "./HarnessView";

const COPY = { pt, en } as const;

/**
 * "Print" da janela no estado padrão (E4), renderizado no servidor (sem "use client": registro e
 * textos não vão ao bundle). Fallback sem JS, placeholder enquanto o chunk baixa (mesmo markup →
 * mesma altura da demo) e fundo do estado de erro.
 */
export function HarnessReplica({ lang, title }: { lang: Lang; title: string }) {
  return (
    <HarnessView copy={COPY[lang]} title={title} lane={DEFAULT_LANE} active={-1} playing={false} animate={false} announce="" idBase={`harness-replica-${lang}`} />
  );
}

/** Duas frases do que a demo é, visíveis em todos os estados (abaixo da janela). */
export function HarnessCaption({ lang }: { lang: Lang }) {
  return (
    <div className="max-w-[68ch] space-y-1 text-sm text-pretty text-papel-300">
      {COPY[lang].ui.caption.map((c) => (
        <p key={c}>{c}</p>
      ))}
    </div>
  );
}
