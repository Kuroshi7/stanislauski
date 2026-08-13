"use client";

import { useLayoutEffect } from "react";
import { useServerInsertedHTML } from "next/navigation";

/**
 * Marca `html.js` — o gatilho da rede de segurança em `globals.css`: sem a
 * classe, a página se apresenta como documento estático (blocos animados
 * nascem em `opacity: 0` e a travessia depende de JS).
 *
 * Dois momentos, dois mecanismos:
 *
 * 1. Carga do documento: o script inline vai pelo `useServerInsertedHTML`,
 *    injetado no stream do servidor ANTES do conteúdo — executa antes da
 *    primeira pintura, como um script de tema. Fica fora da árvore do React,
 *    de propósito: um `<script>` renderizado no JSX dispararia o aviso
 *    "Encountered a script tag" a cada troca de idioma, porque scripts nunca
 *    re-executam em render de cliente.
 *
 * 2. Troca de rota (/pt ↔ /en): o segmento `[lang]` é o root layout e remonta
 *    inteiro — o React reescreve o `className` do `<html>` com o valor do
 *    servidor, apagando a classe. O `useLayoutEffect` abaixo a reafirma após
 *    cada commit, antes da pintura. `classList.add` é idempotente — barato o
 *    bastante para não merecer guarda.
 */
export default function JsFlag() {
  useServerInsertedHTML(() => (
    <script
      dangerouslySetInnerHTML={{
        __html: `document.documentElement.classList.add('js')`,
      }}
    />
  ));

  useLayoutEffect(() => {
    document.documentElement.classList.add("js");
  });

  return null;
}
