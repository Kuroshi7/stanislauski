/**
 * A demo do pipeline: um evento com identidade atravessando os estágios
 * recebido → fila → idempotência → processado, com a chance de cair na
 * dead-letter e ser reprocessado.
 *
 * Tudo simulação client-side — o site continua estático. O que este módulo
 * NÃO sabe é como o evento é desenhado: ele publica dois tipos de saída,
 * seguindo a divisão que o resto do site já usa:
 *
 *   - `pipelineSignal` — valores contínuos (posição no trilho, flashes),
 *     mutados a cada frame e lidos pela cena dentro do `useFrame`. O React
 *     nunca é notificado, como em `viewport-signal.ts`.
 *   - loja externa de linhas de log — atualizações raras e discretas, que o
 *     painel assina via `useSyncExternalStore`, como em `stage-store.ts`.
 *
 * É essa divisão que faz a demo funcionar também no modo documento: sem cena
 * ninguém lê o sinal, mas o log continua contando a mesma história.
 */

/** Posição (0..1 do trilho) de cada portão: recebido, fila, dedup, processado. */
export const GATE_T = [0.16, 0.42, 0.68, 0.9] as const;

/** Onde o desvio para a dead-letter acontece — pouco antes do último portão. */
export const DETOUR_T = 0.8;

export type PipelineSignal = {
  /** 0..1 — visibilidade do pulso protagonista. */
  active: number;
  /** 0..1 ao longo do trilho. */
  t: number;
  /** 0..1 — quanto o pulso está desviado para o ramal da dead-letter. */
  detour: number;
  /** 0 = saudável (ácido), 1 = falhando (âmbar). */
  heat: number;
  /** Flash de chegada em cada portão, decaindo até 0. */
  gates: [number, number, number, number];
  /** Flash do nó da dead-letter. */
  deadNode: number;
};

export const pipelineSignal: PipelineSignal = {
  active: 0,
  t: 0,
  detour: 0,
  heat: 0,
  gates: [0, 0, 0, 0],
  deadNode: 0,
};

export type PipelineTone = "dim" | "ok" | "warn" | "fail";

export type PipelineLogLine = {
  key: number;
  /** Identidade do evento — é o que transforma o pulso anônimo em protagonista. */
  id: string;
  text: string;
  /** Latência real do trecho, medida do relógio da própria simulação. */
  ms: string;
  tone: PipelineTone;
};

export type PipelineState = {
  phase: "idle" | "flight";
  lines: PipelineLogLine[];
  /** Corridas concluídas — decide o roteiro (a 2ª sempre falha, ver abaixo). */
  runs: number;
};

/** Textos das linhas de log — vêm do dicionário, a máquina não fala idioma. */
export type PipelineMessages = {
  received: string;
  queued: string;
  dedup: string;
  processed: string;
  failed: string;
  deadletter: string;
  retrying: string;
  processedRetry: string;
};

const MAX_LINES = 5;

const INITIAL: PipelineState = { phase: "idle", lines: [], runs: 0 };

let state: PipelineState = INITIAL;
const listeners = new Set<() => void>();

function publish(next: Partial<PipelineState>) {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}

