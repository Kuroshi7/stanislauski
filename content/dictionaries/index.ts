import { DEFAULT_LOCALE, LOCALES, type Locale } from "@/content/site";
import type { Dict } from "./types";
import { pt } from "./pt";
import { en } from "./en";

const dictionaries: Record<Locale, Dict> = { pt, en };

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

/** Nunca lança: idioma desconhecido cai no padrão em vez de derrubar a rota. */
export function getDictionary(locale: string): Dict {
  return dictionaries[isLocale(locale) ? locale : DEFAULT_LOCALE];
}

export type { Dict } from "./types";
