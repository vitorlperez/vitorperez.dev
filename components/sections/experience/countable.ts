import type { Lang } from "@/lib/i18n/config";

/** Separadores de milhar e decimal de cada idioma, como o conteúdo escreve ("6.000+" / "6,000+"). */
const SEP: Record<Lang, { group: string; decimal: string }> = {
  pt: { group: ".", decimal: "," },
  en: { group: ",", decimal: "." },
};

/** Parte inteira válida: só dígitos, ou grupos de milhar certinhos ("6.000", "1.234.567"). */
const INT = { pt: /^(?:\d+|\d{1,3}(?:\.\d{3})+)$/, en: /^(?:\d+|\d{1,3}(?:,\d{3})+)$/ } as const;

export type Countable = {
  prefix: string;
  /** O número exatamente como está no texto (o último quadro da contagem devolve ele). */
  digits: string;
  suffix: string;
  /** Valor numérico para o contador. */
  n: number;
  /** Casas decimais do texto. */
  dec: number;
  /** O texto agrupa milhares? (a contagem agrupa igual). */
  grouped: boolean;
};

/**
 * X3 (direcao-motion.md): separa "US$ 10 mi" em prefixo, número e sufixo para o contador do runtime.
 * Devolve null (o valor fica estático) quando:
 * - não há exatamente um número no texto;
 * - o número é ambíguo no idioma: em PT "1.5 mi" não é milhar ("." pede grupos de 3) nem decimal
 *   (o decimal é ","), então não conta até 15 nem até 1,5; o mesmo para EN "1,5";
 * - o valor é ≤ 1: de 0 a 1 não há rampa, só um piscar ("+1 mi").
 */
export function countable(value: string, lang: Lang): Countable | null {
  const m = value.match(/^([^\d]*)(\d(?:[\d.,]*\d)?)([^\d]*)$/);
  if (!m) return null;
  const [, prefix = "", digits = "", suffix = ""] = m;
  const { group, decimal } = SEP[lang];
  const parts = digits.split(decimal);
  if (parts.length > 2) return null;
  const [int = "", frac = ""] = parts;
  if (!INT[lang].test(int) || !/^\d*$/.test(frac)) return null;
  const n = Number(`${int.split(group).join("")}${frac ? `.${frac}` : ""}`);
  if (!Number.isFinite(n) || n <= 1) return null;
  return { prefix, digits, suffix, n, dec: frac.length, grouped: int.includes(group) };
}
