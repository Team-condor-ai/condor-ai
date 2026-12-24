/**
 * Repite las peticiones de video de Safari en iPhone contra una dirección publicada.
 *
 *   npm run cf:video -- https://condor-ai-web.<cuenta>.workers.dev
 *
 * Comprueba los tramos, no la reproducción: igual hay que abrir los videos en un iPhone.
 */
const base = process.argv[2];
if (!base) {
  console.error("Falta la dirección. Ejemplo: npm run cf:video -- https://condorai.cl");
  process.exit(1);
}

const VIDEOS = ["/condor/one/video/howden.mp4", "/condor/one/landing/f/1b58285e3d.mp4"];
const SAFARI =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1";
let fallos = 0;

async function pedir(ruta, rango) {
  const r = await fetch(new URL(ruta, base), {
    headers: { "User-Agent": SAFARI, "Accept-Encoding": "identity", ...(rango && { Range: rango }) },
  });
  return { r, datos: Buffer.from(await r.arrayBuffer()) };
}

for (const ruta of VIDEOS) {
  const { r, datos: original } = await pedir(ruta);
  const total = original.length;
  if (r.status !== 200 || !r.headers.get("content-type")?.startsWith("video/")) {
    console.error(`FALLA ${ruta}: responde ${r.status} ${r.headers.get("content-type")}`);
    fallos++;
    continue;
  }
  for (const [rango, desde, hasta] of [
    ["bytes=0-1", 0, 1],
    [`bytes=0-${total - 1}`, 0, total - 1],
    ["bytes=100000-165535", 100000, 165535],
    [`bytes=${total - 1024}-`, total - 1024, total - 1],
  ]) {
    const { r, datos } = await pedir(ruta, rango);
    const bien =
      r.status === 206 &&
      r.headers.get("content-range") === `bytes ${desde}-${hasta}/${total}` &&
      datos.equals(original.subarray(desde, hasta + 1));
    if (!bien) fallos++;
    console.log(`${bien ? "ok   " : "FALLA"} ${ruta} ${rango} → ${r.status}, ${datos.length} bytes`);
  }
}

console.log(fallos ? `${fallos} fallas: Safari no reproduciría estos videos.` : "Los videos se entregan por tramos correctamente.");
process.exit(fallos ? 1 : 0);
