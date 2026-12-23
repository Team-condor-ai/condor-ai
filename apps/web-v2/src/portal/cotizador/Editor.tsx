import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { sb } from "../lib/supabase";
import { Ico } from "../disenio/iconos";
import { useConfirmacion } from "../disenio/Confirmacion";
import { useEquipo } from "../staff/personas";
import { type Lead, nombreLead } from "../staff/leadsTipos";
import type { Cliente } from "../staff/tipos";
import { type Cotizacion, type Doc, type Evento, type Item, type Linea, MONEDAS, calcular, conMoneda, enlaceDe, etiqueta, introDe, monto, pendientes, tituloDe } from "./tipos";
import { type ServicioConPrecio, LINEAS, cargarServicios, esLinea, icono, itemDe, itemVacio } from "./catalogo";
import { EXPERIENCIAS, ajustarCondiciones, conSeccion, experienciaDe, valorDe } from "./propuesta";
import { GENERALES, columnas, impuestoDe, mover } from "./datos";
import { CampoLista, CampoMonto } from "./CampoMonto";
import { Enviar } from "./Enviar";
import { HojaCliente } from "./PaginaCliente";
import "./cotizador.css";

const VistaPdf = lazy(() => import("./VistaPdf"));
type Contacto = Pick<Cliente, "id" | "negocio" | "nombre" | "email" | "telefono">;
const TIPO: Record<string, string> = { publicada: "Lista para enviar", enviada: "Enviada", vista: "El cliente la abrió", cambios: "Pidió cambios", aceptada: "Aceptada", anulada: "Anulada" };

