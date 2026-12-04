import type { SiteDict } from "../types";

// STUB da esteira E1 — conteúdo real é da esteira E2 (content/site/pt/**).
// Todo texto marcado TODO-E2 é placeholder e deve sair antes do deploy.
const dict: SiteDict = {
  meta: {
    title: "Vitor Perez",
    description: "TODO-E2: meta description (pt)",
    ogImageAlt: "TODO-E2: alt da imagem OG (pt)",
  },
  nav: {
    skipToContent: "Pular para o conteúdo",
    indexLabel: "Índice",
    openIndex: "TODO-E2: abrir índice (pt)",
    closeIndex: "TODO-E2: fechar índice (pt)",
    items: [
      { id: "pergunte", label: "Pergunte" },
      { id: "arquivio", label: "Arquivio" },
      { id: "experiencia", label: "Experiência" },
      { id: "projetos", label: "Projetos" },
      { id: "contato", label: "Contato" },
    ],
    langSwitch: { ariaLabel: "Mudar idioma para English" },
  },
  hero: {
    name: "Vitor Perez",
    role: "TODO-E2: cargo (pt)",
    tagline: "TODO-E2: linha do hero (pt)",
    current: "TODO-E2: onde trabalha hoje (pt)",
    avatarAlt: "TODO-E2: alt do avatar (pt)",
    companies: [],
    ask: {
      label: "TODO-E2: rótulo da caixa (pt)",
      placeholder: "TODO-E2: placeholder (pt)",
      submit: "TODO-E2: enviar (pt)",
      clear: "TODO-E2: limpar (pt)",
      shortcutHint: "TODO-E2: dica do atalho / (pt)",
      suggestions: [],
      noMatch: "TODO-E2: sem resultado (pt)",
      disclaimer: "TODO-E2: aviso de respostas pré-escritas (pt)",
      citationsLabel: "TODO-E2: fontes (pt)",
    },
  },
  ask: [],
  arquivio: {
    title: "Arquivio",
    lead: "TODO-E2: lead do Arquivio (pt)",
    body: [],
    stack: [],
    links: [],
    demoTitle: "TODO-E2: título da demo (pt)",
    architecture: { title: "TODO-E2: arquitetura (pt)", alt: "TODO-E2: alt do diagrama (pt)" },
  },
  experience: {
    title: "Experiência",
    filter: { label: "TODO-E2: filtrar por tecnologia (pt)", all: "TODO-E2: todas (pt)" },
    showDemo: "TODO-E2: ver na prática (pt)",
    hideDemo: "TODO-E2: fechar demo (pt)",
    entries: [],
  },
  projects: {
    title: "Projetos",
    archivedLabel: "TODO-E2: estudos antigos (pt)",
    openApp: "TODO-E2: abrir app (pt)",
    entries: [],
  },
  contact: {
    title: "Contato",
    about: [],
    closing: "TODO-E2: frase de fechamento (pt)",
    email: "TODO-E2",
    copyEmail: "TODO-E2: copiar e-mail (pt)",
    copyProfile: "TODO-E2: copiar perfil em Markdown (pt)",
    copied: "TODO-E2: copiado (pt)",
    profileMarkdown: "TODO-E2",
    links: [],
  },
  footer: {
    copyright: "© 2026 Vitor Perez",
    builtWith: "TODO-E2: feito com Next.js (pt)",
  },
};

export default dict;
