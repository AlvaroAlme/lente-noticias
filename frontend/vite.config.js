import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// GitHub Pages no deja configurar cabeceras HTTP, así que la Content
// Security Policy va en una <meta>. Solo en el build: en "npm run dev"
// el plugin de React inyecta un script inline (fast refresh) que esta
// política bloquearía. connect-src se limita al backend real
// (VITE_API_URL), para que ningún script pueda mandar datos a otro sitio.
function cspPlugin(apiUrl) {
  const apiOrigin = apiUrl ? new URL(apiUrl).origin : "";
  const csp = [
    "default-src 'self'",
    "script-src 'self'",
    // 'unsafe-inline' en estilos: framer-motion anima con atributos style.
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src https://fonts.gstatic.com",
    // Las fotos de las noticias vienen de decenas de dominios de medios.
    "img-src 'self' https: data:",
    `connect-src 'self' ${apiOrigin}`.trim(),
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join('; ')
  return {
    name: 'csp-meta',
    apply: 'build',
    transformIndexHtml: () => [
      { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: csp }, injectTo: 'head-prepend' },
      { tag: 'meta', attrs: { name: 'referrer', content: 'strict-origin-when-cross-origin' }, injectTo: 'head-prepend' },
    ],
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), 'VITE_'), ...process.env }
  return {
    plugins: [react(), cspPlugin(env.VITE_API_URL)],
    // GitHub Pages sirve un repo de proyecto en usuario.github.io/repo/,
    // no en la raíz del dominio: sin esto, los assets del build (JS/CSS)
    // se pedirían con rutas absolutas equivocadas y la página saldría en
    // blanco. Solo afecta al build de producción (npm run dev usa "/").
    base: process.env.GITHUB_PAGES ? "/lente-noticias/" : "/",
    server: {
      // Permite acceder al dev server a través de un túnel público
      // (localtunnel) para compartirlo, sin tener que fijar cada
      // subdominio aleatorio que asigna cada vez que se levanta.
      // Solo afecta a "npm run dev"; el build de producción no usa esto.
      allowedHosts: [".loca.lt"],
    },
  }
})
