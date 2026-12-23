import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { sb } from "../lib/supabase";
import { Ico } from "../disenio/iconos";
import { Cajon } from "../disenio/Dialogos";
import { useConfirmacion } from "../disenio/Confirmacion";
import { MONEDAS, monto } from "./tipos";
import { type ServicioConPrecio, cargarServicios, guardarServicio, icono } from "./catalogo";
import { CampoLista, CampoMonto } from "./CampoMonto";
import "./cotizador.css";

export function Servicios() {
  const confirmar = useConfirmacion();
  const [lista, setLista] = useState<ServicioConPrecio[] | null>(null), [error, setError] = useState(""), [s, setS] = useState<ServicioConPrecio | null>(null), [guardando, setGuardando] = useState(false);
  const cargar = () => cargarServicios().then(setLista).catch((e: Error) => { setError(e.message); setLista([]); });
  useEffect(() => { void cargar(); }, []);
  const poner = (x: Partial<ServicioConPrecio>) => setS((v) => v && { ...v, ...x });
  async function guardar() {
    if (!s) return;
    if (!s.nombre.trim()) return setError("Escribe el nombre del servicio.");
    setGuardando(true); setError("");
    try { await guardarServicio(s); await cargar(); setS(null); } catch (e) { setError((e as Error).message); }
    setGuardando(false);
  }
  async function borrar() {
    if (!s || !(await confirmar("Eliminar este servicio", "Las cotizaciones que ya lo usan no cambian.", "Eliminar"))) return;
    const { error: e } = await sb.from("cotizador_servicios").delete().eq("clave", s.clave);
    if (e) return setError("No se pudo eliminar: " + e.message);
    setS(null); await cargar();
  }
  return <>
    <div className="barra"><h1>Servicios y precios</h1><Link className="btn" to="/acceso/cotizaciones">Volver</Link>
      <button className="btn solido" onClick={() => { setError(""); setS({ clave: "propio-" + crypto.randomUUID().slice(0, 8), nombre: "", titulo: "", desc: "", puntos: [], no: [], condiciones: [], propio: true, precios: {} }); }}>{Ico.mas({ t: 15 })} Nuevo servicio</button></div>
    <div className="cuerpo">
      <p className="cz-ayuda">El precio base se carga solo al agregar el servicio a una cotización, y ahí se puede cambiar. Las cotizaciones ya hechas no se modifican.</p>
      {error && !s && <p className="aviso-error" role="alert">{error}</p>}
      {!lista ? <p className="vacio">Cargando…</p> : <div className="cz-lista serv">{lista.map((x) => (
        <article key={x.clave}><button type="button" onClick={() => { setError(""); setS(x); }}>
          <img src={icono(x.clave)} alt="" /><span className="cz-emp"><b>{x.nombre}</b><small>{x.titulo}</small></span>
          <span className="cz-precios">{Object.entries(x.precios).filter(([, p]) => p.mensual || p.unico).map(([m, p]) => <small key={m}><b>{m}</b> {[p.mensual && `${monto(p.mensual, m)} al mes`, p.unico && `${monto(p.unico, m)} único`].filter(Boolean).join(" + ")}</small>)}{!Object.values(x.precios).some((p) => p.mensual || p.unico) && <small>Sin precio base</small>}</span>
        </button></article>))}</div>}
    </div>
    {s && <Cajon titulo={s.nombre || "Nuevo servicio"} onCerrar={() => setS(null)} pie={<>{error && <p className="aviso-error izq" role="alert">{error}</p>}{s.propio && lista?.some((x) => x.clave === s.clave) && <button className="btn" onClick={borrar}>Eliminar</button>}<button className="btn solido" onClick={guardar} disabled={guardando}>{guardando ? "Guardando…" : "Guardar"}</button></>}>
      <div className="cz-form">
        <h3>Precio base</h3>
        <div className="cz-tabla-p"><span>Moneda</span><span>Mensual</span><span>Pago único</span>
          {Object.keys(MONEDAS).map((m) => { const p = s.precios[m] ?? { mensual: null, unico: null }; return [<b key={m}>{m}</b>, ...(["mensual", "unico"] as const).map((k) => <CampoMonto key={m + k} etiqueta={`${k === "unico" ? "Pago único" : "Mensual"} en ${m}`} moneda={m} valor={p[k]} onCambio={(n) => poner({ precios: { ...s.precios, [m]: { ...p, [k]: n } } })} />)]; })}
        </div>
        <h3>Textos</h3>
        <label>Nombre<input value={s.nombre} onChange={(e) => poner({ nombre: e.target.value })} /></label>
        <label>Qué es<input value={s.titulo} onChange={(e) => poner({ titulo: e.target.value })} /></label>
        <label>Descripción<textarea rows={2} value={s.desc} onChange={(e) => poner({ desc: e.target.value })} /></label>
        <CampoLista etiqueta="Entregas, una por línea: Entrega | En qué consiste | Cantidad o frecuencia" filas={8} valor={s.puntos} onCambio={(puntos) => poner({ puntos })} />
        <CampoLista etiqueta="No incluye, uno por línea" filas={3} valor={s.no} onCambio={(no) => poner({ no })} />
        <CampoLista etiqueta="Plan, una etapa por línea: Etapa | Cóndor | Tu empresa | Plazo | Semanas (1, 2-5, 6+)" filas={6} valor={s.etapas ?? []} onCambio={(etapas) => poner({ etapas })} />
        <CampoLista etiqueta="Condiciones que agrega, una por línea: Tema | Texto" filas={3} valor={s.condiciones} onCambio={(condiciones) => poner({ condiciones })} />
      </div>
    </Cajon>}
  </>;
}
