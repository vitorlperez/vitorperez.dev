import { Check, X } from "lucide-react";
import { cx } from "@/components/ui/cx";
import type { HerdrCase as HerdrCaseText } from "@/content/site/types";
import type { Lang } from "@/lib/i18n/config";
import { mediaUrl } from "@/lib/media";
import { herdr } from "@/lib/media-hashes";

/**
 * V8 · Caso real do Herdr (Server Component, 0 JS). Mora DENTRO do modal "Como funciona o hh": o
 * <dialog> fechado não tem caixa, então nenhum texto à vista cresce e nenhuma imagem baixa antes de
 * abrir (loading="lazy" + display:none). Imagens com width/height (CLS 0), AVIF → WebP, geradas por
 * scripts/media/herdr-prints.mjs (prints redigidos e "antes") e herdr-depois.mjs ("depois").
 */

const DIR = "/media/herdr";
/** URL com ?v=<hash do conteúdo> (lib/media.ts). */
const file = (m: Media, w: number | undefined, ext: "avif" | "webp") => mediaUrl(herdr, `${DIR}/${m.name}-${w}.${ext}`);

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

const srcSet = (m: Media, ext: "avif" | "webp") => m.widths.map((w) => `${file(m, w, ext)} ${w}w`).join(", ");
const largest = (m: Media) => file(m, m.widths[m.widths.length - 1], "webp");

function Shot({ media, alt, sizes, className }: { media: Media; alt: string; sizes: string; className?: string }) {
  return (
    <picture className={cx("block overflow-hidden rounded-control border border-linha-700 bg-rio-950", className)}>
      <source type="image/avif" srcSet={srcSet(media, "avif")} sizes={sizes} />
      <img
        src={file(media, media.widths[0], "webp")}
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
  // Coluna do modal: min(92vw, 44rem) menos o padding (41rem no desktop); o print 01 ocupa a coluna.
  const pilotSizes = "(min-width: 768px) 41rem, 92vw";
  const rejected = (n: number) =>
    (n === 0 ? flow.rejectedLabel.zero : n === 1 ? flow.rejectedLabel.one : flow.rejectedLabel.other).replace("{n}", String(n));
  const halfSizes = "(min-width: 640px) 20rem, 92vw";

  return (
    <section aria-labelledby="fluxo-caso-titulo" className="mt-12">
      {/* Como o RuleHeading, mas o título quebra e o fio encolhe (em 320 o fio passava da borda do modal). */}
      <h4
        id="fluxo-caso-titulo"
        className="flex items-center gap-4 text-md font-semibold tracking-tight text-papel-50 [font-stretch:92%]"
      >
        <span className="min-w-0">{text.title}</span>
        <span aria-hidden="true" className="h-px min-w-6 flex-1 bg-linha-700" />
      </h4>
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
            <p className="text-sm text-papel-300 tabular-nums">{rejected(l.rejected)}</p>
          </li>
        ))}
      </ul>

      {/* Print 01 na coluna inteira; a tripulação (estreita e alta) ao lado da própria legenda. */}
      <figure className="mt-6 min-w-0">
        <Shot media={PILOT} alt={shotText.pilot.alt} sizes={pilotSizes} />
        <figcaption className="mt-2 text-sm text-papel-300">{shotText.pilot.caption}</figcaption>
        <FullSize media={PILOT} label={shotText.openFull} context={`(${shotText.pilot.name}) ${newTabLabel}`} />
      </figure>
      <figure className="mt-4 flex min-w-0 items-start gap-4">
        <Shot media={CREW} alt={shotText.crew.alt} sizes="9rem" className="w-32 shrink-0 sm:w-36" />
        <figcaption className="min-w-0 text-sm text-papel-300">
          <p>{shotText.crew.caption}</p>
          <FullSize media={CREW} label={shotText.openFull} context={`(${shotText.crew.name}) ${newTabLabel}`} />
        </figcaption>
      </figure>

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
