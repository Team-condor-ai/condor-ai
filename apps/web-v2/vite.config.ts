import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
// @ts-expect-error — plugin de desarrollo en JS puro, sin tipos.
import { pluginPortalDemo } from './dev/plugin-demo.mjs'

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  // MODO DEMO — solo en el computador de quien lo enciende.
  //
  // Se activa con `VITE_PORTAL_DEMO=1` en `.env.local`, que está fuera de git
  // (`.env.*` en el .gitignore del repo). Y aunque alguien lo pusiera en el
  // servidor de despliegue, `command !== "serve"` lo deja fuera igual: en un
  // build el plugin ni se carga.
  //
  // Ver `dev/plugin-demo.mjs` para por qué esto no es un agujero de login.
  const env = loadEnv(mode, process.cwd(), '')
  const demo = command === 'serve' && env.VITE_PORTAL_DEMO === '1'

  // CSP DEL PORTAL (22-dic-2026) — solo en el build.
  // GitHub Pages no deja poner cabeceras, así que va como <meta> en la cáscara del SPA (index.html,
  // 404.html, acceso/index.html y cotizacion/index.html salen de ella). En `vite dev` NO se agrega: Vite inyecta scripts en
  // línea para recargar en caliente y la CSP los bloquearía.
  // Por qué cada excepción:
  //   'wasm-unsafe-eval'  → los PDF (cotizaciones y comprobantes) usan WebAssembly. No permite eval().
  //   connect-src https:  → el inicio del cliente comprueba si SU sitio responde (cualquier dominio).
  //   connect-src data:   → la librería de los PDF lee con fetch() su WebAssembly incrustado.
  //   img-src https:      → fotos y logos guardados como URL de otros sitios.
  //   media-src/worker blob: → hls.js arma el video de los cursos con MediaSource y un worker.
  //   frame-src           → videos de cursos en YouTube, Vimeo o Loom.
  //   style-src 'unsafe-inline' → React usa atributos style en muchas pantallas.
  const supabase = new URL(env.VITE_SUPABASE_URL?.trim() || 'https://rqpmtczyzjlpecurlekb.supabase.co')
  const cspPortal = [
    "default-src 'self'",
    "script-src 'self' 'wasm-unsafe-eval'",
    "style-src 'self' 'unsafe-inline' https://api.fontshare.com https://fonts.googleapis.com",
    "font-src 'self' data: https://cdn.fontshare.com https://fonts.gstatic.com",
    "img-src 'self' data: blob: https:",
    `media-src 'self' blob: ${supabase.origin}`,
    `connect-src 'self' data: https: wss://${supabase.host}`,
    'frame-src https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com https://www.loom.com',
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    'upgrade-insecure-requests',
  ].join('; ')

  return {
    plugins: [react(), {
      name: 'csp-portal',
      apply: 'build',
      transformIndexHtml: {
        order: 'pre',
        handler: () => [
          { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: cspPortal }, injectTo: 'head-prepend' },
          { tag: 'meta', attrs: { name: 'referrer', content: 'strict-origin-when-cross-origin' }, injectTo: 'head-prepend' },
        ],
      },
    }, {
      name: 'corporate-static-routes',
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          // Match Pages directory-index routing in local previews too.
          const url = new URL(req.url || '/', 'http://localhost')
          if (req.method !== 'GET' && req.method !== 'HEAD') return next()
          if (url.pathname === '/') req.url = '/rediseno/inicio.html' + url.search
          else if (!url.pathname.split('/').pop()?.includes('.')) {
            const candidate = url.pathname.replace(/\/$/, '') + '/index.html'
            const publicRoot = resolve(server.config.root, 'public')
            const file = resolve(publicRoot, '.' + candidate)
            if (file.startsWith(publicRoot + '/') || file.startsWith(publicRoot + '\\')) {
              if (existsSync(file)) req.url = candidate + url.search
            }
          }
          next()
        })
      },
    }, ...(demo ? [pluginPortalDemo()] : [])],
  }
})
