import { Check, FileText, RotateCcw, Search } from "lucide-react";
import { DemoFrame } from "@/components/demo-kit/DemoFrame";
import { cx } from "@/components/ui/cx";
import type { ArquivioDemoData } from "@/content/demos/arquivio/types";
import type { Lang } from "@/lib/i18n/config";
import { getUiStrings } from "@/lib/i18n/ui";

/**
 * "Print" estático da demo (§6): o estado inicial do ArquivioApp desenhado em HTML no servidor,
 * com a MESMA estrutura e as mesmas classes do app (mesma altura). Serve de fallback sem JS, de placeholder enquanto o chunk baixa
 * (sem salto de layout) e de fundo para a mensagem de erro com "Tentar de novo".
 * Decorativo para leitor de tela (aria-hidden + inert): o texto da legenda explica a demo.
 */
export function ArquivioReplica({ data, title, lang }: { data: ArquivioDemoData; title: string; lang: Lang }) {
  const { ui } = data;
  const kit = getUiStrings(lang);
  const totalPassages = data.docs.reduce((n, d) => n + d.passages.length, 0);

  return (
    <div aria-hidden="true" inert className="w-full max-w-demo select-none">
      <DemoFrame
        title={title}
        fictionalLabel={kit.fictional}
        actions={
          <span className="inline-flex min-h-11 items-center gap-2 px-3 text-sm font-medium text-papel-300">
            <RotateCcw className="size-4" strokeWidth={1.75} />
            {kit.reset}
          </span>
        }
      >
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_14rem] lg:gap-8">
          <div className="min-w-0">
            <div className="flex gap-1 border-b border-linha-700">
              <span className="relative -mb-px inline-flex min-h-11 items-center px-3 text-sm font-medium text-papel-50">
                {ui.tabSearch}
                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-barro-400" />
              </span>
              <span className="-mb-px inline-flex min-h-11 items-center px-3 text-sm font-medium text-papel-400">{ui.tabAsk}</span>
            </div>
            <div className="pt-5">
              <p className="block text-sm text-papel-300">{ui.searchLabel}</p>
              <div className="mt-1.5 flex gap-2">
                <span className="flex min-h-11 min-w-0 flex-1 items-center truncate rounded-control border border-controle-500 bg-rio-950 px-3 text-sm text-papel-400">
                  {ui.searchPlaceholder}
                </span>
                <span className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-control border border-controle-500 px-3 text-sm font-medium text-papel-50">
                  <Search className="size-4" strokeWidth={1.75} />
                  <span className="max-sm:sr-only">{ui.submitSearch}</span>
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-sm text-papel-400">{ui.suggestionsLabel}</span>
                <span className="flex flex-wrap gap-2">
                  {data.searchSuggestions.map((s) => (
                    <span
                      key={s}
                      className="inline-flex min-h-11 items-center rounded-control border border-controle-500 px-3 text-sm text-papel-300"
                    >
                      {s}
                    </span>
                  ))}
                </span>
              </div>
              <fieldset className="mt-5">
                <legend className="text-sm text-papel-300">{ui.modeLabel}</legend>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {(["text", "semantic"] as const).map((md) => (
                    <span
                      key={md}
                      className={cx(
                        "flex min-h-11 flex-col justify-center rounded-control border px-3 py-2",
                        md === "text" ? "border-barro-400 bg-marca-900" : "border-controle-500",
                      )}
                    >
                      <span className="font-semibold text-papel-50">{md === "text" ? ui.modeText : ui.modeSemantic}</span>
                      <span className={cx("text-xs", md === "text" ? "text-papel-300" : "text-papel-400")}>
                        {md === "text" ? ui.modeTextHint : ui.modeSemanticHint}
                      </span>
                      <span className="mt-1 block min-h-5" />
                    </span>
                  ))}
                </div>
              </fieldset>
              <p className="mt-2 text-xs text-papel-400">{ui.semanticNote}</p>
              <div className="mt-5">
                <p className="text-sm font-medium text-papel-50">
                  {ui.libraryTitle}: {data.org}
                </p>
                <p className="mt-1 text-sm text-papel-400">
                  {ui.libraryMeta.replace("{docs}", String(data.docs.length)).replace("{passages}", String(totalPassages))}
                </p>
                <ul className="mt-3 grid gap-x-4 border-t border-linha-700 sm:grid-cols-2">
                  {data.docs.map((d) => (
                    <li key={d.id} className="border-b border-linha-700">
                      <span className="flex min-h-11 w-full items-center gap-2 py-2 text-sm text-papel-300">
                        <FileText className="size-4 shrink-0 text-papel-400" strokeWidth={1.75} />
                        <span className="min-w-0 flex-1 truncate">{d.title}</span>
                        <span className="shrink-0 text-xs text-papel-400">{data.sources[d.source]}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          <div className="border-linha-700 max-lg:order-first max-lg:border-b max-lg:pb-4 lg:border-l lg:pl-6">
            <p className="text-sm font-medium text-papel-300">{ui.stepsTitle}</p>
            <ol className="mt-3 grid grid-cols-4 gap-2 lg:grid-cols-1 lg:gap-4">
              {ui.steps.map((s, i) => (
                <li key={s.title} className="flex flex-col gap-1 lg:flex-row lg:gap-3">
                  <span
                    className={cx(
                      "inline-flex size-6 shrink-0 items-center justify-center rounded-full border text-xs",
                      i < 2 ? "border-papel-300 text-papel-300" : "border-linha-700 text-papel-400",
                    )}
                  >
                    {i < 2 ? <Check className="size-3.5" strokeWidth={2} /> : i + 1}
                  </span>
                  <span className="min-w-0">
                    <span className={cx("block text-xs font-medium sm:text-sm", i < 2 ? "text-papel-50" : "text-papel-400")}>
                      {s.title}
                    </span>
                    <span className="hidden text-xs text-papel-400 lg:block">{s.detail}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </DemoFrame>
    </div>
  );
}

/** Legenda visível: o que a demo mostra (2 frases). Fica abaixo da janela em todos os estados. */
export function ArquivioCaption({ data }: { data: ArquivioDemoData }) {
  return (
    <div className="max-w-column space-y-2 text-sm text-papel-300">
      {data.fallback.sentences.map((s) => (
        <p key={s}>{s}</p>
      ))}
    </div>
  );
}
