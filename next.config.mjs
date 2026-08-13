/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // three.js e o ecossistema R3F são ESM pesados; o transpile evita
  // surpresas de interop quando o Next faz o bundle do server.
  transpilePackages: ["three"],
  images: {
    formats: ["image/avif", "image/webp"],
  },
  /**
   * Hosts autorizados a puxar os recursos de DESENVOLVIMENTO do Next.
   *
   * Sem isto, abrir o dev server por um túnel (ngrok, Cloudflare) devolve 403
   * nos chunks e no `/_next/hmr`: o HTML chega, o JavaScript não, a hidratação
   * nunca acontece — e como os blocos nascem em `opacity: 0`, o visitante vê
   * uma página preta e vazia. É bloqueio de segurança do Next, e vale só em
   * desenvolvimento; o build de produção ignora esta lista.
   *
   * O domínio do túnel gratuito muda a cada vez que sobe, por isso o curinga.
   */
  allowedDevOrigins: [
    "*.ngrok-free.app",
    "*.ngrok.app",
    "*.ngrok.io",
    "*.trycloudflare.com",
    "*.loca.lt",
    // Faixa da rede local, para testar no celular pelo IP da máquina.
    "192.168.1.12",
  ],
};

export default nextConfig;
