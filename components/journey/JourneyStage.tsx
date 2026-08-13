"use client";

import { useEffect, useRef, useState } from "react";

import type { Dict } from "@/content/dictionaries";
import { STATIONS } from "@/content/journey";
import { attachViewportSignal, viewportSignal } from "@/lib/viewport-signal";
import { setStage } from "@/lib/stage-store";
import { cn, pad2 } from "@/lib/utils";
import StationContent, { stationDetail, stationLabel } from "./StationContent";

/**
 * O palco: fica preso na tela e mostra a estação em que a travessia está.
 *
 * Todas as estações existem no DOM o tempo todo — só a ativa fica visível. Isso
 * mantém o texto disponível para indexação e evita montar/desmontar componente
 * a cada chegada. As inativas recebem `inert`, senão o teclado passeia por
 * links invisíveis e o leitor de tela anuncia conteúdo que não está na tela.
 *
 * A estação ativa vem só de `viewportSignal.journey`, ou seja, do scroll puro.
 * Nenhuma medição de layout entra na decisão — foi o laço de realimentação
 * entre altura e item ativo que tornou a versão anterior dos serviços
 * impossível de ler.
 */
export default function JourneyStage({ dict }: { dict: Dict }) {
  const [active, setActive] = useState(-1);
  const root = useRef<HTMLDivElement>(null);
  const total = STATIONS.length;

  useEffect(() => attachViewportSignal(), []);

  useEffect(() => {
    let frame = 0;

    const tick = () => {
      const journey = viewportSignal.journey;

      // Antes de 0.12 ainda estamos no hero: nenhuma estação assume a tela.
      const next =
        journey < 0.12 ? -1 : Math.min(total - 1, Math.max(0, Math.floor(journey)));

      // O React descarta a atualização quando o valor não muda, então este
      // `setState` por frame não re-renderiza nada em regime.
      setActive((previous) => (previous === next ? previous : next));

      /*
       * Saída do palco. Depois do centro da última estação a página entra na
       * cauda e o rodapé começa a subir. Sem isto os dois disputam a tela e o
       * rodapé corta os botões de contato ao meio — que é o defeito que
       * aparecia ao rolar até o fim.
       *
       * Escrito direto no DOM, e não por estado: isto muda a cada quadro.
       */
      const exit = Math.min(
        1,
        Math.max(0, (journey - (total - 0.5)) / 0.45),
      );

      if (root.current) {
        root.current.style.opacity = String(1 - exit);
        // Invisível ainda captura clique; sem isto o palco apagado roubaria os
        // links do rodapé.
        root.current.style.visibility = exit >= 0.99 ? "hidden" : "visible";
      }

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [total]);

  // Alimenta a camada de instrumento do fundo.
  useEffect(() => {
    if (active < 0) {
      setStage({ index: "00", label: "", detail: null });
      return;
    }

    const station = STATIONS[active];
    setStage({
      index: pad2(active + 1),
      label: stationLabel(station, dict),
      detail: stationDetail(station, dict),
    });
  }, [active, dict]);

  return (
    <div
      ref={root}
      data-journey-stage
      className="pointer-events-none fixed inset-0 z-[9]"
    >
      {STATIONS.map((station, index) => (
        <StationPanel key={station.id} active={index === active}>
          <StationContent station={station} dict={dict} index={index} total={total} />
        </StationPanel>
      ))}
    </div>
  );
}

function StationPanel({
  active,
  children,
}: {
  active: boolean;
  children: React.ReactNode;
}) {
  const node = useRef<HTMLDivElement>(null);

  /**
   * `inert` é definido no DOM em vez de por prop porque precisa ser removido do
   * atributo, e não recebido como `inert="false"` — que os navegadores leem
   * como presente e continuam bloqueando o foco.
   */
  useEffect(() => {
    const element = node.current;
    if (!element) return;

    if (active) element.removeAttribute("inert");
    else element.setAttribute("inert", "");
  }, [active]);

  return (
    /*
     * Cada estação é uma camada de tela cheia, centralizada por conta própria.
     * Nenhuma delas participa da altura das outras — trocar de estação não pode
     * mexer em layout nenhum, senão volta o laço entre altura e item ativo.
     */
    <div
      ref={node}
      data-active={active ? "true" : "false"}
      className={cn(
        "absolute inset-0 flex items-center transition-opacity duration-500",
        active ? "opacity-100" : "pointer-events-none opacity-0",
      )}
    >
      <div className="shell w-full">
        <div
          className={cn(
            "relative w-full max-w-2xl transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
            active ? "pointer-events-auto translate-y-0" : "translate-y-6",
          )}
        >
          <div
            aria-hidden
            className="scrim-soft pointer-events-none absolute -inset-x-10 -inset-y-12 -z-10"
          />
          {children}
        </div>
      </div>
    </div>
  );
}
