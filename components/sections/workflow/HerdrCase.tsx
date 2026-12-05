import { Check, X } from "lucide-react";
import { cx } from "@/components/ui/cx";
import type { HerdrCase as HerdrCaseText } from "@/content/site/types";
import type { Lang } from "@/lib/i18n/config";
import { RuleHeading } from "./ledger";

/**
 * V8 · Caso real do Herdr (Server Component, 0 JS). Mora DENTRO do modal "Como funciona o hh": o
 * <dialog> fechado não tem caixa, então nenhum texto à vista cresce e nenhuma imagem baixa antes de
 * abrir (loading="lazy" + display:none). Imagens com width/height (CLS 0), AVIF → WebP, geradas por
 * scripts/media/herdr-prints.mjs (prints redigidos e "antes") e herdr-depois.mjs ("depois").
 */

const DIR = "/media/herdr";

type Media = { name: string; widths: number[]; width: number; height: number };

/** Dimensões da maior variante (as outras mantêm a proporção). */
const PILOT: Media = { name: "rodada-01", widths: [822, 1240, 1644], width: 1644, height: 968 };
const CREW: Media = { name: "rodada-02-tripulacao", widths: [383], width: 383, height: 968 };

const shots = (lang: Lang) => ({
  before: { name: `antes-${lang}-1440`, widths: [720, 1440], width: 1440, height: 900 },
  after: { name: `depois-${lang}-1440`, widths: [720, 1440], width: 1440, height: 900 },
  beforeMobile: { name: `antes-${lang}-390`, widths: [390], width: 390, height: 844 },
  afterMobile: { name: `depois-${lang}-390`, widths: [390], width: 390, height: 844 },
});

const srcSet = (m: Media, ext: "avif" | "webp") => m.widths.map((w) => `${DIR}/${m.name}-${w}.${ext} ${w}w`).join(", ");
const largest = (m: Media) => `${DIR}/${m.name}-${m.widths[m.widths.length - 1]}.webp`;

function Shot({ media, alt, sizes, className }: { media: Media; alt: string; sizes: string; className?: string }) {
  return (
    <picture className={cx("block overflow-hidden rounded-control border border-linha-700 bg-rio-950", className)}>
      <source type="image/avif" srcSet={srcSet(media, "avif")} sizes={sizes} />
      <img
        src={`${DIR}/${media.name}-${media.widths[0]}.webp`}
        srcSet={srcSet(media, "webp")}
        sizes={sizes}
        width={media.width}
        height={media.height}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="block h-auto w-full"
      />
    </picture>
  );
}

/** Link para o print em tamanho real (o texto do terminal fica pequeno na largura do modal). */
function FullSize({ media, label, context }: { media: Media; label: string; context: string }) {
  return (
    <a
      href={largest(media)}
      target="_blank"
      rel="noopener"
      className="inline-flex min-h-11 items-center text-sm text-papel-300 underline decoration-linha-700 underline-offset-4 transition-colors duration-(--duration-ui) hover:text-papel-50 hover:decoration-papel-300"
    >
      {label}
      <span className="sr-only"> {context}</span>
    </a>
  );
}

