"use client";

import { copy } from "@/content/demos/cloudiabot/en";
import { getUiStrings } from "@/lib/i18n/ui";
import CloudiabotApp from "./CloudiabotApp";

const kit = getUiStrings("en");

/** Entrada En: o chunk leva só o roteiro e a interface neste idioma. */
export default function CloudiabotEn() {
  return <CloudiabotApp copy={copy} fictionalLabel={kit.fictional} />;
}
