import { DEFAULT_LANG, LANG_STORAGE_KEY } from "@/lib/i18n/config";

// §7: escolhe o idioma sem middleware. localStorage.lang → navigator.language (pt*) → /pt, senão DEFAULT_LANG (/en).
// Mantém o hash (#secao). Sem JS, os links abaixo e o <noscript> resolvem.
const redirectScript = `(function(){var l;try{l=localStorage.getItem(${JSON.stringify(
  LANG_STORAGE_KEY,
)})}catch(e){}if(l!=="pt"&&l!=="en"){var n=(navigator.languages&&navigator.languages[0])||navigator.language||"";l=n.toLowerCase().indexOf("pt")===0?"pt":${JSON.stringify(DEFAULT_LANG)}}location.replace("/"+l+location.hash)})();`;

export default function EntradaPage() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: redirectScript }} />
      <main className="mx-auto flex min-h-dvh max-w-column flex-col justify-center gap-6 px-4">
        <p className="text-3xl font-bold">Vitor Perez</p>
        <nav aria-label="Idioma / Language" className="flex gap-6 text-lg">
          {/* <a> e não next/link: /pt e /en usam outro root layout (navegação dura de qualquer jeito) e o Link custaria 3,3 KB gz. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/pt" hrefLang="pt-BR" lang="pt-BR" className="underline decoration-controle-500 underline-offset-4 hover:text-barro-300">
            Português
          </a>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/en" hrefLang="en" lang="en" className="underline decoration-controle-500 underline-offset-4 hover:text-barro-300">
            English
          </a>
        </nav>
        <noscript>
          <p className="text-sm text-papel-400">Escolha um idioma acima. · Choose a language above.</p>
        </noscript>
      </main>
    </>
  );
}
