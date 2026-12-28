/**
 * Fatos do site que NÃO se traduzem: contatos, links, números, tags de stack.
 * O texto traduzível vive em `content/dictionaries/*` e referencia estes ids.
 *
 * Regra: nada de URL/telefone hardcoded espalhado pelos componentes — tudo passa
 * por aqui, para trocar canal de contato em um lugar só.
 */

export const LOCALES = ["pt", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "pt";

export const site = {
  brand: "STANISLAUSKI",
  operator: "Victor Soffi",
  base: "Curitiba · Brasil",
  /** Fuso usado no relógio de telemetria do header. */
  timezone: "America/Sao_Paulo",
  url: "https://stanislauski.com",
  email: "victorsoffi@gmail.com",
  /** E.164 sem sinais — formato exigido pelo wa.me */
  whatsapp: "5541988887251",
  whatsappDisplay: "+55 41 98888-7251",
  github: "https://github.com/Kuroshi7",
  linkedin: "https://linkedin.com/in/victor-soffi-web-dev",
  portfolio: "https://victorsoffi.vercel.app",
  partner: { name: "OPOLZ Studio", url: "https://www.opolzstudio.com" },
} as const;

/** Link de WhatsApp com mensagem inicial já preenchida, por idioma. */
export function whatsappLink(prefill: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(prefill)}`;
}

export function mailtoLink(subject: string) {
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}`;
}

export type ServiceId =
  | "integracoes"
  | "ia"
  | "pipelines"
  | "commerce"
  | "diagnostico";

/** Tags de stack por serviço — nomes próprios, iguais nos dois idiomas. */
export const serviceStack: Record<ServiceId, string[]> = {
  integracoes: [
    "Pluggy",
    "Asaas",
    "Pix",
    "Banco Inter",
    "PDV / POS",
    "WhatsApp Cloud API",
    "Webhooks assinados",
  ],
  ia: [
    "LangChain",
    "LangSmith",
    "RAG",
    "pgvector",
    "Claude API",
    "Ollama",
    "FastAPI",
  ],
  pipelines: [
    "RabbitMQ",
    "Idempotência",
    "Dead-letter",
    "LangGraph",
    "Langfuse",
    "Grafana",
    "Kubernetes",
    "GCP",
    "Docker",
    "Go",
    "Node",
  ],
  commerce: [
    "Medusa 2",
    "Next.js",
    "Postgres",
    "Multi-tenant",
    "Stripe",
    "Melhor Envio",
  ],
  diagnostico: [
    "SPF / DKIM / DMARC",
    "DNS",
    "Postgres / MySQL",
    "Observabilidade",
    "Java 8+",
    "Legado",
  ],
};

export type CaseId =
  | "tamy"
  | "obraprojects"
  | "lia"
  | "komodo"
  | "ibolt"
  | "opolz"
  | "gosqlbackup";

export type CaseMeta = {
  id: CaseId;
  year: string;
  href: string | null;
  repo: string | null;
  image: string | null;
  stack: string[];
  /** Serviço ao qual o caso serve de prova. */
  service: ServiceId;
};

export const cases: CaseMeta[] = [
  {
    id: "tamy",
    year: "2025",
    href: "https://tamy.ai",
    repo: null,
    image: "/porco.png",
    stack: ["RabbitMQ", "GCP", "Kubernetes", "Node", "Python", "LangChain", "Langfuse"],
    service: "pipelines",
  },
  {
    id: "obraprojects",
    year: "2025",
    href: "https://obraprojects.com",
    repo: null,
    image: null,
    stack: ["DNS", "SPF", "DKIM", "DMARC", "Deliverability"],
    service: "diagnostico",
  },
  {
    id: "lia",
    year: "2025",
    href: null,
    repo: "https://github.com/Kuroshi7/L_IA",
    image: "/lia.png",
    stack: ["LangChain", "FastAPI", "Ollama", "Claude", "Docker", "RAG"],
    service: "ia",
  },
  {
    id: "komodo",
    year: "2026",
    href: "https://www.komodoxtreme.com.br",
    repo: null,
    image: "/komodo.webp",
    stack: ["Next.js 16", "Tailwind v4", "WebGL", "Estático", "SEO"],
    service: "commerce",
  },
  {
    id: "ibolt",
    year: "2025",
    href: "http://www.iboltsys.com.br",
    repo: null,
    image: "/ibolt.jpeg",
    stack: ["Java 8+", "Banco Inter", "Docker", "SQL"],
    service: "integracoes",
  },
  {
    id: "opolz",
    year: "2024 — 2026",
    href: "https://www.opolzstudio.com",
    repo: null,
    image: "/opolzstudio.png",
    stack: ["Next.js", "Tailwind", "Medusa", "CMS"],
    service: "commerce",
  },
  {
    id: "gosqlbackup",
    year: "2025",
    href: null,
    repo: "https://github.com/Kuroshi7/go-db-backup",
    image: "/gobackup.jpg",
    stack: ["Go", "MySQL", "PostgreSQL", "CLI"],
    service: "pipelines",
  },
];

/** Marquee de stack — nomes próprios, não traduzir. */
export const stackMarquee = [
  "Go",
  "Node.js",
  "Python",
  "Java",
  "TypeScript",
  "PostgreSQL",
  "pgvector",
  "RabbitMQ",
  "Redis",
  "Kubernetes",
  "Docker",
  "GCP",
  "LangChain",
  "LangSmith",
  "Next.js",
  "Medusa",
  "Pluggy",
  "Asaas",
  "WhatsApp Cloud API",
];
