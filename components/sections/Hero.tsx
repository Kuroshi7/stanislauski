"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";

import type { Dict } from "@/content/dictionaries";
import { site, whatsappLink } from "@/content/site";

/** Relógio de telemetria. Só aparece depois do mount — renderizar hora no
 *  servidor garante divergência de hidratação e um warning no console. */
function Clock() {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const tick = () =>
      setTime(
        new Intl.DateTimeFormat("pt-BR", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          timeZone: site.timezone,
        }).format(new Date()),
      );

    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span className="tabular-nums text-bone-faint" suppressHydrationWarning>
      {time ?? "--:--:--"}
    </span>
  );
}

/**
 * O hero é quase vazio de propósito: o centro da tela pertence ao logotipo, que
 * é renderizado dentro da cena WebGL. O HTML segura as bordas — telemetria em
 * cima, oferta e ação embaixo — e o título acessível, que o leitor de tela
 * anuncia no lugar da marca desenhada.
 */
export default function Hero({ hero, prefill }: { hero: Dict["hero"]; prefill: string }) {
  return (
    <section className="shell relative z-10 flex min-h-[100svh] flex-col justify-between pt-24 pb-8 md:pt-28">
      <h1 className="sr-only">{hero.brandAlt}</h1>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="mono-label flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line pb-4 text-bone-faint"
      >
        <span className="flex items-center gap-2 text-acid">
          <span className="pulse-dot" />
          {hero.status}
        </span>
        <span className="hidden text-line-strong sm:inline">/</span>
        <span className="hidden sm:inline">{site.base}</span>
        <span className="ml-auto">
          <Clock />
        </span>
      </motion.div>

      {/* Vazio proposital: aqui embaixo do nada mora o logotipo da cena. */}
      <div aria-hidden className="pointer-events-none flex-1" />

      <motion.div
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="grid gap-6 md:grid-cols-12 md:items-end"
      >
        <div className="md:col-span-7">
          <p className="display text-[clamp(1.35rem,3.2vw,2.4rem)] leading-[1.02] text-bone">
            {hero.tagline}
          </p>
          <p className="mt-3 max-w-md text-bone-dim">{hero.lead}</p>
        </div>

        <div className="flex flex-wrap items-center gap-4 md:col-span-5 md:justify-end">
          <a
            href={whatsappLink(prefill)}
            target="_blank"
            rel="noopener noreferrer"
            className="mono-label notch-sm bg-acid px-5 py-3.5 text-ink transition-colors hover:bg-acid-hi"
          >
            {hero.ctaPrimary}
          </a>
          <a
            href="#trabalhos"
            className="mono-label link-wipe text-bone-dim transition-colors hover:text-bone"
          >
            {hero.ctaSecondary}
          </a>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 1 }}
        className="mono-label mt-8 flex items-center justify-between border-t border-line pt-4 text-bone-faint"
      >
        <span className="text-acid/80">{hero.availability}</span>
        <span className="flex items-center gap-2">
          {hero.scrollHint}
          <motion.span
            aria-hidden
            animate={{ y: [0, 5, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            className="inline-block"
          >
            ↓
          </motion.span>
        </span>
      </motion.div>
    </section>
  );
}
