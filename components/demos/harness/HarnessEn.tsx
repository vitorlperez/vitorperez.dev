"use client";

import { copy } from "@/content/demos/harness/en";
import HarnessApp from "./HarnessApp";

/** Entrada En: o chunk leva só o registro, o motor e os textos neste idioma. */
export default function HarnessEn({ title }: { title: string }) {
  return <HarnessApp copy={copy} title={title} />;
}
