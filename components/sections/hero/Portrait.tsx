import { preload } from "react-dom";
import { mediaUrl } from "@/lib/media";
import { hero } from "@/lib/media-hashes";

/**
 * Retrato do hero (direcao-v2.md §2.2–2.7; r2: figura grande; r3: busto). Recorte da V2b, feito do
 * original 2268×4032. Desde a r3 (decisão do usuário) é o recorte da cintura para cima
 * (figure-waist, 1140×1890 desde o retoque da V2b) em todos os tamanhos, na escala do [GNK]. A
 * moldura é 1140/1650: o cover corta só a folga acima do cabelo (globals.css, .hero-figure__img).
 *
 * Arquivos por faixa (o navegador escolhe pela largura de exibição × DPR):
 * - < 768: 380/760. A largura máxima é 276px, e 760 já é ≥ 2,75× disso. O 1140 fica fora para um
 *   iPhone de 402–430px a 3× não baixar 85 KB (revisão de código r2, aviso 1).
 * - ≥ 768: 380/760/1140. O busto chega a 575 CSS px de largura (1440×900: 528), e a 2× isso pede
 *   o 1140.
 *
 * O tamanho vem só do CSS (.hero-figure em globals.css: --fig-h + aspect-ratio do recorte), então
 * o espaço está reservado antes de a imagem chegar (CLS 0). A figura é o maior elemento da 1ª dobra
 * (o LCP): sem lazy, fetchpriority alto e um preload por faixa, com o mesmo srcset/sizes do
 * <source> daquela faixa, em AVIF (quem não lê AVIF ignora o preload e cai no WebP do <picture>).
 * A moldura corta embaixo (o fade da base some antes do corte) para a figura subir (H1′); a
 * cortina (H3′) fica atrás.
 */

const DIR = "/media/hero";
/** URL com ?v=<hash do conteúdo> (lib/media.ts): a foto já foi trocada mantendo o nome. */
const file = (w: number, ext: "avif" | "webp") => mediaUrl(hero, `${DIR}/figure-waist-${w}.${ext}`);
const set = (widths: number[], ext: "avif" | "webp") => widths.map((w) => `${file(w, ext)} ${w}w`).join(", ");
const MOBILE_W = [380, 760];
const DESKTOP_W = [380, 760, 1140];

const MOBILE = "(max-width: 767px)";
/**
 * Largura de exibição por faixa: a mesma conta de --fig-h em globals.css (bloco V4), com
 * largura = altura × 1140/1650 (0,6909) e sangria = max(100vw − 1296px, 64px) a partir de 1024.
 * Mudar lá → mudar aqui, senão o navegador baixa o tamanho errado.
 */
const SIZES_MOBILE = "min(64vw, 276px)";
const SIZES_DESKTOP = [
  "(max-width: 1023px) min(max(352px, 100vh - 248px) * 0.6909, 288px)",
  "(max-width: 1279px) min(max(352px, 100vh - 208px) * 0.6909, 352px)",
  "(min-width: 1360px) and (min-height: 896px) min(575px, 384px + max(100vw - 1296px, 64px))",
  "min(max(352px, 100vh - 208px) * 0.6909, 352px + max(100vw - 1296px, 64px))",
].join(", ");

export default function Portrait({ alt }: { alt: string }) {
  preload(file(760, "avif"), {
    as: "image",
    type: "image/avif",
    media: MOBILE,
    imageSrcSet: set(MOBILE_W, "avif"),
    imageSizes: SIZES_MOBILE,
    fetchPriority: "high",
  });
  // href = 760, não 1140 (V13). Com imageSrcSet o React 19 não escreve o href no <link> (conferido no
  // out/pt.html), então nenhum navegador baixa por ele; o valor só precisa ser coerente. 760 é o src
  // do <img> e a escolha do srcset num desktop a 1× (1440×900: ~528 CSS px); 1140 sugeria o contrário.
  preload(file(760, "avif"), {
    as: "image",
    type: "image/avif",
    media: "(min-width: 768px)",
    imageSrcSet: set(DESKTOP_W, "avif"),
    imageSizes: SIZES_DESKTOP,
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
          <source media={MOBILE} type="image/avif" srcSet={set(MOBILE_W, "avif")} sizes={SIZES_MOBILE} />
          <source media={MOBILE} type="image/webp" srcSet={set(MOBILE_W, "webp")} sizes={SIZES_MOBILE} />
          <source type="image/avif" srcSet={set(DESKTOP_W, "avif")} sizes={SIZES_DESKTOP} />
          <img
            src={file(760, "webp")}
            srcSet={set(DESKTOP_W, "webp")}
            sizes={SIZES_DESKTOP}
            alt={alt}
            width={1140}
            height={1890}
            decoding="async"
            fetchPriority="high"
            className="hero-figure__img"
          />
        </picture>
      </div>
    </div>
  );
}
