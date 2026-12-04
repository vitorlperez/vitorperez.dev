import type { SectionProps } from "@/content/site/types";

// STUB da esteira E1 — posse transferida para a esteira dona da seção.
export default async function ProjectsSection({ dict }: SectionProps) {
  return (
    <section id="projetos" aria-labelledby="projetos-titulo" className="section-y">
      <h2 id="projetos-titulo" className="text-2xl font-semibold">
        {dict.projects.title}
      </h2>
    </section>
  );
}
