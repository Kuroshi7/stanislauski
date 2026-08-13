"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";

type Props = {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** Deslocamento inicial em pixels. Negativo sobe. */
  y?: number;
};

/**
 * Revelação ao entrar na viewport. `once` é proposital: elemento que reanima
 * toda vez que o visitante rola de volta cansa e denuncia efeito por efeito.
 */
export default function Reveal({ children, className, delay = 0, y = 26 }: Props) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Linha de título que sobe por trás de uma máscara. Usado no hero e nos
 * cabeçalhos de seção — o corte reto no topo é parte da identidade.
 *
 * O gatilho de viewport fica no INVÓLUCRO, nunca no texto que se move. O
 * IntersectionObserver recorta a área observada pelo `overflow: hidden` dos
 * ancestrais: com o texto deslocado 108% para baixo, ele fica inteiramente
 * fora do invólucro, a interseção dá zero e `whileInView` nunca dispara — o
 * título fica invisível para sempre. Observando o invólucro, que não se move,
 * o impasse não existe.
 */
export function RevealLine({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.span
      className="line-clip block"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-60px" }}
    >
      <motion.span
        className={className}
        style={{ display: "block" }}
        // 135% e não 108%: `.line-clip` acrescenta folga em cima e embaixo para
        // não decepar acentos, e a caixa de recorte ficou mais alta que o texto.
        // Com o valor antigo, uma tira da linha ficava aparecendo por baixo.
        variants={{ hidden: { y: "135%" }, visible: { y: "0%" } }}
        transition={{ duration: 0.95, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.span>
    </motion.span>
  );
}
