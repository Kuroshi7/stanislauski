import Image from "next/image";

import type { Dict } from "@/content/dictionaries";
import { site } from "@/content/site";

export default function Footer({ footer }: { footer: Dict["footer"] }) {
  const year = new Date().getFullYear();

  return (
    /* z-20: o rodapé precisa passar POR CIMA do palco fixo das estações, que
       fica em z-9 e continua na tela até o fim do trilho de rolagem. */
    <footer className="relative z-20 overflow-hidden border-t border-line bg-ink">
      <div className="shell relative z-10 grid gap-10 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-5">
          <p className="display text-2xl tracking-[0.14em] text-bone">{site.brand}</p>
          <p className="mt-4 max-w-xs leading-relaxed text-bone-dim">{footer.tagline}</p>
          <p className="mono-label mt-6 text-bone-faint">
            {site.operator} · {site.base}
          </p>
        </div>

        <nav className="md:col-span-3 md:col-start-7">
          <ul className="grid gap-3">
            <li>
              <a
                href={site.portfolio}
                target="_blank"
                rel="noopener noreferrer"
                className="mono-label link-wipe text-bone-dim hover:text-acid"
              >
                {footer.portfolio} ↗
              </a>
            </li>
            <li>
              <a
                href={site.github}
                target="_blank"
                rel="noopener noreferrer"
                className="mono-label link-wipe text-bone-dim hover:text-acid"
              >
                {footer.github} ↗
              </a>
            </li>
            <li>
              <a
                href={site.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="mono-label link-wipe text-bone-dim hover:text-acid"
              >
                {footer.linkedin} ↗
              </a>
            </li>
            <li>
              <a
                href={site.partner.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mono-label link-wipe text-bone-dim hover:text-acid"
              >
                {footer.partner}: {site.partner.name} ↗
              </a>
            </li>
          </ul>
        </nav>

        <div className="md:col-span-3 md:col-start-10">
          <ul className="grid gap-3">
            <li>
              <a
                href={`mailto:${site.email}`}
                className="mono-label link-wipe text-bone-dim hover:text-acid"
              >
                {site.email}
              </a>
            </li>
            <li>
              <a
                href={`https://wa.me/${site.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mono-label link-wipe text-bone-dim hover:text-acid"
              >
                {site.whatsappDisplay}
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Marca d'água: o logotipo sangra pelo rodapé e é cortado pela borda. */}
      <div className="pointer-events-none relative h-28 select-none overflow-hidden md:h-40">
        <Image
          src="/stanislauski.png"
          alt=""
          width={1575}
          height={999}
          className="absolute left-1/2 top-0 w-[min(120vw,1400px)] -translate-x-1/2 opacity-[0.07]"
        />
      </div>

      <div className="shell flex flex-wrap items-center justify-between gap-3 border-t border-line py-6">
        <p className="mono-label text-bone-faint">
          © {year} {site.brand} · {footer.rights}
        </p>
        <a href="#conteudo" className="mono-label link-wipe text-bone-faint hover:text-acid">
          ↑ {footer.backToTop}
        </a>
      </div>
    </footer>
  );
}
