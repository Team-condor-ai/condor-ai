import { CABECERAS_SEGURIDAD } from "./cabeceras.mjs";

/**
 * Videos por tramos (peticiones `Range`).
 *
 * Safari en iPhone, iPad y Mac pide primero los 2 bytes iniciales de un video y
 * solo lo reproduce si recibe `206` con ese tramo. Workers Static Assets siempre
 * responde `200` con el archivo entero, y la solución oficial es armar el tramo acá:
 * https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/#range-requests
 */

// El plan gratuito da 10 ms de CPU por petición. Recorrer el video para llegar a un
// tramo del medio los supera, así que `scripts/partir-videos.mjs` lo divide al compilar
// y acá se leen solo las partes que tocan el tramo.
export const PARTE = 1024 * 1024;
export const rutaParte = (ruta, i) => `/tramos${ruta}/${i}.bin`;

export const esVideo = (ruta) => ruta.toLowerCase().endsWith(".mp4");

/**
 * Interpreta `Range` para un archivo de `total` bytes.
 * `null`: se ignora y va el archivo entero (ausente, mal escrito o varios tramos).
 * `"fuera"`: pide algo que no existe y corresponde un 416.
 */
export function leerRango(cabecera, total) {
  const partes = /^bytes=(\d*)-(\d*)$/i.exec(cabecera?.trim() ?? "");
  if (!partes || (!partes[1] && !partes[2])) return null;

  if (!partes[1]) {
    const ultimos = Number(partes[2]);
    if (!ultimos || !total) return "fuera";
    return { desde: Math.max(0, total - ultimos), hasta: total - 1 };
  }

  const desde = Number(partes[1]);
  const pedido = partes[2] ? Number(partes[2]) : Infinity;
  if (pedido < desde) return null;
  if (desde >= total) return "fuera";
  return { desde, hasta: Math.min(pedido, total - 1) };
}

async function traer(env, base, ruta) {
  const parte = await env.ASSETS.fetch(new Request(new URL(ruta, base)));
  if (parte.status !== 200) throw new Error(`Falta ${ruta}`);
  return parte;
}

/** Cuerpo del tramo. Las partes enteras pasan directo, sin que el Worker las copie. */
async function armar(env, url, { desde, hasta }, total) {
  const primera = Math.floor(desde / PARTE);
  const ultima = Math.floor(hasta / PARTE);
  const ruta = (i) => (total <= PARTE ? url.pathname : rutaParte(url.pathname, i));
  const cortar = async (i) => {
    const datos = await (await traer(env, url, ruta(i))).arrayBuffer();
    return new Uint8Array(datos).subarray(Math.max(0, desde - i * PARTE), hasta - i * PARTE + 1);
  };
  if (primera === ultima) return cortar(primera);

  const { readable, writable } = new FixedLengthStream(hasta - desde + 1);
  const enviar = async () => {
    for (let i = primera; i <= ultima; i++) {
      const entera = desde <= i * PARTE && hasta >= Math.min((i + 1) * PARTE, total) - 1;
      if (entera) {
        await (await traer(env, url, ruta(i))).body.pipeTo(writable, { preventClose: true });
      } else {
        const salida = writable.getWriter();
        await salida.write(await cortar(i));
        salida.releaseLock();
      }
    }
    await writable.close();
  };
  // Sin await: se envía mientras el navegador recibe. Si falla o se desconecta, se corta.
  enviar().catch((error) => writable.abort(error).catch(() => {}));
  return readable;
}

/** `tamanos`: bytes de cada video, escritos por `scripts/partir-videos.mjs`. */
export async function responderVideo(request, env, tamanos) {
  const url = new URL(request.url);
  const total = tamanos[url.pathname];
  const rango = request.method === "GET" ? leerRango(request.headers.get("Range"), total) : null;

  // Para un tramo basta con las cabeceras del original. Sin `Range`: Assets no lo entiende.
  const pedido = new Headers(request.headers);
  pedido.delete("Range");
  const original = (method) =>
    env.ASSETS.fetch(new Request(request.url, { method, headers: pedido }));
  const archivo = await original(rango && total ? "HEAD" : request.method);

  const headers = new Headers(archivo.headers);
  for (const [nombre, valor] of Object.entries(CABECERAS_SEGURIDAD)) headers.set(nombre, valor);

  // 304, 404 y redirecciones pasan tal cual.
  if (archivo.status !== 200 || !total) {
    return new Response(archivo.body, { status: archivo.status, headers });
  }
  headers.set("Accept-Ranges", "bytes");
  if (!rango) return new Response(archivo.body, { status: 200, headers });

  // `If-Range`: si el video cambió desde el tramo anterior, se envía completo.
  const version = request.headers.get("If-Range");
  if (version && version !== headers.get("ETag") && version !== headers.get("Last-Modified")) {
    return new Response((await original("GET")).body, { status: 200, headers });
  }

  if (rango === "fuera") {
    headers.set("Content-Range", `bytes */${total}`);
    headers.delete("Content-Length");
    return new Response(null, { status: 416, headers });
  }

  headers.set("Content-Range", `bytes ${rango.desde}-${rango.hasta}/${total}`);
  headers.set("Content-Length", String(rango.hasta - rango.desde + 1));
  const todo = rango.desde === 0 && rango.hasta === total - 1;
  const cuerpo = todo ? (await original("GET")).body : await armar(env, url, rango, total);
  return new Response(cuerpo, { status: 206, headers });
}
