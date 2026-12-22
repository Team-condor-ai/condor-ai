import { useEffect, useState, type CSSProperties, type FormEvent } from "react";
import { sb } from "../lib/supabase";
import { COLOR, foto, icono } from "./catalogo";
import { descargarPdf } from "./descargar";
import { type Doc, type Estado, type Suma, calcular, condicionesDe, conMoneda, enLista, fechaLarga, introDe, mesLargo, monto, nombreImpuesto, tituloDe } from "./tipos";
import "./cliente.css";

type Vista = { numero: string; version: number; estado: Estado; doc: Doc; vencida: boolean; aceptada_en: string | null; aceptada_por: string | null };
const WSP = "56979731483";

/** /cotizacion/?c=<token> · Lo que abre el cliente. No pide cuenta: el enlace es la llave. */
export default function PaginaCliente() {
  const token = new URLSearchParams(location.search).get("c") ?? "";
  const [v, setV] = useState<Vista | null>(null);
  const [fase, setFase] = useState<"cargando" | "ok" | "no" | "anulada" | "error">("cargando");
  async function cargar() {
    const { data, error } = await sb.rpc("cotizacion_ver", { p_token: token });
    if (error) return setFase("error");
    if (!data) return setFase("no");
    if (data.estado === "anulada") return setFase("anulada");
    setV(data as Vista); setFase("ok"); document.title = `Cotización ${data.numero} · Cóndor`;
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps, react-hooks/set-state-in-effect
  useEffect(() => { void cargar(); }, []);

  if (fase !== "ok" || !v) return (
    <main className="cot-aviso" aria-live="polite">
      <img src="/condor/marca/condor-logo-horizontal-negro.svg" alt="Cóndor" width={132} />
      {fase === "cargando" ? <p>Cargando la cotización…</p> : <>
        <h1>{fase === "error" ? "No pudimos cargar la cotización" : fase === "anulada" ? "Esta cotización ya no está vigente" : "No encontramos esta cotización"}</h1>
        <p>{fase === "error" ? "Revisa tu conexión y vuelve a intentarlo." : fase === "anulada" ? "Escríbenos y te enviamos la versión actual." : "Revisa que el enlace esté completo."}</p>
        {fase === "error" ? <button className="cot-btn" onClick={() => { setFase("cargando"); void cargar(); }}>Reintentar</button> : <a className="cot-btn" href={`https://wa.me/${WSP}`}>Escribir por WhatsApp</a>}
      </>}
    </main>
  );
  return <HojaCliente v={v} token={token} alResponder={cargar} />;
}

function Total({ s, d, titulo, sub }: { s: Suma; d: Doc; titulo: string; sub: string }) {
  return (
    <div className="cot-total">
      <div><b>{titulo}</b>
        {s.descuento > 0 && <small>{monto(s.bruto, d.moneda)} menos {String(d.descuento!.pct).replace(".", ",")} % de descuento</small>}
        {d.impuesto.modo === "mas" && <small>Neto {monto(s.neto, d.moneda)} más {nombreImpuesto(d)} {monto(s.impuesto, d.moneda)}</small>}
        {d.impuesto.modo === "incluido" && <small>{nombreImpuesto(d)} incluido</small>}
      </div>
      <p><strong>{monto(s.total, d.moneda)}</strong><small>{d.moneda} {sub}</small></p>
    </div>
  );
}

export function HojaCliente({ v, token, alResponder }: { v: Vista; token?: string; alResponder?: () => Promise<void> | void }) {
  const d = v.doc, t = calcular(d), c = COLOR[d.portada], pauta = d.meses.some((m) => m.pauta.trim()), base = d.meses[0]?.valor;
  const [panel, setPanel] = useState<"aceptar" | "cambios" | null>(null);
  const [nombre, setNombre] = useState(d.contacto), [cargo, setCargo] = useState(d.cargo), [mensaje, setMensaje] = useState("");
  const [enviando, setEnviando] = useState(false), [error, setError] = useState(""), [gracias, setGracias] = useState(v.estado === "cambios");
  const [bajando, setBajando] = useState(false);
  const aceptada = v.estado === "aceptada", abierta = !aceptada && !v.vencida;

  const abrir = (p: "aceptar" | "cambios") => { setError(""); setPanel(p); window.setTimeout(() => { const f = document.getElementById("cot-form"); f?.scrollIntoView({ behavior: "smooth", block: "center" }); f?.querySelector<HTMLElement>("input,textarea")?.focus({ preventScroll: true }); }, 40); };
  async function responder(ev: FormEvent) {
    ev.preventDefault();
    if (!token) return; // vista previa del equipo
    setEnviando(true); setError("");
    const { error: er } = await sb.rpc("cotizacion_responder", { p_token: token, p_version: v.version, p_accion: panel, p_nombre: nombre, p_cargo: cargo, p_mensaje: mensaje });
    setEnviando(false);
    if (er) return setError(er.code === "P0001" ? er.message : "No pudimos enviar tu respuesta. Inténtalo de nuevo.");
    if (panel === "cambios") { setGracias(true); setMensaje(""); }
    setPanel(null); await alResponder?.();
  }
  async function bajar() {
    setBajando(true); setError("");
    try { await descargarPdf(d, v.numero, token ? location.href : undefined); } catch { setError("No pudimos preparar el PDF. Inténtalo de nuevo."); }
    setBajando(false);
  }
  const wsp = `https://wa.me/${WSP}?text=${encodeURIComponent(`Hola, tengo una pregunta sobre la cotización ${v.numero}.`)}`;

  return (
    <div className="cot" style={{ "--c": c } as CSSProperties}>
      <header className="cot-portada">
        <img className="cot-foto" src={foto(d.portada)} alt="" />
        <div className="cot-franja2" /><div className="cot-franja" />
        <div className="cot-env cot-cab"><img src="/condor/marca/condor-logo-horizontal-blanco.svg" alt="Cóndor" width={132} height={23} /><span>Cotización</span></div>
        <div className="cot-env cot-tit">
          <div className="cot-iconos">{d.items.map((i) => <img key={i.id} src={icono(i.clave)} alt="" width={48} height={48} />)}</div>
          <h1>{d.empresa}</h1>
          <p>{d.items.map((i) => i.nombre).join(", ")}</p>
          <div className="cot-meta"><span>{v.numero}</span><span>{fechaLarga(d.fecha)}</span><span>Válida hasta el {fechaLarga(d.valida_hasta)}</span></div>
        </div>
      </header>

      <main className="cot-env cot-cuerpo">
        {aceptada && <p className="cot-nota ok" role="status"><b>Cotización aceptada.</b> {v.aceptada_por} la aceptó el {fechaLarga(v.aceptada_en ?? "")}. Te contactaremos para comenzar.</p>}
        {!aceptada && v.vencida && <p className="cot-nota"><b>Esta cotización venció el {fechaLarga(d.valida_hasta)}.</b> Escríbenos y la actualizamos.</p>}
        {!aceptada && gracias && <p className="cot-nota ok" role="status"><b>Recibimos tus comentarios.</b> Te enviaremos una versión actualizada.</p>}

        <section><h2 className="g">{tituloDe(d)}</h2>{introDe(d) && <p className="cot-intro">{introDe(d)}</p>}
          <ul className="cot-items">{d.items.map((i) => (
            <li key={i.id}><img src={icono(i.clave)} alt="" width={44} height={44} /><div><h3>{i.nombre}{i.cantidad > 1 ? ` × ${i.cantidad}` : ""}</h3><p>{i.desc || i.titulo}</p></div>
              {!d.conjunto && <div className="cot-precio">{i.incluido ? <b>Incluido</b> : <>{!!i.mensual && <span><b>{monto(i.mensual * i.cantidad, d.moneda)}</b> mensual</span>}{!!i.unico && <span><b>{monto(i.unico * i.cantidad, d.moneda)}</b> pago único</span>}</>}</div>}
            </li>))}</ul>
          <div className="cot-totales">
            {t.mensual.total > 0 && <Total s={t.mensual} d={d} titulo="Valor mensual" sub="al mes" />}
            {t.unico.total > 0 && <Total s={t.unico} d={d} titulo={t.mensual.total > 0 ? "Pago único" : "Valor total"} sub="pago único" />}
            {t.mensual.total + t.unico.total === 0 && <b>Valor por definir</b>}
          </div>
        </section>

        {d.meses.length > 0 && <section><h2>Mes a mes</h2><table className="cot-meses"><thead><tr><th>Mes</th><th>Servicio Cóndor</th>{pauta && <th>Inversión en anuncios prevista</th>}</tr></thead>
          <tbody>{d.meses.map((m, n) => <tr key={n} className={n > 0 && m.valor != null && base != null && m.valor !== base ? "sube" : ""}><td>{n === d.meses.length - 1 && n > 0 ? "Desde " + mesLargo(m.mes).toLowerCase() : mesLargo(m.mes)}</td><td><b>{m.valor != null ? conMoneda(m.valor, d.moneda) : "Por definir"}</b></td>{pauta && <td>{m.pauta.trim() || "Por definir"}</td>}</tr>)}</tbody></table></section>}

        {d.detalle && d.items.some((i) => i.puntos.length || i.no.length) && <section><h2>Qué incluye</h2>
          {d.items.filter((i) => i.puntos.length || i.no.length).map((i) => <div className="cot-detalle" key={i.id} style={{ "--c": COLOR[i.clave] ?? COLOR.one } as CSSProperties}>
            <div><h3>{i.nombre}</h3><p>{i.titulo}</p></div>
            <div><ul>{i.puntos.map((p, n) => <li key={n}>{p}</li>)}</ul>{i.no.length > 0 && <p className="cot-no"><b>No incluye:</b> {i.no.join(". ")}.</p>}</div>
          </div>)}</section>}

        <section><h2>Condiciones</h2><ul className="cot-cond">{condicionesDe(d).map((x, n) => <li key={n}>{x}</li>)}</ul></section>

        {panel && abierta && <form id="cot-form" className="cot-form" onSubmit={responder}>
          <h2>{panel === "aceptar" ? "Aceptar la cotización" : "Pedir cambios"}</h2>
          {panel === "aceptar" && <p>{enLista(d.items.map((i) => i.nombre))} por {[t.mensual.total > 0 && `${conMoneda(t.mensual.total, d.moneda)} al mes`, t.unico.total > 0 && `${conMoneda(t.unico.total, d.moneda)} en un pago único`].filter(Boolean).join(" y ")}.</p>}
          <div className="cot-campos"><label>Nombre y apellido<input required minLength={3} maxLength={100} autoComplete="name" value={nombre} onChange={(x) => setNombre(x.target.value)} /></label>
            <label>Cargo<input maxLength={100} autoComplete="organization-title" value={cargo} onChange={(x) => setCargo(x.target.value)} /></label></div>
          {panel === "cambios" && <label>¿Qué te gustaría cambiar?<textarea required minLength={5} maxLength={2000} rows={4} value={mensaje} onChange={(x) => setMensaje(x.target.value)} /></label>}
          {panel === "aceptar" && <label className="cot-check"><input type="checkbox" required /> Acepto la cotización {v.numero} en nombre de {d.empresa}.</label>}
          {error && <p className="cot-error" role="alert">{error}</p>}
          <div className="cot-acciones"><button className="cot-btn" disabled={enviando}>{enviando ? "Enviando…" : panel === "aceptar" ? "Aceptar cotización" : "Enviar comentarios"}</button><button type="button" className="cot-btn claro" onClick={() => setPanel(null)}>Volver</button></div>
        </form>}
        {!panel && error && <p className="cot-error" role="alert">{error}</p>}
        <footer className="cot-pie"><p>¿Tienes preguntas? <a href={wsp} target="_blank" rel="noreferrer">Escríbenos por WhatsApp</a>{d.responsable.nombre ? ` y te responde ${d.responsable.nombre}` : ""}.</p><small>CondorAI Capital Group SpA · RUT 78.506.854-8 · contacto@condorai.cl</small></footer>
      </main>

      {!panel && <div className="cot-barra"><div className="cot-env">
        <p>{t.mensual.total > 0 ? <><b>{conMoneda(t.mensual.total, d.moneda)}</b> al mes</> : <b>{conMoneda(t.unico.total, d.moneda)}</b>}</p>
        <button className="cot-btn claro" onClick={bajar} disabled={bajando}>{bajando ? "Preparando…" : <>Descargar<i> PDF</i></>}</button>
        {abierta ? <><button className="cot-btn claro" onClick={() => abrir("cambios")}>Pedir cambios</button><button className="cot-btn" onClick={() => abrir("aceptar")}>Aceptar</button></> : <a className="cot-btn" href={wsp} target="_blank" rel="noreferrer">WhatsApp</a>}
      </div></div>}
    </div>
  );
}
