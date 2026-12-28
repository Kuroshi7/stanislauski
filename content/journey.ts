import { cases, type CaseId, type ServiceId } from "@/content/site";

/**
 * A travessia: a ordem dos pontos por onde se passa.
 *
 * Cada estação é UMA unidade de informação — um serviço, um caso — e não uma
 * seção inteira. É o que permite "chegar" em algo: uma parada com sete casos
 * dentro seria de novo uma parede de texto, só que no meio do corredor.
 *
 * A lista não depende do idioma: os textos são buscados no dicionário na hora
 * de desenhar. Assim PT e EN percorrem exatamente o mesmo caminho.
 */

export type Station =
  | { id: string; kind: "manifesto"; region: "position"; anchor?: string }
  | { id: string; kind: "competencies"; region: "competencies"; anchor?: string }
  | { id: string; kind: "service"; region: "services"; serviceId: ServiceId; anchor?: string }
  | { id: string; kind: "case"; region: "work"; caseId: CaseId; anchor?: string }
  | { id: string; kind: "process"; region: "process"; anchor?: string }
  | { id: string; kind: "contact"; region: "contact"; anchor?: string };

export type StationRegion = Station["region"];

export const SERVICE_ORDER: ServiceId[] = [
  "integracoes",
  "ia",
  "pipelines",
  "commerce",
  "diagnostico",
];

/** Quanto de rolagem cada estação ocupa, em % da altura da janela. */
export const STATION_VH = 78;

export const STATIONS: Station[] = [
  { id: "manifesto", kind: "manifesto", region: "position", anchor: "perfil" },
  { id: "competencies", kind: "competencies", region: "competencies", anchor: "competencias" },

  ...cases.map((meta, index) => ({
    id: `case-${meta.id}`,
    kind: "case" as const,
    region: "work" as const,
    caseId: meta.id,
    anchor: index === 0 ? "trabalhos" : undefined,
  })),

  ...SERVICE_ORDER.map((serviceId, index) => ({
    id: `service-${serviceId}`,
    kind: "service" as const,
    region: "services" as const,
    serviceId,
    anchor: index === 0 ? "servicos" : undefined,
  })),

  { id: "process", kind: "process", region: "process", anchor: "processo" },
  { id: "contact", kind: "contact", region: "contact", anchor: "contato" },
];

export const STATION_COUNT = STATIONS.length;
