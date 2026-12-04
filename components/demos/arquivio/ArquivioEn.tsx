"use client";

import data from "@/content/demos/arquivio/en";
import ui from "@/content/demos/arquivio/ui-en";
import ArquivioApp from "./ArquivioApp";

/** EN entry: the chunk ships only the English data and strings. */
export default function ArquivioEn() {
  return <ArquivioApp lang="en" data={data} ui={ui} />;
}
