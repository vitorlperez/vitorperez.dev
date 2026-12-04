import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { CSSProperties } from "react";
import type { SectionProps } from "@/content/site/types";
import AskBox from "./AskBox";
import { ASK_BOX_ID, INTRO_ATTR, INTRO_KEY } from "./intro";
import StackStrip from "./StackStrip";
import { getHeroStrings, MANAUS_TZ } from "./strings";

/**
 * Hero "Pergunte ao arquivo" (direcao.md §5.1, esteira E4). Server component: só a caixa de
 * pergunta é ilha cliente. Mídia (avatar, logos) vem da esteira E11 em public/media; enquanto
 * o arquivo não existe, cai para monograma / wordmark em texto, decidido no build.
 */

const PUBLIC = join(process.cwd(), "public");
const exists = (src: string) => existsSync(join(PUBLIC, src));

/** Avatar (E11, direcao-motion.md (c)): 336×336 = 2× da placa de 168px. */
const AVATAR = { avif: "/media/avatar-336.avif", webp: "/media/avatar-336.webp" };

/** SVG monocromático inline, para herdar currentColor (em <img> ele não herda). */
function inlineSvg(src: string): string | null {
  if (!src.endsWith(".svg") || !exists(src)) return null;
  const svg = readFileSync(join(PUBLIC, src), "utf8")
    .replace(/<\?xml[\s\S]*?\?>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .trim();
  return svg.startsWith("<svg") ? svg.replace("<svg", '<svg aria-hidden="true" focusable="false"') : null;
}

/**
 * Decide a intro antes da 1ª pintura (sem piscar a resposta pronta): 1× por visitante, sem
 * reduced-motion, e só se a pessoa chegou no topo (link direto para outra seção não a gasta).
 */
const introScript = `try{var h=location.hash;if((!h||h==="#pergunte")&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&!localStorage.getItem("${INTRO_KEY}"))document.getElementById("${ASK_BOX_ID}").setAttribute("${INTRO_ATTR}","")}catch(e){}`;

/**
 * Entrada coreografada (H2, direcao-motion.md): os atrasos vão no HTML (--h2: ms) e as regras
 * em globals.css (bloco E12-b). Só roda sob html[data-motion="on"] sem data-arrival="vt"; o
 * runtime marca data-done no hero no 1º foco/toque, e aí tudo vai direto ao estado final.
 */
const at = (ms: number) => ({ "--h2": `${ms}ms` }) as CSSProperties;

export default async function HeroSection({ dict, lang }: SectionProps) {
  const { hero, ask } = dict;
  const where = getHeroStrings(lang);
  const hasAvatar = exists(AVATAR.webp);
  const initials = hero.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2);

  return (
    /* Composição: até 1359px, coluna única (identidade → caixa). A partir de 1360px a área útil
       passa de 60rem e a coluna sozinha deixaria meia tela vazia: identidade e caixa ficam
       lado a lado, como cabeçalho de documento + painel de consulta (§4 "Product UI Slate").
       A caixa alinha o topo com o nome, e tudo segue alinhado à esquerda. Nessa largura o hero
       ocupa a 1ª tela inteira: a caixa cresce quando a resposta chega (intro), e assim a seção
       seguinte não salta dentro da viewport. */
    <section
      id="pergunte"
      data-hero=""
      aria-labelledby="pergunte-titulo"
      className="pt-12 pb-(--space-section) lg:pt-24 min-[1360px]:grid min-[1360px]:min-h-svh min-[1360px]:grid-cols-[minmax(0,1fr)_minmax(0,34rem)] min-[1360px]:items-start min-[1360px]:gap-x-12"
    >
      <div className="max-w-column">
        {/* H1 · placa da foto: halo (H3, ≥md), foto graduada com máscara circular, anel interno e
            anel ocre que se desenha (H2) e repousa a 35%. Tamanho fixo: 112 / 128 (md) / 168 (lg). */}
        <div className="hero-plate relative size-28 md:size-32 lg:size-42">
          <span aria-hidden="true" className="hero-halo" data-loop="" />
          {hasAvatar ? (
            <picture>
              {exists(AVATAR.avif) ? <source srcSet={AVATAR.avif} type="image/avif" /> : null}
              <img
                src={AVATAR.webp}
                alt={hero.avatarAlt}
                width={168}
                height={168}
                decoding="async"
                fetchPriority="high"
                className="hero-photo relative size-full rounded-full bg-rio-800 object-cover"
              />
            </picture>
          ) : (
            <span
              role="img"
              aria-label={hero.avatarAlt}
              className="hero-photo relative inline-flex size-full items-center justify-center rounded-full bg-rio-900 text-2xl font-semibold text-papel-300"
            >
              {initials}
            </span>
          )}
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-full border border-controle-500/40" />
          <svg aria-hidden="true" focusable="false" viewBox="0 0 100 100" className="hero-ring pointer-events-none absolute -inset-1.5 text-barro-400">
            <circle cx="50" cy="50" r="49" pathLength={100} fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>

        <h1
          id="pergunte-titulo"
          className="mt-6 text-display font-bold [font-stretch:90%] [font-variation-settings:'opsz'_96]"
        >
          {/* Por palavra, sem opacity 0 (LCP): cada palavra sobe de trás da própria linha. */}
          {hero.name.split(" ").map((w, i, all) => (
            <span key={i}>
              <span className="hero-word" style={at(80 + i * 60)}>
                <span>{w}</span>
              </span>
              {i < all.length - 1 ? " " : null}
            </span>
          ))}
        </h1>
        <p className="hero-in mt-5 text-md text-papel-300 sm:text-lg" style={at(260)}>
          <span className="text-papel-50">{hero.role}.</span> {hero.tagline}
        </p>
        <p className="hero-in mt-2 text-base text-papel-400" style={at(305)}>
          {hero.current}
        </p>

        {/* H4 · pílula de localização: linha própria, então a troca pela hora não desloca nada. */}
        <p className="hero-rise mt-5 inline-flex items-center gap-2 text-sm text-papel-300" style={at(420)}>
          <span aria-hidden="true" className="size-1.5 rounded-full bg-barro-400" />
          <span>
            {where.location}{" "}
            <span data-clock={MANAUS_TZ} className="tabular-nums">
              ({where.utc})
            </span>
          </span>
        </p>

        <ul className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-1">
          {hero.companies.map((c, i) => {
            const svg = c.logo ? inlineSvg(c.logo.src) : null;
            const body = svg ? (
              <>
                <span className="inline-flex h-5 [&>svg]:h-full [&>svg]:w-auto" dangerouslySetInnerHTML={{ __html: svg }} />
                <span className="sr-only">{c.name}</span>
              </>
            ) : (
              <span className="text-base font-semibold tracking-tight [font-stretch:85%]">{c.name}</span>
            );
            return (
              <li key={c.name} className="hero-rise" style={at(465 + i * 45)}>
                {c.href ? (
                  <a
                    href={c.href}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center text-papel-300 transition-colors duration-(--duration-micro) hover:text-papel-50"
                  >
                    {body}
                  </a>
                ) : (
                  <span className="inline-flex min-h-11 min-w-11 items-center justify-center text-papel-300">{body}</span>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <div className="hero-box mt-10 min-[1360px]:mt-24" style={at(520)}>
        <AskBox strings={hero.ask} entries={ask} />
      </div>
      <StackStrip experience={dict.experience} />
      <script dangerouslySetInnerHTML={{ __html: introScript }} />
    </section>
  );
}
