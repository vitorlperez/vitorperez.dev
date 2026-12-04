import type { Lang } from "@/lib/i18n/config";

/**
 * Strings próprias do hero (direcao-motion.md H4). Só a pílula de localização: o resto do hero
 * vem do dict. Fato: perfil.md §1 (Manaus, AM). O server renderiza `location (utc)`; o runtime
 * troca a parte entre parênteses pela hora de Manaus (`· 14:32`) e atualiza no minuto cheio.
 */
const STRINGS = {
  pt: { location: "Remoto, de Manaus", utc: "UTC−4" },
  en: { location: "Remote, from Manaus", utc: "UTC−4" },
} as const satisfies Record<Lang, { location: string; utc: string }>;

export const getHeroStrings = (lang: Lang) => STRINGS[lang];

/** Fuso de Manaus (sem horário de verão desde 2019: UTC−4 o ano todo). */
export const MANAUS_TZ = "America/Manaus";
