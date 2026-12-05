import type { SiteDict } from "../types";

/**
 * Conteúdo pt-BR (esteira E2). Todo fato vem de docs/pesquisa/perfil.md (Decisões do usuário
 * vencem), linkedin.md e numeros-verificados.md ("Usar no site"). Números de empresa são
 * sempre da empresa, com fonte e data no rótulo.
 */

const LINKEDIN = "https://www.linkedin.com/in/vitor-perez-1992a01a4/";
const GITHUB = "https://github.com/vitorlperez";
const WHATSAPP = "https://wa.me/5592982719710";
const EMAIL = "vitorlperez1@gmail.com";
const REPO = (name: string) => `${GITHUB}/${name}`;

const dict: SiteDict = {
  meta: {
    title: "Vitor Perez · Engenheiro de software back-end",
    description:
      "Sou engenheiro de software back-end, hoje na Reino Capital. Faço back-end em Python (Django, FastAPI) há 5+ anos e trabalho com LLMs. Pergunte ao arquivo e veja meu trabalho funcionando.",
    ogImageAlt: "Vitor Perez de terno, ao lado do nome: engenheiro de software back-end, hoje na Reino Capital.",
  },
  nav: {
    skipToContent: "Pular para o conteúdo",
    indexLabel: "Índice",
    openIndex: "Abrir índice",
    closeIndex: "Fechar índice",
    items: [
      { id: "pergunte", label: "Pergunte" },
      { id: "arquivio", label: "Arquivio" },
      { id: "experiencia", label: "Experiência" },
      { id: "fluxo", label: "Fluxo com IA" },
      { id: "projetos", label: "Projetos" },
      { id: "curiosidades", label: "Curiosidades" },
      { id: "contato", label: "Contato" },
    ],
    langSwitch: { ariaLabel: "Mudar idioma para English" },
  },
  hero: {
    name: "Vitor Perez",
    role: "Engenheiro de software back-end",
    tagline: "Faço back-end em Python (Django, FastAPI) há 5+ anos e hoje trabalho com LLMs, os modelos dos chats de IA.",
    current: "Hoje, na Reino Capital. Antes, Allstacks, Estoca, Cloudiabot e Wasion.",
    avatarAlt: "Retrato de Vitor Perez",
    companies: [
      {
        name: "Reino Capital",
        href: "#experiencia-reino",
      },
      {
        name: "Allstacks",
        href: "#experiencia-allstacks",
      },
      {
        name: "Estoca",
        href: "#experiencia-estoca",
      },
      {
        name: "Cloudiabot",
        href: "#experiencia-cloudiabot",
      },
      {
        name: "Wasion",
        href: "#experiencia-wasion",
      },
    ],
    ask: {
      label: "Pergunte sobre mim",
      placeholder: "Pergunte sobre mim…",
      submit: "Perguntar",
      clear: "Limpar pergunta",
      shortcutHint: "Pressione / para perguntar",
      suggestions: [
        "O que você faz hoje?",
        "Já fez multi-tenant?",
        "O que é o Arquivio?",
        "Como falo com você?",
      ],
      noMatch: "Não achei isso no arquivo. Tente uma destas:",
      disclaimer: "Respostas pré-escritas · nada sai do seu navegador",
      citationsLabel: "Fontes no arquivo",
    },
  },
  ask: [
    {
      id: "hoje",
      question: "O que você faz hoje?",
      keywords: [
        "hoje", "agora", "atual", "atualmente", "trabalha", "emprego", "empresa", "cargo",
        "allstacks", "onde trabalha", "reino",
      ],
      answer:
        "Sou engenheiro de software na Reino Capital desde 2026, no app financeiro da empresa. Antes, de jun/2025 a set/2026, trabalhei no time de IA da Allstacks, empresa dos EUA.",
      citations: [
        { label: "Reino Capital", href: "#experiencia-reino" },
        { label: "Allstacks", href: "#experiencia-allstacks" },
      ],
    },
    {
      id: "reino",
      question: "O que você faz na Reino Capital?",
      keywords: [
        "reino", "trabalha reino", "r.a.i", "rai", "open finance", "app financeiro", "investimentos",
        "cvm", "hub", "consultoria", "financas",
      ],
      answer:
        "Sou engenheiro de software no app financeiro da Reino, um hub com Open Finance para controlar finanças e investimentos. Contribuo para o R.A.I., agente de IA do app.",
      citations: [{ label: "Reino Capital", href: "#experiencia-reino" }],
    },
    {
      id: "multi-tenant",
      question: "Já fez multi-tenant?",
      keywords: [
        "multi-tenant", "multitenant", "multi tenant", "tenant", "subdominio", "slug",
        "banco por cliente", "arquitetura", "escala", "alta escala", "estoca",
      ],
      answer:
        "Na Estoca redesenhei a arquitetura para um cliente de alta escala: multi-tenant (vários clientes num só sistema) por subdomínio no Django, com roteamento dinâmico para bancos distintos conforme o slug.",
      citations: [{ label: "Estoca", href: "#experiencia-estoca" }],
    },
    {
      id: "arquivio",
      question: "O que é o Arquivio?",
      keywords: [
        "arquivio", "document-ai", "document ai", "projeto pessoal", "destaque", "documentos",
        "busca semantica", "plataforma", "rag", "drive", "notion",
      ],
      answer:
        "É meu projeto pessoal em destaque: uma plataforma de inteligência documental. Conecta Google Drive, OneDrive, Notion e ClickUp; tem busca textual e semântica e perguntas com IA sobre os arquivos.",
      citations: [{ label: "Arquivio", href: "#arquivio" }],
    },
    {
      id: "empresas",
      question: "Em quais empresas você trabalhou?",
      keywords: [
        "empresas", "empregos", "trabalhou", "onde trabalhou", "historico", "trajetoria",
        "passou", "curriculo", "reino", "estoca", "allstacks", "cloudiabot", "cloudia", "wasion",
      ],
      answer:
        "Passei por cinco: Reino Capital (desde 2026, IA), Allstacks (jun/2025–set/2026, IA), Estoca (fev/2023–jun/2025, logística), Cloudiabot (set/2021–jan/2023, chatbots) e Wasion (estágio em 2021, medidores de energia).",
      citations: [
        { label: "Reino Capital", href: "#experiencia-reino" },
        { label: "Allstacks", href: "#experiencia-allstacks" },
        { label: "Estoca", href: "#experiencia-estoca" },
        { label: "Cloudiabot", href: "#experiencia-cloudiabot" },
        { label: "Wasion", href: "#experiencia-wasion" },
      ],
    },
    {
      id: "wasion",
      question: "O que você fez na Wasion?",
      keywords: [
        "wasion", "estagio", "estagiario", "fabrica", "medidores", "energia", "manufatura",
        "primeira", "rastreamento", "controle de produto",
      ],
      answer:
        "Fui estagiário full stack na Wasion International, fábrica de medidores inteligentes de energia em Manaus (jan–ago/2021). Fiz apps web internos de controle e rastreamento de produtos, em Flask e MySQL.",
      citations: [{ label: "Wasion", href: "#experiencia-wasion" }],
    },
    {
      id: "quem",
      question: "Quem é você?",
      keywords: [
        "quem", "quem e", "quem e ele", "quem e o vitor", "sobre ele", "sobre voce", "vitor", "perez", "sobre", "apresentacao", "resumo",
        "perfil", "bio", "profissao",
      ],
      answer:
        "Sou Vitor Perez, engenheiro back-end em Manaus, com mais de 5 anos em Python, Django e FastAPI. Hoje trabalho com IA na Reino Capital; antes, Allstacks, logística, chatbots e manufatura.",
      citations: [
        { label: "Experiência", href: "#experiencia" },
        { label: "Contato", href: "#contato" },
      ],
    },
    {
      id: "cloudiabot",
      question: "O que você fez na Cloudiabot?",
      keywords: [
        "cloudiabot", "cloudia", "construtor de fluxo", "flow builder", "lambda", "plataforma de chatbot",
      ],
      answer:
        "Fui engenheiro back-end na Cloudiabot (set/2021–jan/2023, São Paulo): APIs do construtor de fluxo, integrações com WhatsApp, Meta e plataformas de saúde, e automações em AWS Lambda.",
      citations: [{ label: "Cloudiabot", href: "#experiencia-cloudiabot" }],
    },
    {
      id: "contato",
      question: "Como falo com você?",
      keywords: [
        "contato", "falar", "email", "e-mail", "whatsapp", "zap", "numero", "telefone",
        "linkedin", "github", "contratar", "chamar",
      ],
      answer:
        "Por e-mail (vitorlperez1@gmail.com), WhatsApp (+55 92 98271-9710), LinkedIn ou GitHub. Os links estão na seção de contato, com um botão para copiar meu perfil em Markdown.",
      citations: [{ label: "Contato", href: "#contato" }],
    },
    {
      id: "llm",
      question: "Você já trabalhou com LLMs?",
      keywords: [
        "llm", "llms", "inteligencia artificial", "generativa", "langchain",
        "rag", "openai", "gpt", "chatbot", "modelo",
      ],
      answer:
        "É meu foco recente: na Reino contribuo para o R.A.I., agente de IA; na Allstacks usei LangChain e Django para consultar métricas em linguagem natural; no Arquivio, busca semântica.",
      citations: [
        { label: "Reino Capital", href: "#experiencia-reino" },
        { label: "Allstacks", href: "#experiencia-allstacks" },
        { label: "Arquivio", href: "#arquivio" },
      ],
    },
    {
      id: "stack",
      question: "Qual é a stack principal?",
      keywords: [
        "stack", "tecnologia", "linguagem", "linguagens", "python", "django",
        "fastapi", "flask", "postgres", "postgresql", "redis", "skills",
      ],
      answer:
        "Back-end em Python com Django e FastAPI, sobre PostgreSQL e Redis; React e um pouco de Vue.js no front. AWS (ECS, RDS, Lambda), Docker e CI/CD na infraestrutura.",
      citations: [{ label: "Experiência", href: "#experiencia" }],
    },
    {
      id: "anos",
      question: "Quanto tempo de experiência?",
      keywords: [
        "anos", "tempo", "experiencia", "senioridade", "senior", "pleno", "carreira",
        "trajetoria", "years", "quanto tempo",
      ],
      answer:
        "Mais de 5 anos. Comecei como estagiário full stack em 2021, passei por chatbots e logística e hoje trabalho com IA aplicada.",
      citations: [{ label: "Experiência", href: "#experiencia" }],
    },
    {
      id: "aws",
      question: "Você sabe AWS e CI/CD?",
      keywords: [
        "aws", "cloud", "nuvem", "ci/cd", "cicd", "docker", "ecs", "rds",
        "lambda", "deploy", "devops", "github actions", "circleci", "datadog",
      ],
      answer:
        "Uso AWS (ECS, RDS, Lambda, CloudWatch), Docker e CI/CD com GitHub Actions e CircleCI. Na Cloudiabot, serviços em ECS e Lambda; na Estoca, Datadog.",
      citations: [
        { label: "Cloudiabot", href: "#experiencia-cloudiabot" },
        { label: "Estoca", href: "#experiencia-estoca" },
      ],
    },
    {
      id: "remoto",
      question: "Você trabalha remoto?",
      keywords: ["remoto", "remote", "fuso", "internacional", "eua", "home office", "allstacks"],
      answer:
        "Trabalhei remoto para a Allstacks, empresa dos EUA, em projeto internacional, e também na Estoca. Moro em Manaus.",
      citations: [
        { label: "Allstacks", href: "#experiencia-allstacks" },
        { label: "Estoca", href: "#experiencia-estoca" },
      ],
    },
    {
      id: "local-idiomas",
      question: "Onde você mora e que idiomas fala?",
      keywords: [
        "onde mora", "mora", "moro", "cidade", "localizacao", "baseado", "manaus", "brasil",
        "amazonas", "ingles", "english", "idioma", "idiomas", "fala",
      ],
      answer:
        "Moro em Manaus, no Amazonas, Brasil. Tenho inglês profissional completo.",
      citations: [{ label: "Sobre", href: "#contato" }],
    },
    {
      id: "performance",
      question: "Já otimizou performance?",
      keywords: [
        "performance", "desempenho", "otimizar", "otimizacao", "lento", "rapido", "orm",
        "query", "consulta", "prefetch", "10x", "80%", "carga", "banco de dados", "n+1",
      ],
      answer:
        "Em Django, segundo meus posts no LinkedIn: 10x de performance numa view (.all() por prefetch) e 80% menos carga de banco numa query de relatório (values_list()).",
      citations: [{ label: "Contato", href: "#contato" }],
    },
    {
      id: "whatsapp",
      question: "Já integrou com WhatsApp?",
      keywords: [
        "integrou", "integrar", "integracao", "integracoes", "api oficial", "chatbot",
        "mensagens", "agendamento", "saude", "clinica", "fluxo", "webhook", "cloudia",
        "cloudiabot",
      ],
      answer:
        "Na Cloudiabot (2021–2023) construí APIs REST e integrações com a API oficial do WhatsApp, com a Meta e com plataformas de saúde, para agendamento automático de consultas.",
      citations: [{ label: "Cloudiabot", href: "#experiencia-cloudiabot" }],
    },
    {
      id: "pressao",
      question: "Já estabilizou um sistema em crise?",
      keywords: [
        "crise", "incidente", "incidentes", "estabilizar", "pressao", "critico", "criticos",
        "task force", "forca-tarefa", "forca tarefa", "producao", "confiabilidade", "sozinho",
        "estoca",
      ],
      answer:
        "Na Estoca integrei uma força-tarefa de 3 devs para estabilizar problemas críticos; após 2 meses, os incidentes críticos caíram significativamente. Em outro contexto, fui o único dev responsável pela infraestrutura.",
      citations: [{ label: "Estoca", href: "#experiencia-estoca" }],
    },
    {
      id: "front",
      question: "Você também mexe com front-end?",
      keywords: [
        "front", "frontend", "front-end", "react", "vue", "next", "nextjs", "typescript",
        "tailwind", "interface", "full stack", "fullstack",
      ],
      answer:
        "Meu foco é back-end, mas faço front também: portal da Estoca (FastAPI e React), tarefas em Vue.js na Allstacks e a interface em React 19 e Next.js do Arquivio.",
      citations: [
        { label: "Estoca", href: "#experiencia-estoca" },
        { label: "Arquivio", href: "#arquivio" },
      ],
    },
    {
      id: "ia-trabalho",
      question: "Como você usa IA no trabalho?",
      keywords: [
        "agente", "agentes", "harness", "herdr",
        "claude", "fluxo", "automacao", "bastidores", "piloto", "workflow",
      ],
      answer:
        "Trabalho com agentes de IA como equipe: um coordena, outros fazem e outro revisa; só aceito com prova. Uso na Reino Capital e usei aqui.",
      citations: [
        { label: "Herdr", href: "#fluxo" },
        { label: "Bastidores", href: "#fluxo-bastidores" },
      ],
    },
    {
      id: "herdr",
      question: "O que é o Herdr?",
      keywords: [
        "herdr", "hh", "cli", "harness", "worktree", "esteira", "esteiras", "modelo", "haiku",
        "sonnet", "opus", "revisor", "plano",
      ],
      answer:
        "O Herdr é um programa open source de terceiros (herdr.dev) para rodar agentes de IA no terminal. O hh, que escrevi em Python, organiza esses agentes por cima dele.",
      citations: [{ label: "Herdr", href: "#fluxo" }],
    },
    {
      id: "youtube",
      question: "Você tem canal no YouTube?",
      keywords: [
        "youtube", "canal", "video", "videos", "terror", "remotion", "regras para dormir",
        "curiosidade", "curiosidades", "hobby",
      ],
      answer:
        "Tenho: o Regras Para Dormir, canal de terror feito por uma linha de agentes e código, com aprovação humana do roteiro. Cada episódio custa ~US$ 0,25 de API de narração.",
      citations: [{ label: "Curiosidades", href: "#curiosidades" }],
    },
  ],
  arquivio: {
    title: "Arquivio",
    lead: "Plataforma de inteligência documental. Meu projeto pessoal.",
    body: [
        "Conecta Drive, OneDrive, Notion e ClickUp e deixa a equipe achar o que precisa, por busca textual ou semântica (pela ideia).",
      ],
    stack: [
        "Python",
        "FastAPI",
        "PostgreSQL 16",
        "React 19",
        "Next.js",
        "SQLAlchemy",
        "Alembic",
        "Celery",
        "Redis",
        "TypeScript",
        "Tailwind",
        "OpenAI",
        "WorkOS",
        "Resend",
        "Docker Compose",
      ],
    links: [{ label: "Ver código no GitHub", href: REPO("Document-AI") }],
    architecture: {
      title: "Como o Arquivio funciona",
      alt: "Diagrama: conectores de Drive, OneDrive, Notion e ClickUp alimentam filas Celery com Redis, que indexam no PostgreSQL; a API FastAPI responde à interface em Next.js.",
    },
    more: {
      "label": "Como o Arquivio funciona",
      "body": [
        "Os documentos de uma empresa moram em lugares demais: Drive, OneDrive, Notion, ClickUp. No Arquivio, que construí, conecto essas fontes e indexo o conteúdo, para achar um documento pelo termo exato ou pela ideia.",
        "Em cima da biblioteca indexada, dá para perguntar em linguagem natural e receber uma resposta de IA com os trechos de origem. O produto é multi-organização e tem controle de uso e health checks."
      ]
    },
  },
  experience: {
    title: "Experiência",
    lead: "Cinco empresas.",
    filter: { label: "Filtrar por tecnologia", all: "Todas" },
    showDemo: "Ver na prática",
    hideDemo: "Fechar demo",
    more: {
      "label": "Ver detalhes",
      "body": [
        "Números de empresa são dados da própria empresa, com fonte e data."
      ]
    },
    entries: [
      {
        id: "reino",
        company: "Reino Capital",
        role: "Engenheiro de software",
        period: "2026 – presente",
        summary:
          "Consultoria de investimentos independente, credenciada pela CVM. No app financeiro, um hub com Open Finance (bancos e corretoras num só lugar), contribuo para o R.A.I., agente de IA.",
        highlights: [
          "Atuo num projeto do app financeiro da Reino, um hub com Open Finance: o sistema regulado pelo Banco Central que reúne bancos e corretoras num só lugar.",
          "Contribuo para o R.A.I., o agente de IA do app, que recomenda investimentos e tira dúvidas sobre investimentos.",
        ],
        stack: [],
      },
      {
        id: "allstacks",
        company: "Allstacks",
        role: "Engenheiro de software",
        period: "jun/2025 – set/2026",
        location: "Projeto internacional (EUA) · remoto",
        summary:
          "Inteligência de engenharia. No time de IA, construí para as equipes consultarem os próprios números em linguagem natural.",
        highlights: [
        "A Allstacks transforma dados do ciclo de desenvolvimento em métricas e insights.",
        "Construí a consulta de métricas de projetos e equipes em linguagem natural, com Django e LangChain.",
        "Desenvolvi novas features de IA com LLMs e IA generativa sobre o back-end existente.",
        "Implementei APIs, mantive e melhorei o back-end da plataforma Allstacks Analytics, em Python/Django com PostgreSQL.",
        "Assumi tarefas pontuais de front-end em Vue.js.",
      ],
        stack: ["Python", "Django", "LLM", "IA generativa", "LangChain", "PostgreSQL", "SQLAlchemy", "Vue.js"],
        demo: "allstacks",
        metrics: [
          {
            value: "US$ 10 mi",
            label: "Série A da empresa, anunciada em 20/08/2024 (dado da Allstacks)",
            sourceUrl: "https://allstacks.com/blog/allstacks-announces-10m-in-series-a-funding",
          },
          {
            value: "2017",
            label: "Ano de fundação da empresa (dado da Allstacks, ago/2024)",
            sourceUrl: "https://allstacks.com/blog/allstacks-announces-10m-in-series-a-funding",
          },
        ],
      },
      {
        id: "estoca",
        company: "Estoca",
        role: "Engenheiro de software",
        period: "fev/2023 – jun/2025",
        location: "São Paulo · remoto",
        summary:
          "Logística na América Latina. Full stack, com foco em back-end: microsserviços e integrações com ERPs e transportadoras.",
        highlights: [
        "Novo portal do cliente em microsserviços (FastAPI e React), para ver e gerenciar os dados em tempo real.",
        "Redesenhei a arquitetura para um cliente de alta escala, depois um dos maiores parceiros da empresa.",
        "Multi-tenant por subdomínio no Django (cada cliente com seu endereço e seu banco), com roteamento dinâmico para bancos distintos conforme o slug do domínio.",
        "Integrei uma força-tarefa de 3 devs para estabilizar problemas críticos; após 2 meses, os incidentes críticos caíram significativamente.",
        "Testes (Pytest, TDD) e monitoramento (Datadog) em pipelines de CI/CD na AWS.",
      ],
        stack: [
          "Python", "Django", "FastAPI", "React", "AWS", "CI/CD", "REST", "PostgreSQL", "Redis",
          "MongoDB", "Datadog", "Pytest", "TDD",
        ],
        demo: "estoca",
        metrics: [
          {
            value: "+1 mi",
            label: "pedidos despachados por mês (dado da Estoca, site oficial, dez/2026)",
            sourceUrl: "https://estoca.com.br",
          },
          {
            value: "+R$ 3 bi",
            label: "de GMV movimentado por ano (dado da Estoca, site oficial, dez/2026)",
            sourceUrl: "https://estoca.com.br",
          },
          {
            value: "12",
            label: "centros de distribuição no Brasil (dado da Estoca, site oficial, dez/2026)",
            sourceUrl: "https://estoca.com.br",
          },
          {
            value: "99,5%",
            label: "dos pedidos despachados em até 24h (dado da Estoca, site oficial, dez/2026)",
            sourceUrl: "https://estoca.com.br",
          },
        ],
      },
      {
        id: "cloudiabot",
        company: "Cloudiabot",
        role: "Engenheiro de software (back-end)",
        period: "set/2021 – jan/2023",
        location: "São Paulo",
        summary:
          "Plataforma de chatbot. APIs REST e integrações com WhatsApp, Meta e plataformas de saúde.",
        highlights: [
        "Desenvolvi em Python as APIs REST dos serviços centrais da plataforma, incluindo o construtor de fluxo de chatbot.",
        "Integrei a plataforma à API oficial do WhatsApp e à Meta API.",
        "Integrei plataformas de saúde para agendamento automático de consultas.",
        "Criei automações em AWS Lambda.",
        "Rodei serviços em Flask com Docker sobre AWS (ECS e RDS), com testes em Pytest e Postman.",
      ],
        stack: ["Python", "Flask", "FastAPI", "AWS Lambda", "ECS", "RDS", "CloudWatch", "Docker", "MariaDB", "MySQL", "Pytest"],
        demo: "cloudiabot",
        metrics: [
          {
            value: "+1000",
            label: "clínicas na plataforma (dado autodeclarado da empresa, site oficial, dez/2026)",
            sourceUrl: "https://cloudia.com.br",
          },
          {
            value: "2016",
            label: "Ano de fundação da empresa (dado da empresa no LinkedIn, dez/2026)",
            sourceUrl: "https://br.linkedin.com/company/cloudiabot",
          },
        ],
      },
      {
        id: "wasion",
        company: "Wasion International",
        role: "Estagiário full stack",
        period: "jan/2021 – ago/2021",
        location: "Manaus, AM",
        summary:
          "Estágio full stack em fábrica de medidores de energia. Apps web internos de rastreamento.",
        highlights: [
        "Desenvolvi apps web internos de controle de produtos em Flask, JavaScript, jQuery e Bootstrap.",
        "Construí o rastreamento de produtos em fábrica de medidores inteligentes de energia.",
        "Usei MySQL e MariaDB para guardar os dados das aplicações.",
      ],
        stack: ["Python", "Flask", "JavaScript", "jQuery", "Bootstrap", "MySQL", "MariaDB"],
        metrics: [
          {
            value: "6.000+",
            label: "funcionários no mundo (dado do grupo Wasion, brochura Enlit 2023)",
            sourceUrl:
              "https://cdn.asp.events/CLIENT_CL_EE_E92EC48A_9F42_8E1E_7106D5CAFEEF513B/sites/enlit-europe-2023/media/libraries/exhibitor-brochures/33795-Wasion-Company-Profile-Presentation.pdf",
          },
          {
            value: "2000",
            label: "Ano de fundação do grupo (dado do grupo Wasion, brochura Enlit 2023)",
            sourceUrl:
              "https://cdn.asp.events/CLIENT_CL_EE_E92EC48A_9F42_8E1E_7106D5CAFEEF513B/sites/enlit-europe-2023/media/libraries/exhibitor-brochures/33795-Wasion-Company-Profile-Presentation.pdf",
          },
        ],
      },
    ],
  },
  workflow: {
    title: "Fluxo com IA",
    lead: "Trabalho com agentes de IA como uma equipe: um coordena, outros fazem e outro confere.",
    flow: {
      title: "Como um pedido meu vira entrega",
      nodes: {
        request: "Eu peço",
        pilot: "Piloto",
        agents: ["código", "texto", "testes"],
        review: "Revisor",
        delivery: ["Entrega", "com prova"],
        rejected: "✗ reprovou: volta",
        approved: "✓ aprovou",
      },
      steps: [
        { term: "Pedido", text: "Eu descrevo o que quero." },
        { term: "Piloto", text: "Um agente divide o pedido em tarefas, sem escrever código. Nas grandes, eu aprovo o plano." },
        { term: "Agentes", text: "Cada tarefa vai para um agente com papel e modelo próprios." },
        { term: "Revisão", text: "Outro agente, que não fez a tarefa, confere o resultado." },
        { term: "Volta", text: "Se reprova, a tarefa volta com os problemas apontados." },
        { term: "Aprovação", text: "Só passa com prova: teste rodado, print ou comando com resultado." },
        { term: "Entrega", text: "O piloto junta as provas e me entrega." },
      ],
    },
    how: {
      title: "O que há por trás",
      body: [
        "Os agentes rodam no Herdr, um programa open source de terceiros (herdr.dev) para usar agentes de IA no terminal. Por cima dele escrevi o hh, uma ferramenta de linha de comando em Python, com cerca de 3 mil linhas, que dá a cada agente um papel, instruções próprias e o modelo mais barato que dá conta (Haiku, Sonnet ou Opus).",
        "Cada tarefa grande ganha uma cópia isolada do repositório, então toco várias ao mesmo tempo, vindas do Linear ou do Jira. Nenhuma é implementada sem o plano que eu aprovei; se o plano muda, volta para mim.",
      ],
      roles: {
        label: "Ver os 8 papéis",
        note: "Cada papel carrega skills, instruções prontas para um tipo de trabalho. As que uso são de terceiros.",
        list: [
          { id: "pilot", model: "opus", does: "Planeja, delega e verifica. Não executa.", skills: [] },
          { id: "scout", model: "haiku", does: "Pesquisa e mapeia, só leitura.", skills: [] },
          { id: "builder", model: "sonnet", does: "Implementa, testa e faz commit.", skills: ["oc-blackbox", "oc-stamp"] },
          { id: "reviewer", model: "sonnet", does: "Revisa as mudanças, sem editar.", skills: ["advanced-evaluation", "pr-review-toolkit"] },
          { id: "runner", model: "haiku", does: "Build, testes e logs.", skills: [] },
          { id: "writer", model: "sonnet", does: "Escreve docs e textos.", skills: [] },
          { id: "architect", model: "opus", does: "Só por escalonamento: decisão difícil ou bug travado.", skills: ["agent-harness-construction"] },
          { id: "harness-smith", model: "opus", does: "Ajusta papéis e skills.", skills: ["oc-route", "agent-harness-construction", "advanced-evaluation"] },
        ],
      },
      links: [
        { label: "Repositório do hh no GitHub", href: "https://github.com/vitorlperez/herdr-harness" },
        { label: "Herdr oficial", href: "https://herdr.dev" },
      ],
    },
    harness: {
      title: "Herdr e hh",
      lead: "O Herdr é um programa open source de terceiros onde agentes de IA rodam no terminal. O hh, que criei sobre ele, é um harness: regras e papéis que organizam os agentes (quem planeja, implementa e revisa). Skills são instruções prontas para uma tarefa.",
      diagram: {
        title: "Como o hh distribui o trabalho",
        desc: "Exemplo com três tarefas em paralelo, lido da esquerda para a direita. O pilot divide a missão e entrega cada tarefa ao papel que executa: builder, writer ou builder. Em cada tarefa, um reviewer separado avalia; se reprova, a tarefa volta a quem executou. O que é aprovado vira uma entrega com evidência, e só então o pilot aceita.",
        pilot: "pilot",
        lanes: "tarefas em paralelo",
        tracks: [["builder", "reviewer"], ["writer", "reviewer"], ["builder", "reviewer"]],
        rejects: "volta quando reprova",
        delivery: ["entrega", "com evidência"],
      },
      rolesLabel: "Meus papéis no hh, com modelo e esforço",
      key: { role: "papel", model: "modelo de IA", effort: "esforço", levels: { low: "baixo", medium: "médio", high: "alto" } },
      efforts: { low: "esforço baixo", medium: "esforço médio", high: "esforço alto" },
      roles: [
        { id: "pilot", model: "opus", effort: "medium", skills: [], does: "Planeja, delega e verifica. Não executa." },
        { id: "scout", model: "haiku", effort: "low", skills: [], does: "Pesquisa e mapeia, só leitura." },
        { id: "builder", model: "sonnet", effort: "medium", skills: ["oc-blackbox", "oc-stamp"], does: "Implementa, testa e faz commit." },
        { id: "reviewer", model: "sonnet", effort: "high", skills: ["advanced-evaluation", "pr-review-toolkit"], does: "Revisa o diff, sem editar." },
        { id: "runner", model: "haiku", effort: "low", skills: [], does: "Build, testes e logs." },
        { id: "writer", model: "sonnet", effort: "low", skills: [], does: "Escreve docs e textos." },
        { id: "architect", model: "opus", effort: "high", skills: ["agent-harness-construction"], does: "Só por escalonamento: decisão difícil ou bug travado." },
        { id: "harness-smith", model: "opus", effort: "high", skills: ["oc-route", "agent-harness-construction", "advanced-evaluation"], does: "Ajusta papéis e skills." },
      ],
      more: {
        label: "Ver papéis e skills",
        rolesTitle: "Papéis",
        skillsTitle: "Skills",
        skillsNote: "Skills de terceiros: o hh só as carrega por papel. Uma skill é um conjunto de instruções que ensina o agente a fazer um tipo de trabalho.",
        skills: [
          { name: "oc-blackbox", description: "Acha a causa-raiz antes de corrigir: reproduz, uma hipótese por vez, teste antes do fix." },
          { name: "oc-stamp", description: "Evidência antes de dizer pronto: roda o comando que prova e lê o exit code." },
          { name: "advanced-evaluation", description: "Avaliação com modelo como juiz: rubricas e comparação de entregas dos workers." },
          { name: "pr-review-toolkit", description: "Revisão de diff sem editar: falhas silenciosas, lacunas de teste, achados path:linha." },
          { name: "agent-harness-construction", description: "Desenho das ferramentas e ações dos agentes, incluindo papéis, briefings e o hh done." },
          { name: "oc-route", description: "Plano de implementação a partir de uma spec, executável por um worker sem contexto." },
        ],
      },
    },
    herdr: {
      title: "Herdr",
      body: [
        "O Herdr é um projeto open source de terceiros (herdr.dev, Apache-2.0): o runtime, ou seja, o programa onde os agentes de código rodam no terminal. Ele continua como é. Eu criei o harness hh por cima dele, uma camada e não um fork, para automatizar o trabalho e melhorar a qualidade do código. No hh, um piloto decompõe a missão e delega cada atividade a workers: terminais Claude com modelo, esforço, skills e instruções próprias por papel. Depois verifica as entregas com evidência e encerra, sem executar.",
        "A CLI hh, que escrevi em Python (cerca de 3 mil linhas), cuida de papéis, delegação, esteiras e entregas. Uma esteira é uma tarefa com espaço próprio: seu worktree git (uma cópia isolada do repositório), seu plano e suas revisões. Com as esteiras, atuo em várias tarefas ao mesmo tempo, e o hh liga cada uma ao Linear ou ao Jira (hh lane set --source).",
        "Cada papel tem modelo e esforço próprios, e vale o menor que dá conta: haiku, sonnet, opus, nessa ordem de custo. O piloto aceita uma entrega só com evidência: veredito de revisor separado, path:linha, comando e exit code. A rodada N do revisor recebe só o diff e os achados abertos.",
        "Nas esteiras (lanes) do hh, cada uma tem worktree git próprio. A implementação exige o plano aprovado e intacto (sha256, uma impressão digital do arquivo), e quem aprova sou eu, nunca o agente.",
        "Num projeto da Reino Capital, o hh roda num Space próprio do Herdr (um espaço de trabalho com seus papéis e esteiras), com 12 papéis de equipe de produto (planejador, dev web/db/mobile, QA, revisão de código e de segurança, UX e piloto) e 9 esteiras, cada uma com missão, estado e rodadas; nas maiores, plano ou spec aprovado antes de implementar.",
      ],
      stack: ["Python", "Claude Code", "git worktrees", "skills"],
      links: [
        { label: "Repo do harness hh", href: "https://github.com/vitorlperez/herdr-harness" },
        { label: "Herdr oficial", href: "https://herdr.dev" },
      ],
      principlesTitle: "Como o hh decide",
      principles: [
        { term: "O piloto não executa", detail: "O piloto planeja e delega; só aceita com evidência de um revisor separado." },
        { term: "O mais barato que resolve", detail: "Cada papel usa o menor modelo possível." },
        { term: "Revisor diferente do autor", detail: "Quem revisa nunca é quem fez." },
        { term: "Gate humano", detail: "Sem um plano que eu aprove, nada é implementado." },
      ],
    },
    setup: {
      title: "Copie o meu setup",
      lead: "Cole este prompt no Claude Code para montar o mesmo ambiente. Ele instala o Herdr oficial e o hh, avisa antes de cada passo e para quando precisar de você. Precisa de macOS, Python 3.9+ e git. Leia antes o README do repositório: alguns comandos do hh consultam o uso das suas contas do Claude Code.",
      steps: [
        { label: "1. Instale o herdr-core (hc), oficial", code: "curl -fsSL https://releases.herdr.dev/core/install.sh | sh" },
        { label: "2. Instale o app Herdr (herdr-app), oficial", code: "curl -fsSL https://releases.herdr.dev/app/install.sh | sh" },
        { label: "3. Clone o harness e instale", code: "git clone https://github.com/vitorlperez/herdr-harness\ncd herdr-harness\n./install.sh --dry-run\n./install.sh" },
        { label: "4. Confira", code: "hh --help\nhh config" },
        { label: "5. Use num repo", code: "mkdir -p .herdr/roles\ncp <herdr-harness>/templates/space/pilot.md   .herdr/roles/pilot.md\ncp <herdr-harness>/templates/space/mission.md .herdr/mission.md\nhh pilot \"sua missão\"\nhh lane new --id ENG-1 --title \"Minha tarefa\"" },
      ],
      prompt: {
        title: "Prompt para colar no Claude Code",
        text: "Você vai configurar o meu Mac com o runtime de agentes Herdr e uma camada de harness (\"hh\"), igual ao setup do autor.\nRepo do harness: https://github.com/vitorlperez/herdr-harness\nHerdr é de terceiros (Apache-2.0): https://herdr.dev . O harness precisa do herdr-core (`hc`): https://github.com/herdrdev/herdr-core\ne do app Herdr (`herdr-app`): https://github.com/herdrdev/herdr-app . NÃO do TUI (herdrdev/herdr): ele não fornece esses comandos.\n\nRegras: siga em ordem, diga o que vai rodar antes de cada passo, nunca invente nem peça segredos, nunca imprima tokens/chaves,\nnunca leia nem copie minhas credenciais (única exceção: a checagem de uso de contas do `hh`, descrita no passo 4), e pare e pergunte quando faltar algo. Eu faço o login do Claude Code.\nNão faça push, não publique e não crie repositórios remotos.\n\n0. Pré-requisitos: macOS, git, Python 3.9+, Claude Code logado. Confira cada um e reporte.\n1. Instale o herdr-core e o app Herdr usando SÓ estes comandos oficiais (herdr.dev/core, herdr.dev/download e READMEs de herdrdev/herdr-core e\n   herdrdev/herdr-app); mostre cada comando antes de rodar:\n   `curl -fsSL https://releases.herdr.dev/core/install.sh | sh`   (herdr-core, fornece `hc`)\n   `curl -fsSL https://releases.herdr.dev/app/install.sh | sh`    (app Herdr, fornece `herdr-app`; ou eu baixo o .dmg em https://herdr.dev/download)\n   NÃO instale o `herdr` por brew/mise (é o TUI, não serve). Confirme `hc --version` e `herdr-app --version` e ~/.local/bin no PATH;\n   se não, pergunte antes de editar meu perfil do shell.\n2. Clone: `git clone https://github.com/vitorlperez/herdr-harness ~/herdr-harness && cd ~/herdr-harness`.\n   Leia o README.md e passe os olhos em bin/hh e install.sh antes de rodar; avise se algo parecer estranho.\n3. Rode `./install.sh --dry-run`, mostre a saída e depois `./install.sh` (copia o `hh` para ~/.local/bin, os papéis para\n   ~/.config/herdr-core/harness/, nunca sobrescreve um harness.json existente e instala a skill `herdr-pilot`). Garanta ~/.local/bin no PATH.\n4. Verifique: `hh --help`, `hh config` (8 papéis) e `hh skills`.\n   Avise-me, antes de eu rodar `hh spawn`, `hh pilot` ou `hh lane new`: para escolher a conta do Claude Code com folga, esses comandos e o\n   `hh accounts` leem, de cada conta da config do hh (mesmo que seja uma só), o token OAuth do Claude Code no Keychain e o enviam só a\n   https://api.anthropic.com/api/oauth/usage para consultar o uso, sempre que o cache local de 90 s estiver vencido; se o token expirou, o hh roda\n   `claude auth status` para o Claude Code renová-lo. O endpoint não é documentado e não há opção para desligar. NÃO rode esses comandos sem eu\n   pedir e aceitar; `hh --help`, `hh config`, `hh skills` e `hh lanes` não fazem isso.\n5. Skills opcionais de terceiros (oc-blackbox, oc-stamp, oc-route, advanced-evaluation, pr-review-toolkit, agent-harness-construction):\n   NÃO estão no repo. Pergunte se quero; se sim, ajude a achar cada uma na fonte oficial (conferindo a licença) e rode\n   `./install.sh --full-skills`. Se não, mantenha o padrão (papéis sem skills).\n6. Num repo de teste meu, crie `.herdr/roles/pilot.md` e `.herdr/mission.md` a partir de ~/herdr-harness/templates/space/ e rode `hh config`.\n7. Esteiras com trava do plano: explique `hh lane new --id <ID> --title \"<título>\"` (1 worktree + 1 Space + 1 piloto); o piloto escreve\n   o plano.md; SÓ EU aprovo (`hh lane approve <ID>`), a aprovação é um sha256 e plano alterado reabre a trava. Você nunca aprova.\n8. Opcional: se uso Linear ou Jira, ajude a conectar o MCP no Claude Code (eu faço o login) e mostre `hh lane set --source linear|jira`.\n9. Final: rode `hh lanes` e `hh pilot --help`, resuma o que foi instalado e como desfazer.\n\nEu forneço: login do Claude Code, um repo de teste, o conector de tarefas (se usar) e a aprovação de cada plano.",
        copyLabel: "Copiar prompt",
      },
      repo: { label: "Repo do harness no GitHub", href: "https://github.com/vitorlperez/herdr-harness" },
      links: [
        { label: "Repositório do hh no GitHub", href: "https://github.com/vitorlperez/herdr-harness" },
        { label: "Herdr oficial", href: "https://herdr.dev" },
      ],
    },
    method: {
      title: "Num projeto da Reino Capital",
      lead: "Uso o mesmo método num projeto da Reino Capital.",
      facts: [
        {
          value: "12",
          label: "papéis de uma equipe de produto",
        },
        {
          value: "9",
          label: "tarefas em paralelo, cada uma com plano e revisões",
        },
        { value: "139", label: "entregas registradas" },
      ],
    },
    skills: [
      { name: "herdr-pilot", description: "Transforma uma sessão do Claude Code no piloto: pensa, delega (hh spawn), verifica e nunca executa." },
    ],
    behindTheScenes: {
      title: "Bastidores deste site",
      lead: "Agentes construíram este site sob o hh e os revisores reprovaram {rejected} vezes antes de aprovar.",
      demoTitle: "Registro real das unidades de entrega deste site",
      more: {
        "label": "Ver como ler o registro",
        "body": [
          "Replay só de leitura do registro real deste site: cada commit e cada revisão, unidade por unidade, com o motivo de cada reprovação.",
          "Cada unidade de entrega foi revista por revisores diferentes do autor, de código e visual, e o piloto só aceita a entrega com evidência de um revisor separado."
        ]
      },
    },
    herdrCase: {
      title: "Um caso real: este site",
      lead: "A versão 2 deste site passou por esse fluxo. Em 7 frentes de trabalho, a revisão reprovou 5 vezes antes de aprovar.",
      flow: {
        title: "O fluxo",
        steps: [
          "Eu dou o feedback",
          "O diretor criativo escreve a direção",
          "Eu aprovo",
          "7 esteiras, no máximo 2 builders ao mesmo tempo",
          "Cada esteira passa por revisão de código, texto ou visual",
        ],
        lanesTitle: "Quantas vezes a revisão reprovou cada esteira",
        rejectedLabel: { zero: "nenhuma", one: "1 vez", other: "{n} vezes" },
        lanes: [
          { id: "V1", name: "Fundação", rejected: 1 },
          { id: "V2", name: "Mídia", rejected: 1 },
          { id: "V3", name: "Texto", rejected: 0 },
          { id: "V4", name: "Hero", rejected: 0 },
          { id: "V5", name: "Seções", rejected: 0 },
          { id: "V6", name: "Demos", rejected: 1 },
          { id: "V7", name: "Arquivio", rejected: 2 },
        ],
      },
      shots: {
        pilot: {
          name: "print das 15h16",
          caption: "15h16: peço este caso ao piloto (à esquerda). À direita, 3 agentes trabalhando e 1 pronto. Custo até ali: US$ 12.",
          alt: "Print do Herdr: à esquerda, minha conversa com o piloto no Claude Code; à direita, a missão e a tripulação com piloto, verificar-deploy-vercel, v1-fundacao-cor-ui e dirigir-v2-cor-foto-texto.",
        },
        crew: {
          name: "print das 20h16",
          caption: "20h16: construção fechada, 2 agentes ainda trabalhando. Custo: US$ 17.",
          alt: "Painel da tripulação do Herdr às 20h16: piloto e v2c-trocar-foto-blazer trabalhando; tripulação com 46M tokens e US$ 17.",
        },
        openFull: "Ver em tamanho real",
      },
      review: {
        title: "Uma reprovação de perto",
        lead: "A demo do Arquivio levou 3 rodadas do revisor visual.",
        rounds: [
          { label: "Rodada 1", approved: false, verdict: "Reprovada", text: "O cabeçalho da demo se sobrepunha entre 768 e 1024 px de largura." },
          { label: "Rodada 2", approved: false, verdict: "Reprovada", text: "Com container query melhorou, mas ainda sobrepunha entre 770 e 850 px." },
          { label: "Rodada 3", approved: true, verdict: "Aprovada", text: "O cabeçalho passou a encaixar pelo conteúdo medido: 272 medições de 320 a 1400 px, nenhuma sobreposição." },
        ],
      },
      beforeAfter: {
        title: "Antes e depois",
        before: "Antes",
        after: "Depois",
        desktop: {
          before: "Primeira tela do site antes da versão 2, em 1440 px: foto de rosto num círculo e os nomes das empresas em texto.",
          after: "Primeira tela do site depois da versão 2, em 1440 px: retrato de terno de corpo inteiro e os logos das empresas em cor.",
        },
        mobile: {
          before: "Primeira tela do site antes da versão 2, no celular (390 px): foto de rosto num círculo acima do nome.",
          after: "Primeira tela do site depois da versão 2, no celular (390 px): retrato de terno até a cintura, ao lado do nome.",
        },
      },
    },
    dialogs: {
      "herdr": {
        "trigger": "Como funciona o hh",
        "title": "Como funciona o hh",
        "close": "Fechar"
      },
      "setup": {
        "trigger": "Reproduzir meu setup",
        "title": "Reproduzir meu setup",
        "close": "Fechar"
      }
    },
  },
  projects: {
    title: "Outros projetos",
    archivedLabel: "Estudos antigos (2020–2021)",
    openApp: "Abrir app",
    stackLabel: "Tecnologias:",
    entries: [
      {
        id: "react-person-register-calc",
        name: "react-person-register-calc",
        description: "App React de cadastro de pessoas com cálculos, na Vercel.",
        stack: ["React", "JavaScript"],
        year: "2024",
        links: [
          { label: "Abrir app", href: "https://react-person-register-calc.vercel.app" },
          { label: "Código", href: REPO("react-person-register-calc") },
        ],
      },
      {
        id: "django-api-people",
        name: "django-api-people",
        description: "API Django publicada junto do app React de cadastro.",
        stack: ["Python", "Django"],
        year: "2024",
        links: [{ label: "Código", href: REPO("django-api-people") }],
      },
      {
        id: "discord-clone",
        name: "Discord-clone",
        description: "Clone do Discord em React e TypeScript.",
        stack: ["React", "TypeScript"],
        year: "2021",
        links: [{ label: "Código", href: REPO("Discord-clone") }],
      },
      {
        id: "first-nestjs",
        name: "First-Nest.js",
        description: "Primeira API em Nest.js, com PostgreSQL e Docker Compose.",
        stack: ["Nest.js", "PostgreSQL", "Docker"],
        year: "2021",
        links: [{ label: "Código", href: REPO("First-Nest.js") }],
      },
      {
        id: "flask-tkinter-mysql",
        name: "Flask-Mysql e Tkinter-Mysql",
        description: "Dois projetos com MySQL: um com Flask e outro com interface desktop em Tkinter.",
        stack: ["Python", "Flask", "Tkinter", "MySQL"],
        year: "2021",
        links: [
          { label: "Flask-Mysql", href: REPO("Flask-Mysql") },
          { label: "Tkinter-Mysql", href: REPO("Tkinter-Mysql") },
        ],
        archived: true,
      },
      {
        id: "projeto-cinema",
        name: "Projeto-Cinema",
        description: "Site de venda de ingressos de cinema.",
        stack: ["HTML", "CSS", "JavaScript", "Bootstrap", "Node.js"],
        year: "2020",
        links: [
          { label: "Projeto-Cinema", href: REPO("Projeto-Cinema") },
          { label: "Venda-de-Ingresso", href: REPO("Venda-de-Ingresso") },
        ],
        archived: true,
      },
      {
        id: "projeto-laravel",
        name: "Projeto-com-Lareval",
        description: "Projeto em PHP e Laravel, feito em colaboração com outro dev.",
        stack: ["PHP", "Laravel"],
        year: "2021",
        links: [{ label: "Código", href: REPO("Projeto-com-Lareval") }],
        archived: true,
      },
      {
        id: "algoritmos",
        name: "Algoritmos em Python",
        description: "Árvores AVL, fila e pilha, clique máximo e métodos matemáticos.",
        stack: ["Python"],
        year: "2020",
        links: [{ label: "Repositórios", href: `${GITHUB}?tab=repositories` }],
        archived: true,
      },
    ],
  },
  curiosities: {
    title: "Curiosidades",
    lead: "Fora do trabalho, mantenho um canal de terror no YouTube, feito por agentes e código.",
    pipeline: {
      title: "Como um episódio é feito",
      steps: [
        {
          id: "script",
          label: "Roteirista escreve",
          detail: "Um agente escreve o roteiro. Os agentes não conversam: cada um lê e escreve arquivos da pasta do episódio.",
        },
        {
          id: "validate",
          label: "Validador reprova até 3×",
          detail: "Um validador confere o roteiro e pode reprovar até 3 vezes.",
        },
        {
          id: "approve",
          label: "Aprovação humana do roteiro",
          detail: "O roteiro só segue adiante depois que uma pessoa aprova.",
        },
        {
          id: "audio",
          label: "Áudio: narração, SFX, mix",
          detail: "Narração por TTS (voz sintetizada) com tempos por palavra, mixagem com ducking (a trilha baixa quando a voz fala) e −15 LUFS, e efeitos sonoros sintetizados por código. Um diretor de áudio conduz e um validador confere.",
        },
        {
          id: "visual",
          label: "Visual: Remotion + React",
          detail: "Vídeo feito com código, num motor próprio em Remotion 4 e React 19: HUD, legenda, cartelas, cenas, glitch e thumbnail. Um diretor visual conduz e um validador confere.",
        },
        {
          id: "render",
          label: "Render e validador final",
          detail: "O render sai num Mac em 10 a 20 minutos. O validador final libera o vídeo, a thumb e a descrição.",
        },
      ],
      more: {
        "label": "Ver cada etapa"
      },
    },
    cost: {
      title: "~US$ 0,25 de API de narração por episódio",
      caption: "Custo aproximado de API de um episódio, por etapa",
      lines: [
        { label: "Narração (TTS)", tech: "gpt-4o-mini-tts", value: "US$ 0,18", step: "audio" },
        { label: "Tempos por palavra", tech: "Whisper", value: "US$ 0,07", step: "audio" },
        { label: "Visual (código)", value: "US$ 0", step: "visual" },
        { label: "Trilha e efeitos", value: "US$ 0", step: "audio" },
      ],
      total: { label: "Total de API da narração por episódio", value: "~US$ 0,25" },
      note: "O ~US$ 0,25 é o custo de API da narração (TTS e Whisper), não da produção inteira. Render de 10 a 20 minutos num Mac.",
      more: {
        "label": "Ver a conta"
      },
    },
    facts: {
      title: "O que os dados ensinaram",
      items: [
        { value: "3 → 89", label: "inscritos em ~2 semanas", asOf: "20/11 → ~03/12/2026" },
        { value: "~90%", label: "das views vêm dos Shorts (vídeos curtos)" },
        { value: "0,91% → 3,3%", label: "de CTR (cliques por exibição) após trocar a embalagem" },
        { value: "3 + ~10", label: "episódios e Shorts por semana" },
      ],
      more: {
        "label": "Ver contexto",
        "body": [
          "Um Short teve 1.341 views e 64,1% de retenção.",
          "O CTR foi de 0,91% na 1ª thumb e de 3,3% em 7 dias depois de mudar a embalagem.",
          "Os episódios e Shorts são planejados por um piloto diário do harness.",
          "Toda publicação mede impressões, CTR e retenção em 48 h e em 7 dias."
        ]
      },
    },
    channel: {
      name: "Regras Para Dormir",
      handle: "@RegrasParaDormir",
      href: "https://www.youtube.com/channel/UC4JDtFNWQER51MuhoFml1Mw",
      cta: "Ver o canal no YouTube",
      closing: "Os episódios estão no canal.",
    },
    personal: {
      title: "Fora das telas",
      text: "Sou casado.",
      photo: {
        avif: "/media/curiosidades/casamento-720.avif",
        webp: "/media/curiosidades/casamento-720.webp",
        width: 720,
        height: 1080,
        alt: "Eu e minha esposa no dia do casamento, rindo e mostrando as alianças para a câmera, ela de vestido branco com um buquê de flores e eu de terno escuro.",
      },
    },
  },
  contact: {
    title: "Contato",
    about: [
        "Sou o Vitor, engenheiro back-end em Manaus. Já trabalhei remoto para a Allstacks (EUA) e a Estoca.",
      ],
    closing: "Se o problema tem dados, filas ou um LLM no meio, eu quero ouvir.",
    email: EMAIL,
    copyEmail: "Copiar e-mail",
    copyProfile: "Copiar perfil",
    copied: "Copiado",
    copiedEmail: "E-mail copiado",
    copiedProfile: "Perfil copiado",
    profileMarkdown: `# Vitor Perez

Engenheiro de software back-end · Manaus, AM, Brasil · remoto
Python, Django, FastAPI e LLMs. Mais de 5 anos de experiência. Inglês profissional completo.

## Hoje
- Reino Capital (consultoria de investimentos independente, credenciada pela CVM) · Engenheiro de software · 2026 – presente.
  App financeiro da Reino, um hub com Open Finance para controlar finanças e investimentos. Contribuo para o R.A.I., o agente de IA do app, que recomenda investimentos e tira dúvidas.

## Experiência
- Allstacks (EUA, projeto internacional, remoto) · Engenheiro de software, time de IA · jun/2025 – set/2026
  Consulta de métricas de projetos e equipes em linguagem natural com Django e LangChain; back-end Python/Django com PostgreSQL.
- Estoca · Engenheiro de software · fev/2023 – jun/2025 · São Paulo (remoto)
  Plataforma de logística para a América Latina. Portal do cliente em microsserviços (FastAPI + React). Multi-tenant por subdomínio no Django, com roteamento dinâmico para bancos distintos, para um cliente de alta escala. Força-tarefa de 3 devs para estabilizar problemas críticos; após 2 meses, os incidentes críticos caíram de forma significativa.
- Cloudiabot · Engenheiro de software (back-end) · set/2021 – jan/2023 · São Paulo
  Plataforma de chatbot: APIs REST, integrações com WhatsApp, Meta e plataformas de saúde (agendamento automático), AWS Lambda, ECS e RDS.
- Wasion International · Estagiário full stack · jan/2021 – ago/2021 · Manaus
  Apps web internos de rastreamento de produto em fábrica de medidores inteligentes (Flask, JS, MySQL).

## Projeto em destaque
- Arquivio (projeto pessoal): plataforma de inteligência documental. Conecta Google Drive, OneDrive, Notion e ClickUp; busca textual e semântica; perguntas com IA sobre os documentos indexados. FastAPI, Celery, Redis, PostgreSQL, React 19, Next.js. https://github.com/vitorlperez/Document-AI

## Fluxo com IA
- Criei o harness hh, uma camada (não um fork) sobre o Herdr (open source, de terceiros), com CLI própria em Python: um piloto delega a workers e só aceita com evidência de revisor separado. Uso num projeto da Reino Capital e usei na construção deste site.

## Resultados (relatados por mim)
- 10x de performance numa view Django ao trocar .all() por prefetch.
- -80% de carga de banco numa query de relatório ao trocar .all() por values_list().

## Stack
Python, Django, FastAPI, Flask, LangChain, LLMs, React, Vue.js, PostgreSQL, Redis, MongoDB, MySQL, AWS (ECS, RDS, Lambda), Docker, CI/CD, GitHub Actions, CircleCI, Datadog, Pytest, TDD.

## Contato
- E-mail: ${EMAIL}
- WhatsApp: +55 92 98271-9710 (${WHATSAPP})
- LinkedIn: ${LINKEDIN}
- GitHub: ${GITHUB}
`,
    more: {
      "label": "Ver mais sobre mim",
      "body": [
        "Escrevo Python com Django e FastAPI e, desde 2025, ponho LLMs dentro de produtos reais. Tenho inglês profissional completo.",
        "Já fui o único dev responsável por uma infraestrutura inteira e já trabalhei em equipes de startup de ritmo acelerado. Gosto dos dois jeitos."
      ]
    },
    links: [
      { label: "E-mail", href: `mailto:${EMAIL}`, ariaLabel: `Enviar e-mail para ${EMAIL}` },
      { label: "WhatsApp", href: WHATSAPP, ariaLabel: "Abrir conversa no WhatsApp: +55 92 98271-9710" },
      { label: "LinkedIn", href: LINKEDIN, ariaLabel: "Perfil de Vitor Perez no LinkedIn" },
      { label: "GitHub", href: GITHUB, ariaLabel: "Perfil de Vitor Perez no GitHub" },
    ],
  },
  footer: {
    copyright: "© 2026 Vitor Perez",
    builtWith: "Feito com Next.js",
  },
};

export default dict;
