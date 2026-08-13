"use client";

import { useEffect, useState } from "react";

import type { Dict } from "@/content/dictionaries";
import { STATIONS } from "@/content/journey";
import Hero from "@/components/sections/Hero";
import HeroCanvas from "@/components/webgl/HeroCanvas";
import BackdropHUD from "@/components/layout/BackdropHUD";
import JourneyScroller from "./JourneyScroller";
import JourneyStage from "./JourneyStage";
import StationContent from "./StationContent";

/**
 * Escolhe como a página se apresenta.
 *
 * `travessia` — o padrão: corredor em WebGL, palco fixo, uma estação por vez.
 * `documento` — quem pediu movimento reduzido no sistema. As mesmas estações,
 *   empilhadas em fluxo normal, sem cena e sem nada preso na tela.
 *
 * A escolha só acontece depois da montagem, e o padrão é a travessia: assim o
 * HTML servido é sempre o mesmo e não há divergência de hidratação. Quem pediu
 * movimento reduzido vê uma troca no primeiro quadro — preço aceitável para não
 * empurrar scroll sequestrado a quem tem sensibilidade vestibular.
 */
export default function Journey({ dict }: { dict: Dict }) {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(query.matches);

    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  if (reduced) return <DocumentMode dict={dict} />;

  return (
    <>
      <HeroCanvas stations={STATIONS.length} />
      <BackdropHUD />
      <JourneyStage dict={dict} />
      <JourneyScroller
        hero={<Hero hero={dict.hero} prefill={dict.contact.prefill} />}
      />

      {/*
        Cauda de rolagem depois da última estação. Fica FORA do trilho de
        propósito: o trilho é medido para converter pixels em posição de
        travessia, e incluir esta folga esticaria a janela de cada estação.
        Sem ela, o rodapé subia por cima do contato antes de dar tempo de ler
        os botões — a última estação nunca tinha uma tela só para si.
      */}
      <div aria-hidden className="pointer-events-none relative z-10 h-[55svh]" />
    </>
  );
}

/** As mesmas estações, em documento: sem cena, sem palco, sem travessia. */
function DocumentMode({ dict }: { dict: Dict }) {
  return (
    <div className="relative z-10">
      <div className="min-h-[100svh]">
        <Hero hero={dict.hero} prefill={dict.contact.prefill} />
      </div>

      {STATIONS.map((station, index) => (
        <section
          key={station.id}
          id={station.anchor}
          className="shell border-t border-line py-16"
        >
          <div className="max-w-2xl">
            <StationContent
              station={station}
              dict={dict}
              index={index}
              total={STATIONS.length}
            />
          </div>
        </section>
      ))}
    </div>
  );
}
