"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { STATIONS, STATION_VH } from "@/content/journey";
import { journeyLayout } from "@/lib/viewport-signal";

/**
 * O trilho: um elemento alto e vazio que existe só para dar distância de
 * rolagem à travessia. O conteúdo do hero vive no primeiro viewport dele; o
 * resto é espaço, porque quem desenha é o palco fixo.
 *
 * A altura sai de `svh`, não de `vh`: em celular a barra do navegador entra e
 * sai, `vh` muda de valor junto e a travessia inteira ganharia e perderia
 * comprimento durante a rolagem.
 *
 * As medidas reais vão para `journeyLayout` depois da montagem — é assim que o
 * sinal de scroll converte pixels em posição de travessia sem precisar supor
 * quanto vale um `svh` neste aparelho.
 */
export default function JourneyScroller({ hero }: { hero: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const heroSlot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const measure = () => {
      const trackNode = track.current;
      const heroNode = heroSlot.current;
      if (!trackNode || !heroNode) return;

      const heroPx = heroNode.offsetHeight;
      const stationsPx = trackNode.offsetHeight - heroPx;

      journeyLayout.heroPx = heroPx;
      journeyLayout.stations = STATIONS.length;
      journeyLayout.stationPx = Math.max(1, stationsPx / STATIONS.length);
    };

    measure();

    // ResizeObserver e não só `resize`: em celular a altura útil muda quando a
    // barra do navegador recolhe, sem disparar `resize` em todo navegador.
    const observer = new ResizeObserver(measure);
    if (track.current) observer.observe(track.current);
    window.addEventListener("resize", measure);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    /*
     * `pointer-events-none` no trilho é obrigatório, não cosmético.
     *
     * O trilho é um elemento alto e transparente, mas transparente não quer
     * dizer atravessável: ele fica sobre o palco fixo e engolia todo clique —
     * os links "visitar" das estações não respondiam. Os eventos são devolvidos
     * pontualmente a quem precisa deles, que aqui é só o hero.
     */
    <div
      ref={track}
      data-journey-track
      className="pointer-events-none relative z-10"
      style={{ height: `calc(100svh + ${STATIONS.length * STATION_VH}svh)` }}
    >
      <div ref={heroSlot} className="pointer-events-auto h-[100svh]">
        {hero}
      </div>

      {/* Âncoras do menu: pousam no início da região correspondente. */}
      {STATIONS.map((station, index) =>
        station.anchor ? (
          <span
            key={station.anchor}
            id={station.anchor}
            aria-hidden
            className="absolute left-0 block h-px w-px"
            style={{ top: `calc(100svh + ${index * STATION_VH}svh)` }}
          />
        ) : null,
      )}
    </div>
  );
}
