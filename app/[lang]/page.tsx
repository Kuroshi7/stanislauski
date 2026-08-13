import Journey from "@/components/journey/Journey";
import { getDictionary } from "@/content/dictionaries";

/**
 * A página é uma travessia: a rolagem move a câmera por um corredor de placa de
 * circuito e a informação de cada estação aparece na chegada. Toda a montagem
 * vive em `Journey`, que também escolhe o modo documento para quem pediu
 * movimento reduzido.
 */
export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const dict = getDictionary(lang);

  return (
    <main id="conteudo">
      <Journey dict={dict} />
    </main>
  );
}
