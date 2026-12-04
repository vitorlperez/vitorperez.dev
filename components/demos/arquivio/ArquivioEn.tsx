"use client";

import data from "@/content/demos/arquivio/en";
import ArquivioApp from "./ArquivioApp";

/** EN entry: the chunk ships only the English data. */
export default function ArquivioEn({ title }: { title: string }) {
  return <ArquivioApp lang="en" title={title} data={data} />;
}
