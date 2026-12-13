/**
 * CONTRATO DO SHELL (E3) — lido por outras esteiras, editado só pela E3.
 *
 * Atalho "/" (direcao.md §4): de qualquer lugar fora de campo de texto, o shell
 *   1. dispara `window` CustomEvent(ASK_FOCUS_EVENT, { cancelable: true });
 *      se o hero chamar `event.preventDefault()`, o shell não faz mais nada (o hero cuida);
 *   2. senão, procura `#${ASK_INPUT_ID}`, rola até ele (respeitando reduced-motion) e o foca;
 *   3. sem o input (stub), só rola até a primeira seção.
 * Para o caminho 2 funcionar sem código extra, o hero (E4) dá `id={ASK_INPUT_ID}` à caixa.
 *
 * Scrollspy: o shell grava a seção visível em `<html data-active-section="<id>">` e marca
 * `aria-current="location"` nos links `a[data-spy="<id>"]`.
 */
export const ASK_INPUT_ID = "pergunte-input";
export const ASK_FOCUS_EVENT = "pa:ask-focus";

/** Linha de leitura do scrollspy: fração da altura da janela a partir do topo. */
export const SPY_LINE = 0.35;

/**
 * Páginas internas (direção v5, esteira S). Chave = segmento da rota em `app/(site)/[lang]/<segmento>`;
 * valor = id do item do índice que representa a página. Nessa rota o item recebe `aria-current="page"`.
 * Nas páginas internas, os links do índice e da marca apontam para `/${lang}#<id>`; na home seguem `#<id>`
 * (indexHref). O seletor de idioma já sai do build com a mesma página no outro idioma (langSwitchHref).
 */
export const PAGE_NAV_ID: Record<string, string> = { herdr: "fluxo" };

/**
 * Scrollspy fora da home: em qualquer página interna (segmento da rota ≠ null), o shell ignora os ids do índice
 * (mesmo que a página repita algum) e acompanha as `main section[id]` de nível mais alto (não aninhadas em outra). Isso mantém a âncora no seletor de
 * idioma (/pt/herdr#x → /en/herdr#x) e marca `aria-current="location"` em qualquer `a[data-spy="<id>"]`
 * da página (ex.: o sumário do case, se ele usar data-spy). O atalho "/" só age onde há caixa de
 * pergunta ou seções do índice.
 */

/** Nome da view-timeline de cada seção (M2). Declarada por <ReadingTimelines> (Rail). */
export const sectionTimeline = (id: string) => `--sec-${id}`;

/** Destino de um item do índice/da marca vindo de uma página interna: a seção na home do idioma. */
export const navHref = (lang: string, id: string) => `/${lang}#${id}`;

/**
 * href de um item do índice/da marca. `segment` = useSelectedLayoutSegment() do layout [lang]:
 * null na home → `#id` (âncora pura: não recarrega nem perde ?query); numa página interna → navHref.
 */
export const indexHref = (lang: string, id: string, segment: string | null) => (segment ? navHref(lang, id) : `#${id}`);

/** Destino do seletor de idioma: a mesma página no outro idioma ("/en", "/en/herdr"), mais a âncora se houver. */
export const langSwitchHref = (other: string, path: string, id = "") => `/${other}${path}${id ? `#${id}` : ""}`;
