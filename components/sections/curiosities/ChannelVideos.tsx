import { ArrowUpRight, Play } from "lucide-react";
import { cx } from "@/components/ui/cx";
import type { YouTubeVideo } from "@/content/youtube/types";
import { getYouTubeUi } from "@/content/youtube/ui";
import { videos } from "@/content/youtube/videos";
import type { Lang } from "@/lib/i18n/config";
import { YouTubeFacade } from "./YouTubeFacade";

/**
 * V9 · Canal em #curiosidades: logotipo do canal + 2 episódios (16:9) e 2 Shorts (9:16).
 * Server component; o único JS é a fachada (YouTubeFacade). Nenhuma requisição ao YouTube na
 * carga: thumbs e logo são self-hosted (AVIF/WebP, lazy, width/height → sem CLS) e o iframe
 * youtube-nocookie só entra no clique. A legenda é o link "Ver no YouTube", <a> comum: funciona sem JS.
 * Acento do site (barro/ocre) no botão de play: o canal não ganha cor própria (direcao-v2 §1.3).
 *
 * Grade: no lg, 3 trilhas (1fr | .775fr | .775fr) → os 2 longos empilhados na 1ª e os Shorts lado
 * a lado ocupando as 2 linhas, com alturas quase iguais (2×(9/16)·a ≈ (16/9)·b). No sm, 2 colunas;
 * no celular, longos na largura toda e Shorts em par.
 */

const DIR = "/media/youtube";
const micro = "duration-(--duration-micro) ease-standard motion-reduce:transition-none";

const srcSet = (v: YouTubeVideo, ext: "avif" | "webp") =>
  v.widths.map((w) => `${DIR}/${v.thumb}-${w}.${ext} ${w}w`).join(", ");

const watchUrl = (v: YouTubeVideo) =>
  v.format === "short" ? `https://www.youtube.com/shorts/${v.id}` : `https://www.youtube.com/watch?v=${v.id}`;

const SIZES = {
  long: "(min-width: 64rem) 23rem, (min-width: 40rem) 45vw, 92vw",
  short: "(min-width: 64rem) 18rem, (min-width: 40rem) 45vw, 46vw",
} as const;

/** Posição explícita no lg (a colocação automática poria os Shorts, com linha fixa, na 1ª coluna). */
const CELL = {
  long: ["col-span-2 sm:col-span-1 lg:col-start-1 lg:row-start-1", "col-span-2 sm:col-span-1 lg:col-start-1 lg:row-start-2"],
  short: ["col-span-1 lg:col-start-2 lg:row-span-2 lg:row-start-1", "col-span-1 lg:col-start-3 lg:row-span-2 lg:row-start-1"],
} as const;

const cellOf = (v: YouTubeVideo) => CELL[v.format][videos.filter((x) => x.format === v.format).indexOf(v)] ?? "col-span-1";

export function ChannelVideos({ lang, newTabLabel }: { lang: Lang; newTabLabel: string }) {
  const ui = getYouTubeUi(lang);
  return (
    <>
      <h3>
        <picture>
          <source type="image/avif" srcSet={`${DIR}/logo-160.avif 1x, ${DIR}/logo-320.avif 2x`} />
          <img
            src={`${DIR}/logo-160.webp`}
            srcSet={`${DIR}/logo-160.webp 1x, ${DIR}/logo-320.webp 2x`}
            alt={ui.logoAlt}
            width={160}
            height={35}
            loading="lazy"
            decoding="async"
            className="block h-auto w-40"
          />
        </picture>
      </h3>

      <ul
        aria-label={ui.listLabel}
        className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-[1fr_0.775fr_0.775fr] lg:gap-y-6"
      >
        {videos.map((v) => (
          <li key={v.id} className={cx("min-w-0", cellOf(v))}>
            <div
              className={cx(
                "relative rounded-window bg-rio-900",
                v.format === "short" ? "aspect-[9/16]" : "aspect-video",
              )}
            >
              <YouTubeFacade
                id={v.id}
                frameTitle={`${ui.player}: ${v.title}`}
                className="group absolute inset-0 block size-full cursor-pointer overflow-hidden rounded-window border border-linha-700"
              >
                <picture>
                  <source type="image/avif" srcSet={srcSet(v, "avif")} sizes={SIZES[v.format]} />
                  <img
                    src={`${DIR}/${v.thumb}-${v.widths[0]}.webp`}
                    srcSet={srcSet(v, "webp")}
                    sizes={SIZES[v.format]}
                    alt=""
                    width={v.width}
                    height={v.height}
                    loading="lazy"
                    decoding="async"
                    className={cx(
                      "block size-full object-cover opacity-90 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100",
                      micro,
                    )}
                  />
                </picture>
                <span className="sr-only">
                  {ui.play}: <span lang="pt-BR">{v.title}</span>
                </span>
                <span
                  aria-hidden="true"
                  className={cx(
                    "absolute right-3 bottom-3 grid size-12 place-items-center rounded-full border border-linha-700 bg-rio-950/90 text-barro-400 transition-colors",
                    "group-hover:border-barro-400 group-hover:bg-barro-400 group-hover:text-rio-950",
                    "group-focus-visible:border-barro-400 group-focus-visible:bg-barro-400 group-focus-visible:text-rio-950",
                    micro,
                  )}
                >
                  <Play strokeWidth={0} fill="currentColor" className="ml-0.5 size-5" />
                </span>
              </YouTubeFacade>
            </div>
            {/* Legenda = link "Ver no YouTube" (sem JS). À vista só a premissa (a regra está na thumb);
                o nome acessível começa pelo texto visível e traz o título oficial e o aviso de nova aba. */}
            <a
              href={watchUrl(v)}
              target="_blank"
              rel="noopener noreferrer"
              className={cx(
                "group/yt mt-2 inline-flex min-h-11 items-center gap-1.5 text-base font-medium text-papel-50 transition-colors",
                micro,
              )}
            >
              <span lang="pt-BR" className="underline decoration-linha-700 underline-offset-4 transition-colors group-hover/yt:decoration-barro-400">
                {v.short}
              </span>
              <ArrowUpRight
                aria-hidden="true"
                strokeWidth={1.75}
                className="size-4 shrink-0 text-papel-400 transition-colors group-hover/yt:text-barro-400"
              />
              <span className="sr-only">
                {" "}
                {ui.watchOn}: <span lang="pt-BR">{v.title}</span> {newTabLabel}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
