/**
 * Qual "estação" da página está sendo lida agora.
 *
 * A camada de instrumento do fundo precisa saber disso, e quem sabe são as
 * seções — que estão espalhadas pela árvore e, várias delas, do lado servidor.
 * Passar por props exigiria transformar a página inteira em componente cliente.
 *
 * Uma loja externa mínima resolve: quem reporta chama `setStage`, quem desenha
 * assina com `useSyncExternalStore`. As atualizações são raras (só quando o
 * visitante passa de uma seção ou de um item para outro), então o custo de
 * re-render é irrelevante — ao contrário do sinal de scroll, que roda a 60fps
 * e por isso continua em `viewport-signal.ts`, sem notificar o React.
 */

export type Stage = {
  index: string;
  label: string;
  /** Linha secundária: métrica do caso ativo, quando houver. */
  detail: string | null;
};

const INITIAL: Stage = { index: "00", label: "", detail: null };

let current: Stage = INITIAL;
const listeners = new Set<() => void>();

export function setStage(next: Stage) {
  if (
    current.index === next.index &&
    current.label === next.label &&
    current.detail === next.detail
  ) {
    return;
  }

  current = next;
  listeners.forEach((listener) => listener());
}

export function subscribeStage(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getStage() {
  return current;
}

/**
 * O snapshot do servidor precisa ser SEMPRE a mesma referência, senão o React
 * entra em loop de render acusando mudança a cada chamada.
 */
export function getServerStage() {
  return INITIAL;
}
