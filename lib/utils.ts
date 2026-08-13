import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** "01", "02", ... — índice de seção no rótulo monoespaçado. */
export function pad2(n: number) {
  return String(n).padStart(2, "0");
}

/**
 * Quebra um título em N linhas de comprimento parecido.
 *
 * O corte é por número de caracteres, não por número de palavras: em português
 * um título como "NÃO É O SITE QUE QUEBRA" tem seis palavras, quatro delas com
 * uma ou duas letras. Dividir por contagem de palavras produziria linhas
 * ridiculamente desiguais — e é exatamente o que o título de display expõe.
 */
export function balanceLines(text: string, lines = 2): string[] {
  const words = text.trim().split(/\s+/);
  if (lines <= 1 || words.length <= 1) return [text];

  const total = text.length;
  const target = total / lines;

  const result: string[] = [];
  let current: string[] = [];
  let length = 0;

  for (let i = 0; i < words.length; i += 1) {
    const word = words[i];
    const extended = current.length ? length + 1 + word.length : word.length;

    // Fechar aqui só vale se incluir a palavra afastasse MAIS do alvo. Um
    // greedy que fecha assim que ultrapassa o alvo produz linhas como
    // "DO PRIMEIRO" / "CONTATO AO SISTEMA DE PÉ".
    const closingIsBetter = Math.abs(target - length) <= Math.abs(target - extended);

    // E só pode fechar se ainda sobrarem palavras para todas as linhas
    // restantes — senão o último grupo sai vazio.
    const linesLeftAfterClose = lines - result.length - 1;
    const wordsLeft = words.length - i;
    const canClose = current.length > 0 && linesLeftAfterClose > 0 && wordsLeft >= linesLeftAfterClose;

    if (canClose && closingIsBetter) {
      result.push(current.join(" "));
      current = [word];
      length = word.length;
      continue;
    }

    current.push(word);
    length = extended;
  }

  if (current.length) result.push(current.join(" "));
  return result;
}
