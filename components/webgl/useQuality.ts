"use client";

import { useEffect, useState } from "react";

/**
 * `off`  — sem WebGL: preferência de movimento reduzido, contexto indisponível
 *          ou aparelho fraco demais. Entra o fallback estático.
 * `low`  — cena completa, mas com menos partículas, sem pós-processamento e
 *          DPR travado. É o caminho de celular.
 * `high` — cena cheia.
 *
 * O padrão inicial é `off`: a cena só sobe depois que o cliente confirma que
 * dá conta. Assim o primeiro paint nunca paga o custo do canvas.
 */
export type Quality = "off" | "low" | "high";

type NavigatorWithMemory = Navigator & { deviceMemory?: number };

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl2") ??
        canvas.getContext("webgl") ??
        canvas.getContext("experimental-webgl"),
    );
  } catch {
    return false;
  }
}

function detect(prefersReduced: boolean): Quality {
  if (prefersReduced) return "off";
  if (!detectWebGL()) return "off";

  const nav = navigator as NavigatorWithMemory;
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 4;
  const narrow = window.matchMedia("(max-width: 900px)").matches;
  const coarse = window.matchMedia("(pointer: coarse)").matches;

  if (cores <= 4 || memory <= 4) return "low";
  if (narrow || coarse) return "low";
  return "high";
}

export function useQuality(): Quality {
  const [quality, setQuality] = useState<Quality>("off");

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setQuality(detect(motionQuery.matches));

    apply();
    motionQuery.addEventListener("change", apply);
    return () => motionQuery.removeEventListener("change", apply);
  }, []);

  return quality;
}
