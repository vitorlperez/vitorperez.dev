import { cx } from "@/components/ui/cx";
import type { HerdrPrintText } from "@/content/site/types";
import { mediaUrl } from "@/lib/media";
import { herdr_case } from "@/lib/media-hashes";

/**
 * Os 4 prints recortados do case (public/media/herdr-case, esteira C; hashes em lib/media-hashes.ts,
 * chave herdr_case). Server Component, 0 JS: <picture> AVIF → WebP com os 2 tamanhos no srcset,
 * width/height da maior variante (CLS 0) e loading="lazy" (todos ficam abaixo da dobra).
 */
export type PrintId = "conversa" | "esteira" | "esteiraPlano" | "visualizador";

type Media = { name: string; widths: [number, number]; width: number; height: number };

/** Dimensões reais da maior variante (a menor mantém a proporção). */
const MEDIA: Record<PrintId, Media> = {
  conversa: { name: "conversa-limpa", widths: [640, 1002], width: 1002, height: 962 },
  esteira: { name: "esteira-carregada", widths: [480, 751], width: 751, height: 1727 },
  esteiraPlano: { name: "esteira-plano", widths: [480, 751], width: 751, height: 1727 },
  visualizador: { name: "visualizador-mermaid", widths: [640, 900], width: 900, height: 658 },
};

const url = (m: Media, w: number, ext: "avif" | "webp") => mediaUrl(herdr_case, `/media/herdr-case/${m.name}-${w}.${ext}`);
const srcSet = (m: Media, ext: "avif" | "webp") => m.widths.map((w) => `${url(m, w, ext)} ${w}w`).join(", ");

export function Print({ id, text, sizes, className }: { id: PrintId; text: HerdrPrintText; sizes: string; className?: string }) {
  const m = MEDIA[id];
  return (
    <figure className={cx("min-w-0", className)}>
      <picture className="block overflow-hidden rounded-control border border-linha-700 bg-rio-950">
        <source type="image/avif" srcSet={srcSet(m, "avif")} sizes={sizes} />
        <img
          src={url(m, m.widths[0], "webp")}
          srcSet={srcSet(m, "webp")}
          sizes={sizes}
          width={m.width}
          height={m.height}
          alt={text.alt}
          loading="lazy"
          decoding="async"
          className="block h-auto w-full"
        />
      </picture>
      <figcaption className="mt-2 text-sm text-papel-300">{text.caption}</figcaption>
    </figure>
  );
}