export function HerdrCase({ text, lang, newTabLabel }: { text: HerdrCaseText; lang: Lang; newTabLabel: string }) {
  const { flow, shots: shotText, review, beforeAfter: ba } = text;
  const m = shots(lang);
  // Coluna do modal: min(92vw, 44rem) menos o padding; o print 01 ocupa ~81% dela no sm+.
  const pilotSizes = "(min-width: 640px) 33rem, 92vw";
  const halfSizes = "(min-width: 640px) 20rem, 92vw";

  return (
    <section aria-labelledby="fluxo-caso-titulo" className="mt-12">
      <RuleHeading id="fluxo-caso-titulo" as="h4">
        {text.title}
      </RuleHeading>
      <p className="measure mt-3 text-base text-papel-300">{text.lead}</p>

      {/* 1. O fluxo: sequência real, por isso numerada (ol). */}
      <h5 className="mt-8 font-semibold text-papel-50">{flow.title}</h5>
      <ol className="mt-3 border-l border-linha-700">
        {flow.steps.map((s, i) => (
          <li key={s} className="relative flex gap-3 py-1.5 pl-5 text-papel-300">
            <span aria-hidden="true" className="absolute top-3.5 -left-[3px] size-1.5 rounded-full bg-barro-400" />
            <span className="w-4 shrink-0 text-papel-400 tabular-nums">{i + 1}</span>
            <span>{s}</span>
          </li>
        ))}
      </ol>

      <p className="mt-6 text-sm text-papel-300">{flow.lanesTitle}</p>
      {/* Bordas internas por -mt/-ml 1px: a célula vazia do fim (7 em 2 ou 4 colunas) não vira bloco. */}
      <ul className="mt-2 grid grid-cols-2 overflow-hidden rounded-control border border-linha-700 bg-rio-900 sm:grid-cols-4">
        {flow.lanes.map((l) => (
          <li key={l.id} className="-mt-px -ml-px border-t border-l border-linha-700 px-3 py-2">
            <p className="text-papel-50">
              <span className="text-papel-400">{l.id}</span> {l.name}
            </p>
            <p className="text-sm text-papel-300 tabular-nums">{flow.roundsLabel.replace("{n}", String(l.rounds))}</p>
          </li>
        ))}
      </ul>

      {/* Os 2 prints na mesma altura (os dois recortes têm 968 px): colunas na proporção da largura. */}
      <div className="mt-6 grid gap-4 sm:grid-cols-[1644fr_383fr] sm:items-start">
        <figure className="min-w-0">
          <Shot media={PILOT} alt={shotText.pilot.alt} sizes={pilotSizes} />
          <figcaption className="mt-2 text-sm text-papel-300">{shotText.pilot.caption}</figcaption>
          <FullSize media={PILOT} label={shotText.openFull} context={newTabLabel} />
        </figure>
        <figure className="min-w-0 max-w-48 sm:max-w-none">
          <Shot media={CREW} alt={shotText.crew.alt} sizes="(min-width: 640px) 8rem, 12rem" />
          <figcaption className="mt-2 text-sm text-papel-300">{shotText.crew.caption}</figcaption>
        </figure>
      </div>

      {/* 2. A revisão que reprovou: 3 rodadas em ordem. */}
      <h5 className="mt-10 font-semibold text-papel-50">{review.title}</h5>
      <p className="measure mt-2 text-papel-300">{review.lead}</p>
      <ol className="mt-3 border-b border-linha-700">
        {review.rounds.map((r) => (
          <li key={r.label} className="border-t border-linha-700 py-3 sm:grid sm:grid-cols-[11.5rem_minmax(0,1fr)] sm:gap-x-6">
            <p className="flex items-center gap-2 font-medium whitespace-nowrap text-papel-50">
              {r.approved ? (
                <Check aria-hidden="true" strokeWidth={2} className="size-4 shrink-0 text-varzea-300" />
              ) : (
                <X aria-hidden="true" strokeWidth={2} className="size-4 shrink-0 text-alerta-300" />
              )}
              <span>
                {r.label}
                <span className={cx("ml-2 text-sm", r.approved ? "text-varzea-300" : "text-alerta-300")}>{r.verdict}</span>
              </span>
            </p>
            <p className="mt-1 text-papel-300 sm:mt-0">{r.text}</p>
          </li>
        ))}
      </ol>

      {/* 3. Antes e depois: 1440 lado a lado (sm+), 390 sempre lado a lado. */}
      <h5 className="mt-10 font-semibold text-papel-50">{ba.title}</h5>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <figure className="min-w-0">
          <Shot media={m.before} alt={ba.desktop.before} sizes={halfSizes} />
          <figcaption className="mt-2 text-sm text-papel-300">{ba.before}</figcaption>
        </figure>
        <figure className="min-w-0">
          <Shot media={m.after} alt={ba.desktop.after} sizes={halfSizes} />
          <figcaption className="mt-2 text-sm text-papel-300">{ba.after}</figcaption>
        </figure>
      </div>
      <div className="mt-4 grid max-w-80 grid-cols-2 gap-4">
        <figure className="min-w-0">
          <Shot media={m.beforeMobile} alt={ba.mobile.before} sizes="9rem" />
          <figcaption className="mt-2 text-sm text-papel-300">{ba.before}</figcaption>
        </figure>
        <figure className="min-w-0">
          <Shot media={m.afterMobile} alt={ba.mobile.after} sizes="9rem" />
          <figcaption className="mt-2 text-sm text-papel-300">{ba.after}</figcaption>
        </figure>
      </div>
    </section>
  );
}
