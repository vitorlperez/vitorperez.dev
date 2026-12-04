"use client";

import { copy } from "@/content/demos/allstacks/en";
import { ui } from "@/content/demos/allstacks/ui-en";
import { getUiStrings } from "@/lib/i18n/ui";
import AllstacksApp from "./AllstacksApp";

const kit = getUiStrings("en");

/** Entrada En: o chunk leva só as respostas em inglês. */
export default function AllstacksEn() {
  return <AllstacksApp ui={ui} copy={copy} resetLabel={kit.reset} fictionalLabel={kit.fictional} />;
}
