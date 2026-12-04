import type { CSSProperties, ReactNode } from "react";
import { cx } from "@/components/ui/cx";
import { BRANDS, compactAsset, widthAt, type BrandAsset, type BrandId } from "@/lib/brands";
import { FictionalBadge } from "./FictionalBadge";

export type DemoFrameProps = {
  /** Título da janela (acessível: nomeia a região). */
  title: string;
  /** Rótulo do selo — getUiStrings(lang).fictional. Sem rótulo, sem selo (demo com dados reais). */
  fictionalLabel?: string;
  /** Ações na barra da janela (ex.: <ResetButton/>). */
  actions?: ReactNode;
  /**
   * Território de cor (direcao-v2.md §1.3): `data-brand` na janela (bg-brand, brand-wash e
   * brand-line passam a valer o tom da empresa lá dentro), borda superior de 2px em `brand` e a
   * marca compacta de 16px na barra (empresas; o Arquivio não tem logo raster). Sem `brand`, a
   * janela fica como sempre.
   */
  brand?: BrandId;
  children: ReactNode;
  className?: string;
};

export type BrandLogoProps = {
  asset: BrandAsset;
  /** Altura de exibição em px; a largura sai da proporção do arquivo (sem CLS). */
  height: number;
  /** Texto alternativo. Vazio (padrão) = decorativo, quando o nome já está ao lado. */
  alt?: string;
  className?: string;
};

/**
 * Logo de lib/brands.ts na altura pedida. "image": <img> com as cores do arquivo. "mask": o
 * arquivo vira máscara e a cor vem de `bg-brand` (o tom do território mais próximo).
 */
export function BrandLogo({ asset, height, alt = "", className }: BrandLogoProps) {
  const width = widthAt(asset, height);
  if (asset.mode === "image") {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- export estático, imagem já otimizada (V2)
      <img
        src={asset.src}
        alt={alt}
        width={width}
        height={height}
        decoding="async"
        className={cx("block shrink-0", className)}
      />
    );
  }
  const style: CSSProperties = {
    width,
    height,
    maskImage: `url(${asset.src})`,
    WebkitMaskImage: `url(${asset.src})`,
    maskSize: "contain",
    WebkitMaskSize: "contain",
    maskRepeat: "no-repeat",
    WebkitMaskRepeat: "no-repeat",
  };
  return alt ? (
    <span role="img" aria-label={alt} style={style} className={cx("block shrink-0 bg-brand", className)} />
  ) : (
    <span aria-hidden="true" style={style} className={cx("block shrink-0 bg-brand", className)} />
  );
}

/**
 * Janela de demo: superfície rio-800, raio "window", sombra única de janela (§2.3).
 * Largura até --container-demo (60rem), sem scroll horizontal. data-spotlight (M3, E12): halo
 * que segue o ponteiro e acende a borda perto dele (globals.css; `relative` ancora o halo). O halo
 * usa `brand`: ocre fora de território, o tom da empresa dentro.
 */
export function DemoFrame({ title, fictionalLabel, actions, brand, children, className }: DemoFrameProps) {
  const company = brand && brand !== "arquivio" ? BRANDS[brand] : undefined;
  return (
    <section
      aria-label={title}
      data-spotlight=""
      data-brand={brand}
      className={cx(
        "relative w-full max-w-demo overflow-hidden rounded-window border border-linha-700 bg-rio-800 shadow-window",
        brand && "border-t-2 border-t-brand",
        className,
      )}
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-linha-700 px-4 py-2">
        <div className="flex min-w-0 items-center gap-3">
          {company ? <BrandLogo asset={compactAsset(company)} height={16} /> : null}
          <p className="truncate text-sm font-medium text-papel-300">{title}</p>
          {fictionalLabel ? <FictionalBadge label={fictionalLabel} /> : null}
        </div>
        {actions ? <div className="flex items-center gap-1">{actions}</div> : null}
      </header>
      <div className="p-4 sm:p-6">{children}</div>
    </section>
  );
}
