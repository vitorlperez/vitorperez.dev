"use client";

import { tenants } from "@/content/demos/estoca/en";
import { ui } from "@/content/demos/estoca/ui-en";
import { getUiStrings } from "@/lib/i18n/ui";
import EstocaApp from "./EstocaApp";

const kit = getUiStrings("en");

/** EN entry: the chunk carries only the English orders. */
export default function EstocaEn() {
  return <EstocaApp ui={ui} tenants={tenants} resetLabel={kit.reset} fictionalLabel={kit.fictional} />;
}