export function Editor() {
  const { id } = useParams(), navega = useNavigate(), confirmar = useConfirmacion(), equipo = useEquipo();
  const [c, setC] = useState<Cotizacion | null>(null), [d, setD] = useState<Doc | null>(null);
  const [servicios, setServicios] = useState<ServicioConPrecio[]>([]), [leads, setLeads] = useState<Lead[]>([]), [clientes, setClientes] = useState<Contacto[]>([]), [eventos, setEventos] = useState<Evento[]>([]);
  const [error, setError] = useState(""), [guardado, setGuardado] = useState<"si" | "no" | "guardando">("si"), [vista, setVista] = useState<"pdf" | "web">("pdf"), [abierto, setAbierto] = useState<string | null>(null), [enviar, setEnviar] = useState(false), [ocupado, setOcupado] = useState(false), [faltas, setFaltas] = useState(false);

  /* Guardado: uno a la vez y siempre lo último escrito. */
  const ultimo = useRef<Doc | null>(null), sucio = useRef(false), cola = useRef<Promise<boolean>>(Promise.resolve(true)), reloj = useRef<number | undefined>(undefined);
  const guardar = useCallback(() => {
    window.clearTimeout(reloj.current);
    cola.current = cola.current.then(async () => {
      if (!sucio.current || !ultimo.current) return true;
      sucio.current = false; setGuardado("guardando");
      const { error: e } = await sb.from("cotizaciones").update(columnas(ultimo.current)).eq("id", id!);
      if (e) { sucio.current = true; setGuardado("no"); setError("No se pudo guardar: " + e.message); return false; }
      setError(""); setGuardado(sucio.current ? "no" : "si"); return true;
    });
    return cola.current;
  }, [id]);
  const cambiar = useCallback((x: Partial<Doc> | ((d: Doc) => Partial<Doc>)) => {
    const v = ultimo.current; if (!v) return;
    const n = { ...v, ...(typeof x === "function" ? x(v) : x) };
    ultimo.current = n; sucio.current = true; setD(n); setGuardado("no");
    window.clearTimeout(reloj.current); reloj.current = window.setTimeout(() => void guardar(), 900);
  }, [guardar]);
  useEffect(() => {
    const aviso = (e: BeforeUnloadEvent) => { if (sucio.current) { void guardar(); e.preventDefault(); } };
    window.addEventListener("beforeunload", aviso);
    return () => { window.removeEventListener("beforeunload", aviso); void guardar(); };
  }, [guardar]);

  const cargarEventos = useCallback(() => sb.from("cotizacion_eventos").select("id,tipo,texto,autor,creado_en").eq("cotizacion_id", id!).order("creado_en", { ascending: false }).limit(40).then(({ data }) => setEventos((data ?? []) as Evento[])), [id]);
  useEffect(() => {
    let vivo = true;
    void sb.from("cotizaciones").select("*").eq("id", id!).maybeSingle().then(({ data, error: e }) => {
      if (!vivo) return;
      if (e || !data) return setError(e ? "No se pudo abrir: " + e.message : "Esta cotización no existe.");
      const fila = data as Cotizacion;
      setC(fila); setD(fila.doc); ultimo.current = fila.doc;
      if (fila.por_revisar) void sb.from("cotizaciones").update({ por_revisar: false }).eq("id", fila.id).then(() => window.dispatchEvent(new Event("cotizaciones:cambio")));
    });
    void cargarEventos();
    void cargarServicios().then((s) => vivo && setServicios(s)).catch((e: Error) => vivo && setError(e.message));
    void sb.from("leads").select("*").order("creado_en", { ascending: false }).limit(300).then(({ data }) => vivo && setLeads((data ?? []) as Lead[]));
    void sb.from("clientes").select("id,negocio,nombre,email,telefono").order("negocio").then(({ data }) => vivo && setClientes((data ?? []) as Contacto[]));
    return () => { vivo = false; };
  }, [id, cargarEventos]);

  const t = useMemo(() => (d ? calcular(d) : null), [d]);
  if (!c || !d || !t) return <div className="cuerpo">{error ? <><p className="aviso-error" role="alert">{error}</p><Link className="btn" to="/acceso/cotizaciones">Volver a cotizaciones</Link></> : <p className="vacio">Cargando…</p>}</div>;

  const fija = c.estado === "aceptada", falta = pendientes(d), e = etiqueta(c), numero = c.numero ?? "Borrador";
  const conCambios = c.version > 0 && !fija && JSON.stringify(ordenar(d)) !== JSON.stringify(ordenar(c.publicado));

  const agregar = (s: ServicioConPrecio | null) => {
    const i = s ? itemDe(s, d.moneda) : itemVacio();
    cambiar((v) => ({ items: [...v.items, i], portada: v.items.length ? (v.items.length === 1 && v.portada === v.items[0].clave ? "one" : v.portada) : esLinea(i.clave) ? i.clave : v.portada, condiciones: ajustarCondiciones([...v.condiciones, ...(s?.condiciones ?? []).filter((x) => !v.condiciones.includes(x))], [...v.items, i], GENERALES) }));
    setAbierto(i.id);
  };
  const item = (k: string, x: Partial<Item>) => cambiar((v) => ({ items: v.items.map((i) => (i.id === k ? { ...i, ...x } : i)) }));
  const quitar = (i: Item) => cambiar((v) => {
    const items = v.items.filter((x) => x.id !== i.id), quedan = items.flatMap((x) => servicios.find((s) => s.clave === x.clave)?.condiciones ?? []), suyas = servicios.find((s) => s.clave === i.clave)?.condiciones ?? [];
    return { items, condiciones: ajustarCondiciones(v.condiciones.filter((x) => !suyas.includes(x) || quedan.includes(x)), items, GENERALES), portada: items.length === 1 && esLinea(items[0].clave) ? items[0].clave : v.portada };
  });
  const subir = (n: number) => cambiar((v) => { const x = [...v.items]; [x[n - 1], x[n]] = [x[n], x[n - 1]]; return { items: x }; });

  async function moneda(m: string) {
    const hay = d!.conjunto || d!.meses.some((x) => x.valor != null) || d!.items.some((i) => i.unico || i.mensual);
    if (hay && !(await confirmar(`Cambiar a ${m}`, "Los valores no se convierten. Se cargan los precios base en esa moneda y lo demás queda sin valor.", "Cambiar"))) return;
    cambiar((v) => ({ moneda: m, impuesto: impuestoDe(m, MONEDAS[m].pct), conjunto: v.conjunto ? { unico: null, mensual: null } : null, meses: v.meses.map((x) => ({ ...x, valor: null })), items: v.items.map((i) => { const p = servicios.find((s) => s.clave === i.clave)?.precios[m]; return { ...i, unico: p?.unico ?? null, mensual: p?.mensual ?? null }; }) }));
  }
  async function traer(k: string) {
    if (!k) return;
    const l = k[0] === "l" ? leads.find((x) => String(x.id) === k.slice(1)) : undefined, cl = k[0] === "c" ? clientes.find((x) => x.id === k.slice(1)) : undefined;
    const enlace = { lead_id: l?.id ?? null, cliente_id: cl?.id ?? null };
    const { error: er } = await sb.from("cotizaciones").update(enlace).eq("id", c!.id);
    if (er) return setError("No se pudo vincular: " + er.message);
    setC((x) => x && { ...x, ...enlace });
    cambiar({ empresa: (l ? l.negocio : cl?.negocio) ?? "", contacto: (l ?? cl)?.nombre ?? "", cargo: "", email: (l ?? cl)?.email ?? "", whatsapp: (l ? l.whatsapp : cl?.telefono) ?? "" });
  }
  const alternar = (s: string) => cambiar((v) => { const o = v.ocultas ?? []; return { ocultas: o.includes(s) ? o.filter((x) => x !== s) : [...o, s] }; });
  const mesMas = (m: string, n: number) => { const [a, b] = m.split("-").map(Number); const x = new Date(a, b - 1 + n, 1); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}`; };
  const agregarMes = () => cambiar((v) => { const u = v.meses[v.meses.length - 1]; return { meses: [...v.meses, u ? { mes: mesMas(u.mes, 1), valor: u.valor, pauta: "" } : { mes: v.fecha.slice(0, 7), valor: mensualDe(v) || null, pauta: "" }] }; });

  async function publicar() {
    if (falta.length) { setFaltas(true); return; }
    setOcupado(true);
    if (await guardar()) try { const n = await mover(c!.id, "publicar"); setC(n); setEnviar(true); void cargarEventos(); } catch (x) { setError((x as Error).message); }
    setOcupado(false);
  }
  async function anular() {
    if (!(await confirmar("Anular esta cotización", "El enlace deja de mostrarla. Puedes volver a publicarla después.", "Anular"))) return;
    try { setC(await mover(c!.id, "anular")); void cargarEventos(); } catch (x) { setError((x as Error).message); }
  }
  async function borrar() {
    if (!(await confirmar("Eliminar este borrador", "No se puede recuperar.", "Eliminar"))) return;
    window.clearTimeout(reloj.current); sucio.current = false;
    const { error: er } = await sb.from("cotizaciones").delete().eq("id", c!.id);
    if (er) return setError("No se pudo eliminar: " + er.message);
    navega("/acceso/cotizaciones");
  }

  return <div className="cz">
    <div className="barra"><div><Link className="cz-volver" to="/acceso/cotizaciones">Cotizaciones</Link><h1>{d.empresa.trim() || "Nueva cotización"}</h1>
      <p className="cz-sub"><i className={`cz-pil k-${e.k}`}>{e.t}</i>{c.numero && <span>{c.numero}</span>}{!fija && <span aria-live="polite">{guardado === "si" ? "Guardado" : guardado === "guardando" ? "Guardando…" : "Sin guardar"}</span>}</p></div>
      {c.version === 0 ? <button className="btn" onClick={borrar}>Eliminar</button> : !fija && c.estado !== "anulada" && <button className="btn" onClick={anular}>Anular</button>}
      {c.version > 0 && c.estado !== "anulada" && <a className="btn" href={enlaceDe(c)} target="_blank" rel="noreferrer">Ver como cliente</a>}
      {!fija && <button className="btn solido" onClick={publicar} disabled={ocupado}>{ocupado ? "Preparando…" : conCambios ? "Enviar versión nueva" : "Enviar"}</button>}
    </div>
    <div className="cuerpo">
      {error && <p className="aviso-error" role="alert">{error}</p>}
      {fija && <p className="cz-nota ok"><b>{c.aceptacion?.nombre}</b> aceptó esta cotización. Ya no se puede editar: para cambiarla, duplícala desde la lista.</p>}
      {c.estado === "cambios" && <p className="cz-nota"><b>El cliente pidió cambios:</b> {eventos.find((x) => x.tipo === "cambios")?.texto}</p>}
      {conCambios && c.estado !== "anulada" && <p className="cz-nota">El cliente sigue viendo la versión {c.version}. Envía la versión nueva para que vea estos cambios.</p>}
      {faltas && falta.length > 0 && <div className="cz-nota" role="alert"><b>Antes de enviarla:</b><ul>{falta.map((x) => <li key={x}>{x}</li>)}</ul></div>}

      <div className="cz-dos">
        <fieldset className="cz-form" disabled={fija}>
          <section><h2>Cliente</h2>
            <label>Traer datos de un lead o cliente<select value={c.lead_id ? "l" + c.lead_id : c.cliente_id ? "c" + c.cliente_id : ""} onChange={(x) => void traer(x.target.value)}><option value="">Escribir a mano</option>
              {leads.length > 0 && <optgroup label="Leads">{leads.map((l) => <option key={l.id} value={"l" + l.id}>{nombreLead(l)}</option>)}</optgroup>}
              {clientes.length > 0 && <optgroup label="Clientes">{clientes.map((x) => <option key={x.id} value={"c" + x.id}>{x.negocio || x.nombre || x.email}</option>)}</optgroup>}</select></label>
            <div className="cz-r2"><label>Empresa<input value={d.empresa} onChange={(x) => cambiar({ empresa: x.target.value })} /></label><label>Contacto<input value={d.contacto} onChange={(x) => cambiar({ contacto: x.target.value })} /></label>
              <label>Cargo<input value={d.cargo} onChange={(x) => cambiar({ cargo: x.target.value })} /></label><label>WhatsApp<input inputMode="tel" value={d.whatsapp} onChange={(x) => cambiar({ whatsapp: x.target.value })} placeholder="+56 9…" /></label>
              <label>Correo<input type="email" value={d.email} onChange={(x) => cambiar({ email: x.target.value })} /></label><label>Responsable<select value={d.responsable.email} onChange={(x) => { const p = equipo.find((y) => y.email === x.target.value); if (p) cambiar({ responsable: { nombre: p.completo, email: p.email } }); }}>{!equipo.some((p) => p.email === d.responsable.email) && <option value={d.responsable.email}>{d.responsable.nombre || "Elegir"}</option>}{equipo.map((p) => <option key={p.email} value={p.email}>{p.completo}</option>)}</select></label></div>
          </section>

          <section><h2>Servicios</h2>
            <div className="cz-agregar">{servicios.map((s) => { const esta = d.items.some((i) => i.clave === s.clave); return <button type="button" key={s.clave} className={esta ? "on" : ""} onClick={() => { const i = d.items.find((x) => x.clave === s.clave); if (i) setAbierto(i.id); else agregar(s); }}><img src={icono(s.clave)} alt="" />{s.nombre.replace(/^Cóndor /, "")}</button>; })}<button type="button" onClick={() => agregar(null)}>{Ico.mas({ t: 16 })} Otro</button></div>
            {d.items.map((i, n) => <article className="cz-item" key={i.id}>
              <header><img src={icono(i.clave)} alt="" /><b>{i.nombre || "Servicio nuevo"}</b>
                {n > 0 && <button type="button" className="cz-mini" onClick={() => subir(n)}>Subir</button>}<button type="button" className="cz-mini" aria-expanded={abierto === i.id} onClick={() => setAbierto(abierto === i.id ? null : i.id)}>{abierto === i.id ? "Cerrar textos" : "Editar textos"}</button><button type="button" className="cz-mini" onClick={() => quitar(i)}>Quitar</button></header>
              {!d.conjunto && <div className="cz-r3"><label>Mensual<CampoMonto etiqueta={`Mensual de ${i.nombre}`} moneda={d.moneda} valor={i.mensual} disabled={i.incluido} onCambio={(v) => item(i.id, { mensual: v })} /></label><label>Pago único<CampoMonto etiqueta={`Pago único de ${i.nombre}`} moneda={d.moneda} valor={i.unico} disabled={i.incluido} onCambio={(v) => item(i.id, { unico: v })} /></label>
                <label>Cantidad<input type="number" min={1} max={9999} value={i.cantidad} onChange={(x) => item(i.id, { cantidad: Math.max(1, Math.floor(Number(x.target.value)) || 1) })} /></label><label className="cz-check"><input type="checkbox" checked={i.incluido} onChange={(x) => item(i.id, { incluido: x.target.checked })} />Incluido, sin costo aparte</label></div>}
              {abierto === i.id && <div className="cz-textos"><div className="cz-r2"><label>Nombre<input value={i.nombre} onChange={(x) => item(i.id, { nombre: x.target.value })} /></label><label>Qué es<input value={i.titulo} onChange={(x) => item(i.id, { titulo: x.target.value })} /></label></div>
                <label>Descripción<textarea rows={2} value={i.desc} onChange={(x) => item(i.id, { desc: x.target.value })} /></label><CampoLista etiqueta="Entregas, una por línea: Entrega | En qué consiste | Cantidad o frecuencia" filas={8} valor={i.puntos} onCambio={(puntos) => item(i.id, { puntos })} /><CampoLista etiqueta="No incluye, uno por línea" filas={2} valor={i.no} onCambio={(no) => item(i.id, { no })} /><CampoLista etiqueta="Plan, una etapa por línea: Etapa | Cóndor | Tu empresa | Plazo | Semanas (1, 2-5, 6+)" filas={6} valor={i.etapas ?? []} onCambio={(etapas) => item(i.id, { etapas })} /></div>}
              {[...i.puntos, ...(i.etapas ?? [])].some((x) => /por definir/i.test(x)) && <p className="cz-ayuda alerta">Hay cantidades o plazos por definir. Complétalos en Editar textos.</p>}
            </article>)}
          </section>

          <section><h2>Valor</h2>
            <div className="cz-r3"><label>Moneda<select value={d.moneda} onChange={(x) => void moneda(x.target.value)}>{Object.keys(MONEDAS).map((m) => <option key={m}>{m}</option>)}</select></label>
              <label>{MONEDAS[d.moneda].impuesto}<select value={d.impuesto.modo} onChange={(x) => cambiar({ impuesto: { ...d.impuesto, modo: x.target.value as Doc["impuesto"]["modo"] } })}><option value="incluido">Incluido en el valor</option><option value="mas">Sumarlo al valor</option><option value="no">No mencionarlo</option></select></label>
              {d.impuesto.modo === "mas" && <label>Porcentaje<input type="number" min={0} max={100} step="0.1" value={d.impuesto.pct} onChange={(x) => cambiar({ impuesto: { ...d.impuesto, pct: Math.min(100, Math.max(0, Number(x.target.value))) } })} /></label>}</div>
            <label className="cz-check"><input type="checkbox" checked={!!d.conjunto} onChange={(x) => cambiar({ conjunto: x.target.checked ? { mensual: t.mensual.bruto || null, unico: t.unico.bruto || null } : null })} />Un solo valor por todos los servicios</label>
            {d.conjunto && <div className="cz-r2"><label>Mensual<CampoMonto etiqueta="Valor mensual conjunto" moneda={d.moneda} valor={d.conjunto.mensual} onCambio={(v) => cambiar((y) => ({ conjunto: { ...y.conjunto!, mensual: v } }))} /></label><label>Pago único<CampoMonto etiqueta="Pago único conjunto" moneda={d.moneda} valor={d.conjunto.unico} onCambio={(v) => cambiar((y) => ({ conjunto: { ...y.conjunto!, unico: v } }))} /></label></div>}
            <label className="cz-check"><input type="checkbox" checked={!!d.descuento} onChange={(x) => cambiar({ descuento: x.target.checked ? { pct: 10, sobre: "mensual" } : null })} />Descuento</label>
            {d.descuento && <div className="cz-r2"><label>Porcentaje<input type="number" min={0} max={100} value={d.descuento.pct} onChange={(x) => cambiar({ descuento: { ...d.descuento!, pct: Math.min(100, Math.max(0, Number(x.target.value))) } })} /></label><label>Se aplica a<select value={d.descuento.sobre} onChange={(x) => cambiar({ descuento: { ...d.descuento!, sobre: x.target.value as "mensual" } })}><option value="mensual">Valor mensual</option><option value="unico">Pago único</option><option value="ambos">Ambos</option></select></label></div>}
            <p className="cz-suma">{t.mensual.total > 0 && <span><b>{valorDe(d, t.mensual)}</b> al mes{d.impuesto.modo === "mas" && `, total ${conMoneda(t.mensual.total, d.moneda)}`}</span>}{t.unico.total > 0 && <span><b>{valorDe(d, t.unico)}</b> pago único{d.impuesto.modo === "mas" && `, total ${conMoneda(t.unico.total, d.moneda)}`}</span>}{!t.mensual.total && !t.unico.total && <span>Sin valor todavía</span>}</p>
          </section>

          <section><h2>Mes a mes</h2><p className="cz-ayuda">Úsalo si el valor cambia en una fecha o si quieres mostrar la inversión en anuncios.</p>
            {d.meses.map((m, n) => { const mes = (x: Partial<typeof m>) => cambiar((v) => ({ meses: v.meses.map((y, k) => (k === n ? { ...y, ...x } : y)) })); return <div className="cz-mes" key={n}><input type="month" aria-label="Mes" value={m.mes} onChange={(x) => x.target.value && mes({ mes: x.target.value })} /><CampoMonto etiqueta="Valor del mes" moneda={d.moneda} valor={m.valor} onCambio={(valor) => mes({ valor })} /><input aria-label="Inversión en anuncios" placeholder="Anuncios: USD 1.200" value={m.pauta} onChange={(x) => mes({ pauta: x.target.value })} /><button type="button" className="cz-mini" onClick={() => cambiar((v) => ({ meses: v.meses.filter((_, k) => k !== n) }))}>Quitar</button></div>; })}
            {d.meses.length > 0 && t.mensual.total > 0 && d.meses[0].valor !== mensualDe(d) && <p className="cz-ayuda alerta">El primer mes no coincide con el valor mensual de {monto(mensualDe(d), d.moneda)}.</p>}
            <button type="button" className="btn chico" onClick={agregarMes}>{Ico.mas({ t: 14 })} Agregar mes</button>
          </section>

          <section><h2>Condiciones</h2><CampoLista etiqueta="Una por línea: Tema | Texto. La moneda y la validez se agregan solas." filas={6} valor={d.condiciones} onCambio={(condiciones) => cambiar({ condiciones })} /></section>

          <section><h2>Presentación</h2>
            <div className="cz-portadas" role="group" aria-label="Portada">{LINEAS.map((k: Linea) => <button type="button" key={k} aria-pressed={d.portada === k} className={d.portada === k ? "on" : ""} onClick={() => cambiar({ portada: k })} title={`Portada ${k}`}><img src={`/condor/pdf/brochure-condor-${k}.jpg`} alt={`Portada ${k}`} loading="lazy" /></button>)}</div>
            <label>Título<input value={d.titulo ?? ""} placeholder={tituloDe({ ...d, titulo: null })} onChange={(x) => cambiar({ titulo: x.target.value || null })} /></label>
            <label>Introducción<textarea rows={2} value={d.intro ?? ""} placeholder={introDe({ ...d, intro: null })} onChange={(x) => cambiar({ intro: x.target.value || null })} /></label>
            <div className="cz-r2"><label>Fecha<input type="date" value={d.fecha} onChange={(x) => x.target.value && cambiar({ fecha: x.target.value })} /></label><label>Válida hasta<input type="date" value={d.valida_hasta} onChange={(x) => cambiar({ valida_hasta: x.target.value })} /></label></div>
            <label className="cz-check"><input type="checkbox" checked={d.detalle} onChange={(x) => cambiar({ detalle: x.target.checked })} />Mostrar las entregas</label>
            {d.detalle && d.items.some((i) => i.clave === "one") && <label className="cz-check"><input type="checkbox" checked={conSeccion(d, "servicio")} onChange={() => alternar("servicio")} />Detallar los cuatro servicios de Cóndor One</label>}
            <label className="cz-check"><input type="checkbox" checked={conSeccion(d, "plan")} onChange={() => alternar("plan")} />Mostrar el plan de trabajo</label>
            <label>Experiencia<select value={d.experiencia ?? experienciaClave(d)} onChange={(x) => cambiar({ experiencia: x.target.value })}>{EXPERIENCIAS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
          </section>
          {eventos.length > 0 && <section><h2>Historial</h2><ol className="cz-hist">{eventos.map((x) => <li key={x.id}><b>{TIPO[x.tipo] ?? x.tipo}</b>{x.texto && ` · ${x.texto}`}<small>{x.autor} · {new Date(x.creado_en).toLocaleString("es-CL", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</small></li>)}</ol></section>}
        </fieldset>

        <section className="cz-previa" aria-label="Vista previa">
          <div className="lead-vistas" role="tablist"><button role="tab" aria-selected={vista === "pdf"} className={vista === "pdf" ? "on" : ""} onClick={() => setVista("pdf")}>PDF</button><button role="tab" aria-selected={vista === "web"} className={vista === "web" ? "on" : ""} onClick={() => setVista("web")}>Página web</button></div>
          <div className="cz-visor">{vista === "pdf" ? <Suspense fallback={<p className="vacio">Preparando la vista previa…</p>}><VistaPdf d={d} numero={numero} enlace={enlaceDe(c)} /></Suspense> : <div className="cz-web" inert><HojaCliente v={{ numero, version: c.version, estado: "enviada", doc: d, vencida: false, aceptada_en: null, aceptada_por: null }} /></div>}</div>
        </section>
      </div>
    </div>
    {enviar && c.publicado && <Enviar c={c} onCerrar={() => { setEnviar(false); void cargarEventos(); }} onCambio={setC} />}
  </div>;
}

const experienciaClave = (d: Doc) => { const x = experienciaDe(d); return !x ? "ninguna" : "caso" in x ? x.caso.slug : "paginas"; };
/** En el mes a mes va el valor como se conversa: neto si el impuesto se suma aparte. */
const mensualDe = (d: Doc) => { const m = calcular(d).mensual; return d.impuesto.modo === "mas" ? m.neto : m.total; };

/** jsonb devuelve las claves en otro orden: se ordenan para poder comparar. */
function ordenar(x: unknown): unknown {
  if (Array.isArray(x)) return x.map(ordenar);
  if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => [k, ordenar(v)]));
  return x;
}
