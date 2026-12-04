import type { SectionProps } from "@/content/site/types";

// STUB da esteira E1 — posse transferida para a esteira dona da seção.
export default async function ExperienceSection({ dict }: SectionProps) {
  return (
    <section id="experiencia" aria-labelledby="experiencia-titulo" className="section-y">
      <h2 id="experiencia-titulo" className="text-2xl font-semibold">
        {dict.experience.title}
      </h2>
    </section>
  );
}
