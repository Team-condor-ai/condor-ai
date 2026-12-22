import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { sb } from "../lib/supabase";
import { Ico } from "../disenio/iconos";
import { useSesion } from "../auth/sesion";
import { useYo } from "../staff/personas";
import { type Cotizacion, conMoneda, enDias, etiqueta, fechaLarga, iso } from "./tipos";
import { icono } from "./catalogo";
import { crear, docNuevo } from "./datos";
import "./cotizador.css";

const FILTROS = [["", "Todas"], ["borrador", "Borradores"], ["espera", "Esperan respuesta"], ["cambios", "Pidieron cambios"], ["aceptada", "Aceptadas"]] as const;

export function Cotizaciones() {
  const navega = useNavigate(), sesion = useSesion(), yo = useYo(sesion.email);
  const [filas, setFilas] = useState<Cotizacion[] | null>(null);
  const [error, setError] = useState(""), [busca, setBusca] = useState(""), [filtro, setFiltro] = useState(""), [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    void sb.from("cotizaciones").select("*").order("actualizado_en", { ascending: false }).limit(500).then(({ data, error: e }) => {
      if (e) setError("No se pudieron cargar las cotizaciones: " + e.message);
      setFilas((data ?? []) as Cotizacion[]);
    });
  }, []);

  async function nueva(origen?: Cotizacion) {
    setOcupado(true); setError("");
    try {
      const resp = { nombre: yo?.completo ?? "", email: sesion.email ?? "" };
      const d = origen ? { ...origen.doc, responsable: resp, fecha: iso(new Date()), valida_hasta: enDias(15) } : docNuevo(resp);
      navega(`/acceso/cotizaciones/${await crear(d, origen ? { lead_id: origen.lead_id, cliente_id: origen.cliente_id } : {})}`);
    } catch (e) { setError((e as Error).message); setOcupado(false); }
  }

  const visibles = useMemo(() => (filas ?? []).filter((c) => {
    const q = busca.trim().toLowerCase();
    if (q && ![c.empresa, c.numero, c.doc.contacto, c.responsable].some((x) => (x ?? "").toLowerCase().includes(q))) return false;
    if (!filtro) return true;
    return filtro === "espera" ? ["enviada", "vista"].includes(etiqueta(c).k) : c.estado === filtro;
  }), [filas, busca, filtro]);

  return <>
    <div className="barra"><h1>Cotizaciones</h1>
      <Link className="btn" to="/acceso/cotizaciones/servicios">Servicios y precios</Link>
      <button className="btn solido" onClick={() => nueva()} disabled={ocupado}>{Ico.mas({ t: 15 })} Nueva cotización</button>
    </div>
    <div className="cuerpo">
      {error && <p className="aviso-error" role="alert">{error}</p>}
      <div className="lead-filtros">
        <label className="lead-busca">{Ico.buscar({ t: 15 })}<input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por empresa, número o contacto" aria-label="Buscar" /></label>
        <div className="lead-chips">{FILTROS.map(([k, t]) => <button key={k} className={filtro === k ? "on" : ""} onClick={() => setFiltro(k)}>{t}</button>)}</div>
      </div>
      {!filas ? <p className="vacio">Cargando…</p> : visibles.length === 0 ? (
        <div className="cz-vacio"><h2>{filas.length ? "Ninguna cotización coincide" : "Todavía no hay cotizaciones"}</h2><p>{filas.length ? "Prueba con otra búsqueda o filtro." : "Elige los servicios, revisa el valor y envía el enlace al cliente."}</p>{!filas.length && <button className="btn solido" onClick={() => nueva()} disabled={ocupado}>Crear la primera</button>}</div>
      ) : (
        <div className="cz-lista">{visibles.map((c) => { const e = etiqueta(c); return (
          <article key={c.id} className={c.por_revisar ? "nueva" : ""}>
            <Link to={`/acceso/cotizaciones/${c.id}`}>
              <span className="cz-pila">{c.doc.items.slice(0, 4).map((i) => <img key={i.id} src={icono(i.clave)} alt="" />)}</span>
              <span className="cz-emp"><b>{c.empresa || "Sin empresa"}</b><small>{[c.numero, c.responsable].filter(Boolean).join(" · ") || "Sin número"}</small></span>
              <span className="cz-val">{c.total_mensual > 0 && <b>{conMoneda(c.total_mensual, c.moneda)} al mes</b>}{c.total_unico > 0 && <b>{conMoneda(c.total_unico, c.moneda)} único</b>}{!c.total_mensual && !c.total_unico && <small>Sin valor</small>}</span>
              <span className="cz-est"><i className={`cz-pil k-${e.k}`}>{e.t}</i><small>{c.aceptada_en ? fechaLarga(c.aceptada_en) : c.vista_en ? `${c.vistas} ${c.vistas === 1 ? "visita" : "visitas"}` : c.valida_hasta ? `Vence el ${fechaLarga(c.valida_hasta)}` : ""}</small></span>
            </Link>
            <button className="btn chico" onClick={() => nueva(c)} disabled={ocupado}>Duplicar</button>
          </article>); })}</div>
      )}
    </div>
  </>;
}
