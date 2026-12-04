"use client";

import { copy } from "@/content/demos/allstacks/pt";
import { ui } from "@/content/demos/allstacks/ui-pt";
import { getUiStrings } from "@/lib/i18n/ui";
import AllstacksApp from "./AllstacksApp";

const kit = getUiStrings("pt");

/** Entrada Pt: o chunk leva só as respostas em português. */
export default function AllstacksPt() {
  return <AllstacksApp ui={ui} copy={copy} resetLabel={kit.reset} fictionalLabel={kit.fictional} />;
}
