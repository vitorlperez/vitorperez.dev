import type { HerdrCasePage } from "@/content/site/types";
import { Rich } from "./Rich";

type Harnesses = HerdrCasePage["harnesses"];

/**
 * "Um esqueleto, dois harnesses" (c.2): <table> real, o elemento memorável da página. O aspecto é
 * <th scope="row">; cada harness, <th scope="col">. "Igual nos dois" ocupa as 2 colunas de dados
 * (colSpan) com o rótulo em texto: a diferença se lê no texto e na forma, nunca só na cor.
 * Abaixo de 640 px cada linha vira um grupo empilhado (case.css), com o nome do harness em rótulo
 * (data-label); os roles explícitos mantêm a semântica de tabela quando o display muda.
 */
export function HarnessTable({ h }: { h: Harnesses }) {
  return (
    <table role="table" className="case-table mt-8 w-full text-left text-sm">
      <caption className="mt-3 caption-bottom text-left text-sm text-papel-400">{h.caption}</caption>
      <thead role="rowgroup">
        <tr role="row">
          <th role="columnheader" scope="col">{h.head.aspect}</th>
          <th role="columnheader" scope="col">{h.head.space}</th>
          <th role="columnheader" scope="col">{h.head.platform}</th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        {h.rows.map((r) => (
          <tr role="row" key={r.aspect} data-same={r.same ? "" : undefined}>
            <th role="rowheader" scope="row">{r.aspect}</th>
            {r.same ? (
              <td role="cell" colSpan={2}>
                <span className="case-same-label">{h.sameLabel}</span>
                <span className="text-papel-50">
                  <Rich text={r.same} />
                </span>
              </td>
            ) : (
              <>
                <td role="cell" data-label={h.head.space}>
                  <Rich text={r.space ?? ""} />
                </td>
                <td role="cell" data-label={h.head.platform}>
                  <Rich text={r.platform ?? ""} />
                </td>
              </>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
