import { CABECERAS_SEGURIDAD } from "./cabeceras.mjs";

/**
 * Videos por tramos (peticiones `Range`).
 *
 * Safari en iPhone, iPad y Mac pide primero los 2 bytes iniciales de un video y
 * solo lo reproduce si recibe `206` con ese tramo. Workers Static Assets siempre
 * responde `200` con el archivo entero, y la solución oficial es armar el tramo acá:
 * https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/#range-requests
 */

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

export async function responderVideo(request, env) {
  // Sin `Range`, para que Assets entregue siempre el archivo entero.
  const pedido = new Headers(request.headers);
  pedido.delete("Range");
  const archivo = await env.ASSETS.fetch(
    new Request(request.url, { method: request.method, headers: pedido }),
  );

  const headers = new Headers(archivo.headers);
  for (const [nombre, valor] of Object.entries(CABECERAS_SEGURIDAD)) headers.set(nombre, valor);

  // 304, 404 y redirecciones pasan tal cual.
  if (archivo.status !== 200) return new Response(archivo.body, { status: archivo.status, headers });
  headers.set("Accept-Ranges", "bytes");
  const entero = (cuerpo) => new Response(cuerpo, { status: 200, headers });

  const rango = request.headers.get("Range");
  if (request.method !== "GET" || !rango) return entero(archivo.body);

  // `If-Range`: si el video cambió desde el tramo anterior, se envía completo.
  const version = request.headers.get("If-Range");
  if (version && version !== headers.get("ETag") && version !== headers.get("Last-Modified")) {
    return entero(archivo.body);
  }

  const responder = (cuerpo, { desde, hasta }, total) => {
    headers.set("Content-Range", `bytes ${desde}-${hasta}/${total}`);
    headers.set("Content-Length", String(hasta - desde + 1));
    return new Response(cuerpo, { status: 206, headers });
  };

  // Tramo que abarca todo el archivo: pasa directo, sin cargarlo en memoria.
  const informado = Number(archivo.headers.get("Content-Length"));
  if (informado) {
    const tramo = leerRango(rango, informado);
    if (!tramo) return entero(archivo.body);
    if (tramo !== "fuera" && tramo.desde === 0 && tramo.hasta === informado - 1) {
      return responder(archivo.body, tramo, informado);
    }
  }

  // El tamaño sale del contenido: Assets no siempre informa `Content-Length`.
  // Cada archivo pesa menos de 25 MiB (lo asegura `cf:check`).
  const datos = await archivo.arrayBuffer();
  const tramo = leerRango(rango, datos.byteLength);
  if (!tramo) return entero(datos);
  if (tramo === "fuera") {
    headers.set("Content-Range", `bytes */${datos.byteLength}`);
    headers.delete("Content-Length");
    return new Response(null, { status: 416, headers });
  }
  return responder(datos.slice(tramo.desde, tramo.hasta + 1), tramo, datos.byteLength);
}
