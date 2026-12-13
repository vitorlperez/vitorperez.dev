import type { SiteDict } from "../types";

/**
 * English content (E2 lane). Written for English readers, not translated line by line.
 * Experience and "about me" facts: docs/pesquisa/perfil-experiencia-2026-12-05.md (wins on conflict).
 * Other facts come from docs/pesquisa/perfil.md (user decisions win), linkedin.md and
 * numeros-verificados.md ("Usar no site"). Company numbers are always the company's own,
 * with source and date in the label.
 */

const LINKEDIN = "https://www.linkedin.com/in/vitor-perez-1992a01a4/";
const GITHUB = "https://github.com/vitorlperez";
const WHATSAPP = "https://wa.me/5592982719710";
const EMAIL = "vitorlperez1@gmail.com";
const REPO = (name: string) => `${GITHUB}/${name}`;

const dict: SiteDict = {
  meta: {
    title: "Vitor Perez · Software Engineer, Backend & AI",
    description:
      "Software engineer, backend and AI, now at Reino Capital. Python for 5+ years (Django, FastAPI and Flask) and, since 2025, LLMs and agents in real products. Ask the archive and see my work running.",
    ogImageAlt: "Vitor Perez in a suit, next to his name: software engineer, backend and AI, now at Reino Capital.",
  },
  nav: {
    skipToContent: "Skip to content",
    indexLabel: "Index",
    openIndex: "Open index",
    closeIndex: "Close index",
    items: [
      { id: "pergunte", label: "Ask" },
      { id: "arquivio", label: "Arquivio" },
      { id: "experiencia", label: "Experience" },
      { id: "fluxo", label: "AI workflow" },
      { id: "projetos", label: "Projects" },
      { id: "curiosidades", label: "Fun facts" },
      { id: "contato", label: "Contact" },
    ],
    langSwitch: { ariaLabel: "Switch language to Português" },
  },
  hero: {
    name: "Vitor Perez",
    role: "Software Engineer, Backend & AI",
    tagline: "Python for 5+ years: Django, FastAPI and Flask. LLMs and agents since 2025.",
    current: "Now at Reino Capital. Before: Allstacks, Estoca, Cloudiabot and Wasion.",
    avatarAlt: "Portrait of Vitor Perez",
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
      label: "Ask about me",
      placeholder: "Ask about me…",
      submit: "Ask",
      clear: "Clear question",
      shortcutHint: "Press / to ask",
      suggestions: [
        "What do you do today?",
        "Have you built multi-tenant systems?",
        "What is Arquivio?",
        "How do I reach you?",
      ],
      noMatch: "I couldn't find that in the archive. Try one of these:",
      disclaimer: "Pre-written answers · nothing leaves your browser",
      citationsLabel: "Sources in the archive",
    },
  },
  ask: [
    {
      id: "hoje",
      question: "What do you do today?",
      keywords: [
        "today", "currently", "present", "job", "works", "company", "role", "reino",
      ],
      answer:
        "Since 2026 I'm a software engineer at Reino Capital, on its financial app. Before that, Jul 2025–Sep 2026, I did back end and AI at Allstacks, a US company.",
      citations: [
        { label: "Reino Capital", href: "#experiencia-reino" },
        { label: "Allstacks", href: "#experiencia-allstacks" },
      ],
    },
    {
      id: "reino",
      question: "What do you do at Reino Capital?",
      keywords: [
        "reino", "work reino", "works reino", "r.a.i", "rai", "open finance", "financial app", "investments",
        "investing", "cvm", "hub", "advisory",
      ],
      answer:
        "I'm a software engineer on Reino's financial app, an Open Finance hub for controlling finances and investments. I contribute to R.A.I., the app's AI agent.",
      citations: [{ label: "Reino Capital", href: "#experiencia-reino" }],
    },
    {
      id: "multi-tenant",
      question: "Have you built multi-tenant systems?",
      keywords: [
        "multi-tenant", "multitenant", "multi tenant", "tenant", "tenancy", "subdomain", "slug", "database per customer", "architecture", "scale",
      ],
      answer:
        "At Estoca I took part in implementing multi-tenancy (many customers on one system) in Django: the subdomain identifies the customer and picks their isolated database.",
      citations: [{ label: "Estoca", href: "#experiencia-estoca" }],
    },
    {
      id: "arquivio",
      question: "What is Arquivio?",
      keywords: [
        "arquivio", "document-ai", "document ai", "side project", "personal project", "featured", "documents", "semantic search", "platform", "drive", "notion",
      ],
      answer:
        "It's my featured personal project: a document-intelligence platform. It connects Google Drive, OneDrive, Notion and ClickUp, with text and semantic search and AI answers over the files.",
      citations: [{ label: "Arquivio", href: "#arquivio" }],
    },
    {
      id: "empresas",
      question: "Which companies have you worked at?",
      keywords: [
        "companies", "employers", "worked", "where has he worked", "history", "career",
        "resume", "cv", "reino", "estoca", "allstacks", "cloudiabot", "cloudia", "wasion",
      ],
      answer:
        "Five: Reino Capital (since 2026, AI), Allstacks (Jul 2025–Sep 2026, AI), Estoca (Feb 2023–Jun 2025, logistics), Cloudiabot (Sep 2021–Jan 2023, messaging automation) and Wasion (2021 internship).",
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
      question: "What did you do at Wasion?",
      keywords: [
        "wasion", "intern", "internship", "factory", "meters", "meter", "energy", "manufacturing",
        "first", "tracking",
      ],
      answer:
        "I was a full-stack intern at Wasion International, a smart energy-meter factory in Manaus (Jan–Aug 2021). I built internal web apps with Flask, jQuery and MySQL.",
      citations: [{ label: "Wasion", href: "#experiencia-wasion" }],
    },
    {
      id: "quem",
      question: "Who are you?",
      keywords: [
        "who", "who is he", "who is vitor", "about him", "about you", "vitor", "perez", "about", "intro", "introduction", "summary",
        "profile", "bio", "profession",
      ],
      answer:
        "I'm Vitor Perez, a software engineer in Manaus with 5+ years of Python. Now I work with AI at Reino Capital; before, Allstacks, Estoca, Cloudiabot and Wasion.",
      citations: [
        { label: "Experience", href: "#experiencia" },
        { label: "Contact", href: "#contato" },
      ],
    },
    {
      id: "cloudiabot",
      question: "What did you do at Cloudiabot?",
      keywords: [
        "cloudiabot", "cloudia", "flow builder", "lambda", "chatbot platform", "messaging automation",
      ],
      answer:
        "I was a backend developer at Cloudiabot (Sep 2021–Jan 2023): Python, Flask, FastAPI, Meta, WhatsApp and healthcare integrations, Docker and AWS. We served 10 to 50 companies, by my estimate.",
      citations: [{ label: "Cloudiabot", href: "#experiencia-cloudiabot" }],
    },
    {
      id: "allstacks",
      question: "What did you do at Allstacks?",
      keywords: [
        "allstacks", "metrics", "metric", "natural language", "conversational agent", "saas", "labels", "filters", "productivity",
      ],
      answer:
        "I built a Django and LangChain agent that creates and changes metrics from natural language. My AI features served 50 to 200 users, by my estimate.",
      citations: [{ label: "Allstacks", href: "#experiencia-allstacks" }],
    },
    {
      id: "estoca",
      question: "What did you do at Estoca?",
      keywords: [
        "estoca", "logistics", "work at estoca", "erp", "erps", "carrier", "carriers", "microservices", "csv", "csv files", "async", "asynchronous processing", "customer portal", "latin america",
      ],
      answer:
        "Full stack: microservices connecting ERPs and carriers, multi-tenancy in Django and async CSVs, able to handle 100 to 1,000 files a day (estimate).",
      citations: [{ label: "Estoca", href: "#experiencia-estoca" }],
    },
    {
      id: "contato",
      question: "How do I reach you?",
      keywords: [
        "contact", "reach", "email", "e-mail", "whatsapp", "linkedin", "github", "phone",
        "number", "hire", "hiring", "message", "talk",
      ],
      answer:
        "By email (vitorlperez1@gmail.com), WhatsApp (+55 92 98271-9710), LinkedIn or GitHub. The links are in the contact section, next to a button that copies my profile as Markdown.",
      citations: [{ label: "Contact", href: "#contato" }],
    },
    {
      id: "llm",
      question: "Have you worked with LLMs?",
      keywords: [
        "llm", "llms", "artificial intelligence", "generative", "genai", "langchain", "rag", "openai", "gpt", "chatbot", "model", "tool calling", "function calling", "context retrieval", "retrieval", "prompt", "context engineering", "structured output", "structured outputs",
      ],
      answer:
        "AI and LLMs: my focus since 2025. At Allstacks, LangChain agents, tool calling and context retrieval with deterministic validation; at Reino, I contribute to R.A.I.; in Arquivio, semantic search.",
      citations: [
        { label: "Reino Capital", href: "#experiencia-reino" },
        { label: "Allstacks", href: "#experiencia-allstacks" },
        { label: "Arquivio", href: "#arquivio" },
      ],
    },
    {
      id: "stack",
      question: "What is your main stack?",
      keywords: [
        "stack", "technology", "technologies", "tech", "languages", "python", "django", "fastapi", "flask", "postgres", "postgresql", "redis", "skills", "tools", "langchain", "specialties",
      ],
      answer:
        "Python back ends with Django, FastAPI and Flask over PostgreSQL; LangChain for LLMs; React and Vue.js up front; AWS (ECS, RDS, Lambda), Docker and CI/CD.",
      citations: [{ label: "Experience", href: "#experiencia" }],
    },
    {
      id: "anos",
      question: "How much experience do you have?",
      keywords: [
        "years", "experience", "seniority", "senior", "career", "background", "history",
        "how long", "anos", "tempo", "experiencia",
      ],
      answer:
        "5+ years. I started as a full-stack intern in 2021, moved through messaging automation, logistics and SaaS, and since 2025 I've worked on applied AI.",
      citations: [{ label: "Experience", href: "#experiencia" }],
    },
    {
      id: "aws",
      question: "Do you know AWS and CI/CD?",
      keywords: [
        "aws", "cloud", "ci/cd", "cicd", "docker", "ecs", "rds", "lambda", "deploy", "devops", "github actions", "circleci", "datadog", "infrastructure", "step functions", "cloudwatch",
      ],
      answer:
        "I use AWS (ECS, RDS, Lambda, Step Functions, CloudWatch), Docker and CI/CD with GitHub Actions and CircleCI. At Cloudiabot, ECS and Lambda services; at Estoca, Datadog.",
      citations: [
        { label: "Cloudiabot", href: "#experiencia-cloudiabot" },
        { label: "Estoca", href: "#experiencia-estoca" },
      ],
    },
    {
      id: "remoto",
      question: "Do you work remotely?",
      keywords: [
        "remote", "remotely", "timezone", "time zone", "international", "home office", "allstacks", "estoca",
      ],
      answer:
        "I worked remotely for Allstacks, a US company, on an international project, and at Estoca too. I live in Manaus.",
      citations: [
        { label: "Allstacks", href: "#experiencia-allstacks" },
        { label: "Estoca", href: "#experiencia-estoca" },
      ],
    },
    {
      id: "local-idiomas",
      question: "Where do you live and what languages do you speak?",
      keywords: [
        "where", "live", "lives", "based", "location", "located", "city", "country", "brazil",
        "manaus", "amazonas", "english", "language", "languages", "speak", "fluent",
      ],
      answer:
        "I live in Manaus, in Amazonas, Brazil. My English is fluent and professional.",
      citations: [{ label: "About", href: "#contato" }],
    },
    {
      id: "performance",
      question: "Have you optimized performance?",
      keywords: [
        "performance", "optimize", "optimization", "slow", "fast", "orm", "query", "queries",
        "prefetch", "10x", "80%", "load", "database", "n+1", "desempenho",
      ],
      answer:
        "In Django, by my own account in LinkedIn posts: a 10x speedup on a view (.all() swapped for prefetching) and 80% less database load on a report query (values_list()).",
      citations: [{ label: "Contact", href: "#contato" }],
    },
    {
      id: "whatsapp",
      question: "Have you integrated with WhatsApp?",
      keywords: [
        "integrated", "integrate", "integration", "integrations", "official api", "chatbot", "messaging", "messages", "booking", "appointment", "appointments", "healthcare", "clinic", "flow", "webhook", "cloudia", "cloudiabot", "whatsapp business", "whatsapp api", "meta api", "meta apis", "webhooks",
      ],
      answer:
        "At Cloudiabot I integrated the official Meta and WhatsApp APIs: automated messaging on WhatsApp, Instagram and Facebook, with webhooks and healthcare appointment booking.",
      citations: [{ label: "Cloudiabot", href: "#experiencia-cloudiabot" }],
    },
    {
      id: "pressao",
      question: "Have you stabilized a system in crisis?",
      keywords: [
        "crisis", "incident", "incidents", "stabilize", "stabilise", "pressure", "critical", "task force", "taskforce", "production", "reliability", "incidentes",
      ],
      answer:
        "At Estoca, in a three-developer group, I investigated critical production incidents. We helped cut them by 25% to 50% in about 2 months, by my estimate.",
      citations: [{ label: "Estoca", href: "#experiencia-estoca" }],
    },
    {
      id: "front",
      question: "Do you also do front end?",
      keywords: [
        "front", "frontend", "front-end", "react", "vue", "next", "nextjs", "typescript",
        "tailwind", "full stack", "fullstack", "full-stack",
      ],
      answer:
        "Back end is my focus, but I do front end too: features for Estoca's customer portal (FastAPI and React), Vue.js tasks at Allstacks, and Arquivio's React 19 and Next.js interface.",
      citations: [
        { label: "Estoca", href: "#experiencia-estoca" },
        { label: "Arquivio", href: "#arquivio" },
      ],
    },
    {
      id: "ia-trabalho",
      question: "How do you use AI at work?",
      keywords: [
        "agent", "agents", "harness", "herdr",
        "claude", "workflow", "automation", "behind the scenes", "pilot",
      ],
      answer:
        "I work with AI agents as a team: one coordinates, others do the work, another reviews; I accept only with proof. I use it at Reino Capital and here.",
      citations: [
        { label: "Herdr", href: "#fluxo" },
        { label: "Behind the scenes", href: "#fluxo-bastidores" },
      ],
    },
    {
      id: "herdr",
      question: "What is Herdr?",
      keywords: [
        "herdr", "hh", "cli", "harness", "worktree", "worktrees", "lane", "lanes", "model",
        "haiku", "sonnet", "opus", "reviewer", "plan",
      ],
      answer:
        "Herdr is a third-party open source program (herdr.dev) for running AI agents in the terminal. hh, which I wrote in Python, organizes those agents on top of it.",
      citations: [{ label: "Herdr", href: "#fluxo" }],
    },
    {
      id: "youtube",
      question: "Do you have a YouTube channel?",
      keywords: [
        "youtube", "channel", "video", "videos", "horror", "remotion", "regras para dormir",
        "fun facts", "hobby", "side project",
      ],
      answer:
        "Yes, Regras Para Dormir: a horror channel made by a line of agents and code, with human approval of the script. An episode costs ~US$ 0.25 in narration API fees.",
      citations: [{ label: "Fun facts", href: "#curiosidades" }],
    },
  ],
  arquivio: {
    title: "Arquivio",
    lead: "A document-intelligence platform. My personal project.",
    body: [
        "Connects Drive, OneDrive, Notion and ClickUp and lets a team find what it needs with text or semantic search (by meaning).",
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
    links: [{ label: "View code on GitHub", href: REPO("Document-AI") }],
    architecture: {
      title: "How Arquivio works",
      alt: "Diagram: connectors for Drive, OneDrive, Notion and ClickUp feed Celery queues backed by Redis, which index into PostgreSQL; the FastAPI API serves the Next.js interface.",
    },
    more: {
      "label": "How Arquivio works",
      "body": [
        "A company's documents live in too many places: Drive, OneDrive, Notion, ClickUp. In Arquivio, which I built, I connect those sources and index the content, so you can find a document by the exact term or by the idea.",
        "On top of the indexed library you can ask in plain language and get an AI answer with the source passages attached. The product is multi-organization, with usage tracking and health checks."
      ]
    },
  },
  experience: {
    title: "Experience",
    lead: "Five companies: manufacturing, customer messaging, logistics, engineering SaaS and finance.",
    filter: { label: "Filter by technology", all: "All" },
    showDemo: "See it in action",
    hideDemo: "Close demo",
    more: {
      "label": "See results",
      "body": [
        "Company numbers are the company's own, with source and date."
      ]
    },
    skills: {
      label: "See skills by area",
      groups: [
        { area: "AI", items: ["LLM", "LangChain", "Agents", "Tool calling", "RAG", "Prompt and context engineering", "Structured outputs and validation", "Process automation"] },
        { area: "Backend", items: ["Python", "Django", "FastAPI", "Flask", "REST", "Microservices", "Multi-tenant", "Asynchronous processing", "Pytest", "TDD"] },
        { area: "Data", items: ["PostgreSQL", "MySQL", "MariaDB", "MongoDB", "SQLAlchemy", "Redis"] },
        { area: "Cloud and DevOps", items: ["AWS", "AWS Lambda", "ECS", "RDS", "CloudWatch", "Step Functions", "Docker", "CI/CD", "GitHub Actions", "CircleCI", "Datadog"] },
        { area: "Front end", items: ["React", "Vue.js", "JavaScript", "jQuery", "Bootstrap"] },
        { area: "Integrations", items: ["WhatsApp API", "Meta API", "Webhooks", "ERPs and carriers", "n8n"] },
      ],
    },
    entries: [
      {
        id: "reino",
        company: "Reino Capital",
        role: "Software Engineer",
        period: "2026 – present",
        context: "An independent investment advisory firm, licensed by Brazil's CVM.",
        summary:
          "On the financial app, an Open Finance hub, I contribute to R.A.I., the AI agent.",
        highlights: [
          "I work on a project of Reino's financial app, an Open Finance hub: the system regulated by Brazil's Central Bank that brings banks and brokers together in one place.",
          "I contribute to R.A.I., the app's AI agent, which recommends investments and answers questions about investing.",
        ],
        stack: [],
      },
      {
        id: "allstacks",
        company: "Allstacks",
        role: "Software Engineer, Backend & AI",
        period: "Jul 2025 – Sep 2026",
        location: "International project (US), remote",
        context: "A US SaaS that measures the software development cycle.",
        summary:
          "I built a Django and LangChain agent that creates and changes metrics from natural language.",
        estimate: { min: "50", max: "200", label: "users of the AI features I built" },
        highlights: [
          "I built a conversational agent with Django and LangChain: users create and change software metrics by asking in plain language.",
          "I automated nearly all the manual metric setup, which used to require deep knowledge of the platform's data structure.",
          "I built a context-retrieval workflow that analyzes companies' structured data and suggests labels and filter criteria.",
          "I connected LLMs to existing services through agents, specialized tools and deterministic validation, for more reliable answers.",
          "My AI features served 50 to 200 users, by my estimate. I also took on occasional Vue.js front-end tasks.",
        ],
        stack: ["Python", "Django", "LangChain", "LLM", "PostgreSQL", "RAG", "Tool calling", "SQLAlchemy", "Vue.js"],
        demo: "allstacks",
        metrics: [
          {
            value: "US$10M",
            label: "Series A announced Aug 20, 2024 (Allstacks' own figure)",
            sourceUrl: "https://allstacks.com/blog/allstacks-announces-10m-in-series-a-funding",
          },
          {
            value: "2017",
            label: "Year the company was founded (Allstacks' own figure, Aug 2024)",
            sourceUrl: "https://allstacks.com/blog/allstacks-announces-10m-in-series-a-funding",
          },
        ],
      },
      {
        id: "estoca",
        company: "Estoca",
        role: "Full Stack Developer",
        period: "Feb 2023 – Jun 2025",
        location: "São Paulo, remote",
        context: "A logistics and technology platform operating across Latin America.",
        summary:
          "I built APIs and microservices connecting customers, ERPs and carriers, in FastAPI and Django.",
        estimate: { min: "100", max: "1,000", label: "CSV files a day of async capacity" },
        highlights: [
          "I built and maintained APIs and microservices that integrate customer systems, ERPs and logistics providers.",
          "I took part in implementing multi-tenancy in Django: the subdomain identifies the customer and picks their isolated database on the fly.",
          "I built asynchronous CSV processing with progress tracking, able to handle 100 to 1,000 files a day (estimate).",
          "In a three-developer group, I investigated critical production incidents, contributing to an estimated 25% to 50% drop in about 2 months.",
          "I built back-end and front-end features for the customer portal, in FastAPI and React.",
        ],
        stack: ["Python", "Django", "FastAPI", "React", "PostgreSQL", "Multi-tenant", "Microservices", "AWS", "CI/CD", "REST", "Redis", "MongoDB", "Datadog", "Pytest", "TDD"],
        demo: "estoca",
        metrics: [
          {
            value: "1M+",
            label: "orders dispatched per month (Estoca's own figure, company website, Dec 2026)",
            sourceUrl: "https://estoca.com.br",
          },
          {
            value: "R$3B+",
            label: "GMV handled per year (Estoca's own figure, company website, Dec 2026)",
            sourceUrl: "https://estoca.com.br",
          },
          {
            value: "12",
            label: "distribution centers in Brazil (Estoca's own figure, company website, Dec 2026)",
            sourceUrl: "https://estoca.com.br",
          },
          {
            value: "99.5%",
            label: "of orders dispatched within 24h (Estoca's own figure, company website, Dec 2026)",
            sourceUrl: "https://estoca.com.br",
          },
        ],
      },
      {
        id: "cloudiabot",
        company: "Cloudiabot",
        role: "Backend Developer",
        period: "Sep 2021 – Jan 2023",
        location: "São Paulo, Brazil",
        context: "Customer-messaging automation on WhatsApp, Instagram and Facebook, with healthcare booking.",
        summary:
          "I integrated the official Meta and WhatsApp APIs: messaging automations across 3 channels.",
        estimate: { min: "10", max: "50", label: "companies served by the platform back then" },
        highlights: [
          "I built back-end services in Python, Flask and FastAPI, including the APIs behind the chatbot flow builder.",
          "I integrated the official Meta and WhatsApp APIs: messaging automations on WhatsApp, Instagram and Facebook.",
          "I integrated healthcare systems to automate appointment booking and patient communication.",
          "I worked with REST APIs, webhooks and events from external platforms, in Docker on AWS (ECS, RDS, Lambda, CloudWatch).",
          "I used MySQL and MariaDB, with automated tests in Pytest.",
        ],
        stack: ["Python", "Flask", "FastAPI", "WhatsApp API", "Meta API", "AWS Lambda", "ECS", "RDS", "CloudWatch", "Docker", "Webhooks", "MySQL", "MariaDB", "Pytest"],
        demo: "cloudiabot",
        metrics: [
          {
            value: "1,000+",
            label: "clinics on the platform (self-reported by the company, company website, Dec 2026)",
            sourceUrl: "https://cloudia.com.br",
          },
          {
            value: "2016",
            label: "Year the company was founded (per the company's LinkedIn page, Dec 2026)",
            sourceUrl: "https://br.linkedin.com/company/cloudiabot",
          },
        ],
      },
      {
        id: "wasion",
        company: "Wasion International",
        role: "Full Stack Developer Intern",
        period: "Jan 2021 – Aug 2021",
        location: "Manaus, Brazil",
        context: "A smart energy-meter factory in Manaus.",
        summary:
          "My first developer experience: internal Flask web apps to digitize factory processes.",
        highlights: [
          "I built internal web apps in Python and Flask, with interfaces in JavaScript, jQuery and Bootstrap.",
          "I built product control and tracking features at the smart energy-meter factory.",
          "I stored the data in MySQL and MariaDB and helped digitize operational processes.",
        ],
        stack: ["Python", "Flask", "JavaScript", "jQuery", "Bootstrap", "MySQL", "MariaDB"],
        metrics: [
          {
            value: "6,000+",
            label: "employees worldwide (Wasion Group's own figure, Enlit 2023 brochure)",
            sourceUrl:
              "https://cdn.asp.events/CLIENT_CL_EE_E92EC48A_9F42_8E1E_7106D5CAFEEF513B/sites/enlit-europe-2023/media/libraries/exhibitor-brochures/33795-Wasion-Company-Profile-Presentation.pdf",
          },
          {
            value: "2000",
            label: "Year the group was founded (Wasion Group's own figure, Enlit 2023 brochure)",
            sourceUrl:
              "https://cdn.asp.events/CLIENT_CL_EE_E92EC48A_9F42_8E1E_7106D5CAFEEF513B/sites/enlit-europe-2023/media/libraries/exhibitor-brochures/33795-Wasion-Company-Profile-Presentation.pdf",
          },
        ],
      },
    ],
  },
  workflow: {
    title: "AI workflow",
    lead: "I work with AI agents as a team: one coordinates, others do the work and another checks it.",
    flow: {
      title: "How a request of mine becomes a delivery",
      nodes: {
        request: "I ask",
        pilot: "Pilot",
        agents: ["code", "copy", "tests"],
        review: "Reviewer",
        delivery: ["Delivery", "with proof"],
        rejected: "✗ rejected: back",
        approved: "✓ approved",
      },
      steps: [
        { term: "Request", text: "I describe what I want." },
        { term: "Pilot", text: "One agent splits the request into tasks and writes no code. On big ones, I approve the plan." },
        { term: "Agents", text: "Each task goes to an agent with its own role and model." },
        { term: "Review", text: "Another agent, not the one who did the task, checks the result." },
        { term: "Back", text: "If it rejects, the task returns with the problems listed." },
        { term: "Approval", text: "It passes only with proof: a test run or a command with its result." },
        { term: "Delivery", text: "The pilot gathers the proofs and hands it to me." },
      ],
    },
    how: {
      title: "What's underneath",
      body: [
        "The agents run on Herdr, a third-party open source program (herdr.dev) for using AI agents in the terminal. On top of it I wrote hh, a Python command-line tool of about 3,000 lines that gives each agent a role, its own instructions and the cheapest model that can do the job (Haiku, Sonnet or Opus).",
        "Each big task gets an isolated copy of the repository, so I work on several at once, coming from Linear or Jira. On big tasks, nothing is implemented without the plan I approved; if the plan changes, it comes back to me.",
      ],
      roles: {
        label: "See the 8 roles",
        note: "Each role carries skills, ready-made instructions for one type of work. The ones I use are third-party.",
        list: [
          { id: "pilot", model: "opus", does: "Plans, delegates and verifies. Never executes.", skills: [] },
          { id: "scout", model: "haiku", does: "Researches and maps, read-only.", skills: [] },
          { id: "builder", model: "sonnet", does: "Implements, tests and commits.", skills: ["oc-blackbox", "oc-stamp"] },
          { id: "reviewer", model: "sonnet", does: "Reviews the changes, never edits.", skills: ["advanced-evaluation", "pr-review-toolkit"] },
          { id: "runner", model: "haiku", does: "Builds, tests and logs.", skills: [] },
          { id: "writer", model: "sonnet", does: "Writes docs and copy.", skills: [] },
          { id: "architect", model: "opus", does: "Escalation only: a hard decision or a stuck bug.", skills: ["agent-harness-construction"] },
          { id: "harness-smith", model: "opus", does: "Tunes roles and skills.", skills: ["oc-route", "agent-harness-construction", "advanced-evaluation"] },
        ],
      },
      links: [
        { label: "Code on GitHub", href: "https://github.com/vitorlperez/herdr-harness" },
        { label: "Official Herdr", href: "https://herdr.dev" },
      ],
    },
    setup: {
      title: "Copy my setup",
      lead: "Paste this prompt into Claude Code to build the same environment. It installs the official Herdr and hh, tells you before each step and stops when it needs you. It needs macOS, Python 3.9+ and git. Read the repository README first: some commands check the usage of your Claude Code accounts.",
      prompt: {
        title: "Prompt to paste into Claude Code",
        text: "You will set up my Mac with the Herdr agent runtime plus a harness layer (\"hh\") so it matches the author's setup.\nRepo with the harness: https://github.com/vitorlperez/herdr-harness\nHerdr is third-party (Apache-2.0): https://herdr.dev . What the harness needs: herdr-core (`hc`): https://github.com/herdrdev/herdr-core ,\nand the Herdr app (`herdr-app`): https://github.com/herdrdev/herdr-app . NOT the Herdr TUI (herdrdev/herdr): it does not provide them.\n\nRules: go in order, tell me what you are about to run before each step, never invent or ask for secrets,\nnever print tokens/keys, never read or copy my credentials (the only exception is the account-usage check of `hh`, described in step 4), and stop and ask whenever something is missing.\nI do the Claude Code login myself. Do not push, publish or create remote repos.\n\n0. Prerequisites: macOS, git, Python 3.9+, Claude Code logged in. Check each with a version command and report.\n1. Install the official herdr-core and Herdr app, using ONLY these official commands (herdr.dev/core, herdr.dev/download, and the READMEs of\n   herdrdev/herdr-core and herdrdev/herdr-app). Show me each command before running it:\n   `curl -fsSL https://releases.herdr.dev/core/install.sh | sh`   (herdr-core, provides `hc`)\n   `curl -fsSL https://releases.herdr.dev/app/install.sh | sh`    (Herdr app, provides `herdr-app`; or I download the .dmg at https://herdr.dev/download)\n   Do NOT install `herdr` via brew/mise (that is the TUI, not needed). Verify `hc --version` and `herdr-app --version` work and ~/.local/bin is on\n   PATH; if not, ask me before editing my shell profile.\n2. Clone the harness: `git clone https://github.com/vitorlperez/herdr-harness ~/herdr-harness && cd ~/herdr-harness`.\n   Read README.md and skim bin/hh and install.sh before running anything, and tell me anything that looks unexpected.\n3. Run `./install.sh --dry-run`, show me the output, then `./install.sh`. (It copies `hh` to ~/.local/bin, role templates to\n   ~/.config/herdr-core/harness/, never overwrites an existing harness.json, and installs the skill `herdr-pilot` to ~/.claude/skills.)\n   Make sure ~/.local/bin is on PATH (ask me before editing the profile).\n4. Verify: `hh --help`, `hh config` (8 roles: pilot opus/medium; scout haiku/low read-only; builder sonnet/medium;\n   reviewer sonnet/high read-only; runner haiku/low; writer sonnet/low; architect opus/high read-only; harness-smith opus/high), and `hh skills`.\n   Warning to tell me, before I ever run `hh spawn`, `hh pilot` or `hh lane new`: to pick the Claude Code account with headroom, those commands and\n   `hh accounts` read, for every account in hh's config (even if there is only one), my Claude Code OAuth token from the macOS Keychain and send it only to\n   https://api.anthropic.com/api/oauth/usage to fetch usage, whenever the local 90-second usage cache is stale; if the token expired, hh runs\n   `claude auth status` so Claude Code renews it. That endpoint is undocumented and there is no switch to disable this. Do NOT run these commands\n   unless I ask and accept it; `hh --help`, `hh config`, `hh skills` and `hh lanes` do not do this.\n5. Optional skills: the author also attaches third-party skills to some roles (oc-blackbox, oc-stamp, oc-route, advanced-evaluation,\n   pr-review-toolkit, agent-harness-construction). They are NOT in the repo. Ask me if I want them; if yes, help me find each one at its\n   own official source (and check its license) and then re-run `./install.sh --full-skills`. If no, keep the default (no skills on roles).\n6. In a test repo of mine (ask me which, or create an empty one), create `.herdr/roles/pilot.md` and `.herdr/mission.md` from\n   ~/herdr-harness/templates/space/, then run `hh config` there and show me the result.\n7. Lanes with plan lock: explain that `hh lane new --id <ID> --title \"<title>\"` creates 1 worktree + 1 Herdr Space + 1 pilot;\n   the pilot writes the lane's plano.md; ONLY I approve it (`hh lane approve <ID>`), approval is a sha256 of the file and a changed\n   plan closes the lock again. You must never approve a plan yourself. Do a dry run only if I ask.\n8. Optional task tracker: if I use Linear or Jira, help me connect its MCP connector in Claude Code (I log in), then show\n   `hh lane set --source linear` or `--source jira`. Skip if I don't.\n9. Final check: run `hh lanes` and `hh pilot --help`, summarize what was installed, where, and how to undo it\n   (delete ~/.local/bin/hh, ~/.config/herdr-core/harness/, ~/.claude/skills/herdr-pilot; backups end in .bak-<timestamp>).\n\nWhat I provide: the Claude Code login, a test repo, my tracker connector (if any), and approval of every plan.",
        copyLabel: "Copy prompt",
      },
      links: [
        { label: "README on GitHub", href: "https://github.com/vitorlperez/herdr-harness" },
        { label: "Official Herdr", href: "https://herdr.dev" },
      ],
    },
    method: {
      title: "On a Reino Capital project",
      lead: "I use the same method on a Reino Capital project.",
      facts: [
        {
          value: "12",
          label: "roles of a product team",
        },
        {
          value: "9",
          label: "parallel tasks, with a mission, a status and reviews",
        },
        { value: "139", label: "deliveries logged" },
      ],
    },
    behindTheScenes: {
      title: "Behind the scenes of this site",
      lead: "While building version 1 of this site, reviewers rejected the agents' work {rejected} times before approving it.",
      demoTitle: "Real log of this site's delivery units",
      more: {
        "label": "See how to read the log",
        "body": [
          "A read-only replay of this site's real record: every commit and every review, unit by unit, with the reason for each rejection.",
          "Each delivery unit was reviewed by reviewers other than its author, for code and visuals, and the pilot accepts a delivery only with evidence from a separate reviewer."
        ]
      },
    },
    herdrCase: {
      title: "A real case: this site",
      lead: "Version 2 of this site went through this flow. Across 7 workstreams, review rejected work 5 times before approving it.",
      shots: {
        pilot: {
          name: "3:16 pm screenshot",
          caption: "3:16 pm: I ask the pilot for this case (left). On the right, 3 agents working and 1 done. Cost so far: US$ 12.",
          alt: "Herdr screenshot, in Portuguese: on the left, my conversation with the pilot in Claude Code; on the right, the mission and the crew with piloto, verificar-deploy-vercel, v1-fundacao-cor-ui and dirigir-v2-cor-foto-texto.",
        },
        crew: {
          name: "8:16 pm screenshot",
          caption: "8:16 pm: build closed, 2 agents still working. Cost: US$ 17.",
          alt: "Herdr crew panel at 8:16 pm, in Portuguese: piloto and v2c-trocar-foto-blazer working; crew at 46M tokens and US$ 17.",
        },
        openFull: "View full size",
      },
      review: {
        title: "A close look at one rejection",
        lead: "The Arquivio demo took 3 rounds of the visual reviewer.",
        rounds: [
          { label: "Round 1", approved: false, verdict: "Failed", text: "The demo header overlapped between 768 and 1024 px wide." },
          { label: "Round 2", approved: false, verdict: "Failed", text: "A container query helped, but it still overlapped between 770 and 850 px." },
          { label: "Round 3", approved: true, verdict: "Approved", text: "The header now fits by measured content: 272 measurements from 320 to 1400 px, no overlap." },
        ],
      },
      beforeAfter: {
        title: "Before and after",
        before: "Before",
        after: "After",
        desktop: {
          before: "First screen of the site before version 2, at 1440 px: a headshot in a circle and the company names as text.",
          after: "First screen of the site after version 2, at 1440 px: a full-length portrait in a suit and the company logos in color.",
        },
        mobile: {
          before: "First screen of the site before version 2, on a phone (390 px): a headshot in a circle above the name.",
          after: "First screen of the site after version 2, on a phone (390 px): a waist-up portrait in a suit, next to the name.",
        },
      },
    },
    caseTeaser: {
      title: "Herdr, tuned for multi-agent work",
      body: "Herdr is third-party open source; on top of it I configured roles, mandatory review and a pilot that does not write code. The full case covers what I built and the numbers as of 2026-12-13.",
      facts: [
        { value: "13", label: "roles in my Herdr setup", asOf: "2026-12-13" },
        { value: "21", label: "roles on REINO® Platform", asOf: "2026-12-13" },
        { value: "323", label: "tests in the clean chat, 0 failures", asOf: "2026-12-13" },
      ],
      readLabel: "Read the full case",
      setupLabel: "Copy my setup",
    },
  },
  projects: {
    title: "Other projects",
    archivedLabel: "Early studies (2020–2021)",
    openApp: "Open app",
    stackLabel: "Tech stack:",
    entries: [
      {
        id: "react-person-register-calc",
        name: "react-person-register-calc",
        description: "React app to register people, with calculations, on Vercel.",
        stack: ["React", "JavaScript"],
        year: "2024",
        links: [
          { label: "Open app", href: "https://react-person-register-calc.vercel.app" },
          { label: "Code", href: REPO("react-person-register-calc") },
        ],
      },
      {
        id: "django-api-people",
        name: "django-api-people",
        description: "A Django API published alongside the React registry app.",
        stack: ["Python", "Django"],
        year: "2024",
        links: [{ label: "Code", href: REPO("django-api-people") }],
      },
      {
        id: "discord-clone",
        name: "Discord-clone",
        description: "A Discord clone in React and TypeScript.",
        stack: ["React", "TypeScript"],
        year: "2021",
        links: [{ label: "Code", href: REPO("Discord-clone") }],
      },
      {
        id: "first-nestjs",
        name: "First-Nest.js",
        description: "My first Nest.js API, with PostgreSQL and Docker Compose.",
        stack: ["Nest.js", "PostgreSQL", "Docker"],
        year: "2021",
        links: [{ label: "Code", href: REPO("First-Nest.js") }],
      },
      {
        id: "flask-tkinter-mysql",
        name: "Flask-Mysql and Tkinter-Mysql",
        description: "Two MySQL projects: one with Flask and one with a Tkinter desktop interface.",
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
        description: "A movie-ticket sales site.",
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
        description: "A PHP and Laravel project built together with another developer.",
        stack: ["PHP", "Laravel"],
        year: "2021",
        links: [{ label: "Code", href: REPO("Projeto-com-Lareval") }],
        archived: true,
      },
      {
        id: "algoritmos",
        name: "Algorithms in Python",
        description: "AVL trees, queues and stacks, maximum clique and numerical methods.",
        stack: ["Python"],
        year: "2020",
        links: [{ label: "Repositories", href: `${GITHUB}?tab=repositories` }],
        archived: true,
      },
    ],
  },
  curiosities: {
    title: "Fun facts",
    lead: "Outside work, I run a horror channel on YouTube, made by agents and code.",
    pipeline: {
      title: "How an episode is made",
      steps: [
        {
          id: "script",
          label: "Scriptwriter writes",
          detail: "An agent writes the script. The agents don't talk to each other: each one reads and writes files in the episode's folder.",
        },
        {
          id: "validate",
          label: "Validator rejects up to 3×",
          detail: "A validator checks the script and can reject it up to 3 times.",
        },
        {
          id: "approve",
          label: "Human script approval",
          detail: "The script moves on only after a person approves it.",
        },
        {
          id: "audio",
          label: "Audio: narration, SFX, mix",
          detail: "TTS (synthetic voice) narration with per-word timings, mixing with ducking (the music dips when the voice speaks) and −15 LUFS, and sound effects synthesized in code. An audio director leads and a validator checks.",
        },
        {
          id: "visual",
          label: "Visual: Remotion + React",
          detail: "Video made with code, on a custom engine in Remotion 4 and React 19: HUD, captions, title cards, scenes, glitch and thumbnail. A visual director leads and a validator checks.",
        },
        {
          id: "render",
          label: "Render and final validator",
          detail: "The render takes 10 to 20 minutes on a Mac. The final validator clears the video, the thumbnail and the description.",
        },
      ],
      more: {
        "label": "See each step"
      },
    },
    cost: {
      title: "~US$ 0.25 of narration API per episode",
      caption: "Approximate API cost of one episode, by step",
      lines: [
        { label: "Narration (TTS)", tech: "gpt-4o-mini-tts", value: "US$ 0.18", step: "audio" },
        { label: "Per-word timings", tech: "Whisper", value: "US$ 0.07", step: "audio" },
        { label: "Visuals (code)", value: "US$ 0", step: "visual" },
        { label: "Soundtrack and effects", value: "US$ 0", step: "audio" },
      ],
      total: { label: "Narration API total per episode", value: "~US$ 0.25" },
      note: "The ~US$ 0.25 is the narration API cost (TTS and Whisper), not the whole production. Render takes 10 to 20 minutes on a Mac.",
      more: {
        "label": "See the math"
      },
    },
    facts: {
      title: "What the data taught",
      items: [
        { value: "3 → 89", label: "subscribers in ~2 weeks", asOf: "Nov 20 → ~Dec 3, 2026" },
        { value: "~90%", label: "of views come from Shorts (short videos)" },
        { value: "0.91% → 3.3%", label: "of CTR (clicks per impression) after a packaging change" },
        { value: "3 + ~10", label: "episodes and Shorts per week" },
      ],
      more: {
        "label": "See context",
        "body": [
          "One Short got 1,341 views and 64.1% retention.",
          "CTR was 0.91% on the first thumbnail and 3.3% over 7 days after changing the packaging.",
          "Episodes and Shorts are planned every day by a pilot agent.",
          "Every upload is measured for impressions, CTR and retention at 48 h and at 7 days."
        ]
      },
    },
    channel: {
      name: "Regras Para Dormir",
      handle: "@RegrasParaDormir",
      href: "https://www.youtube.com/channel/UC4JDtFNWQER51MuhoFml1Mw",
      cta: "See the channel on YouTube",
      closing: "The episodes are on the channel.",
    },
    personal: {
      title: "Away from the screen",
      text: "I'm married.",
      photo: {
        avif: "/media/curiosidades/casamento-720.avif",
        webp: "/media/curiosidades/casamento-720.webp",
        width: 720,
        height: 1080,
        alt: "My wife and I on our wedding day, laughing and showing our wedding rings to the camera, she in a white dress holding a bouquet and I in a dark suit.",
      },
    },
  },
  contact: {
    title: "Contact",
    about: [
      "I'm Vitor, a software engineer in Manaus, Brazil. I've worked remotely for Allstacks (US) and Estoca, across back end, integrations and AI.",
    ],
    closing: "If the problem has data, queues or an LLM in the middle, I want to hear about it.",
    email: EMAIL,
    copyEmail: "Copy email",
    copyProfile: "Copy profile",
    copied: "Copied",
    copiedEmail: "Email copied",
    copiedProfile: "Profile copied",
    profileMarkdown: `# Vitor Perez

Software Engineer, Backend & AI · Manaus, Brazil · remote
Python, Django, FastAPI, Flask and LLMs. 5+ years of experience. Fluent professional English.

## Now
- Reino Capital (independent investment advisory firm, licensed by the CVM) · Software engineer · 2026 – present.
  Reino's financial app, an Open Finance hub for controlling finances and investments. I contribute to R.A.I., the app's AI agent, which recommends investments and answers questions.

## Experience
- Allstacks (US, international project, remote) · Software Engineer, Backend & AI · Jul 2025 – Sep 2026
  Django and LangChain agent that creates and changes metrics from natural language. AI features used by 50 to 200 users (my estimate).
- Estoca · Full Stack Developer · Feb 2023 – Jun 2025 · São Paulo (remote)
  Took part in implementing subdomain-based multi-tenancy in Django. Async CSV processing able to handle about 100 to 1,000 files a day (my estimate).
- Cloudiabot · Backend Developer · Sep 2021 – Jan 2023 · São Paulo
  Official Meta and WhatsApp APIs, messaging on 3 channels and healthcare integrations. 10 to 50 companies served back then (my estimate).
- Wasion International · Full Stack Developer Intern · Jan 2021 – Aug 2021 · Manaus
  Internal product-tracking web apps at a smart-meter factory (Flask, JS, MySQL).

## Featured project
- Arquivio (personal project): a document-intelligence platform. Connects Google Drive, OneDrive, Notion and ClickUp; text and semantic search; AI-assisted questions over indexed documents. FastAPI, Celery, Redis, PostgreSQL, React 19, Next.js. https://github.com/vitorlperez/Document-AI

## AI workflow
- I wrote hh, a Python command-line tool that runs on top of Herdr (third-party open source): a pilot agent splits the work among other agents and accepts a delivery only with proof from a separate reviewer. I use it on a Reino Capital project and used it to build this site.

## Results (reported by me)
- 10x faster Django view by swapping .all() for prefetching.
- 80% less database load on a report query by swapping .all() for values_list().

## Stack
AI: LLM, LangChain, Agents, Tool calling, RAG, Prompt and context engineering, Structured outputs and validation, Process automation.
Backend: Python, Django, FastAPI, Flask, REST, Microservices, Multi-tenant, Asynchronous processing, Pytest, TDD.
Data: PostgreSQL, MySQL, MariaDB, MongoDB, SQLAlchemy, Redis.
Cloud and DevOps: AWS, AWS Lambda, ECS, RDS, CloudWatch, Step Functions, Docker, CI/CD, GitHub Actions, CircleCI, Datadog.
Front end: React, Vue.js, JavaScript, jQuery, Bootstrap.
Integrations: WhatsApp API, Meta API, Webhooks, ERPs and carriers, n8n.

## Contact
- Email: ${EMAIL}
- WhatsApp: +55 92 98271-9710 (${WHATSAPP})
- LinkedIn: ${LINKEDIN}
- GitHub: ${GITHUB}
`,
    more: {
      "label": "More about me",
      "body": [
        "I've written Python for 5+ years: APIs, microservices, queues and third-party integrations. I take a feature from idea to production and look after it afterwards.",
        "Since 2025 I've worked with LLMs in products: LangChain agents, tool calling and context retrieval; at Allstacks, with deterministic validation around the model's answer.",
        "I like problems that ask for more than the task: understanding the business, finding the manual step that can go and leaving code the next developer can maintain. I've been the only developer for an entire infrastructure and I've worked in a fast-moving startup. My English is fluent and professional.",
      ]
    },
    links: [
      { label: "Email", href: `mailto:${EMAIL}`, ariaLabel: `Send an email to ${EMAIL}` },
      { label: "WhatsApp", href: WHATSAPP, ariaLabel: "Open a WhatsApp chat: +55 92 98271-9710" },
      { label: "LinkedIn", href: LINKEDIN, ariaLabel: "Vitor Perez on LinkedIn" },
      { label: "GitHub", href: GITHUB, ariaLabel: "Vitor Perez on GitHub" },
    ],
  },
  footer: {
    copyright: "© 2026 Vitor Perez",
    builtWith: "Built with Next.js",
  },
};

export default dict;
