import type { ArquivioDemoData } from "@/content/demos/arquivio/types";
import type { Lang } from "@/lib/i18n/config";
import { mediaUrl } from "@/lib/media";
import { arquivio } from "@/lib/media-hashes";

/** Larguras exportadas por scripts/media/arquivio-shot.mjs (public/media/arquivio/exemplo-{lang}-{w}.{avif,webp}). */
export const POSTER_WIDTHS = [800, 1600] as const;
/** Proporção da janela da demo e da imagem (16:10). */
export const POSTER_SIZE = { width: 1600, height: 1000 } as const;

const src = (lang: Lang, w: number, ext: "avif" | "webp") => mediaUrl(arquivio, `/media/arquivio/exemplo-${lang}-${w}.${ext}`);
const srcSet = (lang: Lang, ext: "avif" | "webp") => POSTER_WIDTHS.map((w) => `${src(lang, w, ext)} ${w}w`).join(", ");

/**
 * Imagem de exemplo (direcao-v2 §4.4): o print da cópia adaptada (Conversa respondida + leitor no
 * trecho), em AVIF com WebP de reserva. É o pôster da demo, o fallback sem JS e o fundo do erro.
 * `sizes`: a janela vai até 60rem (max-w-demo).
 */
export function ArquivioPoster({ lang, alt, sizes = "(min-width: 64rem) 60rem, 100vw", className }: { lang: Lang; alt: string; sizes?: string; className?: string }) {
  return (
    <picture>
      <source type="image/avif" srcSet={srcSet(lang, "avif")} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(lang, "webp")} sizes={sizes} />
      <img src={src(lang, 1600, "webp")} alt={alt} width={POSTER_SIZE.width} height={POSTER_SIZE.height} loading="lazy" decoding="async" className={className} />
    </picture>
  );
}

/** Legenda do que a demo mostra (2 frases), visível em todos os estados. */
export function ArquivioCaption({ data }: { data: ArquivioDemoData }) {
  return (
    <div className="max-w-column space-y-2 text-sm text-papel-300">
      {data.fallback.sentences.map((s) => (
        <p key={s}>{s}</p>
      ))}
    </div>
  );
}
