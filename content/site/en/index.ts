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
      "Back-end software engineer working in Python, Django, FastAPI and LLMs, with 5+ years of experience. Ask the archive and see the work running.",
    ogImageAlt: "Vitor Perez, back-end software engineer. Python, Django, FastAPI and LLMs.",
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
    tagline: "5+ years in Python back ends (Django, FastAPI), now building with LLMs.",
    current: "Now on the AI team at Allstacks, working remotely from Manaus, Brazil.",
    avatarAlt: "Portrait of Vitor Perez",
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
      label: "Ask about Vitor",
      placeholder: "Ask about Vitor…",
      submit: "Ask",
      clear: "Clear question",
      shortcutHint: "Press / to ask",
      suggestions: [
        "What does he do today?",
        "Has he built multi-tenant systems?",
        "What is Arquivio?",
        "How do I reach him?",
      ],
      noMatch: "I couldn't find that in the archive. Try one of these:",
      disclaimer: "Pre-written answers drawn from this site · nothing leaves your browser",
      citationsLabel: "Sources in the archive",
    },
  },
  ask: [
    {
      id: "hoje",
      question: "What does he do today?",
      keywords: [
        "today", "currently", "present", "job", "works", "company",
        "role", "allstacks",
      ],
      answer:
        "Since June 2025 he has been a software engineer on the AI team at Allstacks, a US engineering-intelligence company. He works remotely from Manaus, on Python/Django back-end code and on natural-language queries over engineering metrics with LangChain.",
      citations: [{ label: "Allstacks", href: "#experiencia-allstacks" }],
    },
    {
      id: "multi-tenant",
      question: "Has he built multi-tenant systems?",
      keywords: [
        "multi-tenant", "multitenant", "multi tenant", "tenant", "tenancy", "subdomain",
        "slug", "database per customer", "architecture", "scale", "large scale", "estoca",
      ],
      answer:
        "At Estoca he redesigned the architecture for a high-scale customer that later became one of the company's largest partners: subdomain-based multi-tenancy in Django, with requests routed dynamically to separate databases by domain slug. You can try the idea in the Estoca demo.",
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
        "It's his featured personal project: a document-intelligence platform. It connects Google Drive, OneDrive, Notion and ClickUp, runs text and semantic search, and answers questions with AI over the indexed files. This site is built as an Arquivio of his career.",
      citations: [{ label: "Arquivio", href: "#arquivio" }],
    },
    {
      id: "empresas",
      question: "Which companies has he worked at?",
      keywords: [
        "companies", "employers", "worked", "where has he worked", "history", "career",
        "resume", "cv", "estoca", "allstacks", "cloudiabot", "cloudia", "wasion",
      ],
      answer:
        "Four: Allstacks (since Jun 2025, AI team), Estoca (Feb 2023 to Jun 2025, logistics), Cloudiabot (Sep 2021 to Jan 2023, chatbots) and Wasion International (2021 internship, energy-meter factory).",
      citations: [
        { label: "Allstacks", href: "#experiencia-allstacks" },
        { label: "Estoca", href: "#experiencia-estoca" },
        { label: "Cloudiabot", href: "#experiencia-cloudiabot" },
        { label: "Wasion", href: "#experiencia-wasion" },
      ],
    },
    {
      id: "wasion",
      question: "What did he do at Wasion?",
      keywords: [
        "wasion", "intern", "internship", "factory", "meters", "meter", "energy", "manufacturing",
        "first", "tracking",
      ],
      answer:
        "He was a full-stack intern at Wasion International, a smart energy-meter maker, in Manaus from Jan to Aug 2021. He built internal web apps for product control and tracking in Flask, JavaScript, jQuery and Bootstrap, on MySQL and MariaDB.",
      citations: [{ label: "Wasion", href: "#experiencia-wasion" }],
    },
    {
      id: "quem",
      question: "Who is he?",
      keywords: [
        "who", "who is he", "vitor", "perez", "about", "intro", "introduction", "summary",
        "profile", "bio", "profession",
      ],
      answer:
        "Vitor Perez is a back-end software engineer in Manaus, Brazil, with 5+ years of experience in Python, Django and FastAPI. He is now on Allstacks' AI team, working with LLMs, and has previously worked in logistics, chatbots and manufacturing.",
      citations: [
        { label: "Experience", href: "#experiencia" },
        { label: "Contact", href: "#contato" },
      ],
    },
    {
      id: "cloudiabot",
      question: "What did he do at Cloudiabot?",
      keywords: [
        "cloudiabot", "cloudia", "flow builder", "lambda", "chatbot platform",
      ],
      answer:
        "He was a back-end software engineer at Cloudiabot from Sep 2021 to Jan 2023, in São Paulo. He worked on core services of the chatbot platform: flow-builder APIs, integrations with WhatsApp, Meta and healthcare platforms, and AWS Lambda automations, using Flask, Docker, ECS and RDS.",
      citations: [{ label: "Cloudiabot", href: "#experiencia-cloudiabot" }],
    },
    {
      id: "contato",
      question: "How do I reach him?",
      keywords: [
        "contact", "reach", "email", "e-mail", "whatsapp", "linkedin", "github", "phone",
        "number", "hire", "hiring", "message", "talk",
      ],
      answer:
        "By email (vitorlperez1@gmail.com), WhatsApp (+55 92 98271-9710), LinkedIn or GitHub. All four links are in the contact section, next to a button that copies his profile as Markdown.",
      citations: [{ label: "Contact", href: "#contato" }],
    },
    {
      id: "llm",
      question: "Has he worked with LLMs?",
      keywords: [
        "llm", "llms", "artificial intelligence", "generative", "genai", "langchain",
        "rag", "openai", "gpt", "chatbot", "model",
      ],
      answer:
        "It's his recent focus. At Allstacks he uses LangChain and Django to query project and team metrics in natural language. In Arquivio, his personal project, he combines semantic search with AI-assisted questions over documents.",
      citations: [
        { label: "Allstacks", href: "#experiencia-allstacks" },
        { label: "Arquivio", href: "#arquivio" },
      ],
    },
    {
      id: "stack",
      question: "What is his main stack?",
      keywords: [
        "stack", "technology", "technologies", "tech", "languages", "python",
        "django", "fastapi", "flask", "postgres", "postgresql", "redis", "skills", "tools",
      ],
      answer:
        "Python on the back end, with Django and FastAPI, over PostgreSQL and Redis. React and some Vue.js on the front. AWS (ECS, RDS, Lambda), Docker and CI/CD for infrastructure. Use the technology filter in the experience section to see where each one shipped.",
      citations: [{ label: "Experience", href: "#experiencia" }],
    },
    {
      id: "anos",
      question: "How much experience does he have?",
      keywords: [
        "years", "experience", "seniority", "senior", "career", "background", "history",
        "how long", "anos", "tempo", "experiencia",
      ],
      answer:
        "5+ years. He started as a full-stack intern in 2021, moved through chatbots and logistics, and now works on applied AI. Four companies, in reverse chronological order in the experience section.",
      citations: [{ label: "Experience", href: "#experiencia" }],
    },
    {
      id: "aws",
      question: "Does he know AWS and CI/CD?",
      keywords: [
        "aws", "cloud", "ci/cd", "cicd", "docker", "ecs", "rds", "lambda",
        "deploy", "devops", "github actions", "circleci", "datadog", "infrastructure",
      ],
      answer:
        "He has used AWS (ECS, RDS, Lambda, CloudWatch), Docker and CI/CD pipelines with GitHub Actions and CircleCI. At Cloudiabot he worked with services on ECS and automations on Lambda, and at Estoca he used Datadog.",
      citations: [
        { label: "Cloudiabot", href: "#experiencia-cloudiabot" },
        { label: "Estoca", href: "#experiencia-estoca" },
      ],
    },
    {
      id: "remoto",
      question: "Does he work remotely?",
      keywords: ["remote", "remotely", "timezone", "time zone", "international", "home office", "allstacks"],
      answer:
        "He works remotely for Allstacks, a US company, on an international project. He worked remotely at Estoca too.",
      citations: [
        { label: "Allstacks", href: "#experiencia-allstacks" },
        { label: "Estoca", href: "#experiencia-estoca" },
      ],
    },
    {
      id: "local-idiomas",
      question: "Where does he live and what languages does he speak?",
      keywords: [
        "where", "live", "lives", "based", "location", "located", "city", "country", "brazil",
        "manaus", "amazonas", "english", "language", "languages", "speak", "fluent",
      ],
      answer:
        "He lives in Manaus, in Amazonas, Brazil. His English is fluent and professional.",
      citations: [{ label: "About", href: "#contato" }],
    },
    {
      id: "performance",
      question: "Has he optimized performance?",
      keywords: [
        "performance", "optimize", "optimization", "slow", "fast", "orm", "query", "queries",
        "prefetch", "10x", "80%", "load", "database", "n+1", "desempenho",
      ],
      answer:
        "In Django, by Vitor's own account, from his LinkedIn posts: a 10x speedup on a view by swapping .all() for prefetching, and 80% less database load on a report query using values_list().",
      citations: [{ label: "Contact", href: "#contato" }],
    },
    {
      id: "whatsapp",
      question: "Has he integrated with WhatsApp?",
      keywords: [
        "integrated", "integrate", "integration", "integrations", "official api", "chatbot",
        "messaging", "messages", "booking", "appointment",
        "appointments", "healthcare", "clinic", "flow", "webhook", "cloudia", "cloudiabot",
      ],
      answer:
        "At Cloudiabot, from 2021 to 2023, he built core services of the chatbot platform: REST APIs, integrations with the official WhatsApp API, with Meta, and with healthcare platforms for automated appointment booking.",
      citations: [{ label: "Cloudiabot", href: "#experiencia-cloudiabot" }],
    },
    {
      id: "pressao",
      question: "Has he stabilized a system in crisis?",
      keywords: [
        "crisis", "incident", "incidents", "stabilize", "stabilise", "pressure", "critical",
        "task force", "taskforce", "production", "reliability", "solo", "only developer",
        "sozinho", "incidentes", "estoca",
      ],
      answer:
        "At Estoca he was part of a three-developer task force that stabilized critical problems; after two months, critical incidents dropped significantly. In another context he was also the only developer responsible for the whole infrastructure.",
      citations: [{ label: "Estoca", href: "#experiencia-estoca" }],
    },
    {
      id: "front",
      question: "Does he also do front end?",
      keywords: [
        "front", "frontend", "front-end", "react", "vue", "next", "nextjs", "typescript",
        "tailwind", "full stack", "fullstack", "full-stack",
      ],
      answer:
        "Back end is his focus, but he does front end too. He worked on Estoca's new customer portal (FastAPI APIs and a React front end), picked up Vue.js tasks at Allstacks, and wrote Arquivio's React 19 and Next.js interface.",
      citations: [
        { label: "Estoca", href: "#experiencia-estoca" },
        { label: "Arquivio", href: "#arquivio" },
      ],
    },
    {
      id: "ia-trabalho",
      question: "How does he use AI at work?",
      keywords: [
        "ai", "artificial intelligence", "agent", "agents", "harness", "herdr", "hub financeiro",
        "claude", "workflow", "automation", "behind the scenes", "pilot",
      ],
      answer:
        "He uses Herdr, a third-party open source project, and built the hh harness on top of it, an add-on, not a fork: an AI pilot delegates work to agents and accepts only what comes with evidence from a separate reviewer. He uses the method at hub financeiro and built this site with it. The behind-the-scenes demo shows the rejections.",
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
        "Herdr is a third-party open source project (herdr.dev, Apache-2.0) for running coding agents. Herdr stays as it is: Vitor built the hh layer, a Python CLI, on top of it as an add-on, not a fork. Each role has its own model and effort, and the smallest one that works wins (haiku, sonnet, opus). Implementation only starts once a person has approved the plan.",
      citations: [{ label: "Herdr", href: "#fluxo" }],
    },
    {
      id: "youtube",
      question: "Does he have a YouTube channel?",
      keywords: [
        "youtube", "channel", "video", "videos", "horror", "remotion", "regras para dormir",
        "fun facts", "hobby", "side project",
      ],
      answer:
        "Yes: Regras Para Dormir, a horror channel made by a line of agents and code, with human approval of the script. An episode costs about US$ 0.25 in narration API fees (TTS and Whisper), and takes 10 to 20 minutes to render on a Mac.",
      citations: [{ label: "Fun facts", href: "#curiosidades" }],
    },
  ],
  arquivio: {
    title: "Arquivio",
    lead: "A document-intelligence platform. Vitor's personal project.",
    body: [
      "A company's documents live in too many places: Drive, OneDrive, Notion, ClickUp. Arquivio connects those sources, indexes the content and lets a team find what it needs two ways: text search for the exact term, semantic search for the idea.",
      "On top of the indexed library you can ask in plain language and get an AI answer with the source passages attached. The product is multi-organization, with usage tracking and health checks.",
      "The demo beside this text runs on a fictional library. Switch between text and semantic search and watch the same question return different results.",
    ],
    stack: [
      "Python", "FastAPI", "SQLAlchemy", "Alembic", "Celery", "Redis", "PostgreSQL 16",
      "React 19", "Next.js", "TypeScript", "Tailwind", "OpenAI", "WorkOS", "Resend",
      "Docker Compose",
    ],
    links: [{ label: "View code on GitHub", href: REPO("Document-AI") }],
    demoTitle: "Arquivio demo with fictional documents",
    architecture: {
      title: "How Arquivio works",
      alt: "Diagram: connectors for Drive, OneDrive, Notion and ClickUp feed Celery queues backed by Redis, which index into PostgreSQL; the FastAPI API serves the Next.js interface.",
    },
  },
  experience: {
    title: "Experience",
    lead: "Four companies, newest first. Company numbers are the company's own, with source and date.",
    filter: { label: "Filter by technology", all: "All" },
    showDemo: "See it in action",
    hideDemo: "Close demo",
    entries: [
      {
        id: "allstacks",
        company: "Allstacks",
        role: "Software engineer",
        period: "Jun 2025 – present",
        location: "International project (US) · remote",
        summary:
          "Engineering intelligence: Allstacks turns software-delivery data into metrics and insights. On the AI team, Vitor works on letting teams query their own numbers in plain language.",
        highlights: [
          "Builds, on the AI team, natural-language querying of project and team metrics with Django and LangChain.",
          "Develops new AI features with LLMs and generative AI on top of the existing back end.",
          "Implements APIs in the Allstacks Analytics back end, in Python/Django on PostgreSQL.",
          "Maintains and improves the platform's back end.",
          "Picks up occasional front-end tasks in Vue.js.",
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
        logo: { src: "/media/logos/allstacks.svg", alt: "Allstacks logo" },
      },
      {
        id: "estoca",
        company: "Estoca",
        role: "Software engineer",
        period: "Feb 2023 – Jun 2025",
        location: "São Paulo, Brazil · remote",
        summary:
          "A logistics platform serving customers across Latin America. Full stack with a back-end focus: microservices plus integrations with ERPs and carriers.",
        highlights: [
          "Worked on the new customer portal on microservices: REST APIs in FastAPI and a React front end, so customers see and manage their own data in real time.",
          "Redesigned the architecture for a high-scale customer that later became one of the company's largest partners, using subdomain-based multi-tenancy in Django.",
          "Implemented dynamic routing to separate databases by domain slug.",
          "Worked on microservices and on integrations with ERPs and carriers.",
          "Joined a three-developer task force to stabilize critical problems. After two months, critical incidents dropped significantly.",
          "Worked with testing (Pytest, TDD) and monitoring (Datadog) in CI/CD pipelines on AWS.",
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
        logo: { src: "/media/logos/estoca.svg", alt: "Estoca logo" },
      },
      {
        id: "cloudiabot",
        company: "Cloudiabot",
        role: "Software engineer (back end)",
        period: "Sep 2021 – Jan 2023",
        location: "São Paulo, Brazil",
        summary:
          "A chatbot platform. Vitor worked on core services: REST APIs and integrations with WhatsApp, Meta and healthcare platforms.",
        highlights: [
          "Developed the REST APIs behind the chatbot platform's core services, in Python.",
          "Built the APIs for the chatbot flow builder.",
          "Integrated the platform with the official WhatsApp API and the Meta API.",
          "Integrated healthcare platforms for automated appointment booking.",
          "Created automations on AWS Lambda.",
          "Ran Flask services in Docker on AWS (ECS and RDS), tested with Pytest and Postman.",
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
        logo: { src: "/media/logos/cloudiabot.svg", alt: "Cloudiabot logo" },
      },
      {
        id: "wasion",
        company: "Wasion International",
        role: "Full-stack intern",
        period: "Jan 2021 – Aug 2021",
        location: "Manaus, Brazil",
        summary:
          "A full-stack internship at a smart energy-meter factory. Internal web apps for product control and tracking.",
        highlights: [
          "Developed internal product-control web apps in Flask, JavaScript, jQuery and Bootstrap.",
          "Built product tracking for a smart energy-meter factory.",
          "Used MySQL and MariaDB to store the apps' data.",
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
        logo: { src: "/media/logos/wasion.svg", alt: "Wasion Group logo" },
      },
    ],
  },
  workflow: {
    title: "AI workflow",
    lead: "I work with AI agents like a team: a pilot delegates and accepts only what comes with evidence.",
    herdr: {
      title: "Herdr",
      body: [
        "Herdr is a third-party open source project (herdr.dev, Apache-2.0): the runtime where coding agents live. Herdr stays as it is: Vitor built the hh harness on top of it, an add-on and not a fork, to automate the work and raise code quality. In hh, a pilot breaks a mission down and delegates each activity to workers: Claude terminals with their own model, effort, skills and instructions per role. It then verifies the deliveries with evidence and closes out, without executing anything itself.",
        "The hh CLI, written in Python by Vitor (about 3,000 lines), handles roles, delegation, lanes and deliveries. Lanes let him work on several tasks at once, and hh links each one to Linear or Jira (hh lane set --source).",
      ],
      stack: ["Python", "Claude Code", "git worktrees", "skills"],
      links: [
        { label: "hh harness repo", href: "https://github.com/vitorlperez/herdr-harness" },
        { label: "Official Herdr", href: "https://herdr.dev" },
      ],
      principlesTitle: "How hh decides",
      principles: [
        {
          term: "The pilot doesn't execute",
          detail: "It delegates and accepts only with evidence: a separate reviewer's verdict, path:line, command and exit code.",
        },
        {
          term: "Cheapest that works",
          detail: "Each role has its own model and effort. The smallest one that gets it done wins: haiku, sonnet, opus, in that order of cost.",
        },
        {
          term: "Reviewer is not the author",
          detail: "Round N receives only the diff and the open findings.",
        },
        {
          term: "Human gate",
          detail: "In hh, each lane has its own git worktree. Implementation requires the approved, untouched plan (sha256), and a person approves it, never the agent.",
        },
      ],
    },
    setup: {
      title: "Reproduce my setup",
      lead: "Herdr is third-party and stays as it is. What I built on top of it is the hh harness, an add-on and not a fork: roles, a pilot, lanes with a plan lock, and tasks linked to Linear and Jira. Install the official Herdr, then my layer, or paste the prompt below into Claude Code and let it do it step by step. Requirements: macOS, Python 3.9+, git, Claude Code logged in by you, herdr-app (for hh pilot, hh lane and hh shot) and ~/.local/bin on PATH. Read the repo README first: some hh commands check the usage of your Claude Code accounts.",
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
    },
    method: {
      title: "At hub financeiro",
      lead: "The same method on a real product: hub financeiro runs hh in a Herdr Space of its own.",
      facts: [
        {
          value: "12",
          label: "product-team roles, among them planner, web/db/mobile dev, QA, code and security review, UX and pilot",
        },
        {
          value: "9",
          label: "lanes, each with a mission, state and rounds; on the larger ones, a plan or spec approved before implementing",
        },
        { value: "139", label: "deliveries logged" },
      ],
    },
    skills: [
      { name: "herdr-pilot", description: "Turns a Claude Code session into the pilot: it thinks, delegates (hh spawn), verifies and never executes." },
    ],
    behindTheScenes: {
      title: "Behind the scenes of this site",
      lead: "Agents working under hh, on top of Herdr, built this site, and reviewers rejected work {rejected} times before approving it. Replay the real log of the delivery units (e1 to e10), one by one.",
      demoTitle: "Real log of this site's delivery units",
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
        description: "A React app for registering people, with calculations. Live on Vercel.",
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
        description: "His first Nest.js API, with PostgreSQL and Docker Compose.",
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
    lead: "Outside work, I run a horror channel on YouTube, made by a line of agents and code.",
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
          label: "Human approval of the script",
          detail: "The script moves on only after a person approves it.",
        },
        {
          id: "audio",
          label: "Audio: narration, SFX, mix",
          detail: "TTS narration with per-word timings, mixing with ducking and −15 LUFS, and sound effects synthesized in code. An audio director leads and a validator checks.",
        },
        {
          id: "visual",
          label: "Visual: Remotion + React",
          detail: "Animation in code, on a custom engine in Remotion 4 and React 19: HUD, captions, title cards, scenes, glitch and thumbnail. A visual director leads and a validator checks.",
        },
        {
          id: "render",
          label: "Render and final validator",
          detail: "The render takes 10 to 20 minutes on a Mac. The final validator clears the video, the thumbnail and the description.",
        },
      ],
    },
    cost: {
      title: "What an episode costs",
      caption: "Approximate API cost of one episode, by step",
      lines: [
        { label: "Narration (TTS)", tech: "gpt-4o-mini-tts", value: "US$ 0.18", step: "audio" },
        { label: "Per-word timings", tech: "Whisper", value: "US$ 0.07", step: "audio" },
        { label: "Visuals (code)", value: "US$ 0", step: "visual" },
        { label: "Soundtrack and effects", value: "US$ 0", step: "audio" },
      ],
      total: { label: "Narration API total per episode", value: "~US$ 0.25" },
      note: "The ~US$ 0.25 is the narration API cost (TTS and Whisper), not the whole production. Render takes 10 to 20 minutes on a Mac.",
    },
    facts: {
      title: "What the data taught",
      items: [
        { value: "3 → 89", label: "subscribers in ~2 weeks", asOf: "Nov 20 → ~Dec 3, 2026" },
        { value: "~90%", label: "of views come from Shorts; one Short got 1,341 views and 64.1% retention" },
        { value: "0.91% → 3.3%", label: "CTR: 0.91% on the first thumbnail, 3.3% over 7 days after changing the packaging" },
        { value: "3 + ~10", label: "episodes and Shorts per week, planned by a daily harness pilot" },
      ],
    },
    channel: {
      name: "Regras Para Dormir",
      handle: "@RegrasParaDormir",
      href: "https://www.youtube.com/channel/UC4JDtFNWQER51MuhoFml1Mw",
      cta: "See the channel on YouTube",
      closing: "Every upload is measured for impressions, CTR and retention at 48 h and at 7 days. The episodes are on the channel.",
    },
    personal: {
      title: "Away from the screen",
      text: "I'm married. The photo is from our wedding day.",
      photo: {
        avif: "/media/curiosidades/casamento-720.avif",
        webp: "/media/curiosidades/casamento-720.webp",
        width: 720,
        height: 1080,
        alt: "Vitor and his wife laughing and showing their wedding rings to the camera, she in a white dress holding a bouquet and he in a dark suit.",
      },
    },
  },
  contact: {
    title: "Contact",
    about: [
      "I'm Vitor, a back-end software engineer in Manaus, Brazil, working remotely with teams abroad.",
      "I write Python with Django and FastAPI, and since 2025 I've been putting LLMs inside real products. My English is fluent and professional.",
      "I've been the only developer responsible for an entire infrastructure, and I've worked in fast-moving startup teams. I like both.",
    ],
    closing: "If the problem has data, queues or an LLM in the middle, I want to hear about it.",
    email: EMAIL,
    copyEmail: "Copy email",
    copyProfile: "Copy profile as Markdown",
    copied: "Copied",
    copiedEmail: "Email copied",
    copiedProfile: "Profile copied",
    profileMarkdown: `# Vitor Perez

Back-end software engineer · Manaus, Brazil · remote
Python, Django, FastAPI and LLMs. 5+ years of experience. Fluent professional English.

## Now
- Allstacks (US, international project, remote) · Software engineer, AI team · Jun 2025 – present.
  Natural-language querying of project and team metrics with Django and LangChain; Python/Django back end on PostgreSQL.

## Experience
- Estoca · Software engineer · Feb 2023 – Jun 2025 · São Paulo (remote)
  Logistics platform for Latin America. Customer portal on microservices (FastAPI + React). Subdomain-based multi-tenancy in Django with dynamic routing to separate databases, for a high-scale customer. Three-developer task force to stabilize critical problems; after two months, critical incidents dropped significantly.
- Cloudiabot · Software engineer (back end) · Sep 2021 – Jan 2023 · São Paulo
  Chatbot platform: REST APIs, WhatsApp, Meta and healthcare integrations (automated appointment booking), AWS Lambda, ECS and RDS.
- Wasion International · Full-stack intern · Jan 2021 – Aug 2021 · Manaus
  Internal product-tracking web apps at a smart-meter factory (Flask, JS, MySQL).

## Featured project
- Arquivio (personal project): a document-intelligence platform. Connects Google Drive, OneDrive, Notion and ClickUp; text and semantic search; AI-assisted questions over indexed documents. FastAPI, Celery, Redis, PostgreSQL, React 19, Next.js. https://github.com/vitorlperez/Document-AI

## AI workflow
- Built the hh harness, an add-on (not a fork) on top of Herdr (third-party open source), with its own Python CLI: a pilot delegates to workers and accepts only with evidence from a separate reviewer. Used at hub financeiro and to build this site.

## Results (reported by Vitor)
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
