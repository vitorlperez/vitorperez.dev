/**
 * Retrato do hero (direcao-v2.md §2.2–2.7). Foto 06 recortada pela V2 (plano B1, em cor):
 * cabeça à canela (380×852) a partir de 768px e até a cintura (380×550) abaixo disso, por
 * direção de arte no <picture>. Os dois arquivos têm 1× e 2× de 190 CSS px de largura.
 *
 * O tamanho vem só do CSS (.hero-figure: altura por breakpoint + aspect-ratio do recorte), então
 * o espaço está reservado antes de a imagem chegar (CLS 0). Sem lazy e com fetchpriority alto:
 * está na 1ª dobra. A moldura (.hero-figure) corta embaixo, no fio, para a figura subir do chão
 * (H1′); a cortina (H3′) fica atrás, na mesma coluna.
 */

const DIR = "/media/hero";
const set = (cut: "full" | "waist", ext: "avif" | "webp") =>
  `${DIR}/figure-${cut}-190.${ext} 190w, ${DIR}/figure-${cut}-380.${ext} 380w`;

/** Largura de exibição por breakpoint (§2.6): 190 / 160 (md) / 178 (lg) / 190 (xl). */
const SIZES = "(max-width: 767px) 190px, (max-width: 1023px) 161px, (max-width: 1279px) 179px, 190px";
const MOBILE = "(max-width: 767px)";

export default function Portrait({ alt }: { alt: string }) {
  return (
    <div className="hero-portrait">
      {/* H3′ · cortina das águas: 14 faixas, blur estático, anda só por transform. */}
      <span aria-hidden="true" className="hero-curtain" data-loop="">
        <span className="hero-curtain__band" />
      </span>
      <div className="hero-figure">
        <picture>
          <source media={MOBILE} type="image/avif" srcSet={set("waist", "avif")} sizes={SIZES} />
          <source media={MOBILE} type="image/webp" srcSet={set("waist", "webp")} sizes={SIZES} />
          <source type="image/avif" srcSet={set("full", "avif")} sizes={SIZES} />
          <img
            src={`${DIR}/figure-full-380.webp`}
            srcSet={set("full", "webp")}
            sizes={SIZES}
            alt={alt}
            width={380}
            height={852}
            decoding="async"
            fetchPriority="high"
            className="hero-figure__img"
          />
        </picture>
      </div>
    </div>
  );
}
