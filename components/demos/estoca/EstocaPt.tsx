"use client";

import { tenants } from "@/content/demos/estoca/pt";
import { ui } from "@/content/demos/estoca/ui-pt";
import { getUiStrings } from "@/lib/i18n/ui";
import EstocaApp from "./EstocaApp";

const kit = getUiStrings("pt");

/** Entrada PT: o chunk leva só os pedidos em português. */
export default function EstocaPt() {
  return <EstocaApp ui={ui} tenants={tenants} resetLabel={kit.reset} fictionalLabel={kit.fictional} />;
}
