"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";

import type { Dict } from "@/content/dictionaries";
import { SERVICE_ORDER, type Station } from "@/content/journey";
import {
  cases,
  mailtoLink,
  serviceStack,
  site,
  whatsappLink,
} from "@/content/site";
import { cn, pad2 } from "@/lib/utils";
import PipelineDemo from "./PipelineDemo";

/**
 * O conteúdo de uma estação.
 *
 * Serve aos dois modos de apresentação — a travessia (um por vez, no palco
 * fixo) e o documento empilhado do fallback sem movimento. Por isso não sabe
 * nada sobre scroll, posição ou visibilidade: recebe os dados e desenha.
 */

function Eyebrow({
  index,
  total,
  label,
}: {
  index: number;
  total: number;
  label: string;
}) {
  return (
    <div className="mono-label mb-6 flex items-center gap-4 text-bone-faint">
      <span className="text-acid">{pad2(index + 1)}</span>
      <span aria-hidden className="h-px w-8 bg-acid/40" />
      <span>{label}</span>
      <span className="text-bone-faint/70">/ {pad2(total)}</span>
    </div>
  );
}

function Manifesto({ dict }: { dict: Dict }) {
  return (
    <>
      <h2 className="display text-[clamp(2.2rem,5.4vw,4.4rem)] text-bone">
        {dict.manifesto.title}
      </h2>
      <p className="mt-6 max-w-xl text-lg font-medium leading-[1.7] text-bone-dim">
        {dict.manifesto.body}
      </p>
      <div className="mt-8 grid grid-cols-2 gap-px bg-line sm:grid-cols-4">
        {dict.manifesto.metrics.map((metric) => (
          <div key={metric.label} className="bg-ink/90 p-3">
            <p className="display text-2xl text-acid">{metric.value}</p>
            <p className="mt-1 text-xs leading-snug text-bone-faint">{metric.label}</p>
          </div>
        ))}
      </div>
      <figure className="mt-8 border-t border-line pt-6">
        <blockquote className="display max-w-2xl text-[clamp(1.2rem,2.6vw,2rem)] leading-[1.05] text-acid">
          “{dict.manifesto.pullquote}”
        </blockquote>
        <figcaption className="mono-label mt-3 text-bone-faint">
          — {dict.manifesto.pullquoteAttr}
        </figcaption>
      </figure>
    </>
  );
}

function Service({
  dict,
  serviceId,
}: {
  dict: Dict;
  serviceId: (typeof SERVICE_ORDER)[number];
}) {
  const service = dict.services.items[serviceId];
  const position = SERVICE_ORDER.indexOf(serviceId);

  return (
    <>
      <h2 className="display text-[clamp(2rem,4.6vw,3.6rem)] text-bone">
        {service.title}
      </h2>
      <p className="mt-5 max-w-xl text-lg leading-relaxed text-bone-dim">
        {service.blurb}
      </p>

      <ul className="mt-7 flex flex-wrap gap-2">
        {service.chips.map((chip) => (
          <li
            key={chip}
            className="notch-sm mono-label border border-acid-deep/70 px-3 py-1.5 text-bone-dim"
          >
            {chip}
          </li>
        ))}
      </ul>

      <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-line pt-4">
        {serviceStack[serviceId].map((tag) => (
          <li key={tag} className="mono-label text-bone-faint">
            {tag}
          </li>
        ))}
      </ul>

      {/* A estação de pipelines não DESCREVE o serviço: demonstra. O visitante
          injeta um evento e o vê atravessar fila, dedup e dead-letter — na cena
          quando há corredor, no log quando não há. */}
      {serviceId === "pipelines" ? <PipelineDemo copy={dict.pipelineDemo} /> : null}

      {/* Onde estamos dentro da região de serviços */}
      <div className="mt-7 flex gap-1.5" aria-hidden>
        {SERVICE_ORDER.map((id, index) => (
          <span
            key={id}
            className={cn(
              "h-px w-8 transition-colors",
              index === position ? "bg-acid" : "bg-line",
            )}
          />
        ))}
      </div>
    </>
  );
}

