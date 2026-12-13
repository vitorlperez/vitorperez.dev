import { Check, X } from "lucide-react";
import { cx } from "@/components/ui/cx";
import type { HerdrCase as HerdrCaseText } from "@/content/site/types";
import type { Lang } from "@/lib/i18n/config";
import { mediaUrl } from "@/lib/media";
import { herdr } from "@/lib/media-hashes";

/**
 * "Na prática: este site" (#fluxo-caso, bloco 9 da direcao-v5-case-herdr.md; antes na home, v3 §3).
 * Server Component, 0 JS. O título e a <section id> vêm do Block da página; aqui só o corpo. Os prints baixam com loading="lazy" quando chegam perto da tela. Imagens com width/height
 * (CLS 0), AVIF → WebP, geradas por
 * scripts/media/herdr-prints.mjs (prints redigidos e "antes") e herdr-depois.mjs ("depois").
 */

const DIR = "/media/herdr";
/** URL com ?v=<hash do conteúdo> (lib/media.ts). */
const file = (m: Media, w: number | undefined, ext: "avif" | "webp") => mediaUrl(herdr, `${DIR}/${m.name}-${w}.${ext}`);

type Media = { name: string; widths: number[]; width: number; height: number };

/** Dimensões da maior variante (as outras mantêm a proporção). */
const PILOT: Media = { name: "rodada-01", widths: [822, 1240, 1644], width: 1644, height: 968 };
/** Âncora do print das 15h16 (piloto + tripulação), citada pelo bloco "O que construí". */
export const PILOT_ANCHOR = "print-15h16";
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

/** Link para o print em tamanho real (o texto do terminal fica pequeno na largura da coluna). */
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

/** Só os campos do corpo (o título fica no Block). */
type CaseText = Pick<HerdrCaseText, "lead" | "shots" | "review" | "beforeAfter">;

export function HerdrCase({ text, lang, newTabLabel }: { text: CaseText; lang: Lang; newTabLabel: string }) {
  const { shots: shotText, review, beforeAfter: ba } = text;
  const m = shots(lang);
  // Coluna da página (44rem); o print 01 ocupa a coluna inteira, os "antes/depois" metade.
  const pilotSizes = "(min-width: 768px) 44rem, 92vw";
  const halfSizes = "(min-width: 640px) 22rem, 92vw";

  return (
    <>
      <p className="measure mt-4 text-base text-papel-300">{text.lead}</p>

      {/* Print 01 na coluna inteira; a tripulação (estreita e alta) ao lado da própria legenda. */}
      {/* id: destino do link "coluna de tripulação" do bloco "O que construí" (c.5). */}
      <figure id={PILOT_ANCHOR} className="mt-6 min-w-0 scroll-mt-6 lg:scroll-mt-20">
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

      {/* A revisão que reprovou: 3 rodadas em ordem. */}
      <h3 className="mt-10 font-semibold text-papel-50">{review.title}</h3>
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

      {/* Antes e depois: 1440 lado a lado (sm+), 390 sempre lado a lado. */}
      <h3 className="mt-10 font-semibold text-papel-50">{ba.title}</h3>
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
    </>
  );
}
