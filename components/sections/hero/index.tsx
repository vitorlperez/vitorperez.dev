import type { CSSProperties } from "react";
import type { SectionProps } from "@/content/site/types";
import { brandIdForExperience, type BrandId } from "@/lib/brands";
import AskBox from "./AskBox";
import CompanyLine from "./CompanyLine";
import { ASK_BOX_ID, INTRO_ATTR, INTRO_KEY } from "./intro";
import Portrait from "./Portrait";
import StackStrip from "./StackStrip";
import { getHeroStrings, MANAUS_TZ } from "./strings";

/**
 * Hero (direcao-v2.md §2, esteira V4), no estilo [GNK]: retrato de terno recortado que pisa no
 * fio do hero, cortina das águas atrás dele, frase de empresas com os logos em cor e a caixa de
 * pergunta na coluna de texto. Server component: só a caixa de pergunta é ilha cliente.
 *
 * Um grid só, com áreas nomeadas (globals.css, bloco V4 · .hero-stage), para a figura ser um
 * único <picture> em todos os tamanhos:
 *   < 768   nome | figura (faixa de 275px) / fio / texto / caixa
 *   768+    nome | figura / texto | figura / fio / caixa (largura total)
 *   1280+   nome | figura / texto | figura / caixa | figura / fio
 * Em todos, o fio (.hero-floor) é o chão em que a figura pisa.
 */

/**
 * Decide a intro antes da 1ª pintura (sem piscar a resposta pronta): 1× por visitante, sem
 * reduced-motion, e só se a pessoa chegou no topo (link direto para outra seção não a gasta).
 */
const introScript = `try{var h=location.hash;if((!h||h==="#pergunte")&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&!localStorage.getItem("${INTRO_KEY}"))document.getElementById("${ASK_BOX_ID}").setAttribute("${INTRO_ATTR}","")}catch(e){}`;

/**
 * Entrada coreografada (H2 com os ajustes do §2.7): os atrasos vão no HTML (--h2: ms) e as
 * regras em globals.css (bloco E12-b/V4). A figura sobe do chão em t=0 (H1′), o nome em 80ms,
 * a frase de empresas em 305ms com os logos de 340ms em diante (45ms cada, na ordem da leitura),
 * a pílula em 500ms e a caixa em 520ms. Só roda sob html[data-motion="on"] sem
 * data-arrival="vt"; o runtime marca data-done no hero no 1º foco/toque.
 */
/** Citação → território de cor (direcao-v2.md §1.3): `#experiencia-<id>` ou `#arquivio`. */
function citeBrands(entries: SectionProps["dict"]["ask"]): Record<string, BrandId> {
  const out: Record<string, BrandId> = {};
  for (const { href } of entries.flatMap((e) => e.citations)) {
    const id = href === "#arquivio" ? "arquivio" : href.startsWith("#experiencia-") ? brandIdForExperience(href.slice("#experiencia-".length)) : undefined;
    if (id) out[href] = id;
  }
  return out;
}

const at = (ms: number) => ({ "--h2": `${ms}ms` }) as CSSProperties;

export default async function HeroSection({ dict, lang }: SectionProps) {
  const { hero, ask } = dict;
  const where = getHeroStrings(lang);

  return (
    <section id="pergunte" data-hero="" aria-labelledby="pergunte-titulo" className="pt-8 pb-(--space-section) md:pt-12 lg:pt-16">
      <div className="hero-stage">
        <Portrait alt={hero.avatarAlt} />

        {/* < 768 o nome fica na faixa da figura, uma palavra por linha, alinhado embaixo. */}
        <h1
          id="pergunte-titulo"
          className="hero-name text-display font-bold [font-stretch:90%] [font-variation-settings:'opsz'_96]"
        >
          {/* Por palavra, sem opacity 0 (LCP): cada palavra sobe de trás da própria linha. */}
          {hero.name.split(" ").map((w, i, all) => (
            <span key={i} className="max-md:block">
              <span className="hero-word" style={at(80 + i * 60)}>
                <span>{w}</span>
              </span>
              {i < all.length - 1 ? " " : null}
            </span>
          ))}
        </h1>

        <div className="hero-copy">
          <p className="hero-in text-md text-papel-300 sm:text-lg" style={at(260)}>
            <span className="text-papel-50">{hero.role}.</span> {hero.tagline}
          </p>
          <CompanyLine sentence={hero.current} companies={hero.companies} at={at(305)} logoAt={(i) => at(340 + i * 45)} />

          {/* H4 · pílula de localização: linha própria, então a troca pela hora não desloca nada. */}
          <p className="hero-rise mt-3 inline-flex items-center gap-2 text-sm text-papel-300" style={at(500)}>
            <span aria-hidden="true" className="size-1.5 rounded-full bg-barro-400" />
            <span>
              {where.location}{" "}
              <span data-clock={MANAUS_TZ} className="tabular-nums">
                ({where.utc})
              </span>
            </span>
          </p>
        </div>

        <div className="hero-box hero-ask" style={at(520)}>
          <AskBox strings={hero.ask} entries={ask} citeBrands={citeBrands(ask)} />
        </div>

        <span aria-hidden="true" className="hero-floor" />
      </div>
      <StackStrip experience={dict.experience} />
      <script dangerouslySetInnerHTML={{ __html: introScript }} />
    </section>
  );
}
