import type { Dict } from "./types";

export const en: Dict = {
  htmlLang: "en",
  meta: {
    title: "Victor Soffi — Software Engineer · AI / LLM · Backend",
    description:
      "Software Engineer focused on AI/LLM, backend, integrations and infrastructure for reliable products in production.",
  },
  nav: {
    items: [
      { href: "#perfil", label: "Profile" },
      { href: "#competencias", label: "Capabilities" },
      { href: "#trabalhos", label: "Experience" },
      { href: "#servicos", label: "Services" },
      { href: "#contato", label: "Contact" },
    ],
    cta: "Start a conversation",
    switchTo: "pt",
    switchToLabel: "Português",
    menu: "Menu",
    close: "Close",
  },
  hero: {
    status: "SYSTEMS OPERATIONAL",
    availability: "TAKING ON WORK",
    brandAlt: "Victor Soffi — Software Engineer, AI and backend",
    tagline: "Software Engineer · AI / LLM · Backend",
    lead: "I build AI products and backend systems that stay reliable when they reach production.",
    ctaPrimary: "Message on WhatsApp",
    ctaSecondary: "See experience",
    scrollHint: "scroll",
  },
  interludes: ["DATA ARRIVES", "DATA MOVES", "DATA BECOMES A DECISION"],
  manifesto: {
    kicker: "PROFILE",
    title: "VICTOR SOFFI / SOFTWARE ENGINEER",
    body: "Mid-level Software Engineer focused on AI/LLM systems, backend and integrations for multi-tenant financial SaaS. My work connects product, data and infrastructure: from tool-calling with guardrails to persisted events without duplication.",
    metrics: [
      { value: "~40%", label: "lower infrastructure cost" },
      { value: "90%", label: "faster backups" },
      { value: "60M+", label: "rows in a database" },
      { value: "1M+", label: "BRL/month per client" },
    ],
    pullquote: "If it passed on the first try, it probably hasn't been tested yet.",
    pullquoteAttr: "house method",
  },
  competencies: {
    kicker: "CAPABILITIES",
    title: "WHAT I BUILD END TO END",
    lead: "From model decisions to persisted data: engineering that turns complexity into reliable operations.",
    items: [
      {
        title: "Production AI / LLM",
        body: "Tool-calling assistants, RAG, guardrails, confirmation before writes and continuous evaluation.",
        tags: ["LangChain", "LangGraph", "Langfuse", "RAG"],
      },
      {
        title: "Backend and data",
        body: "Services and jobs that preserve integrity in multi-tenant SaaS, with modeling, backfills and observability.",
        tags: ["Go", "Java", "Node.js", "PostgreSQL"],
      },
      {
        title: "Business integrations",
        body: "WhatsApp, POS, delivery, banking and documents connected without turning exceptions into lost revenue.",
        tags: ["POS", "Pix", "Open Finance", "Webhooks"],
      },
      {
        title: "Cloud and reliability",
        body: "Reproducible infrastructure, queues, migrations and cost under control so systems stay standing.",
        tags: ["GCP", "Kubernetes", "Docker", "RabbitMQ"],
      },
    ],
  },
  services: {
    kicker: "SERVICES",
    title: "WHERE WE COME IN",
    lead: "Five fronts, one bar: it has to keep working after I leave the project.",
    items: {
      integracoes: {
        title: "Integrations & Open Finance",
        blurb:
          "Banks, payments, POS and WhatsApp talking to your system — and still talking when the provider changes the contract.",
        chips: [
          "Pluggy · Open Finance",
          "Asaas · Pix · split",
          "Restaurant POS",
          "Signed, idempotent webhooks",
        ],
      },
      ia: {
        title: "AI agents & chatbots",
        blurb:
          "An agent that answers from your data, knows how to say “I don't know”, and leaves a trace of every step.",
        chips: [
          "RAG on your database",
          "Scope guardrails",
          "Auditable trace",
          "Cloud or on your server",
        ],
      },
      pipelines: {
        title: "Pipelines & infrastructure",
        blurb: "High volume from unreliable sources, without losing records or duplicating them.",
        chips: [
          "Queues and dead-letter",
          "Kubernetes on GCP",
          "Backfill and reprocessing",
          "Infra cost reviewed",
        ],
      },
      commerce: {
        title: "Commerce & brand sites",
        blurb: "A store and a site your team runs alone, without a ticket to change a price.",
        chips: [
          "Medusa + Next",
          "Admin in plain language",
          "Payments and shipping per store",
          "With OPOLZ Studio",
        ],
      },
      diagnostico: {
        title: "Diagnosis & support",
        blurb: "When something is wrong and nobody knows where. Go in, measure, point at it, fix it.",
        chips: [
          "Email landing in spam",
          "Slow database",
          "Legacy stabilized",
          "Architecture review",
        ],
      },
    },
  },
  pipelineDemo: {
    kicker: "LIVE DEMO",
    note: "A simulation in your browser — the design (queue, idempotency, dead-letter) is the same one running in production.",
    inject: "INJECT EVENT",
    injecting: "EVENT IN FLIGHT",
    idle: "waiting for an event — inject one to see the path",
    log: {
      received: "received",
      queued: "queued",
      dedup: "dedup ok · no duplicate",
      processed: "processed ✓",
      failed: "processing failed ✕",
      deadletter: "→ dead-letter · nothing is lost",
      retrying: "reprocessing…",
      processedRetry: "processed on 2nd attempt ✓",
    },
  },
  work: {
    kicker: "EXPERIENCE",
    title: "WHERE I HAVE DELIVERED",
    lead: "Selected experience, role and technical impact for each project.",
    labels: {
      detail: "technical detail",
      detailClose: "close",
      problem: "Problem",
      action: "What was done",
      result: "Result",
      role: "Role",
      visit: "visit",
      repo: "source",
    },
    tamyFocus: {
      label: "SCOPE AT TAMY",
      items: [
        { title: "AI product", body: "Financial assistant on WhatsApp and web chat, with curated data, safe actions and continuous evaluation." },
        { title: "Data platform", body: "Ingestion for sales, catalog, expenses and documents from POS and delivery platforms." },
        { title: "Reliability", body: "~40% lower infrastructure cost and 90% faster backups on 60M+ row databases." },
      ],
    },
    items: {
      tamy: {
        client: "Tamy AI",
        context: "WhatsApp financial assistant · Google for Startups backed",
        headline: "A pipeline absorbing 1M+ BRL a month, per client, without dropping an event.",
        metric: "1M+ BRL/month",
        problem:
          "Financial data from several sources, each client moving over 1M BRL per month. A dropped or double-counted event turns into a wrong number on the owner's report.",
        action:
          "Ingestion architecture with RabbitMQ queues, per-event idempotency, dead-letter and reprocessing. Infrastructure on GCP with Kubernetes and Docker. POS and banking integrations through Pluggy. AI layer with LangChain and RAG answering over WhatsApp.",
        result: "Volume absorbed without loss, with architecture decisions approved by the C-level.",
        role: "Architecture and backend",
      },
      obraprojects: {
        client: "Obra Projects",
        context: "Construction design and delivery",
        headline: "Email that was landing in spam, back in the inbox.",
        metric: "SPF · DKIM · DMARC",
        problem:
          "Company email landing in customers' spam folders. Quotes were sent, customers never got them — the team only found out when someone called.",
        action:
          "End-to-end audit of the sending setup: DNS records, SPF, DKIM and DMARC, domain alignment and sender reputation. Found what was breaking authentication and reconfigured the sending path.",
        result: "Authentication in order and messages reaching the people who needed to read them.",
        role: "Diagnosis and technical support",
      },
      lia: {
        client: "LIA",
        context: "AI agent for menus and dietary restrictions",
        headline: "A menu agent that never invents an ingredient.",
        metric: "open source",
        problem:
          "Recommending a dish to someone with a restriction means understanding the question, querying real data and never inventing an ingredient. A hallucination here isn't a cute bug: it's an allergy.",
        action:
          "A LangChain tool-calling agent over the real menu database, RAG for household measures and nutrition, two-layer scope guardrails and per-step observability. Dual provider — Claude API or local Ollama. Comes up with one Docker Compose command.",
        result: "Answers that stay in scope, with an auditable trace of every decision.",
        role: "Product and AI engineering",
      },
      komodo: {
        client: "KOMODOXTREME",
        context: "Creatine monohydrate · with OPOLZ Studio",
        headline: "A product page built to survive a campaign spike with no server.",
        metric: "100% static",
        problem:
          "A new supplement brand needed a page that carried the studio's art direction, converted into the official store, and loaded fast on mobile — where the audience buys.",
        action:
          "Built with OPOLZ Studio: engineering, performance and the 360° product spin as an image sequence, shipped as a fully static site.",
        result: "A storefront with no infrastructure to maintain and a direct path to purchase.",
        role: "Engineering and performance",
      },
      ibolt: {
        client: "iBolt",
        context: "Management system on a legacy Java codebase",
        headline: "A Banco Inter integration on a stalled Java 8 codebase.",
        metric: "Apache → Docker",
        problem:
          "A Java 8 application on hand-configured Apache, with a pending banking integration and no reproducible environment.",
        action:
          "Banco Inter integration, migration from Apache to Docker containers, and refactoring of the most fragile parts of the legacy codebase.",
        result: "A reproducible environment and a banking integration in production.",
        role: "Backend and integration",
      },
      opolz: {
        client: "OPOLZ Studio",
        context: "Ongoing partnership · branding, 3D and campaigns",
        headline: "Brand sites the client updates on their own.",
        metric: "ongoing partnership",
        problem:
          "Strong art direction hits the same wall: the site looks great and is impossible to update without calling a developer.",
        action:
          "I handle the engineering behind the brand sites, landing pages and manageable blogs the studio designs — including the commerce platform on Medusa and Next.",
        result: "Art direction preserved, operation in the client's hands.",
        role: "Engineering · studio partnership",
      },
      gosqlbackup: {
        client: "GoSQLBackup",
        context: "In-house tool · open source",
        headline: "Parallel backup at around 190k rows per second.",
        metric: "~190k rows/s",
        problem: "Backing up a large database was locking production and taking hours.",
        action:
          "A Go CLI that splits each table by primary-key range and exports in parallel, with a worker pool, clean signal-based cancellation, and MySQL/MariaDB plus PostgreSQL behind one interface.",
        result: "Around 190k rows per second on ordinary hardware.",
        role: "Author",
      },
    },
  },
  process: {
    kicker: "HOW IT WORKS",
    title: "FROM FIRST MESSAGE TO A SYSTEM THAT STANDS",
    lead: "You know what each step gives you before signing anything.",
    steps: [
      {
        title: "Diagnosis",
        body: "A thirty-minute call and, when it makes sense, read access to what already exists.",
        output: "the problem, on one page",
      },
      {
        title: "Technical scope",
        body: "What's in, what's out, and what can go wrong. Fixed price, no “it depends”.",
        output: "a proposal with scope and timeline",
      },
      {
        title: "Implementation",
        body: "Partial deliveries in an environment you can open whenever you want.",
        output: "staging from week one",
      },
      {
        title: "Handover",
        body: "Documentation, runbook and alerting. Your team goes autonomous, I stay reachable.",
        output: "a documented system in production",
      },
    ],
  },
  stack: {
    kicker: "TOOLING",
  },
  contact: {
    kicker: "CONTACT",
    title: "LET'S LOOK AT YOUR PROBLEM",
    lead: "Reply within one business day. Urgent, use WhatsApp.",
    whatsapp: { label: "WhatsApp", sub: "the fastest route" },
    email: { label: "Email", sub: "for scope and documents" },
    briefTitle: "HELPS IN THE FIRST MESSAGE",
    brief: [
      "What's happening — “I don't know, I just know it's wrong” counts",
      "Which system, bank or provider is involved",
      "Whether there's a real deadline",
    ],
    prefill: "Hi Victor, I came from the STANISLAUSKI site. My case is: ",
    subject: "Project — inquiry from the STANISLAUSKI site",
    base: "Curitiba · working remotely",
  },
  footer: {
    tagline: "Integration engineering, applied AI and infrastructure.",
    portfolio: "Technical portfolio",
    github: "GitHub",
    linkedin: "LinkedIn",
    partner: "Partnership",
    rights: "All rights reserved.",
    backToTop: "top",
  },
};
