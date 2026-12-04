"use client";

import data from "@/content/demos/arquivio/pt";
import ui from "@/content/demos/arquivio/ui-pt";
import ArquivioApp from "./ArquivioApp";

/** Entrada PT: o chunk leva só os dados e as strings em português. */
export default function ArquivioPt() {
  return <ArquivioApp lang="pt" data={data} ui={ui} />;
}
