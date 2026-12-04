"use client";

import { copy } from "@/content/demos/harness/pt";
import HarnessApp from "./HarnessApp";

/** Entrada Pt: o chunk leva só o registro, o motor e os textos neste idioma. */
export default function HarnessPt({ title }: { title: string }) {
  return <HarnessApp copy={copy} title={title} />;
}
