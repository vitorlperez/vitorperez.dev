/**
 * URL versionada de um arquivo de public/media: `/media/<pasta>/<arquivo>?v=<hash do conteúdo>`.
 * O hash vem de lib/media-hashes.ts (gerado por scripts/media/media-hashes.mjs). Arquivo regravado
 * com o mesmo nome → hash novo → URL nova, sem cache velho no navegador ou na CDN.
 *
 * Passe o mapa da pasta (`import { hero } from "@/lib/media-hashes"`), não o módulo inteiro: assim um
 * componente de cliente só leva para o bundle os hashes da pasta que usa.
 * Arquivo fora do mapa lança erro, e o build estático (SSG) falha alto em vez de publicar `?v=undefined`.
 */
export function mediaUrl(hashes: Readonly<Record<string, string>>, url: string): string {
  const file = url.slice(url.lastIndexOf("/") + 1);
  const hash = hashes[file];
  if (!hash) throw new Error(`mediaUrl: ${url} não está em lib/media-hashes.ts (rode node scripts/media/media-hashes.mjs)`);
  return `${url}?v=${hash}`;
}
