import type { ReactNode } from "react";
import type { SiteDict } from "@/content/site/types";
import type { Lang } from "@/lib/i18n/config";
import { Footer } from "./Footer";
import { MobileBar } from "./MobileBar";
import { Rail } from "./Rail";
import ShellEffects from "./ShellEffects";
import { SkipLink } from "./SkipLink";

export type ShellProps = {
  dict: SiteDict;
  lang: Lang;
  children: ReactNode;
};

/**
 * Shell (E3, direcao.md §4): rail fixo ≥1024px, barra fina + bottom sheet abaixo disso.
 * `main` vai até max-w-demo (60rem) para as janelas de demo "vazarem"; cada seção limita o
 * próprio texto a max-w-column (44rem). Tudo alinhado à esquerda.
 */
export default function Shell({ dict, lang, children }: ShellProps) {
  const ids = dict.nav.items.map((item) => item.id);
  return (
    <>
      <SkipLink label={dict.nav.skipToContent} />
      <ShellEffects ids={ids} />
      <MobileBar dict={dict} lang={lang} />
      <Rail dict={dict} lang={lang} />
      <div data-shell-inert className="px-4 pt-14 sm:px-8 lg:pt-0 lg:pl-[calc(var(--spacing-rail)+4rem)] lg:pr-16">
        <main id="conteudo" tabIndex={-1} className="max-w-demo">
          {children}
        </main>
        <Footer dict={dict} />
      </div>
    </>
  );
}
