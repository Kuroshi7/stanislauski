"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";

import { site, whatsappLink, type Locale } from "@/content/site";
import type { Dict } from "@/content/dictionaries";
import { cn } from "@/lib/utils";

type Props = {
  locale: Locale;
  nav: Dict["nav"];
  prefill: string;
};

export default function Nav({ locale, nav, prefill }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Com o menu aberto, travar o body evita o scroll "fantasma" por trás.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /** Troca de idioma mantendo a seção em que a pessoa estava. */
  const languages = [
    { code: "pt" as const, flag: "🇧🇷", label: "Português" },
    { code: "en" as const, flag: "🇺🇸", label: "English" },
  ];

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-colors duration-500",
          scrolled
            ? "border-b border-line bg-ink/85 backdrop-blur-md"
            : "border-b border-transparent",
        )}
      >
        <div className="shell flex h-16 items-center justify-between gap-6 md:h-[4.5rem]">
          <Link
            href={`/${locale}`}
            className="group flex items-baseline gap-2"
            aria-label={site.brand}
          >
            <span className="display text-lg leading-none tracking-[0.14em] text-bone transition-colors group-hover:text-acid md:text-xl">
              {site.brand}
            </span>
            <span className="hidden h-1.5 w-1.5 shrink-0 translate-y-[-0.15rem] bg-acid sm:block" />
          </Link>

          <nav className="hidden items-center gap-8 lg:flex">
            {nav.items.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="mono-label link-wipe text-bone-dim transition-colors hover:text-bone"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-1 border border-line px-1.5 py-1 sm:flex" aria-label="Idioma">
              {languages.map((language) => (
                <Link
                  key={language.code}
                  href={`/${language.code}`}
                  hrefLang={language.code}
                  aria-label={language.label}
                  aria-current={locale === language.code ? "page" : undefined}
                  title={language.label}
                  className={cn(
                    "flex h-7 w-8 items-center justify-center text-base grayscale transition-all hover:grayscale-0",
                    locale === language.code
                      ? "bg-acid/15 grayscale-0"
                      : "opacity-55 hover:opacity-100",
                  )}
                >
                  <span aria-hidden>{language.flag}</span>
                </Link>
              ))}
            </div>

            <a
              href={whatsappLink(prefill)}
              target="_blank"
              rel="noopener noreferrer"
              className="mono-label notch-sm hidden bg-acid px-4 py-2.5 text-ink transition-colors hover:bg-acid-hi md:block"
            >
              {nav.cta}
            </a>

            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="mono-label border border-line px-3 py-2 text-bone lg:hidden"
              aria-expanded={open}
              aria-controls="menu-mobile"
            >
              {open ? nav.close : nav.menu}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="menu-mobile"
            className="fixed inset-0 z-40 bg-ink lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="mesh mesh-fade absolute inset-0 opacity-60" />
            <div className="shell relative flex h-full flex-col justify-center gap-2">
              {nav.items.map((item, index) => (
                <motion.a
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="display border-b border-line py-5 text-[clamp(2rem,11vw,3.5rem)] text-bone"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 * index, duration: 0.5 }}
                >
                  {item.label}
                </motion.a>
              ))}

              <div className="mt-8 flex items-center gap-3">
                <a
                  href={whatsappLink(prefill)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mono-label notch-sm bg-acid px-5 py-3.5 text-ink"
                >
                  {nav.cta}
                </a>
                <div className="flex items-center gap-1 border border-line p-1.5" aria-label="Idioma">
                  {languages.map((language) => (
                    <Link
                      key={language.code}
                      href={`/${language.code}`}
                      onClick={() => setOpen(false)}
                      hrefLang={language.code}
                      aria-label={language.label}
                      aria-current={locale === language.code ? "page" : undefined}
                      title={language.label}
                      className={cn(
                        "flex h-10 w-11 items-center justify-center text-xl grayscale transition-all hover:grayscale-0",
                        locale === language.code
                          ? "bg-acid/15 grayscale-0"
                          : "opacity-55 hover:opacity-100",
                      )}
                    >
                      <span aria-hidden>{language.flag}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
