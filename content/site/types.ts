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

/** Faixa estimada pelo próprio Vitor (perfil-experiencia); nunca contada nem arredondada. */
export type EstimateRange = { min: string; max: string; label: string };

export type ExperienceEntry = {
  /** Slug usado na âncora `#experiencia-<id>`. */
  id: string;
  company: string;
  role: string;
  period: string;
  location?: string;
  /** O que a empresa faz: ≤ 12 palavras, sem número. */
  context: string;
  /** Resultado em destaque: o que eu fiz, ≤ 18 palavras, 1ª pessoa. */
  summary: string;
  /** Faixa numérica à vista; o qualificador "estimativa minha" vem do componente. */
  estimate?: EstimateRange;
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

/** Um capítulo do diagrama tipo vídeo (#fluxo-diagrama): termo curto (régua) + frase (legenda). */
export type FlowStep = { term: string; text: string };

/** Legenda + texto alternativo de um print do caso do Herdr (V8). */
/** `name`: nome curto (sr-only) que distingue os links "Ver em tamanho real" dos dois prints. */
export type CaseShotText = { caption: string; alt: string; name: string };

/**
 * V8 · Caso real do Herdr: a rodada v2 deste site. Fontes: direcao-v2.md §(e) (fluxo e esteiras),
 * .herdr/runs/revisar-*-v1..v7 (reprovações), .herdr/runs/revisar-visual-v7*.md e v7-estado.md
 * (revisão), os 2 prints do Herdr (horários, agentes, US$). À vista na seção, em #fluxo-caso (sem modal desde a v3).
 */
export type HerdrCase = {
  title: string;
  lead: string;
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

/**
 * Página própria do case Herdr (`/[lang]/herdr`, direção v5). Texto em content/site/{pt,en}/herdr.ts.
 * Fatos só de docs/pesquisa/perfil.md (seção "Herdr + harness multiagente", 2026-12-13).
 */
/** Alt (o que se vê) e legenda curta de um print do case. */
export type HerdrPrintText = { alt: string; caption: string };
/** Um trilho de esteira: nome do harness e as etapas, na ordem. */
export type HerdrRail = { name: string; stages: { label: string; lock?: true; human?: true }[] };
export type HerdrFlowNodeId = "user" | "pilot" | "scout" | "designer" | "builder" | "reviewer";

/** Linha da tabela "um esqueleto, dois harnesses": `same` ocupa as duas colunas de dados. */
export type HerdrCaseRow = { aspect: string; same?: string; space?: string; platform?: string };

export type HerdrCasePage = {
  meta: { title: string; description: string };
  /** Link de volta para /{lang}#fluxo. */
  back: string;
  title: string;
  lead: string;
  /** Nota de autoria (bloco 0): o Herdr é de terceiros. */
  authorship: { label: string; text: string };
  /** Linha de metadados: data dos números + links (Herdr oficial, herdr-harness). */
  dataline: { asOf: string; links: LinkItem[] };
  toc: { label: string; items: { id: string; label: string }[] };
  problem: { id: string; title: string; body: string; wants: DefinitionItem[] };
  flow: {
    id: string;
    title: string;
    lead: string;
    figureLabel: string;
    nodes: Record<HerdrFlowNodeId, string>;
    /** As 9 arestas do fluxo, na ordem do case. */
    edges: { from: HerdrFlowNodeId; to: HerdrFlowNodeId; label?: string }[];
    /** O mesmo fluxo em texto (um item por aresta), para `<ol>` alternativo. */
    steps: string[];
    after: string;
  };
  built: {
    id: string;
    title: string;
    lead: string;
    items: DefinitionItem[];
    /** Rótulo do link âncora para o print das 15h16 (coluna de tripulação), em vez de repetir a imagem. */
    crewLink: string;
    /** Os 4 prints recortados (public/media/herdr-case): só alt (o que se vê) e legenda curta. */
    shots: { conversa: HerdrPrintText; esteira: HerdrPrintText; esteiraPlano: HerdrPrintText; visualizador: HerdrPrintText };
  };
  harnesses: {
    id: string;
    title: string;
    lead: string;
    caption: string;
    head: { aspect: string; space: string; platform: string };
    sameLabel: string;
    rows: HerdrCaseRow[];
    why: { title: string; body: string[] };
    footnote: string;
    /** Dois trilhos de esteira (direção v5 c.3): cada etapa em ordem; `lock` = portão do plano, `human` = teste humano. */
    rails: {
      title: string;
      lock: string;
      space: HerdrRail;
      platform: HerdrRail;
    };
  };
  numbers: {
    id: string;
    title: string;
    asOf: string;
    space: {
      title: string;
      items: FactLine[];
      tests: { label: string; steps: number[]; caption: string };
    };
    platform: { title: string; items: FactLine[]; note: string };
  };
  learned: { id: string; title: string; items: DefinitionItem[]; quote: string };
  state: {
    id: string;
    title: string;
    done: { label: string; items: string[] };
    pending: { label: string; items: string[] };
    paused: { label: string; items: string[] };
  };
  stack: {
    id: string;
    title: string;
    external: { label: string; items: DefinitionItem[] };
    mine: { label: string; items: DefinitionItem[] };
  };
  /** "Na prática: este site" (#fluxo-caso): o caso real da rodada v2, sem mudar fatos. */
  practice: HerdrCase & { id: string };
  /** "Copie o meu setup" (#setup) e os 8 papéis do repositório público. */
  setup: {
    id: string;
    title: string;
    lead: string;
    prompt: { title: string; text: string; copyLabel: string };
    links: LinkItem[];
    roles: {
      label: string;
      note: string;
      list: { id: string; model: string; does: string; skills: string[] }[];
    };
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
    /** "Ver especialidades por área": ledger área → itens, em Disclosure. */
    skills: { label: string; groups: { area: string; items: string[] }[] };
    entries: ExperienceEntry[];
  };
  workflow: {
    title: string;                 // "Fluxo com IA" / "AI workflow"
    lead: string;                  // 1 frase
    /** Diagrama "tipo vídeo" do pedido de ponta a ponta. */
    flow: {
      title: string;
      nodes: {
        request: string; pilot: string; agents: [string, string, string]; review: string;
        delivery: [string, string]; rejected: string; approved: string;
      };
      /** Os 7 capítulos do diagrama, na ordem da linha do tempo (o tipo exige exatamente 7). */
      steps: [FlowStep, FlowStep, FlowStep, FlowStep, FlowStep, FlowStep, FlowStep];
    };
    /** "O que há por trás". */
    how: {
      title: string;
      body: string[];
      roles: {
        label: string; note: string;
        list: { id: string; model: string; does: string; skills: string[] }[];
      };
      links: LinkItem[];
    };
    method: {
      title: string;               // "Num projeto da Reino Capital"
      lead: string;                // 1 frase
      facts: FactLine[];           // exatamente 3 (A9–A11)
    };
    /** "Copie o meu setup" (#setup): só o prompt literal do repo herdr-harness, para copiar e colar. */
    setup: {
      title: string;
      lead: string;
      prompt: { title: string; text: string; copyLabel: string }; // texto literal de PROMPT.md
      /** Os 2 links: hh no GitHub e herdr.dev. */
      links: LinkItem[];
    };
    behindTheScenes: {
      title: string;               // "Bastidores deste site"
      /** Frase com {rejected} preenchido pelo motor da demo (nunca escrito à mão). */
      lead: string;
      demoTitle: string;
      /** Os parágrafos de depois da demo. */
      more?: MoreBlock;
    };
    /** V8: caso real do Herdr (a rodada v2 deste site), à vista em #fluxo-caso. */
    herdrCase: HerdrCase;
    /** Resumo do case Herdr na home (direção v5): sem jargão; o case inteiro fica em /[lang]/herdr. */
    caseTeaser?: {
      title: string;
      body: string;
      facts: [FactLine, FactLine, FactLine];
      readLabel: string;
      setupLabel: string;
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
