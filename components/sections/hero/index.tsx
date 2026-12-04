import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { SectionProps } from "@/content/site/types";
import AskBox from "./AskBox";
import { ASK_BOX_ID, INTRO_ATTR, INTRO_KEY } from "./intro";

/**
 * Hero "Pergunte ao arquivo" (direcao.md §5.1, esteira E4). Server component: só a caixa de
 * pergunta é ilha cliente. Mídia (avatar, logos) vem da esteira E11 em public/media; enquanto
 * o arquivo não existe, cai para monograma / wordmark em texto, decidido no build.
 */

const PUBLIC = join(process.cwd(), "public");
const exists = (src: string) => existsSync(join(PUBLIC, src));

/** Candidatos de avatar (E11): AVIF + WebP 144×144. */
const AVATAR = { avif: "/media/avatar.avif", webp: "/media/avatar.webp" };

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

/** Decide a intro antes da 1ª pintura (sem piscar a resposta pronta): 1× por visitante. */
const introScript = `try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&!localStorage.getItem("${INTRO_KEY}"))document.getElementById("${ASK_BOX_ID}").setAttribute("${INTRO_ATTR}","")}catch(e){}`;

export default async function HeroSection({ dict }: SectionProps) {
  const { hero, ask } = dict;
  const hasAvatar = exists(AVATAR.webp);
  const initials = hero.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2);

  return (
    <section id="pergunte" aria-labelledby="pergunte-titulo" className="pt-12 pb-(--space-section) lg:pt-24">
      <div className="max-w-column">
        {hasAvatar ? (
          <picture>
            {exists(AVATAR.avif) ? <source srcSet={AVATAR.avif} type="image/avif" /> : null}
            <img
              src={AVATAR.webp}
              alt={hero.avatarAlt}
              width={72}
              height={72}
              decoding="async"
              fetchPriority="high"
              className="size-18 rounded-full border border-linha-700 object-cover"
            />
          </picture>
        ) : (
          <span
            role="img"
            aria-label={hero.avatarAlt}
            className="inline-flex size-18 items-center justify-center rounded-full border border-linha-700 bg-rio-900 text-lg font-semibold text-papel-300"
          >
            {initials}
          </span>
        )}

        <h1
          id="pergunte-titulo"
          className="mt-6 text-display font-bold [font-stretch:90%] [font-variation-settings:'opsz'_96]"
        >
          {hero.name}
        </h1>
        <p className="mt-5 text-md text-papel-300 sm:text-lg">
          <span className="text-papel-50">{hero.role}.</span> {hero.tagline}
        </p>
        <p className="mt-2 text-base text-papel-400">{hero.current}</p>

        <ul className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-1">
          {hero.companies.map((c) => {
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
              <li key={c.name}>
                {c.href ? (
                  <a
                    href={c.href}
                    className="inline-flex min-h-11 items-center text-papel-300 transition-colors duration-(--duration-micro) hover:text-papel-50"
                  >
                    {body}
                  </a>
                ) : (
                  <span className="inline-flex min-h-11 items-center text-papel-300">{body}</span>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <AskBox strings={hero.ask} entries={ask} />
      <script dangerouslySetInnerHTML={{ __html: introScript }} />
    </section>
  );
}
