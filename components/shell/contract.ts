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
