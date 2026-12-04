"use client";

import { copy } from "@/content/demos/cloudiabot/pt";
import { getUiStrings } from "@/lib/i18n/ui";
import CloudiabotApp from "./CloudiabotApp";

const kit = getUiStrings("pt");

/** Entrada Pt: o chunk leva só o roteiro e a interface neste idioma. */
export default function CloudiabotPt() {
  return <CloudiabotApp copy={copy} fictionalLabel={kit.fictional} />;
}
