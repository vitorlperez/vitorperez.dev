import type { Lang } from "@/lib/i18n/config";
import type { YouTubeUi } from "./types";

// Rótulos de UI dos cards do canal (PT/EN). Os títulos dos vídeos não se traduzem.
const pt: YouTubeUi = {
  play: "Reproduzir",
  watchOn: "Ver no YouTube",
  listLabel: "Vídeos do canal",
  logoAlt: "Regras Para Dormir",
  player: "Player do YouTube",
};

const en: YouTubeUi = {
  play: "Play",
  watchOn: "Watch on YouTube",
  listLabel: "Channel videos",
  logoAlt: "Regras Para Dormir",
  player: "YouTube player",
};

export const getYouTubeUi = (lang: Lang): YouTubeUi => (lang === "en" ? en : pt);
