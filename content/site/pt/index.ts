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
      "Engenheiro de software back-end em Python, Django, FastAPI e LLMs, com mais de 5 anos de experiência. Pergunte ao arquivo e veja o trabalho funcionando.",
    ogImageAlt: "Vitor Perez, engenheiro de software back-end. Python, Django, FastAPI e LLMs.",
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
    tagline: "Mais de 5 anos em back-end Python (Django, FastAPI), hoje com LLMs.",
    current: "Hoje no time de IA da Allstacks, remoto a partir de Manaus.",
    avatarAlt: "Retrato de Vitor Perez",
    companies: [
      {
        name: "Allstacks",
        href: "#experiencia-allstacks",
        logo: { src: "/media/logos/allstacks.svg", alt: "Allstacks" },
      },
      {
        name: "Estoca",
        href: "#experiencia-estoca",
        logo: { src: "/media/logos/estoca.svg", alt: "Estoca" },
      },
      {
        name: "Cloudiabot",
        href: "#experiencia-cloudiabot",
        logo: { src: "/media/logos/cloudiabot.svg", alt: "Cloudiabot" },
      },
      {
        name: "Wasion",
        href: "#experiencia-wasion",
        logo: { src: "/media/logos/wasion.svg", alt: "Wasion" },
      },
    ],
    ask: {
      label: "Pergunte sobre o Vitor",
      placeholder: "Pergunte sobre o Vitor…",
      submit: "Perguntar",
      clear: "Limpar pergunta",
      shortcutHint: "Pressione / para perguntar",
      suggestions: [
        "O que ele faz hoje?",
        "Já fez multi-tenant?",
        "O que é o Arquivio?",
        "Como falo com ele?",
      ],
      noMatch: "Não achei isso no arquivo. Tente uma destas:",
      disclaimer: "Respostas pré-escritas a partir deste site · nada sai do seu navegador",
      citationsLabel: "Fontes no arquivo",
    },
  },
  ask: [
    {
      id: "hoje",
      question: "O que ele faz hoje?",
      keywords: [
        "hoje", "agora", "atual", "atualmente", "trabalha", "emprego", "empresa", "cargo",
        "allstacks", "onde trabalha",
      ],
      answer:
        "Desde junho de 2025 é engenheiro de software no time de IA da Allstacks, empresa de inteligência de engenharia dos EUA. Trabalha remoto, a partir de Manaus, em back-end Python/Django e em consultas de métricas em linguagem natural com LangChain.",
      citations: [{ label: "Allstacks", href: "#experiencia-allstacks" }],
    },
    {
      id: "multi-tenant",
      question: "Já fez multi-tenant?",
      keywords: [
        "multi-tenant", "multitenant", "multi tenant", "tenant", "subdominio", "slug",
        "banco por cliente", "arquitetura", "escala", "alta escala", "estoca",
      ],
      answer:
        "Na Estoca redesenhou a arquitetura para um cliente de alta escala, depois um dos maiores parceiros da empresa: multi-tenant por subdomínio no Django, com roteamento dinâmico para bancos distintos conforme o slug do domínio. Dá para testar a ideia na demo da Estoca.",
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
        "É o projeto pessoal em destaque: uma plataforma de inteligência documental. Conecta Google Drive, OneDrive, Notion e ClickUp, faz busca textual e semântica e responde perguntas com IA sobre os arquivos indexados. Este site é construído como um Arquivio da carreira dele.",
      citations: [{ label: "Arquivio", href: "#arquivio" }],
    },
    {
      id: "empresas",
      question: "Em quais empresas ele trabalhou?",
      keywords: [
        "empresas", "empregos", "trabalhou", "onde trabalhou", "historico", "trajetoria",
        "passou", "curriculo", "estoca", "allstacks", "cloudiabot", "cloudia", "wasion",
      ],
      answer:
        "Em quatro: Allstacks (desde jun/2025, time de IA), Estoca (fev/2023 a jun/2025, logística), Cloudiabot (set/2021 a jan/2023, chatbots) e Wasion International (estágio em 2021, fábrica de medidores de energia).",
      citations: [
        { label: "Allstacks", href: "#experiencia-allstacks" },
        { label: "Estoca", href: "#experiencia-estoca" },
        { label: "Cloudiabot", href: "#experiencia-cloudiabot" },
        { label: "Wasion", href: "#experiencia-wasion" },
      ],
    },
    {
      id: "wasion",
      question: "O que ele fez na Wasion?",
      keywords: [
        "wasion", "estagio", "estagiario", "fabrica", "medidores", "energia", "manufatura",
        "primeira", "rastreamento", "controle de produto",
      ],
      answer:
        "Foi estagiário full stack na Wasion International, fábrica de medidores inteligentes de energia, em Manaus, de jan a ago/2021. Fez apps web internos de controle e rastreamento de produtos, em Flask, JavaScript, jQuery e Bootstrap, com MySQL e MariaDB.",
      citations: [{ label: "Wasion", href: "#experiencia-wasion" }],
    },
    {
      id: "quem",
      question: "Quem é ele?",
      keywords: [
        "quem", "quem e", "quem e ele", "vitor", "perez", "sobre", "apresentacao", "resumo",
        "perfil", "bio", "profissao",
      ],
      answer:
        "Vitor Perez é engenheiro de software back-end em Manaus, com mais de 5 anos de experiência em Python, Django e FastAPI. Hoje está no time de IA da Allstacks, trabalhando com LLMs, e antes passou por logística, chatbots e manufatura.",
      citations: [
        { label: "Experiência", href: "#experiencia" },
        { label: "Contato", href: "#contato" },
      ],
    },
    {
      id: "cloudiabot",
      question: "O que ele fez na Cloudiabot?",
      keywords: [
        "cloudiabot", "cloudia", "construtor de fluxo", "flow builder", "lambda", "plataforma de chatbot",
      ],
      answer:
        "Foi engenheiro de software back-end na Cloudiabot, de set/2021 a jan/2023, em São Paulo. Cuidou de serviços centrais da plataforma de chatbot: APIs do construtor de fluxo, integrações com WhatsApp, Meta e plataformas de saúde, e automações em AWS Lambda, com Flask, Docker, ECS e RDS.",
      citations: [{ label: "Cloudiabot", href: "#experiencia-cloudiabot" }],
    },
    {
      id: "contato",
      question: "Como falo com ele?",
      keywords: [
        "contato", "falar", "email", "e-mail", "whatsapp", "zap", "numero", "telefone",
        "linkedin", "github", "contratar", "chamar",
      ],
      answer:
        "Por e-mail (vitorlperez1@gmail.com), WhatsApp (+55 92 98271-9710), LinkedIn ou GitHub. Os quatro links estão na seção de contato, junto de um botão para copiar o perfil em Markdown.",
      citations: [{ label: "Contato", href: "#contato" }],
    },
    {
      id: "llm",
      question: "Ele já trabalhou com LLMs?",
      keywords: [
        "llm", "llms", "inteligencia artificial", "generativa", "langchain",
        "rag", "openai", "gpt", "chatbot", "modelo",
      ],
      answer:
        "É o foco recente. Na Allstacks usa LangChain e Django para consultar métricas de projetos e equipes em linguagem natural. No Arquivio, projeto pessoal, combina busca semântica e perguntas com IA sobre documentos.",
      citations: [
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
        "Back-end em Python, com Django e FastAPI, sobre PostgreSQL e Redis. Na frente, React e um pouco de Vue.js. Na infraestrutura, AWS (ECS, RDS, Lambda), Docker e CI/CD. Use o filtro por tecnologia na experiência para ver onde cada uma entrou em produção.",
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
        "Mais de 5 anos. Começou como estagiário full stack em 2021, passou por chatbots e logística e hoje está em IA aplicada. São quatro empresas, da mais recente para a mais antiga, na seção de experiência.",
      citations: [{ label: "Experiência", href: "#experiencia" }],
    },
    {
      id: "aws",
      question: "Sabe AWS e CI/CD?",
      keywords: [
        "aws", "cloud", "nuvem", "ci/cd", "cicd", "docker", "ecs", "rds",
        "lambda", "deploy", "devops", "github actions", "circleci", "datadog",
      ],
      answer:
        "Usou AWS (ECS, RDS, Lambda, CloudWatch), Docker e pipelines de CI/CD com GitHub Actions e CircleCI. Na Cloudiabot trabalhou com serviços em ECS e automações em Lambda, e na Estoca usou Datadog.",
      citations: [
        { label: "Cloudiabot", href: "#experiencia-cloudiabot" },
        { label: "Estoca", href: "#experiencia-estoca" },
      ],
    },
    {
      id: "remoto",
      question: "Ele trabalha remoto?",
      keywords: ["remoto", "remote", "fuso", "internacional", "eua", "home office", "allstacks"],
      answer:
        "Trabalha remoto para a Allstacks, empresa dos EUA, em projeto internacional. Também trabalhou remoto na Estoca.",
      citations: [
        { label: "Allstacks", href: "#experiencia-allstacks" },
        { label: "Estoca", href: "#experiencia-estoca" },
      ],
    },
    {
      id: "local-idiomas",
      question: "Onde ele mora e que idiomas fala?",
      keywords: [
        "onde mora", "mora", "moro", "cidade", "localizacao", "baseado", "manaus", "brasil",
        "amazonas", "ingles", "english", "idioma", "idiomas", "fala",
      ],
      answer:
        "Mora em Manaus, no Amazonas, Brasil. Tem inglês profissional completo.",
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
        "Em Django, segundo relato do próprio Vitor em posts no LinkedIn: 10x de performance numa view trocando .all() por prefetch, e 80% menos carga de banco numa query de relatório com values_list().",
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
        "Na Cloudiabot, entre 2021 e 2023, construiu serviços centrais da plataforma de chatbot: APIs REST, integrações com a API oficial do WhatsApp, com a Meta e com plataformas de saúde para agendamento automático de consultas.",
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
        "Na Estoca fez parte de uma força-tarefa de 3 devs para estabilizar problemas críticos. Depois de 2 meses, os incidentes críticos caíram de forma significativa. Já foi também o único dev responsável pela infraestrutura em outro contexto.",
      citations: [{ label: "Estoca", href: "#experiencia-estoca" }],
    },
    {
      id: "front",
      question: "Ele também mexe com front-end?",
      keywords: [
        "front", "frontend", "front-end", "react", "vue", "next", "nextjs", "typescript",
        "tailwind", "interface", "full stack", "fullstack",
      ],
      answer:
        "Com o back-end como foco, também mexe com front. Participou do novo portal do cliente da Estoca (APIs FastAPI e front React), pegou tarefas em Vue.js na Allstacks e escreveu a interface em React 19 e Next.js do Arquivio.",
      citations: [
        { label: "Estoca", href: "#experiencia-estoca" },
        { label: "Arquivio", href: "#arquivio" },
      ],
    },
    {
      id: "ia-trabalho",
      question: "Como ele usa IA no trabalho?",
      keywords: [
        "ia", "inteligencia artificial", "agente", "agentes", "harness", "herdr", "hub financeiro",
        "claude", "fluxo", "automacao", "bastidores", "piloto", "workflow",
      ],
      answer:
        "Ele usa o Herdr, projeto open source de terceiros, e criou por cima dele o harness hh, um add-on (não um fork): um piloto de IA delega o trabalho a agentes e só aceita o que vem com evidência de um revisor separado. Usa o método no hub financeiro e construiu este site com ele. Os bastidores mostram as reprovações.",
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
        "O Herdr é um projeto open source de terceiros (herdr.dev, Apache-2.0) para rodar agentes de código. O Herdr continua como é: o Vitor criou a camada hh, uma CLI em Python, por cima dele, como add-on (não um fork). Cada papel tem modelo e esforço próprios, e vale o menor que resolve (haiku, sonnet, opus). A implementação só começa com o plano aprovado por uma pessoa.",
      citations: [{ label: "Herdr", href: "#fluxo" }],
    },
    {
      id: "youtube",
      question: "Ele tem canal no YouTube?",
      keywords: [
        "youtube", "canal", "video", "videos", "terror", "remotion", "regras para dormir",
        "curiosidade", "curiosidades", "hobby",
      ],
      answer:
        "Tem: o Regras Para Dormir, um canal de terror feito por uma linha de agentes e código, com aprovação humana do roteiro. Cada episódio custa cerca de US$ 0,25 de API de narração (TTS e Whisper), e o render leva de 10 a 20 minutos num Mac.",
      citations: [{ label: "Curiosidades", href: "#curiosidades" }],
    },
  ],
  arquivio: {
    title: "Arquivio",
    lead: "Plataforma de inteligência documental. Projeto pessoal do Vitor.",
    body: [
      "Documentos de uma empresa moram em lugares demais: Drive, OneDrive, Notion, ClickUp. O Arquivio conecta essas fontes, indexa o conteúdo e deixa a equipe achar o que precisa de dois jeitos: busca textual, para o termo exato, e busca semântica, para a ideia.",
      "Em cima da biblioteca indexada, dá para perguntar em linguagem natural e receber uma resposta de IA com os trechos de origem. O produto é multi-organização e tem controle de uso e health checks.",
      "A demo ao lado roda com uma biblioteca fictícia. Alterne entre busca textual e semântica e veja a mesma pergunta render resultados diferentes.",
    ],
    stack: [
      "Python", "FastAPI", "SQLAlchemy", "Alembic", "Celery", "Redis", "PostgreSQL 16",
      "React 19", "Next.js", "TypeScript", "Tailwind", "OpenAI", "WorkOS", "Resend",
      "Docker Compose",
    ],
    links: [{ label: "Ver código no GitHub", href: REPO("Document-AI") }],
    demoTitle: "Demo do Arquivio com documentos fictícios",
    architecture: {
      title: "Como o Arquivio funciona",
      alt: "Diagrama: conectores de Drive, OneDrive, Notion e ClickUp alimentam filas Celery com Redis, que indexam no PostgreSQL; a API FastAPI responde à interface em Next.js.",
    },
  },
  experience: {
    title: "Experiência",
    lead: "Quatro empresas, da mais recente para a mais antiga. Números de empresa são dados da própria empresa, com fonte e data.",
    filter: { label: "Filtrar por tecnologia", all: "Todas" },
    showDemo: "Ver na prática",
    hideDemo: "Fechar demo",
    entries: [
      {
        id: "allstacks",
        company: "Allstacks",
        role: "Engenheiro de software",
        period: "jun/2025 – presente",
        location: "Projeto internacional (EUA) · remoto",
        summary:
          "Inteligência de engenharia: a Allstacks transforma dados do ciclo de desenvolvimento em métricas e insights. No time de IA, o Vitor trabalha para que as equipes consultem os próprios números em linguagem natural.",
        highlights: [
          "Constrói, no time de IA, a consulta de métricas de projetos e equipes em linguagem natural, com Django e LangChain.",
          "Desenvolve novas features de IA com LLMs e IA generativa em cima do back-end existente.",
          "Implementa APIs no back-end da plataforma Allstacks Analytics, em Python/Django com PostgreSQL.",
          "Mantém e melhora o back-end da plataforma.",
          "Assume tarefas pontuais de front-end em Vue.js.",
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
        logo: { src: "/media/logos/allstacks.svg", alt: "Logo da Allstacks" },
      },
      {
        id: "estoca",
        company: "Estoca",
        role: "Engenheiro de software",
        period: "fev/2023 – jun/2025",
        location: "São Paulo · remoto",
        summary:
          "Plataforma de logística para clientes na América Latina. Full stack com foco em back-end: microsserviços e integrações com ERPs e transportadoras.",
        highlights: [
          "Atuou no novo portal do cliente em microsserviços: APIs REST em FastAPI e front-end em React, para o cliente ver e gerenciar os próprios dados em tempo real.",
          "Redesenhou a arquitetura para um cliente de alta escala, depois um dos maiores parceiros da empresa, com multi-tenant por subdomínio no Django.",
          "Implementou o roteamento dinâmico para bancos distintos conforme o slug do domínio.",
          "Trabalhou em microsserviços e em integrações com ERPs e transportadoras.",
          "Integrou uma força-tarefa de 3 devs para estabilizar problemas críticos. Após 2 meses, os incidentes críticos caíram de forma significativa.",
          "Trabalhou com testes (Pytest, TDD) e monitoramento (Datadog) em pipelines de CI/CD na AWS.",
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
        logo: { src: "/media/logos/estoca.svg", alt: "Logo da Estoca" },
      },
      {
        id: "cloudiabot",
        company: "Cloudiabot",
        role: "Engenheiro de software (back-end)",
        period: "set/2021 – jan/2023",
        location: "São Paulo",
        summary:
          "Plataforma de chatbot. O Vitor cuidou de serviços centrais: APIs REST e integrações com WhatsApp, Meta e plataformas de saúde.",
        highlights: [
          "Desenvolveu APIs REST dos serviços centrais da plataforma de chatbot, em Python.",
          "Construiu as APIs do construtor de fluxo de chatbot.",
          "Integrou a plataforma à API oficial do WhatsApp e à Meta API.",
          "Integrou plataformas de saúde para agendamento automático de consultas.",
          "Criou automações em AWS Lambda.",
          "Rodou serviços em Flask com Docker sobre AWS (ECS e RDS), com testes em Pytest e Postman.",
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
        logo: { src: "/media/logos/cloudiabot.svg", alt: "Logo da Cloudiabot" },
      },
      {
        id: "wasion",
        company: "Wasion International",
        role: "Estagiário full stack",
        period: "jan/2021 – ago/2021",
        location: "Manaus, AM",
        summary:
          "Estágio full stack em uma fábrica de medidores inteligentes de energia. Aplicações web internas de controle e rastreamento de produtos.",
        highlights: [
          "Desenvolveu apps web internos de controle de produtos em Flask, JavaScript, jQuery e Bootstrap.",
          "Construiu o rastreamento de produtos em fábrica de medidores inteligentes de energia.",
          "Usou MySQL e MariaDB para guardar os dados das aplicações.",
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
        logo: { src: "/media/logos/wasion.svg", alt: "Logo do grupo Wasion" },
      },
    ],
  },
  workflow: {
    title: "Fluxo com IA",
    lead: "Trabalho com agentes de IA como uma equipe: um piloto delega e só aceita o que vem com evidência.",
    herdr: {
      title: "Herdr",
      body: [
        "O Herdr é um projeto open source de terceiros (herdr.dev, Apache-2.0): o runtime onde os agentes de código rodam. O Herdr continua como é: o Vitor criou o harness hh por cima dele, um add-on e não um fork, para automatizar o trabalho e melhorar a qualidade do código. No hh, um piloto decompõe a missão e delega cada atividade a workers: terminais Claude com modelo, esforço, skills e instruções próprias por papel. Depois verifica as entregas com evidência e encerra, sem executar.",
        "A CLI hh, escrita em Python pelo Vitor (cerca de 3 mil linhas), cuida de papéis, delegação, esteiras e entregas. As esteiras permitem atuar em várias tasks ao mesmo tempo, e o hh liga cada uma ao Linear ou ao Jira (hh lane set --source).",
      ],
      stack: ["Python", "Claude Code", "git worktrees", "skills"],
      links: [
        { label: "Repo do harness hh", href: "https://github.com/vitorlperez/herdr-harness" },
        { label: "Herdr oficial", href: "https://herdr.dev" },
      ],
      principlesTitle: "Como o hh decide",
      principles: [
        {
          term: "O piloto não executa",
          detail: "Ele delega e aceita só com evidência: veredito de revisor separado, path:linha, comando e exit code.",
        },
        {
          term: "O mais barato que resolve",
          detail: "Cada papel tem modelo e esforço próprios. Vale o menor que dá conta: haiku, sonnet, opus, nessa ordem de custo.",
        },
        {
          term: "Revisor diferente do autor",
          detail: "A rodada N recebe só o diff e os achados abertos.",
        },
        {
          term: "Gate humano",
          detail: "Nas esteiras (lanes) do hh, cada uma tem worktree git próprio. A implementação exige o plano aprovado e intacto (sha256), e quem aprova é a pessoa, nunca o agente.",
        },
      ],
    },
    setup: {
      title: "Reproduza o meu setup",
      lead: "O Herdr é de terceiros e fica como está. O que eu criei, por cima dele, é o harness hh, um add-on e não um fork: papéis, piloto, esteiras com a trava do plano e tarefas ligadas ao Linear e ao Jira. Instale o Herdr oficial e depois a minha camada, ou cole o prompt abaixo no Claude Code e deixe-o fazer isso passo a passo. Requisitos: macOS, Python 3.9+, git, Claude Code logado por você, herdr-app (para hh pilot, hh lane e hh shot) e ~/.local/bin no PATH. Leia o README do repo antes: alguns comandos do hh consultam o uso das suas contas do Claude Code.",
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
    },
    method: {
      title: "No hub financeiro",
      lead: "O mesmo método num produto real: o hub financeiro roda o hh num Space próprio do Herdr.",
      facts: [
        {
          value: "12",
          label: "papéis de equipe de produto, entre eles planejador, dev web/db/mobile, QA, revisão de código e de segurança, UX e piloto",
        },
        {
          value: "9",
          label: "esteiras, cada uma com missão, estado e rodadas; nas maiores, plano ou spec aprovado antes de implementar",
        },
        { value: "139", label: "entregas registradas" },
      ],
    },
    skills: [
      { name: "herdr-pilot", description: "Transforma uma sessão do Claude Code no piloto: pensa, delega (hh spawn), verifica e nunca executa." },
    ],
    behindTheScenes: {
      title: "Bastidores deste site",
      lead: "Este site foi construído por agentes sob o hh, sobre o Herdr, e os revisores reprovaram {rejected} vezes antes de aprovar. Reproduza o registro real das unidades de entrega (e1 a e10), uma a uma.",
      demoTitle: "Registro real das unidades de entrega deste site",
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
        description: "App React de cadastro de pessoas com cálculos, no ar na Vercel.",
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
        description: "API em Django publicada na mesma época do app React de cadastro.",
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
    lead: "Fora do trabalho, mantenho um canal de terror no YouTube, feito por uma linha de agentes e código.",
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
          detail: "Narração por TTS com tempos por palavra, mixagem com ducking e −15 LUFS, e efeitos sonoros sintetizados por código. Um diretor de áudio conduz e um validador confere.",
        },
        {
          id: "visual",
          label: "Visual: Remotion + React",
          detail: "Animação em código, num motor próprio em Remotion 4 e React 19: HUD, legenda, cartelas, cenas, glitch e thumbnail. Um diretor visual conduz e um validador confere.",
        },
        {
          id: "render",
          label: "Render e validador final",
          detail: "O render sai num Mac em 10 a 20 minutos. O validador final libera o vídeo, a thumb e a descrição.",
        },
      ],
    },
    cost: {
      title: "Quanto custa um episódio",
      caption: "Custo aproximado de API de um episódio, por etapa",
      lines: [
        { label: "Narração (TTS)", tech: "gpt-4o-mini-tts", value: "US$ 0,18", step: "audio" },
        { label: "Tempos por palavra", tech: "Whisper", value: "US$ 0,07", step: "audio" },
        { label: "Visual (código)", value: "US$ 0", step: "visual" },
        { label: "Trilha e efeitos", value: "US$ 0", step: "audio" },
      ],
      total: { label: "Total de API da narração por episódio", value: "~US$ 0,25" },
      note: "O ~US$ 0,25 é o custo de API da narração (TTS e Whisper), não da produção inteira. Render de 10 a 20 minutos num Mac.",
    },
    facts: {
      title: "O que os dados ensinaram",
      items: [
        { value: "3 → 89", label: "inscritos em ~2 semanas", asOf: "20/11 → ~03/12/2026" },
        { value: "~90%", label: "das views vêm dos Shorts; um Short teve 1.341 views e 64,1% de retenção" },
        { value: "0,91% → 3,3%", label: "de CTR: 0,91% na 1ª thumb, 3,3% em 7 dias depois de mudar a embalagem" },
        { value: "3 + ~10", label: "episódios e Shorts por semana, planejados por um piloto diário do harness" },
      ],
    },
    channel: {
      name: "Regras Para Dormir",
      handle: "@RegrasParaDormir",
      href: "https://www.youtube.com/channel/UC4JDtFNWQER51MuhoFml1Mw",
      cta: "Ver o canal no YouTube",
      closing: "Toda publicação mede impressões, CTR e retenção em 48 h e em 7 dias. Os episódios estão no canal.",
    },
    personal: {
      title: "Fora das telas",
      text: "Sou casado. A foto é do dia do casamento.",
      photo: {
        avif: "/media/curiosidades/casamento-720.avif",
        webp: "/media/curiosidades/casamento-720.webp",
        width: 720,
        height: 1080,
        alt: "Vitor e a esposa rindo e mostrando as alianças para a câmera, ela de vestido branco com um buquê de flores e ele de terno escuro.",
      },
    },
  },
  contact: {
    title: "Contato",
    about: [
      "Sou o Vitor, engenheiro de software back-end em Manaus, e trabalho remoto para times de fora.",
      "Escrevo Python com Django e FastAPI e, desde 2025, ponho LLMs dentro de produtos reais. Tenho inglês profissional completo.",
      "Já fui o único dev responsável por uma infraestrutura inteira e já trabalhei em equipes de startup de ritmo acelerado. Gosto dos dois jeitos.",
    ],
    closing: "Se o problema tem dados, filas ou um LLM no meio, eu quero ouvir.",
    email: EMAIL,
    copyEmail: "Copiar e-mail",
    copyProfile: "Copiar perfil em Markdown",
    copied: "Copiado",
    copiedEmail: "E-mail copiado",
    copiedProfile: "Perfil copiado",
    profileMarkdown: `# Vitor Perez

Engenheiro de software back-end · Manaus, AM, Brasil · remoto
Python, Django, FastAPI e LLMs. Mais de 5 anos de experiência. Inglês profissional completo.

## Hoje
- Allstacks (EUA, projeto internacional, remoto) · Engenheiro de software, time de IA · jun/2025 – presente.
  Consulta de métricas de projetos e equipes em linguagem natural com Django e LangChain; back-end Python/Django com PostgreSQL.

## Experiência
- Estoca · Engenheiro de software · fev/2023 – jun/2025 · São Paulo (remoto)
  Plataforma de logística para a América Latina. Portal do cliente em microsserviços (FastAPI + React). Multi-tenant por subdomínio no Django, com roteamento dinâmico para bancos distintos, para um cliente de alta escala. Força-tarefa de 3 devs para estabilizar problemas críticos; após 2 meses, os incidentes críticos caíram de forma significativa.
- Cloudiabot · Engenheiro de software (back-end) · set/2021 – jan/2023 · São Paulo
  Plataforma de chatbot: APIs REST, integrações com WhatsApp, Meta e plataformas de saúde (agendamento automático), AWS Lambda, ECS e RDS.
- Wasion International · Estagiário full stack · jan/2021 – ago/2021 · Manaus
  Apps web internos de rastreamento de produto em fábrica de medidores inteligentes (Flask, JS, MySQL).

## Projeto em destaque
- Arquivio (projeto pessoal): plataforma de inteligência documental. Conecta Google Drive, OneDrive, Notion e ClickUp; busca textual e semântica; perguntas com IA sobre os documentos indexados. FastAPI, Celery, Redis, PostgreSQL, React 19, Next.js. https://github.com/vitorlperez/Document-AI

## Fluxo com IA
- Criou o harness hh, um add-on (não um fork) sobre o Herdr (open source, de terceiros), com CLI própria em Python: um piloto delega a workers e só aceita com evidência de revisor separado. Usado no hub financeiro e na construção deste site.

## Resultados (relatados pelo Vitor)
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
