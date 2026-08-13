"use client";

import { Suspense, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";

import Corridor from "./Corridor";
import EventRail from "./EventRail";
import LogoPlane from "./LogoPlane";
import { cameraZ } from "./journey";
import type { Quality } from "./useQuality";
import { viewportSignal } from "@/lib/viewport-signal";

/**
 * A câmera desce o corredor. É o único objeto que se move — o corredor e as
 * estações têm posição fixa no mundo, então "chegar" em uma estação é chegar
 * mesmo, e não uma coincidência de animação.
 */
function Flight({ journeyRef }: { journeyRef: { current: number } }) {
  const target = useMemo(() => new THREE.Vector3(), []);
  const time = useRef(0);

  useFrame((state, delta) => {
    const step = Math.min(delta, 0.05);
    time.current += step;

    // Amortece a POSIÇÃO na travessia, não o Z: assim a suavização é medida em
    // estações e continua igual se o espaçamento do corredor mudar.
    journeyRef.current +=
      (viewportSignal.journey - journeyRef.current) * Math.min(1, step * 3.4);

    const camera = state.camera;
    const factor = 1 - Math.pow(0.0015, step);

    // Deriva lenta somada à paralaxe: sem ela o voo em linha reta fica com
    // cara de trilho, não de navegação.
    const driftX = Math.sin(time.current * 0.21) * 0.55;
    const driftY = Math.cos(time.current * 0.17) * 0.4;

    camera.position.x +=
      (driftX + viewportSignal.pointerX * 1.5 - camera.position.x) * factor;
    camera.position.y +=
      (driftY - viewportSignal.pointerY * 1.1 - camera.position.y) * factor;
    camera.position.z = cameraZ(journeyRef.current);

    // Olha corredor adentro, com o ponteiro puxando de leve a direção.
    target.set(
      viewportSignal.pointerX * 2.2,
      -viewportSignal.pointerY * 1.6,
      camera.position.z - 24,
    );
    camera.lookAt(target);

    // Rolagem sutil do horizonte — o corpo lê isso como deslocamento.
    camera.rotation.z = Math.sin(time.current * 0.13) * 0.022;
  });

  return null;
}

export default function Scene({
  quality,
  stations,
}: {
  quality: Quality;
  stations: number;
}) {
  const high = quality === "high";
  const journeyRef = useRef(0);

  return (
    <>
      <Flight journeyRef={journeyRef} />
      <Corridor stations={stations} dense={high} />

      {/* O trilho da demo de pipeline: barato o bastante para os dois tiers —
          uma linha, quatro portões e um ponto. */}
      <EventRail />

      {/* A textura do logotipo carrega de forma assíncrona; sem o limite de
          suspense, o R3F derruba a árvore inteira enquanto ela não chega. */}
      <Suspense fallback={null}>
        <LogoPlane stations={stations} />
      </Suspense>

      {/* O pós-processamento é o que custa caro em GPU integrada: só no alto. */}
      {high ? (
        <EffectComposer multisampling={0}>
          {/* Limiar alto e intensidade baixa: o bloom deve pegar só as cristas
              do logotipo e os pulsos. Com limiar baixo ele amplifica o corredor
              inteiro e o preto some da tela. */}
          <Bloom
            intensity={0.6}
            luminanceThreshold={0.38}
            luminanceSmoothing={0.3}
            mipmapBlur
          />
          {/*
            Sem aberração cromática. Ela funcionava sobre partículas redondas,
            mas o corredor é feito de linhas de um pixel: separar os canais RGB
            transforma cada traço verde num par vermelho/ciano e a tela inteira
            fica com franjas coloridas que não existem na cena.
          */}
          <Vignette offset={0.18} darkness={1.0} />
        </EffectComposer>
      ) : null}
    </>
  );
}
