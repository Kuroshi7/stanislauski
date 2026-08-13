"use client";

import { useEffect } from "react";
import Lenis from "lenis";

/**
 * Scroll suave. Duas ressalvas deliberadas:
 *
 * 1. Desliga inteiro sob `prefers-reduced-motion` — scroll sequestrado é um dos
 *    gatilhos mais comuns de enjoo em quem tem sensibilidade vestibular.
 * 2. Desliga em ponteiro grosso (touch): o scroll nativo do celular já tem
 *    inércia própria, e sobrepor a nossa deixa a rolagem "escorregadia".
 */
export default function SmoothScroll() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (reduced || coarse) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      wheelMultiplier: 1,
    });

    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);

    // Âncoras internas passam pelo Lenis para não brigar com o loop.
    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement | null)?.closest?.(
        'a[href^="#"]',
      ) as HTMLAnchorElement | null;
      if (!anchor) return;

      const id = anchor.getAttribute("href");
      if (!id || id === "#") return;

      const target = document.querySelector(id);
      if (!target) return;

      event.preventDefault();
      lenis.scrollTo(target as HTMLElement, { offset: -72 });
    };

    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, []);

  return null;
}
