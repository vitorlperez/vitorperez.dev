/**
 * Contrato de conteúdo do site (direcao.md §7, §8). PT e EN implementam o MESMO SiteDict,
 * então faltar uma chave quebra o build. Mudanças neste arquivo passam pelo piloto.
 */
import type { Lang } from "@/lib/i18n/config";

/** Âncoras iguais nos dois idiomas (§5). */
export const SECTION_IDS = [
  "pergunte", "arquivio", "experiencia", "fluxo", "projetos", "curiosidades", "contato",
] as const;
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

/**
 * @deprecated direcao-v2 §1.4: os logos saem de lib/brands.ts; este campo deixa de ser lido e a
 * V3 o remove do conteúdo.
 */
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

/**
 * Texto que sai da vista e vai para um Disclosure (direcao-v2 §3.3): continua o mesmo item, até
 * ~120 palavras. `label` é verbo + objeto ("Ver cada etapa"; nunca "Saiba mais"). Sem `body`, o
 * Disclosure mostra conteúdo estruturado que já existe na seção (destaques, tabela, diagrama).
 */
export type MoreBlock = {
  label: string;
  body?: string[];
};

/** V10 (#fluxo): papel global do hh, como `hh config` o lista. */
export type HarnessRole = {
  id: string;                                  // nome do papel no hh (pilot, scout…)
  model: "haiku" | "sonnet" | "opus";
  effort: "low" | "medium" | "high";
  skills: string[];
  does: string;                                // a descrição do papel, encurtada (só no Disclosure)
};

export type HarnessBlock = {
  title: string;                               // "Herdr e hh"
  lead: string;                                // ≤ 16 palavras, à vista
  diagram: {
    title: string;                             // <title> do SVG
    desc: string;                              // <desc>: o diagrama inteiro em prosa
    pilot: string;                             // id do papel, igual à lista ("pilot")
    lanes: string;                             // "tarefas em paralelo" (não são as lanes do hh)
    /** Uma por tarefa: [quem executa, quem revisa], com os ids dos papéis da lista. */
    tracks: [string, string][];
    rejects: string;                           // legenda do retorno tracejado
    delivery: [string, string];                // 2 linhas: "entrega" / "com evidência"
  };
  rolesLabel: string;                          // nome acessível da lista de papéis
  /** Chave da lista: cabeçalho das colunas e os 3 níveis do medidor de esforço. */
  key: { role: string; model: string; effort: string; levels: Record<HarnessRole["effort"], string> };
  efforts: Record<HarnessRole["effort"], string>;  // texto do medidor para leitor de tela
  roles: HarnessRole[];
  /** Detalhes: o que cada papel e cada skill faz. */
  more: {
    label: string;
    rolesTitle: string;
    skillsTitle: string;
    skillsNote: string;
    skills: { name: string; description: string }[];
  };
};

/**
 * Rótulos de um modal (direcao-v2 §3.3). O conteúdo vem dos campos que já existem na seção (ex.:
 * workflow.herdr, workflow.setup); aqui só o que é do próprio modal.
 */
export type DialogText = {
  /** Texto do botão que abre: verbo + objeto ("Reproduzir meu setup"). */
  trigger: string;
  /** Título do modal. */
  title: string;
  /** aria-label do botão X ("Fechar" / "Close"). */
  close: string;
};

/** Legenda + texto alternativo de um print do caso do Herdr (V8). */
/** `name`: nome curto (sr-only) que distingue os links "Ver em tamanho real" dos dois prints. */
export type CaseShotText = { caption: string; alt: string; name: string };

/**
 * V8 · Caso real do Herdr: a rodada v2 deste site. Fontes: direcao-v2.md §(e) (fluxo e esteiras),
 * .herdr/runs/revisar-*-v1..v7 (reprovações), .herdr/runs/revisar-visual-v7*.md e v7-estado.md
 * (revisão), os 2 prints do Herdr (horários, agentes, US$). Fica fechado no modal (não soma texto à vista).
 */
export type HerdrCase = {
  title: string;
  lead: string;
  flow: {
    title: string;
    /** Sequência real (feedback → direção → aprovação → esteiras → revisão). */
    steps: string[];
    lanesTitle: string;
    /** Rótulo do número: 0, 1 e plural ("{n}" vem de `rejected`). */
    rejectedLabel: { zero: string; one: string; other: string };
    /**
     * V1–V7: nome curto + rodadas de revisão com veredito REPROVADO (linha 3 de cada
     * .herdr/runs/revisar-{codigo,visual,texto}-vN, arquivos rodadaN.md). Tabela com as fontes: v8-estado.md, "Rodada 2".
     */
    lanes: { id: string; name: string; rejected: number }[];
  };
  shots: {
    /** Print 01 (piloto + tripulação) e painel da tripulação do print 02. */
    pilot: CaseShotText;
    crew: CaseShotText;
    /** Rótulo do link para a imagem em tamanho real. */
    openFull: string;
  };
  review: {
    title: string;
    lead: string;
    rounds: { label: string; approved: boolean; verdict: string; text: string }[];
  };
  beforeAfter: {
    title: string;
    before: string;
    after: string;
    desktop: { before: string; after: string };   // alts 1440
    mobile: { before: string; after: string };    // alts 390
  };
};

