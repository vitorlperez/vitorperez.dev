import type { SectionProps } from "@/content/site/types";

// STUB da esteira E1 — posse transferida para a esteira dona da seção.
export default async function ContactSection({ dict }: SectionProps) {
  return (
    <section id="contato" aria-labelledby="contato-titulo" className="section-y">
      <h2 id="contato-titulo" className="text-2xl font-semibold">
        {dict.contact.title}
      </h2>
    </section>
  );
}
