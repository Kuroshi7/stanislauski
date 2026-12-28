import type { CaseId, ServiceId } from "@/content/site";

export type ServiceCopy = {
  title: string;
  /** Uma frase. Se precisar de duas, o serviço não está claro o bastante. */
  blurb: string;
  /** Provas curtas e escaneáveis — substituem a lista de bullets. */
  chips: string[];
};

export type CaseCopy = {
  client: string;
  context: string;
  /** A linha que vende o caso. É o único texto visível sem interação. */
  headline: string;
  /** Número ou fato que ancora o caso. */
  metric: string;
  /** Os três abaixo só aparecem quando o visitante pede o detalhe técnico. */
  problem: string;
  action: string;
  result: string;
  role: string;
};

export type ProcessStep = {
  title: string;
  body: string;
  output: string;
};

export type Competency = {
  title: string;
  body: string;
  tags: string[];
};

/**
 * Contrato único das duas línguas. Adicionar uma chave aqui quebra o build
 * até que PT e EN sejam atualizados — é de propósito: evita idioma órfão.
 */
export type Dict = {
  htmlLang: string;
  meta: {
    title: string;
    description: string;
  };
  nav: {
    items: { href: string; label: string }[];
    cta: string;
    switchTo: string;
    switchToLabel: string;
    menu: string;
    close: string;
  };
  hero: {
    status: string;
    availability: string;
    /** Nome acessível da marca — lido por leitor de tela no lugar do logotipo. */
    brandAlt: string;
    tagline: string;
    lead: string;
    ctaPrimary: string;
    ctaSecondary: string;
    scrollHint: string;
  };
  /** Frases curtas nas faixas abertas entre seções, onde a cena aparece inteira. */
  interludes: string[];
  manifesto: {
    kicker: string;
    title: string;
    body: string;
    metrics: { value: string; label: string }[];
    pullquote: string;
    pullquoteAttr: string;
  };
  competencies: {
    kicker: string;
    title: string;
    lead: string;
    items: Competency[];
  };
  services: {
    kicker: string;
    title: string;
    lead: string;
    items: Record<ServiceId, ServiceCopy>;
  };
  /** Demo viva na estação de pipelines: um evento injetado atravessa os estágios. */
  pipelineDemo: {
    kicker: string;
    /** Honestidade: é simulação, e dizer isso é postura — não enfraquece. */
    note: string;
    inject: string;
    injecting: string;
    idle: string;
    log: {
      received: string;
      queued: string;
      dedup: string;
      processed: string;
      failed: string;
      deadletter: string;
      retrying: string;
      processedRetry: string;
    };
  };
  work: {
    kicker: string;
    title: string;
    lead: string;
    labels: {
      detail: string;
      detailClose: string;
      problem: string;
      action: string;
      result: string;
      role: string;
      visit: string;
      repo: string;
    };
    tamyFocus: {
      label: string;
      items: { title: string; body: string }[];
    };
    items: Record<CaseId, CaseCopy>;
  };
  process: {
    kicker: string;
    title: string;
    lead: string;
    steps: ProcessStep[];
  };
  stack: {
    kicker: string;
  };
  contact: {
    kicker: string;
    title: string;
    lead: string;
    whatsapp: { label: string; sub: string };
    email: { label: string; sub: string };
    briefTitle: string;
    brief: string[];
    prefill: string;
    subject: string;
    base: string;
  };
  footer: {
    tagline: string;
    portfolio: string;
    github: string;
    linkedin: string;
    partner: string;
    rights: string;
    backToTop: string;
  };
};