export function subscribePipeline(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getPipelineState() {
  return state;
}

/** Mesma referência sempre — ver a nota em `stage-store.ts`. */
export function getServerPipelineState() {
  return INITIAL;
}

let lineKey = 0;

function pushLine(id: string, text: string, ms: number, tone: PipelineTone) {
  const line: PipelineLogLine = {
    key: (lineKey += 1),
    id,
    text,
    ms: ms > 0 ? `+${Math.round(ms)}ms` : "",
    tone,
  };
  publish({ lines: [...state.lines, line].slice(-MAX_LINES) });
}

/* ----------------------------------------------------------------------------
 * O roteiro de um voo.
 *
 * Cada passo é um tween de duração fixa sobre os campos do sinal, com um
 * callback na chegada — é lá que portões acendem e linhas de log nascem.
 * A latência impressa no log é o `dur` real do passo: o número que o visitante
 * lê é o tempo que ele acabou de assistir, não um figurante.
 * ------------------------------------------------------------------------- */

type Step = {
  dur: number;
  t?: [number, number];
  detour?: [number, number];
  active?: [number, number];
  heat?: [number, number];
  done?: (elapsed: number) => void;
};

function jitter(base: number, spread: number) {
  return base + Math.random() * spread;
}

function eventId() {
  const hex = Math.floor(Math.random() * 0xffff)
    .toString(16)
    .padStart(4, "0");
  return `evt_${hex}`;
}

function buildPlan(id: string, fail: boolean, msg: PipelineMessages): Step[] {
  const flash = (gate: number) => {
    pipelineSignal.gates[gate] = 1;
  };

  const approach: Step[] = [
    { dur: jitter(420, 160), t: [0, GATE_T[0]], active: [0, 1] },
    {
      dur: jitter(520, 220),
      t: [GATE_T[0], GATE_T[1]],
      done: (ms) => {
        flash(0);
        pushLine(id, msg.received, ms, "dim");
      },
    },
    {
      dur: jitter(520, 220),
      t: [GATE_T[1], GATE_T[2]],
      done: (ms) => {
        flash(1);
        pushLine(id, msg.queued, ms, "dim");
      },
    },
    {
      dur: jitter(560, 240),
      t: [GATE_T[2], fail ? DETOUR_T : GATE_T[3]],
      done: (ms) => {
        flash(2);
        pushLine(id, msg.dedup, ms, "ok");
      },
    },
  ];

  if (!fail) {
    return [
      ...approach,
      {
        dur: jitter(340, 120),
        t: [GATE_T[3], GATE_T[3]],
        done: (ms) => {
          flash(3);
          pushLine(id, msg.processed, ms, "ok");
        },
      },
      { dur: 700, t: [GATE_T[3], 1], active: [1, 0] },
    ];
  }

  return [
    ...approach,
    // A falha: o pulso esquenta, anuncia o erro…
    {
      dur: jitter(360, 140),
      t: [DETOUR_T, DETOUR_T],
      heat: [0, 1],
      done: (ms) => {
        flash(3);
        pushLine(id, msg.failed, ms, "fail");
      },
    },
    // …desvia para o ramal…
    {
      dur: 460,
      detour: [0, 1],
      done: () => {
        pipelineSignal.deadNode = 1;
        pushLine(id, msg.deadletter, 0, "warn");
      },
    },
    // …espera na dead-letter…
    {
      dur: 1050,
      done: () => {
        pushLine(id, msg.retrying, 0, "warn");
      },
    },
    // …volta ao trilho já esfriando…
    { dur: 460, detour: [1, 0], heat: [1, 0.25] },
    // …e passa no portão na segunda tentativa.
    {
      dur: jitter(480, 160),
      t: [DETOUR_T, GATE_T[3]],
      heat: [0.25, 0],
      done: (ms) => {
        flash(3);
        pushLine(id, msg.processedRetry, ms, "ok");
      },
    },
    { dur: 700, t: [GATE_T[3], 1], active: [1, 0] },
  ];
}

/* ----------------------------------------------------------------------------
 * O laço. Um rAF próprio, ligado só quando há o que animar: voo em andamento
 * ou flash ainda decaindo. Fora disso a demo não custa um frame de ninguém.
 * ------------------------------------------------------------------------- */

let plan: Step[] = [];
let stepIndex = 0;
let stepStart = 0;
let lastNow = 0;
let frame = 0;
let running = false;

function decayed() {
  return (
    pipelineSignal.gates.every((value) => value < 0.005) &&
    pipelineSignal.deadNode < 0.005
  );
}

function tick(now: number) {
  // Clampado como nos `useFrame` da cena: uma aba que voltou do limbo entrega
  // um delta gigante, e o flash sumiria num único frame.
  const dt = Math.min((now - lastNow) / 1000, 0.05);
  lastNow = now;

  // Flashes decaem sempre, voando ou não — proporcional ao tempo, não ao
  // frame, senão a 144Hz o brilho dura metade do que dura a 60Hz.
  for (let i = 0; i < pipelineSignal.gates.length; i += 1) {
    pipelineSignal.gates[i] = Math.max(0, pipelineSignal.gates[i] - dt * 1.7);
  }
  pipelineSignal.deadNode = Math.max(0, pipelineSignal.deadNode - dt * 0.85);

  if (stepIndex < plan.length) {
    const step = plan[stepIndex];
    const raw = (now - stepStart) / step.dur;
    const p = raw < 0 ? 0 : raw > 1 ? 1 : raw;

    if (step.t) pipelineSignal.t = step.t[0] + (step.t[1] - step.t[0]) * p;
    if (step.active)
      pipelineSignal.active =
        step.active[0] + (step.active[1] - step.active[0]) * p;
    if (step.heat)
      pipelineSignal.heat = step.heat[0] + (step.heat[1] - step.heat[0]) * p;
    if (step.detour) {
      // Meia-cosseno: o desvio lateral com velocidade constante parece um
      // teleporte; com as pontas amaciadas parece uma manobra.
      const eased = (1 - Math.cos(Math.PI * p)) / 2;
      pipelineSignal.detour =
        step.detour[0] + (step.detour[1] - step.detour[0]) * eased;
    }

    if (raw >= 1) {
      step.done?.(now - stepStart);
      stepIndex += 1;
      stepStart = now;

      if (stepIndex >= plan.length) {
        pipelineSignal.active = 0;
        publish({ phase: "idle", runs: state.runs + 1 });
      }
    }
  }

  if (stepIndex < plan.length || !decayed()) {
    frame = requestAnimationFrame(tick);
  } else {
    running = false;
  }
}

/**
 * Injeta um evento. Um por vez — apertar com um em voo não faz nada: o botão
 * do painel já fica desabilitado, isto é só a trava de quem chamar direto.
 *
 * O roteiro: a primeira corrida sempre passa limpa (o visitante entende o
 * caminho feliz), a segunda sempre cai na dead-letter (é o momento que vende —
 * quem clicou de novo merece ver), depois a falha vira sorteio.
 */
export function injectPipelineEvent(msg: PipelineMessages) {
  if (state.phase === "flight") return;

  const fail = state.runs === 1 ? true : state.runs === 0 ? false : Math.random() < 0.4;

  pipelineSignal.t = 0;
  pipelineSignal.detour = 0;
  pipelineSignal.heat = 0;

  plan = buildPlan(eventId(), fail, msg);
  stepIndex = 0;
  stepStart = performance.now();
  publish({ phase: "flight" });

  if (!running) {
    running = true;
    lastNow = performance.now();
    frame = requestAnimationFrame(tick);
  }
}

/** Para tudo — usado só se o painel desmontar no meio de um voo. */
export function resetPipelineDemo() {
  cancelAnimationFrame(frame);
  running = false;
  plan = [];
  stepIndex = 0;
  pipelineSignal.active = 0;
  pipelineSignal.t = 0;
  pipelineSignal.detour = 0;
  pipelineSignal.heat = 0;
  pipelineSignal.gates = [0, 0, 0, 0];
  pipelineSignal.deadNode = 0;
  if (state.phase !== "idle") publish({ phase: "idle" });
}
