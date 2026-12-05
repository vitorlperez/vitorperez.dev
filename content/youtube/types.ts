/** Tipos locais da V9 (cards do canal em #curiosidades). Não dependem de content/site/types.ts. */

export type YouTubeFormat = "long" | "short";

export type YouTubeVideo = {
  /** ID público do vídeo (11 caracteres), conferido no feed do canal. */
  id: string;
  format: YouTubeFormat;
  /** Título oficial, igual ao do YouTube (PT-BR nos dois idiomas: o canal é PT-BR). */
  title: string;
  /** Premissa curta à vista no card (a regra já está escrita na thumb). Derivada do título oficial. */
  short: string;
  /** Data de publicação (AAAA-MM-DD) segundo o feed. */
  published: string;
  /** Prefixo dos arquivos em /media/youtube (`<thumb>-<w>.avif|webp`). */
  thumb: string;
  /** Larguras geradas (1× e 2×) e a proporção da imagem. */
  widths: readonly [number, number];
  width: number;
  height: number;
};

export type YouTubeUi = {
  /** Nome acessível do botão: "<play>: <título>". */
  play: string;
  /** Início do nome acessível do link do card, que abre o vídeo no YouTube (funciona sem JS). */
  watchOn: string;
  /** Rótulo da lista de vídeos (sr-only). */
  listLabel: string;
  /** Texto alternativo do logotipo do canal. */
  logoAlt: string;
  /** Título do iframe depois do clique: "<player>: <título>". */
  player: string;
};
