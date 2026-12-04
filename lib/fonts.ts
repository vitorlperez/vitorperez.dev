import { Bricolage_Grotesque, JetBrains_Mono } from "next/font/google";

// §2.2: 2 famílias, self-host via next/font. Expõem --font-bricolage e --font-jetbrains.
// Só "latin": pt-BR e EN cabem no Latin-1 (ã, ç, é…). latin-ext seria preload de 54 KB sem uso.
export const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  variable: "--font-bricolage",
  display: "swap",
});

// Mono só para conteúdo de máquina literal (abaixo da dobra): sem preload no caminho crítico.
export const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-jetbrains",
  display: "swap",
  preload: false,
});

export const fontVariables = `${bricolage.variable} ${jetbrains.variable}`;
