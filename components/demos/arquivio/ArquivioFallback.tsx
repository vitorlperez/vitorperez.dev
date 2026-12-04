import type { ArquivioDemoData } from "@/content/demos/arquivio/types";
import { highlight, search } from "./engine";

/**
 * Fallback estático da demo (§6): HTML do estado "textual × semântica" para a consulta de
 * exemplo + 2 frases. Server component: vai no HTML exportado, sem JS. A ilustração é
 * decorativa (aria-hidden); as frases carregam a informação.
 */
export default function ArquivioFallback({ data }: { data: ArquivioDemoData }) {
  const { fallback } = data;
  const outcome = search(fallback.query, "semantic", data);
  const marks = highlight(fallback.resultSnippet, outcome, data);

  return (
    <div className="w-full max-w-demo">
      <div
        aria-hidden="true"
        className="rounded-window border border-linha-700 bg-rio-800 p-4 shadow-window sm:p-6"
      >
        <div className="flex min-h-11 items-center rounded-control border border-controle-500 bg-rio-950 px-3 font-mono text-sm text-papel-50">
          {fallback.query}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
          <div className="rounded-control border border-controle-500 px-3 py-2 text-papel-300">{fallback.textCount}</div>
          <div className="rounded-control border border-barro-400 bg-marca-900 px-3 py-2 text-papel-50">
            {fallback.semanticCount}
          </div>
        </div>
        <div className="mt-4 border-y border-linha-700 py-3">
          <p className="font-semibold text-papel-50">{fallback.resultTitle}</p>
          <p className="mt-1 text-sm text-papel-300">
            {marks.map((m, i) =>
              m.hit ? (
                <mark key={i} className="rounded-[2px] bg-marca-900 px-0.5 text-papel-50">
                  {m.text}
                </mark>
              ) : (
                <span key={i}>{m.text}</span>
              ),
            )}
          </p>
        </div>
      </div>
      <div className="mt-4 max-w-column space-y-2 text-sm text-papel-300">
        {fallback.sentences.map((s) => (
          <p key={s}>{s}</p>
        ))}
      </div>
    </div>
  );
}
