import type { Tenant } from "./types";

// Tenants e pedidos inventados para a demo. Não são clientes da Estoca.

export const tenants: readonly Tenant[] = [
  {
    slug: "acme",
    name: "Acme Utilidades",
    orders: [
      { id: "ACM-1042", to: "Campinas, SP", status: "transit", updated: "há 4 min" },
      { id: "ACM-1041", to: "Curitiba, PR", status: "picking", updated: "há 12 min" },
      { id: "ACM-1039", to: "Belo Horizonte, MG", status: "delivered", updated: "há 1 h" },
      { id: "ACM-1036", to: "Santos, SP", status: "waiting", updated: "há 2 h" },
    ],
  },
  {
    slug: "norte",
    name: "Norte Distribuidora",
    orders: [
      { id: "NRT-0388", to: "Manaus, AM", status: "picking", updated: "há 2 min" },
      { id: "NRT-0387", to: "Belém, PA", status: "waiting", updated: "há 25 min" },
      { id: "NRT-0381", to: "Porto Velho, RO", status: "transit", updated: "há 3 h" },
      { id: "NRT-0377", to: "Santarém, PA", status: "delivered", updated: "ontem" },
    ],
  },
  {
    slug: "ribeira",
    name: "Ribeira Cosméticos",
    orders: [
      { id: "RIB-2210", to: "Recife, PE", status: "delivered", updated: "há 8 min" },
      { id: "RIB-2209", to: "Salvador, BA", status: "transit", updated: "há 40 min" },
      { id: "RIB-2207", to: "Fortaleza, CE", status: "transit", updated: "há 2 h" },
      { id: "RIB-2204", to: "Natal, RN", status: "picking", updated: "há 5 h" },
    ],
  },
];
