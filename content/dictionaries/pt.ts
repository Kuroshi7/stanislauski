import type { Dict } from "./types";

export const pt: Dict = {
  htmlLang: "pt-BR",
  meta: {
    title: "Victor Soffi — Software Engineer · AI / LLM · Backend",
    description:
      "Software Engineer especializado em IA/LLM, backend, integrações e infraestrutura para produtos confiáveis em produção.",
  },
  nav: {
    items: [
      { href: "#perfil", label: "Perfil" },
      { href: "#competencias", label: "Competências" },
      { href: "#trabalhos", label: "Experiência" },
      { href: "#servicos", label: "Serviços" },
      { href: "#contato", label: "Contato" },
    ],
    cta: "Falar agora",
    switchTo: "en",
    switchToLabel: "English",
    menu: "Menu",
    close: "Fechar",
  },
  hero: {
    status: "SISTEMAS OPERACIONAIS",
    availability: "AGENDA ABERTA",
    brandAlt: "Victor Soffi — Software Engineer, AI e backend",
    tagline: "Software Engineer · AI / LLM · Backend",
    lead: "Construo produtos de IA e sistemas de backend que continuam confiáveis quando chegam em produção.",
    ctaPrimary: "Chamar no WhatsApp",
    ctaSecondary: "Ver experiência",
    scrollHint: "role",
  },
  interludes: [
    "O DADO ENTRA",
    "O DADO ATRAVESSA",
    "O DADO VIRA DECISÃO",
  ],
  manifesto: {
    kicker: "PERFIL",
    title: "VICTOR SOFFI / SOFTWARE ENGINEER",
    body: "Engenheiro de software mid-level focado em sistemas de IA/LLM, backend e integrações para SaaS financeiro multi-tenant. Meu trabalho conecta produto, dados e infraestrutura: do tool-calling com guardrails ao evento persistido sem duplicidade.",
    metrics: [
      { value: "~40%", label: "menos custo de infraestrutura" },
      { value: "90%", label: "mais rápido em backups" },
      { value: "60M+", label: "linhas em base de dados" },
      { value: "1M+", label: "BRL/mês por cliente" },
    ],
    pullquote: "Se passou nos testes de primeira, provavelmente ainda não foi testado.",
    pullquoteAttr: "método da casa",
  },
  competencies: {
    kicker: "COMPETÊNCIAS",
    title: "O QUE EU SEI FAZER DE PONTA A PONTA",
    lead: "Da decisão do modelo ao dado persistido: engenharia para transformar complexidade em operação confiável.",
    items: [
      {
        title: "IA / LLM em produção",
        body: "Assistentes com tool-calling, RAG, guardrails, confirmação antes de escrever e avaliação contínua.",
        tags: ["LangChain", "LangGraph", "Langfuse", "RAG"],
      },
      {
        title: "Backend e dados",
        body: "Serviços e jobs que preservam integridade em SaaS multi-tenant, com modelagem, backfills e observabilidade.",
        tags: ["Go", "Java", "Node.js", "PostgreSQL"],
      },
      {
        title: "Integrações de negócio",
        body: "WhatsApp, PDV, delivery, bancos e documentos conectados sem transformar exceção em perda de receita.",
        tags: ["POS", "Pix", "Open Finance", "Webhooks"],
      },
      {
        title: "Cloud e confiabilidade",
        body: "Infraestrutura reproduzível, filas, migrações e custos sob controle para o sistema continuar de pé.",
        tags: ["GCP", "Kubernetes", "Docker", "RabbitMQ"],
      },
    ],
  },
  services: {
    kicker: "SERVIÇOS",
    title: "NO QUE A GENTE ENTRA",
    lead: "Cinco frentes, um critério: tem que continuar funcionando depois que eu sair do projeto.",
    items: {
      integracoes: {
        title: "Integrações & Open Finance",
        blurb:
          "Banco, pagamento, PDV e WhatsApp falando com o seu sistema — e continuando a falar quando o provedor muda o contrato.",
        chips: [
          "Pluggy · Open Finance",
          "Asaas · Pix · split",
          "PDV de restaurante",
          "Webhook assinado e idempotente",
        ],
      },
      ia: {
        title: "Agentes de IA & chatbots",
        blurb:
          "Agente que responde sobre os seus dados, sabe dizer “não sei” e deixa rastro de cada passo.",
        chips: [
          "RAG na sua base",
          "Guardrail de escopo",
          "Rastro auditável",
          "Nuvem ou no seu servidor",
        ],
      },
      pipelines: {
        title: "Pipelines & infraestrutura",
        blurb: "Volume alto vindo de fonte instável, sem perder registro e sem duplicar.",
        chips: [
          "Filas e dead-letter",
          "Kubernetes no GCP",
          "Backfill e reprocesso",
          "Custo de infra revisado",
        ],
      },
      commerce: {
        title: "E-commerce & sites de marca",
        blurb: "Loja e site que o seu time opera sozinho, sem abrir chamado para trocar um preço.",
        chips: [
          "Medusa + Next",
          "Painel em português",
          "Pagamento e frete por loja",
          "Com OPOLZ Studio",
        ],
      },
      diagnostico: {
        title: "Diagnóstico & suporte",
        blurb: "Quando algo está errado e ninguém sabe onde. Entra, mede, aponta e conserta.",
        chips: [
          "E-mail caindo no spam",
          "Banco lento",
          "Legado estabilizado",
          "Revisão de arquitetura",
        ],
      },
    },
  },
  pipelineDemo: {
    kicker: "DEMO AO VIVO",
    note: "Simulação no seu navegador — o desenho (fila, idempotência, dead-letter) é o mesmo que roda em produção.",
    inject: "INJETAR EVENTO",
    injecting: "EVENTO EM VOO",
    idle: "aguardando evento — injete um para ver o caminho",
    log: {
      received: "recebido",
      queued: "enfileirado",
      dedup: "dedup ok · sem duplicata",
      processed: "processado ✓",
      failed: "falha no processamento ✕",
      deadletter: "→ dead-letter · nada se perde",
      retrying: "reprocessando…",
      processedRetry: "processado na 2ª tentativa ✓",
    },
  },
  work: {
    kicker: "EXPERIÊNCIA",
    title: "ONDE EU JÁ ENTREGUEI",
    lead: "Experiência selecionada, papel desempenhado e impacto técnico em cada projeto.",
    labels: {
      detail: "detalhe técnico",
      detailClose: "fechar",
      problem: "Problema",
      action: "O que foi feito",
      result: "Resultado",
      role: "Papel",
      visit: "visitar",
      repo: "código",
    },
    tamyFocus: {
      label: "ESCOPO NA TAMY",
      items: [
        { title: "Produto de IA", body: "Assistente financeiro em WhatsApp e web chat, com dados curados, ações seguras e avaliação contínua." },
        { title: "Plataforma de dados", body: "Ingestão de vendas, catálogo, despesas e documentos de POS e delivery." },
        { title: "Confiabilidade", body: "~40% menos custo de infra e backups 90% mais rápidos em bases com 60M+ linhas." },
      ],
    },
    items: {
      tamy: {
        client: "Tamy AI",
        context: "Assistente financeiro por WhatsApp · investida Google for Startups",
        headline: "Pipeline que absorve 1M+ BRL por mês, por cliente, sem perder evento.",
        metric: "1M+ BRL/mês",
        problem:
          "Dados financeiros de várias origens, com cada cliente movimentando mais de 1 milhão de reais por mês. Evento perdido ou contado duas vezes vira número errado no relatório do dono do restaurante.",
        action:
          "Arquitetura de ingestão com filas RabbitMQ, idempotência por evento, dead-letter e reprocessamento. Infra em GCP com Kubernetes e Docker. Integrações de PDV e bancária via Pluggy. Camada de IA com LangChain e RAG respondendo pelo WhatsApp.",
        result:
          "Volume absorvido sem perda, com decisões de arquitetura aprovadas direto pela diretoria.",
        role: "Arquitetura e backend",
      },
      obraprojects: {
        client: "Obra Projects",
        context: "Projetos e execução de obras",
        headline: "E-mail que caía no spam de volta na caixa de entrada.",
        metric: "SPF · DKIM · DMARC",
        problem:
          "E-mails da empresa caindo no spam dos clientes. Orçamento enviado, cliente nunca recebeu — e o time só descobria quando ligavam cobrando resposta.",
        action:
          "Auditoria do envio ponta a ponta: registros de DNS, SPF, DKIM e DMARC, alinhamento de domínio e reputação do remetente. Identifiquei o que quebrava a autenticação e reconfigurei o envio.",
        result: "Autenticação em ordem e mensagens chegando a quem precisava ler.",
        role: "Diagnóstico e suporte técnico",
      },
      lia: {
        client: "LIA",
        context: "Agente de IA para cardápio e restrição alimentar",
        headline: "Agente de cardápio que não inventa ingrediente.",
        metric: "código aberto",
        problem:
          "Recomendar prato para quem tem restrição exige entender a pergunta, consultar dado real e não inventar ingrediente. Alucinação aqui não é bug bonitinho: é alergia.",
        action:
          "Agente LangChain com tool-calling sobre a base real do cardápio, RAG para medidas caseiras e nutrição, guardrail de escopo em duas camadas e observabilidade por passo. Provider duplo — Claude API ou Ollama local. Sobe inteiro com um comando de Docker Compose.",
        result: "Respostas dentro do escopo, com rastro auditável de cada decisão.",
        role: "Produto e engenharia de IA",
      },
      komodo: {
        client: "KOMODOXTREME",
        context: "Creatina monoidratada · com OPOLZ Studio",
        headline: "Página de produto feita para aguentar pico de campanha sem servidor.",
        metric: "100% estática",
        problem:
          "Marca de suplemento nova precisando de página que sustentasse a direção de arte do estúdio, convertesse para a loja oficial e carregasse rápido no celular — que é onde o público compra.",
        action:
          "Feita com o OPOLZ Studio: engenharia, performance e a visualização 360° do pote em sequência de imagens, servida como site totalmente estático.",
        result: "Vitrine sem infraestrutura para manter e com caminho de compra direto.",
        role: "Engenharia e performance",
      },
      ibolt: {
        client: "iBolt",
        context: "Sistema de gestão em base legada Java",
        headline: "Integração com o Banco Inter em uma base Java 8 que estava parada.",
        metric: "Apache → Docker",
        problem:
          "Aplicação em Java 8 sobre Apache configurado à mão, com integração bancária pendente e nenhuma reprodutibilidade de ambiente.",
        action:
          "Integração com o Banco Inter, migração dos servidores Apache para containers Docker e refatoração dos pontos mais frágeis da base legada.",
        result: "Ambiente reprodutível e integração bancária em produção.",
        role: "Backend e integração",
      },
      opolz: {
        client: "OPOLZ Studio",
        context: "Parceria contínua · branding, 3D e campanhas",
        headline: "Sites de marca que o cliente atualiza sozinho.",
        metric: "parceria contínua",
        problem:
          "Marca com direção de arte forte esbarra no técnico: o site fica bonito e impossível de atualizar sem chamar o desenvolvedor.",
        action:
          "Entro na engenharia dos sites de marca, landing pages e blogs gerenciáveis que o estúdio desenha — incluindo a plataforma de e-commerce sobre Medusa e Next.",
        result: "Direção de arte preservada, operação nas mãos do cliente.",
        role: "Engenharia · parceria com estúdio",
      },
      gosqlbackup: {
        client: "GoSQLBackup",
        context: "Ferramenta própria · código aberto",
        headline: "Backup paralelo a cerca de 190 mil linhas por segundo.",
        metric: "~190k linhas/s",
        problem: "Backup de banco grande travando produção e levando horas.",
        action:
          "CLI em Go que divide cada tabela por faixa de chave primária e exporta em paralelo, com pool de workers, cancelamento limpo por sinal e MySQL/MariaDB e PostgreSQL na mesma interface.",
        result: "Cerca de 190 mil linhas por segundo em hardware comum.",
        role: "Autor",
      },
    },
  },
  process: {
    kicker: "COMO FUNCIONA",
    title: "DO PRIMEIRO CONTATO AO SISTEMA DE PÉ",
    lead: "Você sabe o que vem em cada etapa antes de assinar qualquer coisa.",
    steps: [
      {
        title: "Diagnóstico",
        body: "Trinta minutos de conversa e, quando faz sentido, acesso de leitura ao que já existe.",
        output: "o problema em uma página",
      },
      {
        title: "Escopo técnico",
        body: "O que entra, o que não entra e o que pode dar errado. Preço fechado, sem “depende”.",
        output: "proposta com escopo e prazo",
      },
      {
        title: "Implementação",
        body: "Entregas parciais num ambiente que você abre quando quiser.",
        output: "homologação desde a semana 1",
      },
      {
        title: "Entrega e operação",
        body: "Documentação, runbook e alarme. Seu time fica autônomo, eu sigo alcançável.",
        output: "sistema documentado em produção",
      },
    ],
  },
  stack: {
    kicker: "FERRAMENTAL",
  },
  contact: {
    kicker: "CONTATO",
    title: "VAMOS OLHAR O SEU PROBLEMA",
    lead: "Resposta em até um dia útil. Urgente, WhatsApp.",
    whatsapp: { label: "WhatsApp", sub: "o caminho mais rápido" },
    email: { label: "E-mail", sub: "para escopo e documento" },
    briefTitle: "AJUDA NA PRIMEIRA MENSAGEM",
    brief: [
      "O que está acontecendo — vale “não sei, só sei que está errado”",
      "Qual sistema, banco ou provedor está no meio",
      "Se existe prazo real",
    ],
    prefill: "Oi Victor, vim pelo site da STANISLAUSKI. Meu caso é: ",
    subject: "Projeto — contato pelo site STANISLAUSKI",
    base: "Curitiba · atendimento remoto",
  },
  footer: {
    tagline: "Engenharia de integração, IA aplicada e infraestrutura.",
    portfolio: "Portfólio técnico",
    github: "GitHub",
    linkedin: "LinkedIn",
    partner: "Parceria",
    rights: "Todos os direitos reservados.",
    backToTop: "topo",
  },
};
