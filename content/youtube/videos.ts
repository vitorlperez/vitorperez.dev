import type { YouTubeVideo } from "./types";

/**
 * Vídeos publicados do canal Regras Para Dormir (UC4JDtFNWQER51MuhoFml1Mw).
 * Fonte dos IDs, títulos e datas: feed público
 * https://www.youtube.com/feeds/videos.xml?channel_id=UC4JDtFNWQER51MuhoFml1Mw (lido em 2026-12-05 01:48 UTC).
 * Formato conferido em https://www.youtube.com/shorts/<id>: 200 = Short, 303 = vídeo comum.
 * Thumbs: arquivos do próprio canal (CD/canal-terror-regras), convertidos por scripts/media/youtube-thumbs.mjs.
 * Os títulos ficam em PT nos dois idiomas (o canal é PT-BR); só a UI muda (ui.ts).
 */
export const videos: readonly YouTubeVideo[] = [
  {
    id: "VzxvVdNNkhI",
    format: "long",
    title: 'Se o Seu Pai Disser "Cheguei" Sem o Carro… NÃO DESÇA',
    short: "Pai sem o carro",
    published: "2026-12-01",
    thumb: "ep09-nao-desca",
    widths: [480, 960],
    width: 1280,
    height: 720,
  },
  {
    id: "UkKzuLNY0rI",
    format: "long",
    title: "Se Disserem que o Grito às 3h é Só um Gato… NÃO CONCORDE",
    short: "Grito às 3h",
    published: "2026-12-03",
    thumb: "ep10-nao-concorde",
    widths: [480, 960],
    width: 1280,
    height: 720,
  },
  {
    id: "iMmWxPf2peo",
    format: "short",
    title: "Se a sua mãe trouxer o uniforme sábado, NÃO VISTA",
    short: "Uniforme no sábado",
    published: "2026-11-29",
    thumb: "short-nao-vista",
    widths: [300, 600],
    width: 1080,
    height: 1920,
  },
  {
    id: "Otm3_HvUi4U",
    format: "short",
    title: "Se o micro-ondas contar pra cima, SAIA DA COZINHA",
    short: "Micro-ondas",
    published: "2026-11-29",
    thumb: "short-saia-da-cozinha",
    widths: [300, 600],
    width: 1080,
    height: 1920,
  },
];
