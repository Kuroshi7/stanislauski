"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Canvas } from "@react-three/fiber";

import { attachViewportSignal } from "@/lib/viewport-signal";
import { useQuality } from "./useQuality";

/**
 * A cena inteira entra por import dinâmico: three + postprocessing somam alguns
 * megabytes e não podem estar no bundle inicial de quem vai ver o fallback.
 */
const Scene = dynamic(() => import("./Scene"), { ssr: false });

/**
 * Fallback estático — o que aparece com movimento reduzido, sem WebGL ou antes
 * do chunk da cena chegar. Mostra a marca em HTML: sem animação o site continua
 * tendo centro visual e identidade, que é o que importa aqui.
 */
function StaticBrand() {
  return (
    <div className="absolute inset-0 flex items-start justify-center overflow-hidden">
      <div className="mesh mesh-fade absolute inset-0 opacity-50" />
      <div
        aria-hidden
        className="absolute top-[22vh] h-[38rem] w-[38rem] max-w-[120vw] rounded-full opacity-30 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(164,198,57,0.28) 0%, rgba(164,198,57,0.05) 48%, transparent 72%)",
        }}
      />
      <Image
        src="/stanislauski.png"
        alt=""
        width={1575}
        height={999}
        priority
        className="relative mt-[26vh] w-[min(78vw,44rem)] opacity-80"
      />
    </div>
  );
}

export default function HeroCanvas({ stations }: { stations: number }) {
  const quality = useQuality();
  const [running, setRunning] = useState(true);
  const [canvasReady, setCanvasReady] = useState(false);

  useEffect(() => attachViewportSignal(), []);

  /**
   * Aba em segundo plano não desenha. O navegador já estrangula o rAF, mas
   * continua entregando alguns frames — e 60 mil partículas por frame em uma
   * aba que ninguém está olhando é bateria jogada fora.
   */
  useEffect(() => {
    const onVisibility = () => setRunning(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
      {quality === "off" ? (
        <StaticBrand />
      ) : (
        <>
          {/*
            Cobre só o intervalo até o chunk da cena carregar. Precisa sumir
            quando o renderizador nasce: o logotipo em HTML e o logotipo em
            WebGL têm tamanhos e posições diferentes, e manter os dois na tela
            deixa um fantasma deslocado por cima do de verdade — o que aparecia
            no celular, onde a marca 3D encolhe para caber e o HTML não.
          */}
          <div
            className={`absolute inset-0 transition-opacity duration-700 ${
              canvasReady ? "opacity-0" : "opacity-30"
            }`}
          >
            <StaticBrand />
          </div>
          <Canvas
            onCreated={() => setCanvasReady(true)}
            className="absolute inset-0"
            frameloop={running ? "always" : "never"}
            dpr={quality === "high" ? [1, 2] : [1, 1.4]}
            gl={{
              antialias: false,
              alpha: true,
              powerPreference: "high-performance",
            }}
            // `far` cobre pouco mais de quatro estações à frente; o corredor
            // continua além disso, mas o desvanecimento no shader já apagou o
            // que está lá antes de o plano de corte importar.
            camera={{ position: [0, 0, 7], fov: 46, near: 0.1, far: 130 }}
          >
            <Scene quality={quality} stations={stations} />
          </Canvas>
        </>
      )}
    </div>
  );
}
