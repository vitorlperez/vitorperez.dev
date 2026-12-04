/**
 * Contrato de conteúdo do site (direcao.md §7, §8). PT e EN implementam o MESMO SiteDict,
 * então faltar uma chave quebra o build. Mudanças neste arquivo passam pelo piloto.
 */
import type { Lang } from "@/lib/i18n/config";

/** Âncoras iguais nos dois idiomas (§5). */
export const SECTION_IDS = ["pergunte", "arquivio", "experiencia", "projetos", "contato"] as const;
export type SectionId = (typeof SECTION_IDS)[number];

/** Âncora interna, ex.: "#experiencia-estoca". */
export type Anchor = `#${string}`;

/** Demos montadas pela seção de experiência (§6). Arquivio tem seção própria. */
export type LedgerDemoId = "estoca" | "allstacks" | "cloudiabot";

export type LinkItem = {
  label: string;
  href: string;
  /** Rótulo acessível quando o texto visível não basta (ex.: ícone). */
  ariaLabel?: string;
};

export type Citation = {
  /** Texto do chip, ex.: "Estoca". */
  label: string;
  href: Anchor;
};

/** Uma resposta pré-escrita da caixa "Pergunte ao arquivo" (§5.1). */
export type AskEntry = {
  id: string;
  /** Pergunta canônica (também usada como sugestão, quando listada em hero.ask.suggestions). */
  question: string;
  /** Palavras-chave e sinônimos (normalizados em lib/ask: sem acento, minúsculas). */
  keywords: string[];
  /** 1–3 frases. */
  answer: string;
  citations: Citation[];
};

/** Número público com fonte (vem de numeros-midia.md). Sem sourceUrl, não entra. */
export type Metric = {
  value: string;
  label: string;
  sourceUrl: string;
};

/** Logo monocromático (SVG currentColor em public/media/logos/). Ausente → wordmark em texto. */
export type LogoSlot = {
  src: string;
  alt: string;
};

export type ExperienceEntry = {
  /** Slug usado na âncora `#experiencia-<id>`. */
  id: string;
  company: string;
  role: string;
  period: string;
  location?: string;
  summary: string;
  highlights: string[];
  /** Tecnologias — alimentam o filtro (§5.3). */
  stack: string[];
  links?: LinkItem[];
  demo?: LedgerDemoId;
  metrics?: Metric[];
  logo?: LogoSlot;
};

export type ProjectEntry = {
  id: string;
  name: string;
  description: string;
  stack: string[];
  year: string;
  links: LinkItem[];
  /** true → fica recolhido em "Estudos antigos". */
  archived?: boolean;
};

export type SiteDict = {
  meta: {
    title: string;
    description: string;
    ogImageAlt: string;
  };
  nav: {
    skipToContent: string;
    indexLabel: string;
    openIndex: string;
    closeIndex: string;
    items: { id: SectionId; label: string }[];
    langSwitch: {
      /** aria-label do link para o outro idioma, ex.: "Mudar idioma para English". */
      ariaLabel: string;
    };
  };
  hero: {
    name: string;
    role: string;
    tagline: string;
    current: string;
    avatarAlt: string;
    companies: { name: string; href?: Anchor; logo?: LogoSlot }[];
    ask: {
      label: string;
      placeholder: string;
      submit: string;
      clear: string;
      shortcutHint: string;
      /** Textos das sugestões tocáveis (devem casar com AskEntry.question). */
      suggestions: string[];
      noMatch: string;
      disclaimer: string;
      citationsLabel: string;
    };
  };
  ask: AskEntry[];
  arquivio: {
    title: string;
    lead: string;
    body: string[];
    stack: string[];
    links: LinkItem[];
    demoTitle: string;
    architecture: { title: string; alt: string };
  };
  experience: {
    title: string;
    lead?: string;
    filter: { label: string; all: string };
    showDemo: string;
    hideDemo: string;
    entries: ExperienceEntry[];
  };
  projects: {
    title: string;
    archivedLabel: string;
    openApp: string;
    entries: ProjectEntry[];
  };
  contact: {
    title: string;
    about: string[];
    closing: string;
    email: string;
    copyEmail: string;
    copyProfile: string;
    copied: string;
    /** Resumo factual em Markdown para "Copiar perfil". */
    profileMarkdown: string;
    links: LinkItem[];
  };
  footer: {
    copyright: string;
    builtWith: string;
  };
};

/** Props de toda seção: `export default async function <X>Section({ dict, lang }: SectionProps)`. */
export type SectionProps = {
  dict: SiteDict;
  lang: Lang;
};

/** Props de toda demo: `export default function <X>Demo({ lang }: DemoProps)`. */
export type DemoProps = {
  lang: Lang;
};
