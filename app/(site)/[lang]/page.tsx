import { notFound } from "next/navigation";
import ArquivioSection from "@/components/sections/arquivio";
import ContactSection from "@/components/sections/contact";
import CuriositiesSection from "@/components/sections/curiosities";
import ExperienceSection from "@/components/sections/experience";
import HeroSection from "@/components/sections/hero";
import ProjectsSection from "@/components/sections/projects";
import WorkflowSection from "@/components/sections/workflow";
import { isLang } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";

// Composição na ordem de direcao-ia-curiosidades.md §1: #pergunte → #arquivio → #experiencia →
// #fluxo (com #fluxo-bastidores) → #projetos → #curiosidades → #contato.
export default async function LangPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const dict = await getDictionary(lang);

  return (
    <>
      <HeroSection dict={dict} lang={lang} />
      <ArquivioSection dict={dict} lang={lang} />
      <ExperienceSection dict={dict} lang={lang} />
      <WorkflowSection dict={dict} lang={lang} />
      <ProjectsSection dict={dict} lang={lang} />
      <CuriositiesSection dict={dict} lang={lang} />
      <ContactSection dict={dict} lang={lang} />
    </>
  );
}
