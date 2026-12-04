import type { SiteDict } from "../types";

// STUB da esteira E1 — conteúdo real é da esteira E2 (content/site/en/**).
// Todo texto marcado TODO-E2 é placeholder e deve sair antes do deploy.
const dict: SiteDict = {
  meta: {
    title: "Vitor Perez",
    description: "TODO-E2: meta description (en)",
    ogImageAlt: "TODO-E2: alt da imagem OG (en)",
  },
  nav: {
    skipToContent: "Skip to content",
    indexLabel: "Index",
    openIndex: "TODO-E2: abrir índice (en)",
    closeIndex: "TODO-E2: fechar índice (en)",
    items: [
      { id: "pergunte", label: "Ask" },
      { id: "arquivio", label: "Arquivio" },
      { id: "experiencia", label: "Experience" },
      { id: "projetos", label: "Projects" },
      { id: "contato", label: "Contact" },
    ],
    langSwitch: { ariaLabel: "Switch language to Português" },
  },
  hero: {
    name: "Vitor Perez",
    role: "TODO-E2: cargo (en)",
    tagline: "TODO-E2: linha do hero (en)",
    current: "TODO-E2: onde trabalha hoje (en)",
    avatarAlt: "TODO-E2: alt do avatar (en)",
    companies: [],
    ask: {
      label: "TODO-E2: rótulo da caixa (en)",
      placeholder: "TODO-E2: placeholder (en)",
      submit: "TODO-E2: enviar (en)",
      clear: "TODO-E2: limpar (en)",
      shortcutHint: "TODO-E2: dica do atalho / (en)",
      suggestions: [],
      noMatch: "TODO-E2: sem resultado (en)",
      disclaimer: "TODO-E2: aviso de respostas pré-escritas (en)",
      citationsLabel: "TODO-E2: fontes (en)",
    },
  },
  ask: [],
  arquivio: {
    title: "Arquivio",
    lead: "TODO-E2: lead do Arquivio (en)",
    body: [],
    stack: [],
    links: [],
    demoTitle: "TODO-E2: título da demo (en)",
    architecture: { title: "TODO-E2: arquitetura (en)", alt: "TODO-E2: alt do diagrama (en)" },
  },
  experience: {
    title: "Experience",
    filter: { label: "TODO-E2: filtrar por tecnologia (en)", all: "TODO-E2: todas (en)" },
    showDemo: "TODO-E2: ver na prática (en)",
    hideDemo: "TODO-E2: fechar demo (en)",
    entries: [],
  },
  projects: {
    title: "Projects",
    archivedLabel: "TODO-E2: estudos antigos (en)",
    openApp: "TODO-E2: abrir app (en)",
    entries: [],
  },
  contact: {
    title: "Contact",
    about: [],
    closing: "TODO-E2: frase de fechamento (en)",
    email: "TODO-E2",
    copyEmail: "TODO-E2: copiar e-mail (en)",
    copyProfile: "TODO-E2: copiar perfil em Markdown (en)",
    copied: "TODO-E2: copiado (en)",
    profileMarkdown: "TODO-E2",
    links: [],
  },
  footer: {
    copyright: "© 2026 Vitor Perez",
    builtWith: "TODO-E2: feito com Next.js (en)",
  },
};

export default dict;