function Competencies({ dict }: { dict: Dict }) {
  return (
    <>
      <h2 className="display text-[clamp(2rem,4.8vw,3.8rem)] text-bone">
        {dict.competencies.title}
      </h2>
      <p className="mt-5 max-w-xl text-lg leading-relaxed text-bone-dim">
        {dict.competencies.lead}
      </p>

      <div className="mt-7 grid gap-px bg-line sm:grid-cols-2">
        {dict.competencies.items.map((item, index) => (
          <article key={item.title} className="bg-ink/90 p-4">
            <span className="mono-label text-acid">{pad2(index + 1)}</span>
            <h3 className="mt-3 text-lg font-medium tracking-tight text-bone">{item.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-bone-dim">{item.body}</p>
            <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1 border-t border-line pt-2.5">
              {item.tags.map((tag) => (
                <li key={tag} className="mono-label text-acid/85">{tag}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </>
  );
}

function Case({ dict, caseId }: { dict: Dict; caseId: string }) {
  const [open, setOpen] = useState(false);

  const meta = cases.find((entry) => entry.id === caseId);
  const copy = dict.work.items[caseId as keyof Dict["work"]["items"]];
  if (!meta || !copy) return null;

  const labels = dict.work.labels;

  return (
    <>
      <div className="mono-label flex flex-wrap items-center gap-x-4 gap-y-2 text-bone-faint">
        {/* Selo do cliente junto ao nome. Solto no rodapé do painel ele caía
            no meio da tela, em cima do marcador da estação. */}
        {meta.image ? (
          <span className="relative h-7 w-12 shrink-0 opacity-70">
            <Image
              src={meta.image}
              alt=""
              fill
              sizes="3rem"
              className="object-contain grayscale"
            />
          </span>
        ) : null}
        <span className="text-bone-dim">{copy.client}</span>
        <span aria-hidden className="text-line-strong">/</span>
        <span>{meta.year}</span>
        {/* `shrink-0`: sem isso o item de flex encolhe quando falta espaço e o
            texto vaza pela borda em vez de a ficha pular para a linha de baixo.
            Aparecia como a métrica cortada na direita da tela do celular. */}
        <span className="notch-sm shrink-0 whitespace-nowrap border border-acid-deep px-2.5 py-1 text-acid">
          {copy.metric}
        </span>
      </div>

      <h2 className="mt-5 max-w-2xl text-[clamp(1.4rem,3vw,2.4rem)] font-medium leading-snug text-bone">
        {copy.headline}
      </h2>
      <p className="mt-3 text-sm text-bone-faint">{copy.context}</p>
      <p className="mono-label mt-2 text-bone-faint">
        {labels.role}: <span className="text-bone-dim">{copy.role}</span>
      </p>

      {caseId === "tamy" ? (
        <div className="mt-6 border-y border-acid-deep/60 py-4">
          <p className="mono-label text-acid">{dict.work.tamyFocus.label}</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {dict.work.tamyFocus.items.map((item) => (
              <div key={item.title} className="border-l border-line-strong pl-3">
                <h3 className="text-sm font-medium text-bone">{item.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-bone-dim">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="mono-label flex items-center gap-2 text-bone-dim transition-colors hover:text-acid"
        >
          <span
            aria-hidden
            className={cn("inline-block transition-transform duration-300", open && "rotate-45")}
          >
            +
          </span>
          {open ? labels.detailClose : labels.detail}
        </button>

        {meta.href ? (
          <a
            href={meta.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mono-label link-wipe text-acid"
          >
            {labels.visit} ↗
          </a>
        ) : null}
        {meta.repo ? (
          <a
            href={meta.repo}
            target="_blank"
            rel="noopener noreferrer"
            className="mono-label link-wipe text-bone-faint hover:text-bone"
          >
            {labels.repo} ↗
          </a>
        ) : null}

      </div>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <dl className="mt-6 grid max-w-2xl gap-4 border-l border-acid-deep pl-5">
              {(
                [
                  [labels.problem, copy.problem],
                  [labels.action, copy.action],
                  [labels.result, copy.result],
                ] as const
              ).map(([label, value]) => (
                <div key={label}>
                  <dt className="mono-label text-bone-faint">{label}</dt>
                  <dd className="mt-1 text-[0.9375rem] leading-relaxed text-bone-dim">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mono-label mt-4 pl-5 text-bone-faint">
              {labels.role}: <span className="text-bone-dim">{copy.role}</span>
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

function Process({ dict }: { dict: Dict }) {
  return (
    <>
      <h2 className="display text-[clamp(2rem,4.4vw,3.4rem)] text-bone">
        {dict.process.title}
      </h2>
      <p className="mt-4 max-w-lg leading-relaxed text-bone-dim">{dict.process.lead}</p>

      <ol className="mt-8 grid gap-px bg-line sm:grid-cols-2">
        {dict.process.steps.map((step, index) => (
          <li key={step.title} className="bg-ink/92 p-5">
            <span className="mono-label text-acid">{pad2(index + 1)}</span>
            <h3 className="mt-3 text-lg font-medium tracking-tight text-bone">
              {step.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-bone-dim">{step.body}</p>
            <p className="mono-label mt-3 border-t border-line pt-2.5 text-bone-faint">
              → {step.output}
            </p>
          </li>
        ))}
      </ol>
    </>
  );
}

function Contact({ dict }: { dict: Dict }) {
  const contact = dict.contact;

  return (
    <>
      <h2 className="display text-[clamp(2.2rem,5.6vw,4.6rem)] text-bone">
        {contact.title}
      </h2>
      <p className="mt-4 max-w-md text-lg text-bone-dim">{contact.lead}</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <a
          href={whatsappLink(contact.prefill)}
          target="_blank"
          rel="noopener noreferrer"
          className="group notch flex items-center justify-between gap-4 bg-acid px-6 py-6 text-ink transition-colors hover:bg-acid-hi"
        >
          <span>
            <span className="mono-label opacity-70">{contact.whatsapp.sub}</span>
            <span className="display mt-1.5 block text-2xl">{contact.whatsapp.label}</span>
            <span className="mt-1 block font-mono text-sm">{site.whatsappDisplay}</span>
          </span>
          <span
            aria-hidden
            className="text-2xl transition-transform duration-500 group-hover:translate-x-1.5"
          >
            →
          </span>
        </a>

        <a
          href={mailtoLink(contact.subject)}
          className="group notch flex items-center justify-between gap-4 border border-line bg-ink/60 px-6 py-6 transition-colors hover:border-acid"
        >
          <span>
            <span className="mono-label text-bone-faint">{contact.email.sub}</span>
            <span className="display mt-1.5 block text-2xl text-bone">
              {contact.email.label}
            </span>
            <span className="mt-1 block font-mono text-sm text-bone-dim">{site.email}</span>
          </span>
          <span
            aria-hidden
            className="text-2xl text-bone-faint transition-transform duration-500 group-hover:translate-x-1.5"
          >
            →
          </span>
        </a>
      </div>

      <div className="mt-8 border-t border-line pt-5">
        <h3 className="mono-label text-bone-faint">{contact.briefTitle}</h3>
        <ul className="mt-4 grid gap-2.5">
          {contact.brief.map((item, index) => (
            <li key={item} className="flex gap-3.5 text-[0.9375rem] text-bone-dim">
              <span className="mono-label shrink-0 pt-0.5 text-acid">
                {pad2(index + 1)}
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

const REGION_LABEL: Record<Station["region"], (dict: Dict) => string> = {
  position: (dict) => dict.manifesto.kicker,
  competencies: (dict) => dict.competencies.kicker,
  services: (dict) => dict.services.kicker,
  work: (dict) => dict.work.kicker,
  process: (dict) => dict.process.kicker,
  contact: (dict) => dict.contact.kicker,
};

export function stationLabel(station: Station, dict: Dict) {
  switch (station.kind) {
    case "service":
      return dict.services.items[station.serviceId].title;
    case "case":
      return dict.work.items[station.caseId].client;
    case "manifesto":
      return dict.manifesto.title;
    case "competencies":
      return dict.competencies.title;
    case "process":
      return dict.process.kicker;
    case "contact":
      return dict.contact.kicker;
  }
}

export function stationDetail(station: Station, dict: Dict) {
  return station.kind === "case" ? dict.work.items[station.caseId].metric : null;
}

export default function StationContent({
  station,
  dict,
  index,
  total,
}: {
  station: Station;
  dict: Dict;
  index: number;
  total: number;
}) {
  return (
    <>
      <Eyebrow index={index} total={total} label={REGION_LABEL[station.region](dict)} />

      {station.kind === "manifesto" ? <Manifesto dict={dict} /> : null}
      {station.kind === "competencies" ? <Competencies dict={dict} /> : null}
      {station.kind === "service" ? (
        <Service dict={dict} serviceId={station.serviceId} />
      ) : null}
      {station.kind === "case" ? <Case dict={dict} caseId={station.caseId} /> : null}
      {station.kind === "process" ? <Process dict={dict} /> : null}
      {station.kind === "contact" ? <Contact dict={dict} /> : null}
    </>
  );
}
