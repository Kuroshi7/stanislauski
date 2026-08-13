import type { Metadata } from "next";
import {
  IBM_Plex_Mono,
  IBM_Plex_Sans,
  IBM_Plex_Sans_Condensed,
} from "next/font/google";

import "../globals.css";

import Nav from "@/components/layout/Nav";
import Footer from "@/components/layout/Footer";
import JsFlag from "@/components/layout/JsFlag";
import SmoothScroll from "@/components/layout/SmoothScroll";
import { getDictionary } from "@/content/dictionaries";
import { DEFAULT_LOCALE, LOCALES, site, type Locale } from "@/content/site";

/**
 * Pareamento tipográfico: uma família só, três cortes.
 * Condensed carrega os títulos, Sans o texto corrido, Mono a telemetria.
 * A IBM Plex vem do desenho de sinalização técnica — combina com a marca e,
 * principalmente, não é a fonte padrão que todo site gerado usa.
 */
const sans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans-plex",
  display: "swap",
});

const condensed = IBM_Plex_Sans_Condensed({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-cond",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono-plex",
  display: "swap",
});

/** Só existem duas rotas; qualquer outro idioma na URL vira 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const dict = getDictionary(lang);

  return {
    metadataBase: new URL(site.url),
    title: dict.meta.title,
    description: dict.meta.description,
    alternates: {
      canonical: `/${lang}`,
      languages: {
        "pt-BR": "/pt",
        en: "/en",
        "x-default": `/${DEFAULT_LOCALE}`,
      },
    },
    openGraph: {
      type: "website",
      title: dict.meta.title,
      description: dict.meta.description,
      url: `/${lang}`,
      siteName: site.brand,
      locale: lang === "pt" ? "pt_BR" : "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title: dict.meta.title,
      description: dict.meta.description,
    },
    icons: { icon: "/favicon.png" },
  };
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const dict = getDictionary(lang);
  const locale = lang as Locale;

  return (
    <html
      lang={dict.htmlLang}
      className={`${sans.variable} ${condensed.variable} ${mono.variable}`}
      // O script no topo do body acrescenta `js` a esta classe antes da
      // hidratação. Sem isto o React acusa divergência entre servidor e
      // cliente — que aqui é intencional, e é justamente o ponto.
      suppressHydrationWarning
    >
      <body className="grain antialiased">
        {/*
          Marca que o JavaScript chegou (classe `js` no <html>) — na carga do
          documento via HTML inserido pelo servidor, e de novo a cada troca de
          rota. O porquê de cada mecanismo está documentado no próprio JsFlag.
        */}
        <JsFlag />

        <a
          href="#conteudo"
          className="mono-label sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:bg-acid focus:px-4 focus:py-3 focus:text-ink"
        >
          {dict.nav.items[0].label}
        </a>

        <SmoothScroll />
        <Nav locale={locale} nav={dict.nav} prefill={dict.contact.prefill} />
        {children}
        <Footer footer={dict.footer} />
      </body>
    </html>
  );
}
