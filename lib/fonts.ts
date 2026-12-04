import { Bricolage_Grotesque, JetBrains_Mono } from "next/font/google";

// §2.2 — 2 famílias, self-host via next/font. Expõem --font-bricolage e --font-jetbrains.
export const bricolage = Bricolage_Grotesque({
  subsets: ["latin", "latin-ext"],
  axes: ["opsz", "wdth"],
  variable: "--font-bricolage",
  display: "swap",
});

export const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const fontVariables = `${bricolage.variable} ${jetbrains.variable}`;