/** Linha de ledger de definição (termo à esquerda, detalhe à direita). Sem numeração. */
export type DefinitionItem = { term: string; detail: string };
/** Número com rótulo e data opcional ("~03/12/2026"); sempre com fonte no arquivo de conteúdo. */
export type FactLine = { value: string; label: string; asOf?: string };
export type CuriosityStepId = "script" | "validate" | "approve" | "audio" | "visual" | "render";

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
    /** Nenhum componente lê (V13): opcional e fora do dict. */
    demoTitle?: string;
    architecture: { title: string; alt: string };
    /** "Como o Arquivio funciona": os parágrafos + o diagrama A2. */
    more?: MoreBlock;
  };
  experience: {
    title: string;
    lead?: string;
    filter: { label: string; all: string };
    showDemo: string;
    hideDemo: string;
    /** "Detalhes" de cada linha: destaques + números com fonte (o conteúdo vem da própria entrada). */
    more?: MoreBlock;
    entries: ExperienceEntry[];
  };
  workflow: {
    title: string;                 // "Fluxo com IA" / "AI workflow"
    lead: string;                  // 1 frase
    /** v3: diagrama "tipo vídeo" do pedido de ponta a ponta (opcional até a A2). */
    flow?: {
      title: string;
      nodes: {
        request: string; pilot: string; agents: [string, string, string]; review: string;
        delivery: [string, string]; rejected: string; approved: string;
      };
      steps: { term: string; text: string }[]; // exatamente 7
    };
    /** v3: "O que há por trás", no lugar de `herdr` e `harness` (opcional até a A2). */
    how?: {
      title: string;
      body: string[];
      roles: {
        label: string; note: string;
        list: { id: string; model: string; does: string; skills: string[] }[];
      };
      links: LinkItem[];
    };
    /**
     * V10: o Herdr + hh à vista. Papéis globais e skills = saída de `hh config`; descrição de cada
     * skill = frontmatter do SKILL.md dela. O esforço é um medidor (texto só para leitor de tela).
     */
    harness?: HarnessBlock;
    herdr: {
      title: string;               // "Herdr"
      body: string[];              // 2–3 frases (A1, A2)
      stack: string[];             // A8
      links: LinkItem[];           // repo do harness hh + herdr.dev (E10e)
      principlesTitle: string;     // "Como o hh decide" / "How hh decides"
      principles: DefinitionItem[];// exatamente 4 (A3/A4, A5, A6/A7)
    };
    method: {
      title: string;               // "Num projeto da Reino Capital"
      lead: string;                // 1 frase
      facts: FactLine[];           // exatamente 3 (A9–A11)
    };
    /** "Reproduza o meu setup": guia de instalação + prompt literal do repo herdr-harness. */
    setup?: {
      title: string;
      lead: string;
      steps: { label: string; code: string }[];        // passos do README do repo
      prompt: { title: string; text: string; copyLabel: string }; // texto literal de PROMPT.md
      repo: LinkItem;                                  // repo público do harness
      /** v3: os 2 links (hh no GitHub e herdr.dev); substitui `repo` (opcional até a A2). */
      links?: LinkItem[];
    };
    /** Skills próprias do Vitor (só as dele). */
    skills?: { name: string; description: string }[];
    behindTheScenes: {
      title: string;               // "Bastidores deste site"
      /** Frase com {rejected} preenchido pelo motor da demo (nunca escrito à mão). */
      lead: string;
      demoTitle: string;
      /** Os parágrafos de depois da demo. */
      more?: MoreBlock;
    };
    /** V8: caso real do Herdr (esta rodada v2 do site). Mora no modal "Como funciona o hh". */
    herdrCase?: HerdrCase;
    /** Teto de 2 modais no site (§3.3): "Como funciona o hh" (herdr) e "Reproduzir meu setup" (setup). */
    dialogs?: {
      herdr?: DialogText;
      setup?: DialogText;
    };
  };
  projects: {
    title: string;
    archivedLabel: string;
    openApp: string;
    /** Prefixo sr-only da lista de tecnologias de cada projeto. */
    stackLabel?: string;
    entries: ProjectEntry[];
  };
  curiosities: {
    title: string;                 // "Curiosidades" / "Fun facts"
    lead: string;
    pipeline: {
      title: string;
      steps: { id: CuriosityStepId; label: string; detail: string }[]; // 6, em ordem (C2–C5)
      /** "Ver cada etapa": o detail de cada passo. */
      more?: MoreBlock;
    };
    cost: {
      title: string;
      caption: string;             // legenda acessível da tabela
      lines: { label: string; tech?: string; value: string; step: CuriosityStepId }[]; // 4 (C8)
      total: { label: string; value: string };
      note: string;                // "render de 10–20 min num Mac"
      /** "Ver a conta": tabela + nota. */
      more?: MoreBlock;
    };
    /** more: "Contexto dos números" (datas, retenção, CTR, frase de medição). */
    facts: { title: string; items: FactLine[]; more?: MoreBlock };   // 4 (C11–C14)
    channel: {
      name: string;                // "Regras Para Dormir"
      handle: string;              // "@RegrasParaDormir"
      href: string;                // C1
      cta: string;                 // "Ver o canal no YouTube"
      closing: string;             // 1 frase
    };
    /** Fato pessoal com foto (perfil.md, decisão de 2026-12-04): só "casado"; sem nome, data nem local. */
    personal?: {
      title: string;
      text: string;
      photo: { avif: string; webp: string; width: number; height: number; alt: string };
    };
  };
  contact: {
    title: string;
    about: string[];
    closing: string;
    email: string;
    copyEmail: string;
    copyProfile: string;
    copied: string;
    /** Rótulos específicos de "copiado" (sem eles, vale `copied`). */
    copiedEmail?: string;
    copiedProfile?: string;
    /** Resumo factual em Markdown para "Copiar perfil". */
    profileMarkdown: string;
    links: LinkItem[];
    /** "Mais sobre mim": os parágrafos de `about` que saem da vista. */
    more?: MoreBlock;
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
