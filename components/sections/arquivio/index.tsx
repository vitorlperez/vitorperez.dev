import type { SectionProps } from "@/content/site/types";

// STUB da esteira E1 — posse transferida para a esteira dona da seção.
export default async function ArquivioSection({ dict }: SectionProps) {
  return (
    <section id="arquivio" aria-labelledby="arquivio-titulo" className="section-y">
      <h2 id="arquivio-titulo" className="text-2xl font-semibold">
        {dict.arquivio.title}
      </h2>
    </section>
  );
}
