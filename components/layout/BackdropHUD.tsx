"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";

import { attachViewportSignal, viewportSignal } from "@/lib/viewport-signal";
import { getServerStage, getStage, subscribeStage } from "@/lib/stage-store";

import { STATIONS } from "@/content/journey";
import { GAP } from "@/components/webgl/journey";

/**
 * Camada de instrumento — fica ENTRE a cena e o conteúdo.
 *
 * É a resposta ao "bloco de texto sobre fundo animado": em vez de o conteúdo
 * flutuar sobre uma animação decorativa, o fundo passa a exibir a informação da
 * seção que está sendo lida — o numeral gigante vazado, o nome do item ativo e
 * a telemetria real da cena (fase, formação, progresso).
 *
 * Os números vivos são escritos direto no DOM dentro de um rAF. Passá-los por
 * estado do React re-renderizaria este componente 60 vezes por segundo para
 * mudar dois dígitos.
 */
export default function BackdropHUD() {
  const stage = useSyncExternalStore(subscribeStage, getStage, getServerStage);

  const positionValue = useRef<HTMLSpanElement>(null);
  const distanceValue = useRef<HTMLDivElement>(null);
  const scrollValue = useRef<HTMLSpanElement>(null);

  useEffect(() => attachViewportSignal(), []);

  useEffect(() => {
    let frame = 0;
    let lastDistance = "";

    const tick = () => {
      const journey = viewportSignal.journey;

      if (positionValue.current) {
        positionValue.current.textContent = journey.toFixed(2);
      }
      if (scrollValue.current) {
        scrollValue.current.textContent = `${Math.round(
          viewportSignal.pageProgress * 100,
        )}%`;
      }

      // Distância percorrida no corredor, em unidades de mundo. É telemetria de
      // verdade: sai da mesma constante que posiciona a câmera.
      const travelled = `${Math.round(journey * GAP)} u`;
      // Só toca o DOM quando o texto muda: escrever a mesma string a cada frame
      // invalida layout à toa.
      if (distanceValue.current && travelled !== lastDistance) {
        distanceValue.current.textContent = travelled;
        lastDistance = travelled;
      }

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const visible = stage.index !== "00";

  return (
    <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden" aria-hidden>
      {/* Numeral da estação, vazado e enorme */}
      <AnimatePresence mode="popLayout">
        {visible ? (
          <motion.div
            key={stage.index}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -40 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-[6vh] left-[3vw]"
          >
            <span className="hud-numeral display block text-[24vw] leading-[0.75] md:text-[17vw]">
              {stage.index}
            </span>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Rótulo do item ativo, acompanhando o numeral */}
      <div className="absolute bottom-[6vh] left-[3vw] max-w-[70vw] translate-y-[0.6rem]">
        <AnimatePresence mode="wait">
          {stage.label ? (
            <motion.div
              key={stage.label}
              initial={{ opacity: 0, x: -14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 14 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="pl-[26vw] md:pl-[19vw]"
            >
              {/*
                Opacidades baixas de propósito. A faixa de leitura das seções
                cobre 86% — o que passa por ela é quase nada, e é assim que tem
                que ser: dentro do painel isto é textura, não conteúdo. Nas
                faixas abertas entre as estações, sem faixa por cima, a mesma
                informação aparece inteira. O fundo respira junto com a leitura
                em vez de disputar com ela.
              */}
              <span className="mono-label block text-acid/35">{stage.label}</span>
              {stage.detail ? (
                <span className="display mt-1 block text-[clamp(1.2rem,3vw,2.2rem)] text-bone/8">
                  {stage.detail}
                </span>
              ) : null}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {/* Telemetria da cena, canto direito */}
      <div className="absolute right-[3vw] top-1/2 hidden -translate-y-1/2 text-right lg:block">
        <div className="mono-label space-y-1.5 text-bone-faint/45">
          <div>
            POS{" "}
            <span ref={positionValue} className="tabular-nums text-acid/50">
              0.00
            </span>
            <span className="text-bone-faint/30"> / {STATIONS.length}</span>
          </div>
          <div ref={distanceValue} className="tabular-nums text-bone-faint/35">
            0 u
          </div>
          <div className="flex items-center justify-end gap-2 pt-2">
            <span aria-hidden className="h-px w-8 bg-acid/25" />
            <span ref={scrollValue} className="tabular-nums">
              0%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
