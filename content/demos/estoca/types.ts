/** Dados da demo Estoca (§6.2). Tudo fictício: tenants, pedidos e código. */

export type OrderStatus = "picking" | "transit" | "delivered" | "waiting";

export type Order = {
  id: string;
  /** Destino (cidade/UF). */
  to: string;
  status: OrderStatus;
  /** "há 4 min" — texto pronto, sem relógio real. */
  updated: string;
};

export type Tenant = {
  /** Subdomínio: acme → acme.estoca.app → db_acme. */
  slug: string;
  /** Nome fictício do cliente. */
  name: string;
  /** Exatamente 4 pedidos (a tabela tem altura fixa). */
  orders: readonly Order[];
};

/** Textos da janela. Só o necessário para desenhar o estado inicial vive aqui (vai no First Load). */
export type EstocaUi = {
  title: string;
  /** 2 frases sob a janela: o que a demo mostra. */
  caption: string;
  addressLabel: string;
  send: string;
  shortcutsLabel: string;
  /** Slugs dos atalhos (= slugs de `tenants`, conferido no teste). Fica no ui para a réplica
   *  estática desenhar os atalhos sem levar os pedidos para o First Load. */
  shortcuts: readonly string[];
  /** Rótulo do atalho de tenant inexistente. */
  tryMissing: string;
  /** Slug usado pelo atalho (não existe em `tenants`). */
  missingSlug: string;
  errEmpty: string;
  errInvalid: string;
  stepsLabel: string;
  steps: readonly [string, string, string];
  waiting: string;
  /** "slug: {slug}" */
  slugIs: string;
  notFound: string;
  notOpened: string;
  /** "{n} pedidos" */
  ordersCount: string;
  resultLabel: string;
  emptyResult: string;
  routing: string;
  notFoundBody: string;
  cols: readonly [string, string, string, string];
  status: Record<OrderStatus, string>;
  codeLabel: string;
  /** Anúncios do aria-live. {slug} {db} {n} */
  announceOk: string;
  announceNotFound: string;
};
