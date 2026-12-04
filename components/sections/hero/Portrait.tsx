import { preload } from "react-dom";

/**
 * Retrato do hero (direcao-v2.md §2.2–2.7; rodada 2: figura grande). Recorte da V2b, feito do
 * original 2268×4032: cabeça à canela (1140×2556) a partir de 768px e até a cintura (1140×1650)
 * abaixo disso, por direção de arte no <picture>. Larguras 380/760/1140 (o navegador escolhe pela
 * largura de exibição × DPR; a de 1140 é a 2× de 570 CSS px).
 *
 * O tamanho vem só do CSS (.hero-figure em globals.css: --fig-h + aspect-ratio do recorte), então
 * o espaço está reservado antes de a imagem chegar (CLS 0). A figura é o maior elemento da 1ª dobra
 * (o LCP): sem lazy, fetchpriority alto e um preload por breakpoint, só do recorte que aquele
 * breakpoint usa, em AVIF (quem não lê AVIF ignora o preload e cai no WebP do <picture>).
 * A moldura corta embaixo, no fio, para a figura subir do chão (H1′); a cortina (H3′) fica atrás.
 */

const DIR = "/media/hero";
type Cut = "full" | "waist";
const set = (cut: Cut, ext: "avif" | "webp") =>
  [380, 760, 1140].map((w) => `${DIR}/figure-${cut}-${w}.${ext} ${w}w`).join(", ");

const MOBILE = "(max-width: 767px)";
/**
 * Largura de exibição por breakpoint: a mesma conta de --fig-h em globals.css (bloco V4), com
 * largura = altura × 380/852 (0,446). Mudar lá → mudar aqui, senão o navegador baixa o tamanho errado.
 */
const SIZES_WAIST = "min(64vw, 276px)";
const SIZES_FULL = [
  "(max-width: 1023px) min(max(352px, 100vh - 248px) * 0.446, 288px)",
  "(max-width: 1279px) min(max(352px, 100vh - 208px) * 0.446, 352px)",
  "(min-width: 1360px) and (min-height: 896px) min((100vh - 128px) * 0.446, 343px)",
  "(min-height: 960px) min((100vh - 128px) * 0.446, 343px)",
  "min(max(352px, 100vh - 208px) * 0.446, 416px)",
].join(", ");

export default function Portrait({ alt }: { alt: string }) {
  preload(`${DIR}/figure-waist-760.avif`, {
    as: "image",
    type: "image/avif",
    media: MOBILE,
    imageSrcSet: set("waist", "avif"),
    imageSizes: SIZES_WAIST,
    fetchPriority: "high",
  });
  preload(`${DIR}/figure-full-760.avif`, {
    as: "image",
    type: "image/avif",
    media: "(min-width: 768px)",
    imageSrcSet: set("full", "avif"),
    imageSizes: SIZES_FULL,
    fetchPriority: "high",
  });

  return (
    <div className="hero-portrait">
      {/* H3′ · cortina das águas: 14 faixas, blur estático, anda só por transform. */}
      <span aria-hidden="true" className="hero-curtain" data-loop="">
        <span className="hero-curtain__band" />
      </span>
      <div className="hero-figure">
        <picture>
          <source media={MOBILE} type="image/avif" srcSet={set("waist", "avif")} sizes={SIZES_WAIST} />
          <source media={MOBILE} type="image/webp" srcSet={set("waist", "webp")} sizes={SIZES_WAIST} />
          <source type="image/avif" srcSet={set("full", "avif")} sizes={SIZES_FULL} />
          <img
            src={`${DIR}/figure-full-760.webp`}
            srcSet={set("full", "webp")}
            sizes={SIZES_FULL}
            alt={alt}
            width={1140}
            height={2556}
            decoding="async"
            fetchPriority="high"
            className="hero-figure__img"
          />
        </picture>
      </div>
    </div>
  );
}
