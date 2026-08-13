"use client";

import { useEffect, useSyncExternalStore } from "react";
import { motion } from "motion/react";

import type { Dict } from "@/content/dictionaries";
import {
  getPipelineState,
  getServerPipelineState,
  injectPipelineEvent,
  resetPipelineDemo,
  subscribePipeline,
  type PipelineTone,
} from "@/lib/pipeline-demo";
import { cn } from "@/lib/utils";

/**
 * O painel da demo: o botão que injeta o evento e o log do voo.
 *
 * Mora na estação de pipelines e serve aos dois modos de apresentação — na
 * travessia o pulso correspondente aparece na cena (EventRail); no documento
 * ou sem WebGL o log conta a história sozinho, com as mesmas latências.
 *
 * O log tem ALTURA FIXA. Não é capricho: os painéis de estação não podem
 * mudar de tamanho com interação (ver o laço altura ↔ item ativo descrito em
 * JourneyStage), e um log que cresce empurraria o conteúdo a cada linha.
 */

const TONE_CLASS: Record<PipelineTone, string> = {
  dim: "text-bone-faint",
  ok: "text-acid",
  // Âmbar de instrumento: a dead-letter é um aviso, não a cor da marca — e
  // não pode ser verde, senão a falha parece sucesso.
  warn: "text-[#d9a355]",
  fail: "text-[#e08d5d]",
};

export default function PipelineDemo({ copy }: { copy: Dict["pipelineDemo"] }) {
  const state = useSyncExternalStore(
    subscribePipeline,
    getPipelineState,
    getServerPipelineState,
  );

  // Troca de idioma desmonta o painel: um voo pela metade ficaria preso em
  // "EVENTO EM VOO" para sempre na volta.
  useEffect(() => () => resetPipelineDemo(), []);

  const flying = state.phase === "flight";

  return (
    <div className="notch-sm mt-7 border border-line bg-ink/75">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line px-4 py-2.5">
        <span className="mono-label flex items-center gap-2 text-bone-faint">
          <span className={cn("pulse-dot", !flying && "opacity-40")} />
          {copy.kicker}
        </span>

        <button
          type="button"
          onClick={() => injectPipelineEvent(copy.log)}
          disabled={flying}
          className={cn(
            "mono-label notch-sm px-4 py-2 transition-colors",
            flying
              ? "cursor-default border border-acid-deep text-acid/70"
              : "bg-acid text-ink hover:bg-acid-hi",
          )}
        >
          {flying ? copy.injecting : copy.inject}
        </button>
      </div>

      {/* aria-live: quem navega por leitor de tela ouve o voo acontecer.
          Altura menor em telas curtas: as linhas antigas somem por cima (o
          overflow corta pelo topo, graças ao justify-end), nada quebra. */}
      <div
        aria-live="polite"
        className="flex h-22 flex-col justify-end overflow-hidden px-4 py-3 font-mono text-[0.6875rem] leading-[1.75] sm:h-29"
      >
        {state.lines.length === 0 ? (
          <p className="text-bone-faint/70">// {copy.idle}</p>
        ) : (
          state.lines.map((line) => (
            <motion.div
              key={line.key}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-[auto_1fr_auto] gap-x-3"
            >
              <span className="text-bone-faint/70">{line.id}</span>
              <span className={TONE_CLASS[line.tone]}>{line.text}</span>
              <span className="text-bone-faint/60 tabular-nums">{line.ms}</span>
            </motion.div>
          ))
        )}
      </div>

      <p className="border-t border-line px-4 py-2 text-[0.6875rem] leading-relaxed text-bone-faint/80">
        {copy.note}
      </p>
    </div>
  );
}
