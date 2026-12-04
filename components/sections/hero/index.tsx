import type { SectionProps } from "@/content/site/types";

// STUB da esteira E1 — posse transferida para a esteira dona da seção.
export default async function HeroSection({ dict }: SectionProps) {
  return (
    <section id="pergunte" aria-labelledby="pergunte-titulo" className="section-y">
      <h1 id="pergunte-titulo" className="text-display font-bold">
        {dict.hero.name}
      </h1>
    </section>
  );
}
