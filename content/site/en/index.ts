import type { SiteDict } from "../types";

/**
 * English content (E2 lane). Written for English readers, not translated line by line.
 * Facts come from docs/pesquisa/perfil.md (user decisions win), linkedin.md and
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
    title: "Vitor Perez · Back-end software engineer",
    description:
      "I'm a back-end software engineer, now at Reino Capital. I've built Python back ends (Django, FastAPI) for 5+ years and work with LLMs. Ask the archive and see my work running.",
    ogImageAlt: "Vitor Perez in a suit, next to his name: back-end software engineer, now at Reino Capital.",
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
    role: "Back-end software engineer",
    tagline: "I've built Python back ends (Django, FastAPI) for 5+ years, and now I work with LLMs, the models behind AI chats.",
    current: "Now at Reino Capital. Before that, Allstacks, Estoca, Cloudiabot and Wasion.",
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
        "today", "currently", "present", "job", "works", "company",
        "role", "allstacks", "reino",
      ],
      answer:
        "Since 2026 I'm a software engineer at Reino Capital, on its financial app. Before that, Jun 2025–Sep 2026, I was on Allstacks' AI team.",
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
        "multi-tenant", "multitenant", "multi tenant", "tenant", "tenancy", "subdomain",
        "slug", "database per customer", "architecture", "scale", "large scale", "estoca",
      ],
      answer:
        "At Estoca I redesigned the architecture for a high-scale customer: subdomain-based multi-tenancy (many customers on one system) in Django, routing requests dynamically to separate databases by slug.",
      citations: [{ label: "Estoca", href: "#experiencia-estoca" }],
    },
    {
      id: "arquivio",
      question: "What is Arquivio?",
      keywords: [
        "arquivio", "document-ai", "document ai", "side project", "personal project",
        "featured", "documents", "semantic search", "platform", "rag", "drive", "notion",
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
        "I've worked at five: Reino Capital (since 2026, AI), Allstacks (Jun 2025–Sep 2026, AI), Estoca (Feb 2023–Jun 2025, logistics), Cloudiabot (Sep 2021–Jan 2023, chatbots) and Wasion (2021 internship, energy meters).",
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
        "I was a full-stack intern at Wasion International, a smart energy-meter maker in Manaus (Jan–Aug 2021). I built internal web apps for product control and tracking in Flask and MySQL.",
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
        "I'm Vitor Perez, a back-end engineer in Manaus, with 5+ years in Python, Django and FastAPI. Now I work with AI at Reino Capital; before, Allstacks, logistics, chatbots and manufacturing.",
      citations: [
        { label: "Experience", href: "#experiencia" },
        { label: "Contact", href: "#contato" },
      ],
    },
    {
      id: "cloudiabot",
      question: "What did you do at Cloudiabot?",
      keywords: [
        "cloudiabot", "cloudia", "flow builder", "lambda", "chatbot platform",
      ],
      answer:
        "I was a back-end software engineer at Cloudiabot (Sep 2021–Jan 2023, São Paulo): flow-builder APIs, integrations with WhatsApp, Meta and healthcare platforms, and AWS Lambda automations.",
      citations: [{ label: "Cloudiabot", href: "#experiencia-cloudiabot" }],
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
        "llm", "llms", "artificial intelligence", "generative", "genai", "langchain",
        "rag", "openai", "gpt", "chatbot", "model",
      ],
      answer:
        "It's my recent focus: at Reino I contribute to R.A.I., its AI agent; at Allstacks I used LangChain and Django to query metrics in natural language; in Arquivio, semantic search.",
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
        "stack", "technology", "technologies", "tech", "languages", "python",
        "django", "fastapi", "flask", "postgres", "postgresql", "redis", "skills", "tools",
      ],
      answer:
        "Python on the back end, with Django and FastAPI, over PostgreSQL and Redis; React and some Vue.js on the front. AWS (ECS, RDS, Lambda), Docker and CI/CD for infrastructure.",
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
        "5+ years. I started as a full-stack intern in 2021, moved through chatbots and logistics, and now work on applied AI.",
      citations: [{ label: "Experience", href: "#experiencia" }],
    },
    {
      id: "aws",
      question: "Do you know AWS and CI/CD?",
      keywords: [
        "aws", "cloud", "ci/cd", "cicd", "docker", "ecs", "rds", "lambda",
        "deploy", "devops", "github actions", "circleci", "datadog", "infrastructure",
      ],
      answer:
        "I've used AWS (ECS, RDS, Lambda, CloudWatch), Docker and CI/CD with GitHub Actions and CircleCI. At Cloudiabot: ECS services and Lambda automations; at Estoca: Datadog.",
      citations: [
        { label: "Cloudiabot", href: "#experiencia-cloudiabot" },
        { label: "Estoca", href: "#experiencia-estoca" },
      ],
    },
    {
      id: "remoto",
      question: "Do you work remotely?",
      keywords: ["remote", "remotely", "timezone", "time zone", "international", "home office", "allstacks"],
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
        "integrated", "integrate", "integration", "integrations", "official api", "chatbot",
        "messaging", "messages", "booking", "appointment",
        "appointments", "healthcare", "clinic", "flow", "webhook", "cloudia", "cloudiabot",
      ],
      answer:
        "At Cloudiabot (2021–2023) I built REST APIs and integrations with the official WhatsApp API, with Meta, and with healthcare platforms for automated appointment booking.",
      citations: [{ label: "Cloudiabot", href: "#experiencia-cloudiabot" }],
    },
    {
      id: "pressao",
      question: "Have you stabilized a system in crisis?",
      keywords: [
        "crisis", "incident", "incidents", "stabilize", "stabilise", "pressure", "critical",
        "task force", "taskforce", "production", "reliability", "solo", "only developer",
        "sozinho", "incidentes", "estoca",
      ],
      answer:
        "At Estoca I joined a three-developer task force that stabilized critical problems; after two months, critical incidents dropped significantly. Elsewhere I was the only developer responsible for the infrastructure.",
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
        "Back end is my focus, but I do front end too: Estoca's new customer portal (FastAPI and React), Vue.js tasks at Allstacks, and Arquivio's React 19 and Next.js interface.",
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
        "I work with AI agents as a team: one coordinates, others do the work and another reviews; I accept only with proof. I use it at Reino Capital and used it here.",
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
    lead: "Five companies, newest first.",
    filter: { label: "Filter by technology", all: "All" },
    showDemo: "See it in action",
    hideDemo: "Close demo",
    more: {
      "label": "See details",
      "body": [
        "Company numbers are the company's own, with source and date."
      ]
    },
    entries: [
      {
        id: "reino",
        company: "Reino Capital",
        role: "Software engineer",
        period: "2026 – present",
        summary:
          "An independent investment advisory firm, authorised by Brazil's securities regulator (CVM). On the financial app, an Open Finance hub (banks and brokers in one place), I contribute to R.A.I., the AI agent.",
        highlights: [
          "I work on a project of Reino's financial app, an Open Finance hub: the system regulated by Brazil's Central Bank that brings banks and brokers together in one place.",
          "I contribute to R.A.I., the app's AI agent, which recommends investments and answers questions about investing.",
        ],
        stack: [],
      },
      {
        id: "allstacks",
        company: "Allstacks",
        role: "Software engineer",
        period: "Jun 2025 – Sep 2026",
        location: "International project (US) · remote",
        summary:
          "Engineering intelligence. On the AI team, I built so teams could query their own numbers in plain language.",
        highlights: [
        "Allstacks turns software-delivery data into metrics and insights.",
        "I built natural-language querying of project and team metrics with Django and LangChain.",
        "I developed new AI features with LLMs and generative AI on top of the existing back end.",
        "I implemented APIs, and maintained and improved the Allstacks Analytics back end, in Python/Django on PostgreSQL.",
        "I picked up occasional front-end tasks in Vue.js.",
      ],
        stack: ["Python", "Django", "LLM", "Generative AI", "LangChain", "PostgreSQL", "SQLAlchemy", "Vue.js"],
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
        role: "Software engineer",
        period: "Feb 2023 – Jun 2025",
        location: "São Paulo, Brazil · remote",
        summary:
          "Logistics in Latin America. Full stack, back-end focus: microservices and integrations with ERPs and carriers.",
        highlights: [
        "New customer portal on microservices (FastAPI and React), to view and manage data in real time.",
        "I redesigned the architecture for a high-scale customer that later became one of the company's largest partners.",
        "Subdomain-based multi-tenancy in Django (each customer with its own address and database), with dynamic routing to separate databases by domain slug.",
        "I joined a three-developer task force to stabilize critical problems; after two months, critical incidents dropped significantly.",
        "Testing (Pytest, TDD) and monitoring (Datadog) in CI/CD pipelines on AWS.",
      ],
        stack: [
          "Python", "Django", "FastAPI", "React", "AWS", "CI/CD", "REST", "PostgreSQL", "Redis",
          "MongoDB", "Datadog", "Pytest", "TDD",
        ],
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
        role: "Software engineer (back end)",
        period: "Sep 2021 – Jan 2023",
        location: "São Paulo, Brazil",
        summary:
          "A chatbot platform. REST APIs and integrations with WhatsApp, Meta and healthcare platforms.",
        highlights: [
        "I developed in Python the REST APIs behind the platform's core services, including the chatbot flow builder.",
        "I integrated the platform with the official WhatsApp API and the Meta API.",
        "I integrated healthcare platforms for automated appointment booking.",
        "I created automations on AWS Lambda.",
        "I ran Flask services in Docker on AWS (ECS and RDS), tested with Pytest and Postman.",
      ],
        stack: ["Python", "Flask", "FastAPI", "AWS Lambda", "ECS", "RDS", "CloudWatch", "Docker", "MariaDB", "MySQL", "Pytest"],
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
        role: "Full-stack intern",
        period: "Jan 2021 – Aug 2021",
        location: "Manaus, Brazil",
        summary:
          "Full-stack internship at an energy-meter factory. Internal web apps for product tracking.",
        highlights: [
        "I developed internal product-control web apps in Flask, JavaScript, jQuery and Bootstrap.",
        "I built product tracking for a smart energy-meter factory.",
        "I used MySQL and MariaDB to store the apps' data.",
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
        { term: "Approval", text: "It passes only with proof: a test run, a screenshot or a command with its result." },
        { term: "Delivery", text: "The pilot gathers the proofs and hands it to me." },
      ],
    },
    how: {
      title: "What's underneath",
      body: [
        "The agents run on Herdr, a third-party open source program (herdr.dev) for using AI agents in the terminal. On top of it I wrote hh, a Python command-line tool of about 3,000 lines that gives each agent a role, its own instructions and the cheapest model that can do the job (Haiku, Sonnet or Opus).",
        "Each big task gets an isolated copy of the repository, so I work on several at once, coming from Linear or Jira. None is implemented without the plan I approved; if the plan changes, it comes back to me.",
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
        { label: "hh repository on GitHub", href: "https://github.com/vitorlperez/herdr-harness" },
        { label: "Official Herdr", href: "https://herdr.dev" },
      ],
    },
    harness: {
      title: "Herdr and hh",
      lead: "Herdr is a third-party, open source program where AI agents run in the terminal. hh, which I built on top of it, is a harness: rules and roles that organize the agents (who plans, implements and reviews). Skills are ready-made instructions for one task.",
      diagram: {
        title: "How hh splits the work",
        desc: "An example with three parallel tasks, read left to right. The pilot splits the mission and hands each task to the role that does it: builder, writer or builder. In each task, a separate reviewer checks the work; if it fails, the task goes back to whoever did it. What passes becomes a delivery with evidence, and only then does the pilot accept it.",
        pilot: "pilot",
        lanes: "parallel tasks",
        tracks: [["builder", "reviewer"], ["writer", "reviewer"], ["builder", "reviewer"]],
        rejects: "back if rejected",
        delivery: ["delivery", "with evidence"],
      },
      rolesLabel: "My hh roles, with model and effort",
      key: { role: "role", model: "AI model", effort: "effort", levels: { low: "low", medium: "medium", high: "high" } },
      efforts: { low: "low effort", medium: "medium effort", high: "high effort" },
      roles: [
        { id: "pilot", model: "opus", effort: "medium", skills: [], does: "Plans, delegates and verifies. Never executes." },
        { id: "scout", model: "haiku", effort: "low", skills: [], does: "Researches and maps, read-only." },
        { id: "builder", model: "sonnet", effort: "medium", skills: ["oc-blackbox", "oc-stamp"], does: "Implements, tests and commits." },
        { id: "reviewer", model: "sonnet", effort: "high", skills: ["advanced-evaluation", "pr-review-toolkit"], does: "Reviews the diff, never edits." },
        { id: "runner", model: "haiku", effort: "low", skills: [], does: "Builds, tests and logs." },
        { id: "writer", model: "sonnet", effort: "low", skills: [], does: "Writes docs and copy." },
        { id: "architect", model: "opus", effort: "high", skills: ["agent-harness-construction"], does: "Escalation only: a hard decision or a stuck bug." },
        { id: "harness-smith", model: "opus", effort: "high", skills: ["oc-route", "agent-harness-construction", "advanced-evaluation"], does: "Tunes roles and skills." },
      ],
      more: {
        label: "See roles and skills",
        rolesTitle: "Roles",
        skillsTitle: "Skills",
        skillsNote: "Third-party skills: hh only loads them per role. A skill is a set of instructions that teaches an agent one kind of work.",
        skills: [
          { name: "oc-blackbox", description: "Finds the root cause before any fix: reproduce, one hypothesis at a time, failing test first." },
          { name: "oc-stamp", description: "Evidence before saying done: run the command that proves it and read the exit code." },
          { name: "advanced-evaluation", description: "Model-as-judge evaluation: rubrics and comparing workers' deliverables." },
          { name: "pr-review-toolkit", description: "Diff review without editing: silent failures, test gaps, path:line findings." },
          { name: "agent-harness-construction", description: "Designs agents' tools and actions, including roles, briefings and hh done." },
          { name: "oc-route", description: "An implementation plan from a spec that a worker with no context can execute." },
        ],
      },
    },
    herdr: {
      title: "Herdr",
      body: [
        "Herdr is a third-party open source project (herdr.dev, Apache-2.0): the runtime, the program where coding agents run in the terminal. It stays as it is. I built the hh harness on top of it, a layer and not a fork, to automate the work and raise code quality. In hh, a pilot breaks a mission down and delegates each activity to workers: Claude terminals with their own model, effort, skills and instructions per role. It then verifies the deliveries with evidence and closes out, without executing anything itself.",
        "The hh CLI, which I wrote in Python (about 3,000 lines), handles roles, delegation, lanes and deliveries. A lane is a task with a space of its own: its git worktree (an isolated copy of the repository), its plan and its reviews. Lanes let me work on several tasks at once, and hh links each one to Linear or Jira (hh lane set --source).",
        "Each role has its own model and effort, and the smallest one that gets it done wins: haiku, sonnet, opus, in that order of cost. The pilot accepts a delivery only with evidence: a separate reviewer's verdict, path:line, command and exit code. Round N of the reviewer receives only the diff and the open findings.",
        "In hh, each lane has its own git worktree. Implementation requires the approved, untouched plan (sha256, a fingerprint of the file), and I approve it, never the agent.",
        "On a Reino Capital project, hh runs in a Herdr Space of its own (a workspace with its roles and lanes), with 12 product-team roles (planner, web/db/mobile dev, QA, code and security review, UX and pilot) and 9 lanes, each with a mission, state and rounds; on the larger ones, a plan or spec approved before implementing.",
      ],
      stack: ["Python", "Claude Code", "git worktrees", "skills"],
      links: [
        { label: "hh harness repo", href: "https://github.com/vitorlperez/herdr-harness" },
        { label: "Official Herdr", href: "https://herdr.dev" },
      ],
      principlesTitle: "How hh decides",
      principles: [
        { term: "The pilot doesn't execute", detail: "The pilot plans and delegates; it accepts only evidence from a separate reviewer." },
        { term: "Cheapest that works", detail: "Each role uses the smallest model that works." },
        { term: "Reviewer is not the author", detail: "Whoever reviews never wrote it." },
        { term: "Human gate", detail: "Nothing gets implemented until I approve the plan." },
      ],
    },
    setup: {
      title: "Copy my setup",
      lead: "Paste this prompt into Claude Code to build the same environment. It installs the official Herdr and hh, tells you before each step and stops when it needs you. It needs macOS, Python 3.9+ and git. Read the repository README first: some hh commands check the usage of your Claude Code accounts.",
      steps: [
        { label: "1. Install herdr-core (hc), official", code: "curl -fsSL https://releases.herdr.dev/core/install.sh | sh" },
        { label: "2. Install the Herdr app (herdr-app), official", code: "curl -fsSL https://releases.herdr.dev/app/install.sh | sh" },
        { label: "3. Clone the harness and install it", code: "git clone https://github.com/vitorlperez/herdr-harness\ncd herdr-harness\n./install.sh --dry-run\n./install.sh" },
        { label: "4. Check", code: "hh --help\nhh config" },
        { label: "5. Use it in a repo", code: "mkdir -p .herdr/roles\ncp <herdr-harness>/templates/space/pilot.md   .herdr/roles/pilot.md\ncp <herdr-harness>/templates/space/mission.md .herdr/mission.md\nhh pilot \"your mission\"\nhh lane new --id ENG-1 --title \"My task\"" },
      ],
      prompt: {
        title: "Prompt to paste into Claude Code",
        text: "You will set up my Mac with the Herdr agent runtime plus a harness layer (\"hh\") so it matches the author's setup.\nRepo with the harness: https://github.com/vitorlperez/herdr-harness\nHerdr is third-party (Apache-2.0): https://herdr.dev . What the harness needs: herdr-core (`hc`): https://github.com/herdrdev/herdr-core ,\nand the Herdr app (`herdr-app`): https://github.com/herdrdev/herdr-app . NOT the Herdr TUI (herdrdev/herdr): it does not provide them.\n\nRules: go in order, tell me what you are about to run before each step, never invent or ask for secrets,\nnever print tokens/keys, never read or copy my credentials (the only exception is the account-usage check of `hh`, described in step 4), and stop and ask whenever something is missing.\nI do the Claude Code login myself. Do not push, publish or create remote repos.\n\n0. Prerequisites: macOS, git, Python 3.9+, Claude Code logged in. Check each with a version command and report.\n1. Install the official herdr-core and Herdr app, using ONLY these official commands (herdr.dev/core, herdr.dev/download, and the READMEs of\n   herdrdev/herdr-core and herdrdev/herdr-app). Show me each command before running it:\n   `curl -fsSL https://releases.herdr.dev/core/install.sh | sh`   (herdr-core, provides `hc`)\n   `curl -fsSL https://releases.herdr.dev/app/install.sh | sh`    (Herdr app, provides `herdr-app`; or I download the .dmg at https://herdr.dev/download)\n   Do NOT install `herdr` via brew/mise (that is the TUI, not needed). Verify `hc --version` and `herdr-app --version` work and ~/.local/bin is on\n   PATH; if not, ask me before editing my shell profile.\n2. Clone the harness: `git clone https://github.com/vitorlperez/herdr-harness ~/herdr-harness && cd ~/herdr-harness`.\n   Read README.md and skim bin/hh and install.sh before running anything, and tell me anything that looks unexpected.\n3. Run `./install.sh --dry-run`, show me the output, then `./install.sh`. (It copies `hh` to ~/.local/bin, role templates to\n   ~/.config/herdr-core/harness/, never overwrites an existing harness.json, and installs the skill `herdr-pilot` to ~/.claude/skills.)\n   Make sure ~/.local/bin is on PATH (ask me before editing the profile).\n4. Verify: `hh --help`, `hh config` (8 roles: pilot opus/medium; scout haiku/low read-only; builder sonnet/medium;\n   reviewer sonnet/high read-only; runner haiku/low; writer sonnet/low; architect opus/high read-only; harness-smith opus/high), and `hh skills`.\n   Warning to tell me, before I ever run `hh spawn`, `hh pilot` or `hh lane new`: to pick the Claude Code account with headroom, those commands and\n   `hh accounts` read, for every account in hh's config (even if there is only one), my Claude Code OAuth token from the macOS Keychain and send it only to\n   https://api.anthropic.com/api/oauth/usage to fetch usage, whenever the local 90-second usage cache is stale; if the token expired, hh runs\n   `claude auth status` so Claude Code renews it. That endpoint is undocumented and there is no switch to disable this. Do NOT run these commands\n   unless I ask and accept it; `hh --help`, `hh config`, `hh skills` and `hh lanes` do not do this.\n5. Optional skills: the author also attaches third-party skills to some roles (oc-blackbox, oc-stamp, oc-route, advanced-evaluation,\n   pr-review-toolkit, agent-harness-construction). They are NOT in the repo. Ask me if I want them; if yes, help me find each one at its\n   own official source (and check its license) and then re-run `./install.sh --full-skills`. If no, keep the default (no skills on roles).\n6. In a test repo of mine (ask me which, or create an empty one), create `.herdr/roles/pilot.md` and `.herdr/mission.md` from\n   ~/herdr-harness/templates/space/, then run `hh config` there and show me the result.\n7. Lanes with plan lock: explain that `hh lane new --id <ID> --title \"<title>\"` creates 1 worktree + 1 Herdr Space + 1 pilot;\n   the pilot writes the lane's plano.md; ONLY I approve it (`hh lane approve <ID>`), approval is a sha256 of the file and a changed\n   plan closes the lock again. You must never approve a plan yourself. Do a dry run only if I ask.\n8. Optional task tracker: if I use Linear or Jira, help me connect its MCP connector in Claude Code (I log in), then show\n   `hh lane set --source linear` or `--source jira`. Skip if I don't.\n9. Final check: run `hh lanes` and `hh pilot --help`, summarize what was installed, where, and how to undo it\n   (delete ~/.local/bin/hh, ~/.config/herdr-core/harness/, ~/.claude/skills/herdr-pilot; backups end in .bak-<timestamp>).\n\nWhat I provide: the Claude Code login, a test repo, my tracker connector (if any), and approval of every plan.",
        copyLabel: "Copy prompt",
      },
      repo: { label: "Harness repo on GitHub", href: "https://github.com/vitorlperez/herdr-harness" },
      links: [
        { label: "hh repository on GitHub", href: "https://github.com/vitorlperez/herdr-harness" },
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
          label: "parallel tasks, each with a plan and reviews",
        },
        { value: "139", label: "deliveries logged" },
      ],
    },
    skills: [
      { name: "herdr-pilot", description: "Turns a Claude Code session into the pilot: it thinks, delegates (hh spawn), verifies and never executes." },
    ],
    behindTheScenes: {
      title: "Behind the scenes of this site",
      lead: "Agents built this site under hh, and reviewers rejected work {rejected} times before approving it.",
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
      flow: {
        title: "The flow",
        steps: [
          "I give feedback",
          "The creative director writes the direction",
          "I approve",
          "7 lanes, at most 2 builders at a time",
          "Each lane is reviewed: code, copy or visual",
        ],
        lanesTitle: "How many times review failed each lane",
        rejectedLabel: { zero: "never", one: "once", other: "{n} times" },
        lanes: [
          { id: "V1", name: "Foundation", rejected: 1 },
          { id: "V2", name: "Media", rejected: 1 },
          { id: "V3", name: "Copy", rejected: 0 },
          { id: "V4", name: "Hero", rejected: 0 },
          { id: "V5", name: "Sections", rejected: 0 },
          { id: "V6", name: "Demos", rejected: 1 },
          { id: "V7", name: "Arquivio", rejected: 2 },
        ],
      },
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
    dialogs: {
      "herdr": {
        "trigger": "How hh works",
        "title": "How hh works",
        "close": "Close"
      },
      "setup": {
        "trigger": "Reproduce my setup",
        "title": "Reproduce my setup",
        "close": "Close"
      }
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
          "Episodes and Shorts are planned by a daily harness pilot.",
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
        "I'm Vitor, a back-end engineer in Manaus, Brazil. I've worked remotely for Allstacks (US) and Estoca.",
      ],
    closing: "If the problem has data, queues or an LLM in the middle, I want to hear about it.",
    email: EMAIL,
    copyEmail: "Copy email",
    copyProfile: "Copy profile",
    copied: "Copied",
    copiedEmail: "Email copied",
    copiedProfile: "Profile copied",
    profileMarkdown: `# Vitor Perez

Back-end software engineer · Manaus, Brazil · remote
Python, Django, FastAPI and LLMs. 5+ years of experience. Fluent professional English.

## Now
- Reino Capital (independent investment advisory firm, licensed by the CVM) · Software engineer · 2026 – present.
  Reino's financial app, an Open Finance hub for controlling finances and investments. I contribute to R.A.I., the app's AI agent, which recommends investments and answers questions.

## Experience
- Allstacks (US, international project, remote) · Software engineer, AI team · Jun 2025 – Sep 2026
  Natural-language querying of project and team metrics with Django and LangChain; Python/Django back end on PostgreSQL.
- Estoca · Software engineer · Feb 2023 – Jun 2025 · São Paulo (remote)
  Logistics platform for Latin America. Customer portal on microservices (FastAPI + React). Subdomain-based multi-tenancy in Django with dynamic routing to separate databases, for a high-scale customer. Three-developer task force to stabilize critical problems; after two months, critical incidents dropped significantly.
- Cloudiabot · Software engineer (back end) · Sep 2021 – Jan 2023 · São Paulo
  Chatbot platform: REST APIs, WhatsApp, Meta and healthcare integrations (automated appointment booking), AWS Lambda, ECS and RDS.
- Wasion International · Full-stack intern · Jan 2021 – Aug 2021 · Manaus
  Internal product-tracking web apps at a smart-meter factory (Flask, JS, MySQL).

## Featured project
- Arquivio (personal project): a document-intelligence platform. Connects Google Drive, OneDrive, Notion and ClickUp; text and semantic search; AI-assisted questions over indexed documents. FastAPI, Celery, Redis, PostgreSQL, React 19, Next.js. https://github.com/vitorlperez/Document-AI

## AI workflow
- I built the hh harness, a layer (not a fork) on top of Herdr (third-party open source), with its own Python CLI: a pilot delegates to workers and accepts only with evidence from a separate reviewer. I use it on a Reino Capital project and used it to build this site.

## Results (reported by me)
- 10x faster Django view by swapping .all() for prefetching.
- 80% less database load on a report query by swapping .all() for values_list().

## Stack
Python, Django, FastAPI, Flask, LangChain, LLMs, React, Vue.js, PostgreSQL, Redis, MongoDB, MySQL, AWS (ECS, RDS, Lambda), Docker, CI/CD, GitHub Actions, CircleCI, Datadog, Pytest, TDD.

## Contact
- Email: ${EMAIL}
- WhatsApp: +55 92 98271-9710 (${WHATSAPP})
- LinkedIn: ${LINKEDIN}
- GitHub: ${GITHUB}
`,
    more: {
      "label": "More about me",
      "body": [
        "I write Python with Django and FastAPI, and since 2025 I've been putting LLMs inside real products. My English is fluent and professional.",
        "I've been the only developer responsible for an entire infrastructure, and I've worked in fast-moving startup teams. I like both."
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
