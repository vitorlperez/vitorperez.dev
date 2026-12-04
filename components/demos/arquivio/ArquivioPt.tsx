"use client";

import data from "@/content/demos/arquivio/pt";
import ArquivioApp from "./ArquivioApp";

/** Entrada PT: o chunk leva só os dados em português. */
export default function ArquivioPt({ title }: { title: string }) {
  return <ArquivioApp lang="pt" title={title} data={data} />;
}
