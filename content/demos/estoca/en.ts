import type { Tenant } from "./types";

// Made-up tenants and orders for the demo. Not Estoca customers.

export const tenants: readonly Tenant[] = [
  {
    slug: "acme",
    name: "Acme Housewares",
    orders: [
      { id: "ACM-1042", to: "Campinas, SP", status: "transit", updated: "4 min ago" },
      { id: "ACM-1041", to: "Curitiba, PR", status: "picking", updated: "12 min ago" },
      { id: "ACM-1039", to: "Belo Horizonte, MG", status: "delivered", updated: "1 h ago" },
      { id: "ACM-1036", to: "Santos, SP", status: "waiting", updated: "2 h ago" },
    ],
  },
  {
    slug: "norte",
    name: "Norte Distribution",
    orders: [
      { id: "NRT-0388", to: "Manaus, AM", status: "picking", updated: "2 min ago" },
      { id: "NRT-0387", to: "Belém, PA", status: "waiting", updated: "25 min ago" },
      { id: "NRT-0381", to: "Porto Velho, RO", status: "transit", updated: "3 h ago" },
      { id: "NRT-0377", to: "Santarém, PA", status: "delivered", updated: "yesterday" },
    ],
  },
  {
    slug: "ribeira",
    name: "Ribeira Cosmetics",
    orders: [
      { id: "RIB-2210", to: "Recife, PE", status: "delivered", updated: "8 min ago" },
      { id: "RIB-2209", to: "Salvador, BA", status: "transit", updated: "40 min ago" },
      { id: "RIB-2207", to: "Fortaleza, CE", status: "transit", updated: "2 h ago" },
      { id: "RIB-2204", to: "Natal, RN", status: "picking", updated: "5 h ago" },
    ],
  },
];
