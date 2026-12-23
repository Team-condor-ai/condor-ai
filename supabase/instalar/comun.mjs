/** Token oculto y Management API de Supabase. El token vive solo en la memoria del proceso: nunca va a un archivo ni al historial. */
export const PRODUCCION = "rqpmtczyzjlpecurlekb";
export const salir = (m) => { console.error("\n✖ " + m); process.exit(1); };

/** Pregunta en la terminal. Con `oculto` no muestra lo que se escribe. */
export function preguntar(texto, oculto = false) {
  if (!process.stdin.isTTY) salir("Córrelo en una terminal.");
  return new Promise((ok) => {
    process.stdout.write(texto);
    let t = ""; process.stdin.setRawMode(true); process.stdin.resume(); process.stdin.setEncoding("utf8");
    const oir = (d) => { for (const c of d.replace(/\x1b\[20[01]~/g, "")) {
      if (c === "\u0003") process.exit(1);
      if (c === "\r" || c === "\n") { process.stdin.setRawMode(false); process.stdin.pause(); process.stdin.off("data", oir); console.log(""); return ok(t.trim()); }
      if (c === "\u007f" || c === "\b") { if (t && !oculto) process.stdout.write("\b \b"); t = t.slice(0, -1); } else { t += c; if (!oculto) process.stdout.write(c); }
    } };
    process.stdin.on("data", oir);
  });
}
export async function pedirToken() {
  const t = await preguntar("Pega tu token sbp_ (no se muestra) y presiona Enter: ", true);
  return t.startsWith("sbp_") ? t : salir("El token personal empieza con sbp_.");
}
export function conectar(ref, token) {
  const api = async (metodo, ruta, cuerpo) => {
    const forma = cuerpo instanceof FormData;
    const r = await fetch(`https://api.supabase.com/v1/projects/${ref}${ruta}`, { method: metodo, headers: { Authorization: `Bearer ${token}`, ...(cuerpo && !forma ? { "Content-Type": "application/json" } : {}) }, body: forma ? cuerpo : cuerpo && JSON.stringify(cuerpo) });
    const t = await r.text(); let j; try { j = JSON.parse(t); } catch { j = t; }
    if (!r.ok) throw new Error(`${metodo} ${ruta.split("?")[0]} → ${r.status} ${String(j?.message ?? t).slice(0, 300)}`);
    return j;
  };
  return { api, sql: (query) => api("POST", "/database/query", { query }) };
}
