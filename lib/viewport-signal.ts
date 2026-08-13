/**
 * Sinal compartilhado de scroll/ponteiro lido de dentro do `useFrame`.
 *
 * Por que um módulo mutável e não estado do React: a cena precisa desses valores
 * a 60fps. Guardar em `useState` re-renderizaria a árvore inteira a cada frame.
 * Aqui o React nunca é notificado — só a cena lê o objeto.
 */

export type ViewportSignal = {
  /** 0 no topo, 1 quando o hero já saiu inteiro da tela. */
  heroProgress: number;
  /** 0 no topo do documento, 1 no fim. */
  pageProgress: number;
  /**
   * Posição na travessia, em unidades de estação: 0 = saindo do hero,
   * 1.5 = no meio da segunda estação. É o que move a câmera pelo corredor.
   * Fica aqui, e não em estado do React, porque a cena lê a 60fps.
   */
  journey: number;
  /** Ponteiro normalizado em -1..1, com o centro da janela em 0. */
  pointerX: number;
  pointerY: number;
};

export const viewportSignal: ViewportSignal = {
  heroProgress: 0,
  pageProgress: 0,
  journey: 0,
  pointerX: 0,
  pointerY: 0,
};

/**
 * Geometria da travessia, em pixels. Escrita pelo `JourneyScroller` quando a
 * janela muda de tamanho; lida aqui para converter scroll em posição.
 */
export const journeyLayout = { heroPx: 0, stationPx: 1, stations: 0 };

let listening = false;
let refs = 0;

function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function onScroll() {
  const viewport = window.innerHeight || 1;
  viewportSignal.heroProgress = clamp01(window.scrollY / viewport);

  // `scrollHeight - innerHeight` pode dar 0 numa página curta ou durante o
  // primeiro layout; sem a guarda isso vira divisão por zero e NaN no shader,
  // que apaga a cena inteira sem erro no console.
  const scrollable = document.documentElement.scrollHeight - viewport;
  viewportSignal.pageProgress = scrollable > 0 ? clamp01(window.scrollY / scrollable) : 0;

  const { heroPx, stationPx, stations } = journeyLayout;
  if (stations > 0 && stationPx > 0) {
    const raw = (window.scrollY - heroPx) / stationPx;
    // Durante o hero a câmera fica parada em 0 — é lá que o logotipo está.
    viewportSignal.journey = Math.max(0, Math.min(raw, stations));
  }
}

function onPointerMove(event: PointerEvent) {
  viewportSignal.pointerX = (event.clientX / window.innerWidth) * 2 - 1;
  viewportSignal.pointerY = (event.clientY / window.innerHeight) * 2 - 1;
}

/**
 * Liga os listeners uma única vez, com contagem de referências para que
 * desmontar um consumidor não derrube o sinal de outro.
 */
export function attachViewportSignal(): () => void {
  refs += 1;
  if (!listening) {
    listening = true;
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    onScroll();
  }
  return () => {
    refs -= 1;
    if (refs <= 0 && listening) {
      listening = false;
      refs = 0;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
    }
  };
}
