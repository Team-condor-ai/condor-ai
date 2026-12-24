import { CABECERAS_SEGURIDAD } from "./cabeceras.mjs";
import { esVideo, responderVideo } from "./videos.mjs";
import TAMANOS from "./videos.generado.json";

/**
 * Cóndor mezcla un sitio público estático con el portal React en /acceso/*.
 *
 * `dist/index.html` es la portada estática y `dist/404.html` es la cáscara de
 * React. Por eso el modo SPA global de Cloudflare no sirve: enviaría la portada
 * a las rutas internas del portal. Este Worker interviene únicamente en
 * /acceso, donde devuelve la cáscara correcta con estado 200, y en los videos,
 * que entrega por tramos para que se reproduzcan en Safari (ver videos.mjs).
 */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/acceso" || url.pathname.startsWith("/acceso/")) {
      // `html_handling: auto-trailing-slash` expone 404.html como /404. Pedir
      // el nombre físico provocaría un 307 y perderíamos el cuerpo al envolverlo.
      url.pathname = "/404";
      const shell = await env.ASSETS.fetch(new Request(url, request));
      const headers = new Headers(shell.headers);
      headers.set("Cache-Control", "no-cache");
      for (const [nombre, valor] of Object.entries(CABECERAS_SEGURIDAD)) headers.set(nombre, valor);

      // 304: el navegador ya tiene esta versión. Convertirlo en 200 le entregaría
      // una página vacía. Cualquier otro fallo de Assets también se respeta.
      const encontrado = shell.status === 200 || shell.status === 404;
      return new Response(shell.body, {
        status: encontrado ? 200 : shell.status,
        headers,
      });
    }

    if (esVideo(url.pathname)) return responderVideo(request, env, TAMANOS);

    return env.ASSETS.fetch(request);
  },
};
