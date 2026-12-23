import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Ico } from "../disenio/iconos";
import { enlaceWeb } from "../lib/supabase";
import type { Hito } from "./tipos";

/** Estados de una lista: cargando, error con reintento, vacía. Devuelve null cuando hay algo que mostrar. */
export function Aviso({ de, vacio }: { de: { datos: unknown[] | null; error: string; recargar: () => void }; vacio: string }) {
  if (de.error) return <p className="dash-vacio">{de.error} <button className="btn chico" onClick={de.recargar}>Reintentar</button></p>;
  if (!de.datos) return <p className="dash-vacio">Cargando…</p>;
  if (!de.datos.length) return <p className="dash-vacio">{vacio}</p>;
  return null;
}

export function Tarjeta({ titulo, a, enlace, children }: { titulo: string; a?: string; enlace?: string; children: React.ReactNode }) {
  return (
    <section className="dash-card">
      <header><h2>{titulo}</h2>{a && <Link to={a}>{enlace} {Ico.galon({ t: 12 })}</Link>}</header>
      {children}
    </section>
  );
}

const ESTADO_HITO = { pendiente: "Por empezar", en_curso: "En curso", listo: "Listo" } as const;
const dia = (f: string) => new Date(f + "T12:00:00").toLocaleDateString("es-CL", { day: "numeric", month: "short" });

export function ListaHitos({ hitos }: { hitos: Hito[] }) {
  return (
    <ol className="cli-hitos">
      {hitos.map((h) => (
        <li key={h.id} data-estado={h.estado}>
          <span aria-hidden="true">{h.estado === "listo" && Ico.cheque({ t: 12 })}</span>
          <div><b>{h.titulo}</b>{h.detalle && <p>{h.detalle}</p>}</div>
          <small>{ESTADO_HITO[h.estado]}{h.fecha ? ` · ${dia(h.fecha)}` : ""}</small>
        </li>
      ))}
    </ol>
  );
}

type Web = { estado: "probando" | "ok" | "caida"; ms?: number };

/** ¿Responde el sitio? Un `fetch` sin CORS no deja leer la respuesta, pero sí saber si el servidor contestó y cuánto tardó. */
async function probarWeb(url: string): Promise<Web> {
  const t0 = performance.now();
  try {
    const c = new AbortController(); const tope = window.setTimeout(() => c.abort(), 8000);
    await fetch(enlaceWeb(url), { mode: "no-cors", cache: "no-store", signal: c.signal });
    window.clearTimeout(tope);
    return { estado: "ok", ms: Math.round(performance.now() - t0) };
  } catch { return { estado: "caida" }; }
}

export function TuSitio({ url }: { url: string | null }) {
  const [web, setWeb] = useState<Web>({ estado: "probando" });
  useEffect(() => {
    if (!url) return;
    let vivo = true;
    void probarWeb(url).then((w) => { if (vivo) setWeb(w); });
    return () => { vivo = false; };
  }, [url]);
  if (!url) return <p className="dash-vacio">Cuando tu sitio esté publicado lo vas a ver acá, con su estado en línea.</p>;
  return (
    <div className="ini-web">
      <span className="ini-web-ico">{Ico.abrirWeb({ t: 20 })}</span>
      <div>
        <b>{url.replace(/^https?:\/\//, "").replace(/\/$/, "")}</b>
        <small>
          {web.estado === "probando" ? "Revisando…" : web.estado === "ok"
            ? <><span className="en-linea">● En línea</span> · respondió en {web.ms} ms</>
            : <span className="caida">● No responde desde tu conexión. Si sigue así, escríbenos.</span>}
        </small>
      </div>
      <a className="btn chico" href={enlaceWeb(url)} target="_blank" rel="noreferrer">Abrir</a>
    </div>
  );
}
