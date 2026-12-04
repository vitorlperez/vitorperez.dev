/**
 * Motor da demo Estoca (§6.2): sem React, sem DOM — testado em engine.test.mjs.
 * Simula o caminho de um request: host → slug → tenant → banco `db_<slug>`.
 */
import type { Tenant } from "@/content/demos/estoca/types";

export const ROOT_DOMAIN = "estoca.app";

/** Rótulo DNS: minúsculas, dígitos e hífen, sem hífen nas pontas, até 63 caracteres. */
const LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

export type ParseResult = { ok: true; slug: string } | { ok: false; error: "empty" | "invalid" };

/**
 * Extrai o slug do que a pessoa digitou. Aceita "acme", "ACME ", "acme.estoca.app",
 * "https://acme.estoca.app/pedidos". Como no roteador real, o slug é o 1º rótulo do host.
 */
export function parseSlug(input: string): ParseResult {
  let host = input.trim().toLowerCase();
  if (!host) return { ok: false, error: "empty" };
  host = host.replace(/^[a-z][a-z0-9+.-]*:\/\//, ""); // protocolo
  host = host.split(/[/?#]/, 1)[0] ?? ""; // caminho, query, fragmento
  host = host.replace(/:\d+$/, ""); // porta
  if (host === ROOT_DOMAIN) return { ok: false, error: "empty" }; // domínio raiz: sem subdomínio
  if (host.endsWith(`.${ROOT_DOMAIN}`)) host = host.slice(0, -(ROOT_DOMAIN.length + 1));
  const slug = host.split(".", 1)[0] ?? "";
  if (!slug) return { ok: false, error: "empty" };
  return LABEL.test(slug) ? { ok: true, slug } : { ok: false, error: "invalid" };
}

export type RouteResult =
  | { kind: "ok"; slug: string; db: string; tenant: Tenant }
  | { kind: "not_found"; slug: string };

/** Middleware + roteador de banco: resolve o tenant e o nome do banco dele. */
export function route(slug: string, tenants: readonly Tenant[]): RouteResult {
  const tenant = tenants.find((t) => t.slug === slug);
  return tenant ? { kind: "ok", slug, db: dbName(slug), tenant } : { kind: "not_found", slug };
}

export function dbName(slug: string): string {
  return `db_${slug.replace(/-/g, "_")}`;
}

export function hostOf(slug: string): string {
  return `${slug}.${ROOT_DOMAIN}`;
}

/**
 * Fase do request no diagrama: 0 parado · 1 subdomínio · 2 middleware · 3 banco.
 * Um 404 para na fase 2. `finalPhase` é onde a animação termina.
 */
export type Phase = 0 | 1 | 2 | 3;

export function finalPhase(result: RouteResult): Phase {
  return result.kind === "ok" ? 3 : 2;
}

/** Linhas do pseudocódigo (0-based) que "executam" em cada fase. */
export function activeLines(phase: Phase, result: RouteResult | null): readonly number[] {
  if (phase === 1) return [0];
  if (phase === 2) return result?.kind === "not_found" ? [1, 2, 3] : [1];
  if (phase === 3) return [4, 5];
  return [];
}

/** Pseudocódigo do roteador (6 linhas), escrito do zero para a demo. */
export const CODE: readonly string[] = [
  'slug = host.split(".")[0]',
  "tenant = TENANTS.get(slug)",
  "if tenant is None:",
  "    return 404",
  'db = connect(f"db_{slug}")',
  "return db.query(Pedido).all()",
];

/** Troca {chave} por valor. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? String(values[k]) : m));
}
