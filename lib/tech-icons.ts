// GERADO por scripts/media/tech-icons.mjs. Não editar à mão: rode `node scripts/media/tech-icons.mjs`.
// Nome exibido da tecnologia (experience.entries[].stack, PT e EN) → id do <symbol> em public/media/tech/tech.svg.

export const TECH_ICON: Readonly<Record<string, string>> = {
  "Python": "python",
  "PostgreSQL": "postgresql",
  "Django": "django",
  "FastAPI": "fastapi",
  "Flask": "flask",
  "MySQL": "mysql",
  "MariaDB": "mariadb",
  "Pytest": "pytest",
  "TypeScript": "typescript",
  "Next.js": "nextdotjs",
  "React Native": "react",
  "Expo": "expo",
  "LangChain": "langchain",
  "SQLAlchemy": "sqlalchemy",
  "React": "react",
  "Redis": "redis",
  "MongoDB": "mongodb",
  "Datadog": "datadog",
  "Docker": "docker",
  "JavaScript": "javascript",
  "jQuery": "jquery",
  "Bootstrap": "bootstrap",
};

/** Slug do símbolo para um nome exibido, ou undefined. Só chaves próprias (sem 'constructor', 'toString'…). */
export function techIconSlug(name: string): string | undefined {
  return Object.hasOwn(TECH_ICON, name) ? TECH_ICON[name] : undefined;
}

/** Nomes decididos SEM ícone (conceitos, AWS, marcas sem licença/diretriz clara). Tudo fora dos dois mapas é decisão pendente. */
export const TECH_SEM_ICONE: readonly string[] = [
  "Vue.js",
  "WhatsApp API",
  "Meta API",
  "AWS",
  "AWS Lambda",
  "ECS",
  "RDS",
  "CloudWatch",
  "pgvector",
  "LLM",
  "RAG",
  "Busca híbrida",
  "Hybrid search",
  "Evals de IA",
  "AI evals",
  "SSE",
  "Tool calling",
  "Multi-tenant",
  "Microsserviços",
  "Microservices",
  "CI/CD",
  "REST",
  "TDD",
  "Webhooks",
];
