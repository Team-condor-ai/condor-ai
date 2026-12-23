import { useEffect, useState, type CSSProperties, type FormEvent } from "react";
import { sb } from "../lib/supabase";
import { COLOR, foto, icono } from "./catalogo";
import { descargarPdf } from "./descargar";
import { DENTRO_DE_ONE, NOMBRE_ONE, conSeccion, deBrochure, experienciaDe, hechosDe, lineaDe, partes, pctDe, planDe, valorDe } from "./propuesta";
import { type Doc, type Estado, type Item, type Suma, calcular, condicionesDe, conMoneda, enLista, fechaLarga, introDe, mesLargo, monto, nombreImpuesto, tituloDe } from "./tipos";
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

function Cuenta({ s, d, titulo }: { s: Suma; d: Doc; titulo: string }) {
  const mas = d.impuesto.modo === "mas", imp = nombreImpuesto(d);
  return <dl className="cot-cuenta">
    {(mas || s.descuento > 0) && <div><dt>Subtotal</dt><dd>{monto(s.bruto, d.moneda)}</dd></div>}
    {s.descuento > 0 && <div><dt>Descuento {pctDe(d.descuento!.pct)}</dt><dd>-{monto(s.descuento, d.moneda)}</dd></div>}
    {s.descuento > 0 && mas && <div><dt>Neto</dt><dd>{monto(s.neto, d.moneda)}</dd></div>}
    {mas && <div><dt>{imp} {pctDe(d.impuesto.pct)}</dt><dd>{monto(s.impuesto, d.moneda)}</dd></div>}
    <div className="t"><dt>{titulo}{mas ? `, con ${imp}` : d.impuesto.modo === "incluido" ? `, ${imp} incluido` : ""}</dt><dd>{conMoneda(s.total, d.moneda)}</dd></div>
  </dl>;
}

function Plan({ i, solo }: { i: Item; solo: boolean }) {
  const p = planDe(i), cols = p.semanas + (p.previo ? 1 : 0), x = (s: number) => s + (p.previo ? 1 : 0);
  return <div className="cot-plan" style={{ "--c": COLOR[i.clave] ?? COLOR.one } as CSSProperties}>
    {!solo && <h3>{i.nombre}</h3>}
    {p.semanas > 0 && <><div className="cot-gantt" style={{ "--n": cols } as CSSProperties} aria-hidden="true"><b /><div>{Array.from({ length: cols }, (_, n) => <small key={n}>{p.previo && !n ? "Previo" : n + (p.previo ? 0 : 1)}</small>)}</div>
      {p.etapas.filter((e) => e.desde != null).map((e, n) => [<b key={"n" + n}>{e.nombre}</b>, <div key={"b" + n}><i className={e.desde === 0 ? "previo" : e.hasta === Infinity ? "sigue" : ""} style={{ gridColumn: `${x(e.desde!)} / ${x(Math.min(e.hasta, p.semanas)) + 1}` }} /></div>])}</div>
      <p className="cot-chico">Semanas contadas desde que recibimos los contenidos y los accesos.</p></>}
    <table className="cot-tabla"><thead><tr><th>Etapa</th><th>Cóndor</th><th>Tu empresa</th><th>Plazo</th></tr></thead><tbody>{p.etapas.map((e, n) => <tr key={n}><td>{e.nombre}</td><td data-t="Cóndor">{e.condor}</td><td data-t="Tu empresa">{e.empresa}</td><td data-t="Plazo">{e.plazo}</td></tr>)}</tbody></table>
  </div>;
}

