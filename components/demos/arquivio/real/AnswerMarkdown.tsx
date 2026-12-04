// Adaptado de Document-AI/frontend/app/answer-markdown.tsx @ c2d495af (MIT, © 2026 Vitor Perez). Sem API; dados fictícios.
// Igual ao real: parser de blocos, "(fonte n)" → botão `answer-cite` sobrescrito com aria-label "Fonte n: <arquivo>",
// parágrafo de abertura `answer-lead`, cursor no fim. Saem: download CSV, ícone ListChecks e o cartão de arquivo
// recolhível (as respostas da demo não usam tabela, passo a passo nem cartões: eles caem para lista/título).
import { Component, Fragment, type ReactNode } from "react";
import { CITATION_MARKER, citationNumbers, parseAnswerBlocks, plainParagraphs, type Block, type ListItem } from "./answer-blocks";

type InlineContext = { sourceNames: string[]; cite: string; onCite?: (number: number) => void };

const fill = (template: string, n: number, name: string) => template.replace("{n}", String(n)).replace("{name}", name);

function CitationMarks({ marker, context, keyPrefix }: { marker: string; context: InlineContext; keyPrefix: string }) {
  const numbers = citationNumbers(marker).filter((number) => number >= 1 && number <= context.sourceNames.length);
  if (!numbers.length || !context.onCite) return <>{marker}</>;
  return (
    <span className="answer-cite-group">
      {numbers.map((number) => {
        const label = fill(context.cite, number, context.sourceNames[number - 1] ?? "");
        return (
          <button key={`${keyPrefix}-${number}`} type="button" className="answer-cite" onClick={() => context.onCite?.(number)} aria-label={label} title={label}>
            {number}
          </button>
        );
      })}
    </span>
  );
}

function renderInline(text: string, context: InlineContext, keyPrefix: string): ReactNode[] {
  const pattern = new RegExp(`(\\*\\*[^*]+\\*\\*|\`[^\`]+\`|${CITATION_MARKER.source})`, "gi");
  const marker = new RegExp(`^${CITATION_MARKER.source}$`, "i");
  return text
    .split(pattern)
    .filter((part) => part !== "")
    .map((part, index) => {
      const key = `${keyPrefix}-${index}`;
      if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return <strong key={key}>{renderInline(part.slice(2, -2), context, key)}</strong>;
      if (part.startsWith("`") && part.endsWith("`") && part.length > 2) return <code key={key} className="answer-code">{part.slice(1, -1)}</code>;
      if (marker.test(part)) return <CitationMarks key={key} marker={part} context={context} keyPrefix={key} />;
      return <Fragment key={key}>{part.replace(/\*\*/g, "")}</Fragment>;
    });
}

function ListItems({ items, context, keyPrefix }: { items: ListItem[]; context: InlineContext; keyPrefix: string }) {
  return (
    <>
      {items.map((item, i) => (
        <li key={i}>
          {renderInline(item.text, context, `${keyPrefix}-${i}`)}
          {item.sub.length > 0 && (
            <ul className="answer-list">
              {item.sub.map((sub, j) => (
                <li key={j}>{renderInline(sub, context, `${keyPrefix}-${i}-${j}`)}</li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </>
  );
}

function BlockView({ block, context, blockKey, lead, trailing }: { block: Block; context: InlineContext; blockKey: string; lead?: boolean; trailing?: ReactNode }): ReactNode {
  const inline = (text: string, suffix = "") => renderInline(text, context, `${blockKey}${suffix}`);
  switch (block.kind) {
    case "heading":
      return block.level <= 2 ? <h3 className="answer-heading">{inline(block.text)}{trailing}</h3> : <h4 className="answer-subheading">{inline(block.text)}{trailing}</h4>;
    case "list":
    case "steps": {
      const ordered = block.kind === "steps" || block.ordered;
      const List = ordered ? "ol" : "ul";
      return (
        <List start={block.start} className={ordered ? "answer-list answer-list-ordered" : "answer-list"}>
          <ListItems items={block.items} context={context} keyPrefix={blockKey} />
        </List>
      );
    }
    case "fields":
      return (
        <ul className="answer-list">
          {block.items.map((field, i) => (
            <li key={i}>
              <strong>{inline(field.label, `l${i}`)}:</strong> {inline(field.value, `v${i}`)}
            </li>
          ))}
        </ul>
      );
    case "table":
      return (
        <ul className="answer-list">
          {block.rows.map((row, r) => (
            <li key={r}>{inline(row.join(" · "), `-${r}`)}</li>
          ))}
        </ul>
      );
    case "highlight":
    case "file":
      return (
        <div className="answer-highlight">
          {block.kind === "file" ? <p className="answer-subheading">{inline(`${block.name} ${block.marker}`.trim(), "-n")}</p> : null}
          {block.children.map((child, i) => (
            <BlockView key={i} block={child} context={context} blockKey={`${blockKey}-${i}`} />
          ))}
        </div>
      );
    default:
      return (
        <p className={lead ? "answer-lead" : "answer-paragraph"}>
          {inline(block.text)}
          {trailing}
        </p>
      );
  }
}

function StructuredAnswer({ text, context, cursor }: { text: string; context: InlineContext; cursor?: ReactNode }) {
  const blocks = parseAnswerBlocks(text, { fileNames: context.sourceNames });
  const leadIndex = blocks.length > 1 ? blocks.findIndex((block) => block.kind === "paragraph") : -1;
  return (
    <div className="answer-body">
      {blocks.map((block, index) => {
        const last = index === blocks.length - 1;
        const inlineCursor = block.kind === "paragraph" || block.kind === "heading";
        return (
          <Fragment key={index}>
            <BlockView block={block} context={context} blockKey={`b${index}`} lead={index === leadIndex} trailing={last && inlineCursor ? cursor : undefined} />
            {last && !inlineCursor ? cursor : null}
          </Fragment>
        );
      })}
    </div>
  );
}

/** Qualquer falha de renderização cai para parágrafos simples: a pessoa sempre recebe o texto. */
class AnswerBoundary extends Component<{ text: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="answer-body">
        {plainParagraphs(this.props.text).map((block, i) => (
          <p key={i} className="answer-paragraph">
            {block.kind === "paragraph" ? block.text : ""}
          </p>
        ))}
      </div>
    );
  }
}

export function AnswerMarkdown({ text, sourceNames, cite, onCite, cursor }: { text: string; sourceNames: string[]; cite: string; onCite?: (number: number) => void; cursor?: ReactNode }) {
  const context: InlineContext = { sourceNames, cite, onCite };
  return (
    <AnswerBoundary text={text}>
      <StructuredAnswer text={text} context={context} cursor={cursor} />
    </AnswerBoundary>
  );
}
