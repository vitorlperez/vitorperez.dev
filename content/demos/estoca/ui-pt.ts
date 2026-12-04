import type { EstocaUi } from "./types";

// Textos da janela (chunk lazy da demo, junto com os pedidos de ./pt.ts).

export const ui: EstocaUi = {
  title: "Roteamento multi-tenant por subdomínio",
  caption:
    "Tenant é cada empresa-cliente da plataforma, com endereço e banco de dados próprios. Reconstrução didática do roteamento que o Vitor implementou no Django da Estoca: o subdomínio escolhe o tenant e o tenant escolhe o banco. Troque o subdomínio e veja o mesmo código abrir outro banco, ou parar no 404 quando o tenant não existe.",
  addressLabel: "Subdomínio do request",
  send: "Enviar request",
  shortcutsLabel: "Tenants",
  shortcuts: ["acme", "norte", "ribeira"],
  tryMissing: "Tentar um que não existe",
  missingSlug: "atlas",
  errEmpty: "Digite um subdomínio, ex.: acme.",
  errInvalid: "Só minúsculas, números e hífen.",
  stepsLabel: "Caminho do request",
  steps: ["Subdomínio", "Middleware resolve o tenant", "Conexão com o banco"],
  waiting: "Aguardando request",
  slugIs: "slug: {slug}",
  notFound: "Tenant não encontrado",
  notOpened: "Nenhum banco aberto",
  ordersCount: "{n} pedidos",
  resultLabel: "Pedidos do tenant",
  emptyResult: "Escolha um tenant e envie o request. A tabela vem do banco dele.",
  routing: "Roteando request…",
  notFoundBody: "O middleware para antes de tocar em qualquer banco.",
  cols: ["Pedido", "Destino", "Status", "Atualizado"],
  status: { picking: "Separando", transit: "Em trânsito", delivered: "Entregue", waiting: "Na doca" },
  codeLabel: "Roteador de banco (pseudocódigo)",
  announceOk: "Request para {slug} roteado para {db}: {n} pedidos.",
  announceNotFound: "404: tenant {slug} não encontrado.",
};