function Experiencia({ d }: { d: Doc }) {
  const x = experienciaDe(d);
  if (!x) return null;
  if ("paginas" in x) return <section><h2>Páginas que hemos hecho</h2><div className="cot-webs">{x.paginas.map((w) => <figure key={w.t}><img src={w.img} alt={`Sitio de ${w.t}`} loading="lazy" width={1440} height={900} /><figcaption><h3>{w.t}</h3><p>{w.d}</p></figcaption></figure>)}</div></section>;
  const k = x.caso;
  return <section><h2>{k.corto}</h2><p className="cot-intro">{k.cliente}. {k.rubro.replace(" · ", ", ")}</p><img className="cot-caso" src={k.foto} alt="" loading="lazy" />
    <div className="cot-cifras">{k.metricas.map(([n, t]) => <p key={t}><strong>{n}</strong>{t}</p>)}</div><p className="cot-resumen">{k.resumen}</p>
    <ul className="cot-hicimos">{k.hicimos.map((h) => <li key={h.t}><h3>{h.t}</h3><p>{h.d}</p></li>)}</ul><p className="cot-chico">{k.periodo}</p></section>;
}

export function HojaCliente({ v, token, alResponder }: { v: Vista; token?: string; alResponder?: () => Promise<void> | void }) {
  const d = v.doc, t = calcular(d), c = COLOR[d.portada], pauta = d.meses.some((m) => m.pauta.trim()), base = d.meses[0]?.valor;
  const solo = d.items.length === 1, ficha = solo ? lineaDe(d.items[0].clave) : undefined, entregas = d.items.filter((i) => i.puntos.length || i.no.length), plan = conSeccion(d, "plan") ? d.items.filter((i) => i.etapas?.length) : [];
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
        <div className="cot-env cot-cab"><img src="/condor/marca/condor-logo-horizontal-blanco.svg" alt="Cóndor" width={132} height={23} /><span>Propuesta comercial</span></div>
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
          <dl className="cot-hechos">{hechosDe(d).map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
          {solo && ficha ? <div className="cot-lead"><p>{ficha.lead}</p>{ficha.parr.map((p) => <small key={p}>{p}</small>)}</div>
            : <ul className="cot-items">{d.items.map((i) => <li key={i.id}><img src={icono(i.clave)} alt="" width={44} height={44} /><div><h3>{i.nombre}{i.cantidad > 1 ? ` × ${i.cantidad}` : ""}</h3><p>{i.desc || i.titulo}</p></div></li>)}</ul>}
        </section>

        {d.detalle && entregas.length > 0 && <section><h2>Qué recibes</h2>{entregas.map((i) => { const f = i.puntos.map((p) => partes(p, 3)); return <div className="cot-entrega" key={i.id} style={{ "--c": COLOR[i.clave] ?? COLOR.one } as CSSProperties}>
          {!solo && <h3 className="cot-serv"><img src={icono(i.clave)} alt="" width={30} height={30} />{i.nombre}</h3>}
          {f.some((x) => x[1]) ? <table className="cot-tabla"><thead><tr><th>Entrega</th><th>En qué consiste</th><th>Cantidad o frecuencia</th></tr></thead><tbody>{f.map((x, n) => <tr key={n}><td>{x[0]}</td><td>{x[1]}</td><td>{x[2]}</td></tr>)}</tbody></table> : <ul className="cot-puntos">{i.puntos.map((p, n) => <li key={n}>{p}</li>)}</ul>}
          {i.no.length > 0 && <p className="cot-no"><b>No incluye:</b> {i.no.join(". ")}.</p>}</div>; })}
          {conSeccion(d, "servicio") && d.items.some((i) => i.clave === "one") && <div className="cot-dentro">{DENTRO_DE_ONE.map((k) => <details key={k}><summary><img src={icono(k)} alt="" width={30} height={30} />{NOMBRE_ONE[k]}<span>{deBrochure(k).titulo}</span></summary><ul>{deBrochure(k).recibes.map(([a, b]) => <li key={a}><b>{a}</b>{b}</li>)}</ul></details>)}</div>}
        </section>}

        {plan.length > 0 && <section><h2>Plan de trabajo</h2>{plan.map((i) => <Plan key={i.id} i={i} solo={solo} />)}</section>}
        <Experiencia d={d} />

        <section><h2>Inversión</h2>
          <div className="cot-valor">{t.mensual.total > 0 && <p><strong>{valorDe(d, t.mensual)}</strong>al mes</p>}{t.unico.total > 0 && <p><strong>{valorDe(d, t.unico)}</strong>pago único</p>}{t.mensual.total + t.unico.total === 0 && <p><strong>Valor por definir</strong></p>}</div>
          <ul className="cot-items">{d.items.map((i) => (
            <li key={i.id}><img src={icono(i.clave)} alt="" width={44} height={44} /><div><h3>{i.nombre}{i.cantidad > 1 ? ` × ${i.cantidad}` : ""}</h3><p>{i.clave === "one" && conSeccion(d, "servicio") ? `Incluye ${enLista(DENTRO_DE_ONE.map((k) => NOMBRE_ONE[k]))}.` : i.titulo}</p></div>
              {!d.conjunto && <div className="cot-precio">{i.incluido ? <b>Incluido</b> : <>{!!i.mensual && <span><b>{monto(i.mensual * i.cantidad, d.moneda)}</b> mensual</span>}{!!i.unico && <span><b>{monto(i.unico * i.cantidad, d.moneda)}</b> pago único</span>}</>}</div>}
            </li>))}</ul>
          {t.mensual.total > 0 && <Cuenta s={t.mensual} d={d} titulo="Total mensual" />}
          {t.unico.total > 0 && <Cuenta s={t.unico} d={d} titulo={t.mensual.total > 0 ? "Total pago único" : "Total"} />}
        </section>

        {d.meses.length > 0 && <section><h2>Mes a mes</h2><table className="cot-meses"><thead><tr><th>Mes</th><th>Servicio Cóndor{d.impuesto.modo === "mas" ? `, más ${nombreImpuesto(d)}` : ""}</th>{pauta && <th>Inversión en anuncios prevista</th>}</tr></thead>
          <tbody>{d.meses.map((m, n) => <tr key={n} className={n > 0 && m.valor != null && base != null && m.valor !== base ? "sube" : ""}><td>{n === d.meses.length - 1 && n > 0 ? "Desde " + mesLargo(m.mes).toLowerCase() : mesLargo(m.mes)}</td><td><b>{m.valor != null ? conMoneda(m.valor, d.moneda) : "Por definir"}</b></td>{pauta && <td>{m.pauta.trim() || "Por definir"}</td>}</tr>)}</tbody></table></section>}

        <section><h2>Condiciones</h2><ul className="cot-cond">{condicionesDe(d).map(([a, b], n) => <li key={n}>{a && <b>{a}</b>}{b}</li>)}</ul></section>

        {panel && abierta && <form id="cot-form" className="cot-form" onSubmit={responder}>
          <h2>{panel === "aceptar" ? "Aceptar la cotización" : "Pedir cambios"}</h2>
          {panel === "aceptar" && <p>{enLista(d.items.map((i) => i.nombre))} por {[t.mensual.total > 0 && `${valorDe(d, t.mensual)} al mes`, t.unico.total > 0 && `${valorDe(d, t.unico)} en un pago único`].filter(Boolean).join(" y ")}.</p>}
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
        <p>{t.mensual.total > 0 ? <><b>{valorDe(d, t.mensual)}</b> al mes</> : <b>{valorDe(d, t.unico)}</b>}</p>
        <button className="cot-btn claro" onClick={bajar} disabled={bajando}>{bajando ? "Preparando…" : <>Descargar<i> PDF</i></>}</button>
        {abierta ? <><button className="cot-btn claro" onClick={() => abrir("cambios")}>Pedir cambios</button><button className="cot-btn" onClick={() => abrir("aceptar")}>Aceptar</button></> : <a className="cot-btn" href={wsp} target="_blank" rel="noreferrer">WhatsApp</a>}
      </div></div>}
    </div>
  );
}
