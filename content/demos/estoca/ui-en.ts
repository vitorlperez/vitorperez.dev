import type { EstocaUi } from "./types";

// Window copy (lazy demo chunk, together with the orders in ./en.ts).

export const ui: EstocaUi = {
  title: "Multi-tenant routing by subdomain",
  caption:
    "A tenant is each client company on the platform, with its own address and database. A teaching rebuild of the routing Vitor implemented in Estoca's Django app: the subdomain picks the tenant and the tenant picks the database. Change the subdomain and watch the same code open a different database, or stop at a 404 when the tenant doesn't exist.",
  addressLabel: "Request subdomain",
  send: "Send request",
  shortcutsLabel: "Tenants",
  shortcuts: ["acme", "norte", "ribeira"],
  tryMissing: "Try one that doesn't exist",
  missingSlug: "atlas",
  errEmpty: "Type a subdomain, e.g. acme.",
  errInvalid: "Only lowercase, numbers and hyphens.",
  stepsLabel: "Request path",
  steps: ["Subdomain", "Middleware resolves the tenant", "Database connection"],
  waiting: "Waiting for a request",
  slugIs: "slug: {slug}",
  notFound: "Tenant not found",
  notOpened: "No database opened",
  ordersCount: "{n} orders",
  resultLabel: "Tenant orders",
  emptyResult: "Pick a tenant and send the request. The table comes from its database.",
  routing: "Routing request…",
  notFoundBody: "The middleware stops before touching any database.",
  cols: ["Order", "Destination", "Status", "Updated"],
  status: { picking: "Picking", transit: "In transit", delivered: "Delivered", waiting: "At dock" },
  codeLabel: "Database router (pseudocode)",
  announceOk: "Request for {slug} routed to {db}: {n} orders.",
  announceNotFound: "404: tenant {slug} not found.",
};
