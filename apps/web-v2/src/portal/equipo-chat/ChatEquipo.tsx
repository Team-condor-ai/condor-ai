import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Ico } from "../disenio/iconos";
import { useSesion } from "../auth/sesion";
import { Modal } from "../disenio/Dialogos";
import { useEquipo, type Persona } from "../staff/personas";
import { CabeceraCanal, type Vista } from "./CabeceraCanal";
import { CrearCanal, EliminarCanal, RenombrarCanal } from "./CanalDialogos";
import { cargoDe } from "./cargos";
import { Conversacion } from "./Conversacion";
import { abrirDirecto, archivarCanal, limpiarFotos, nombreVisible, SISTEMA, tieneDocumento, useCanales, type Canal } from "./datos";
import { Documento } from "./Documento";
import { cerrarFlotanteDe, ponerFlotante, useAngosta } from "./flotante";
import { Avatar } from "./Mensaje";
import { textoPlano } from "./texto";
import "./chat-equipo.css";

const hora = (iso: string) => new Date(iso).toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" });
function cuando(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso), hoy = new Date();
  if (d.toDateString() === hoy.toDateString()) return hora(iso);
  const dias = Math.floor((hoy.getTime() - d.getTime()) / 86400000);
  return dias < 7 ? d.toLocaleDateString("es-CL", { weekday: "short" }) : d.toLocaleDateString("es-CL", { day: "numeric", month: "short" });
}

const LLAVE_ANCHO = "eq-ancho-chat";
const anchoGuardado = () => { try { return Math.min(70, Math.max(25, Number(localStorage.getItem(LLAVE_ANCHO)) || 42)); } catch { return 42; } };

/**
 * Chat interno del equipo (20-dic-2026): #general, canales por área, tema o tarea y mensajes directos. Solo vive en
 * las rutas de staff y se carga en diferido; la seguridad real está en la base (ver `datos.ts`).
 *
 * A la izquierda los canales y las personas; a la derecha el canal, que se ve de tres maneras (`?vista=`): el chat,
 * su documento, o los dos lado a lado. En celular, una cosa a la vez.
 */
export default function ChatEquipo() {
  const yo = useSesion().email?.toLowerCase() ?? null;
  const equipo = useEquipo();
  const { canales, error, recargar } = useCanales();
  const [params, setParams] = useSearchParams();
  const pedido = params.get("c");
  const angosta = useAngosta();
  const [dialogo, setDialogo] = useState<"crear" | "renombrar" | "eliminar" | null>(null);
  const [aviso, setAviso] = useState("");
  const [irA, setIrA] = useState<string | null>(params.get("m"));
  // Estables: el Modal reenfoca su primer campo cada vez que cambia `onCerrar`, y esta página se vuelve a
  // pintar con cada aviso de Realtime.
  const cerrarDialogo = useCallback(() => setDialogo(null), []);
  const llego = useCallback(() => setIrA(null), []);

  // Fotos que quedaron a medio borrar la última vez (se cerró la pestaña, se cortó internet).
  useEffect(() => { void limpiarFotos(); }, []);

  const persona = (email: string | null) => (email ? equipo.find((p) => p.email === email) : undefined);
  const grupos = useMemo(() => {
    const de = (f: (k: Canal) => boolean) => (canales ?? []).filter((k) => k.tipo === "canal" && f(k));
    return {
      equipo: de((k) => k.visibilidad === "equipo" && !k.archivado_en),
      privados: de((k) => k.visibilidad === "privado" && !k.archivado_en),
      archivados: de((k) => !!k.archivado_en),
    };
  }, [canales]);
  const directos = useMemo(() => new Map((canales ?? []).filter((k) => k.tipo === "directo").map((k) => [k.con_email, k])), [canales]);
  const companeros = equipo.filter((p) => p.email !== yo).sort((a, b) => a.completo.localeCompare(b.completo, "es"));
  // Sin canal elegido, en escritorio se abre #general.
  const general = grupos.equipo.find((k) => k.es_base) ?? null;
  const actual = (canales ?? []).find((k) => k.id === pedido) ?? (pedido ? null : general);

  const pedida = params.get("vista");
  let vista: Vista = actual && tieneDocumento(actual) && (pedida === "documento" || pedida === "dividido") ? pedida : "chat";
  if (angosta && vista === "dividido") vista = "documento";
  // Tareas y privados: no hay selector de vista. El documento se abre en una ventana sobre el chat (`vista=dividido`)
  // y solo ocupa la página cuando el chat está desprendido.
  const conVentana = !!actual && tieneDocumento(actual) && actual.visibilidad === "privado";
  const info = conVentana && (pedida === "dividido" || (angosta && pedida === "documento"));
  if (info) vista = "chat";

  const abrir = useCallback((id: string | null, v: Vista = "chat") => {
    setParams((antes) => {
      const p = new URLSearchParams(antes);
      p.delete("m");
      if (id) p.set("c", id); else p.delete("c");
      if (v === "chat") p.delete("vista"); else p.set("vista", v);
      return p;
    }, { replace: true });
  }, [setParams]);

  // El canal abierto ya no está en mi lista: lo eliminaron, o dejé de participar en la tarea.
  const perdido = canales !== null && pedido !== null && !canales.some((k) => k.id === pedido);
  const vistos = useRef(new Set<string>());
  useEffect(() => { canales?.forEach((k) => vistos.current.add(k.id)); }, [canales]);
  useEffect(() => {
    if (!perdido) return;
    setAviso(vistos.current.has(pedido!) ? "Ese canal ya no está disponible para ti. Te llevamos a #general." : "No tienes acceso a ese canal, o ya no existe.");
    setDialogo(null);
    abrir(null);
  }, [perdido, pedido, abrir]);
  useEffect(() => {
    if (!aviso) return;
    const t = window.setTimeout(() => setAviso(""), 7000);
    return () => window.clearTimeout(t);
  }, [aviso]);

  // Si el chat vuelve a verse en la página, el panel flotante del mismo canal sobra. Depende solo de lo que se ve
  // acá: al desprender, el panel se abre un instante antes de que cambie la vista.
  const aLaVista = actual && vista !== "documento" && tieneDocumento(actual) ? actual.id : null;
  useEffect(() => { if (aLaVista) cerrarFlotanteDe(aLaVista); }, [aLaVista]);

  async function archivar(k: Canal, si: boolean) {
    try {
      await archivarCanal(k.id, si);
      await recargar();
      setAviso(si ? `Se archivó #${k.nombre}. Queda en «Archivados», solo para leer.` : `#${k.nombre} volvió a la lista de canales.`);
    } catch (e) { setAviso((e as Error).message); }
  }

  async function abrirCon(p: Persona) {
    const ya = directos.get(p.email);
    if (ya) { abrir(ya.id); return; }
    try {
      setAviso("");
      const id = await abrirDirecto(p.email);
      await recargar();
      abrir(id);
    } catch (e) {
      setAviso("No se pudo abrir el chat: " + (e as Error).message);
    }
  }

  const titulo = (k: Canal) => (k.tipo === "canal" ? nombreVisible(k) : persona(k.con_email)?.completo ?? k.con_email ?? "Directo");
  const subtitulo = (k: Canal) => {
    if (k.tipo === "directo") return `${cargoDe(persona(k.con_email)?.completo)} · Mensaje directo`;
    if (k.visibilidad === "equipo") return `${k.descripcion ?? "Canal del equipo"}${k.archivado_en ? " · Solo lectura" : ""}`;
    const quienes = `Privado · ${k.personas?.length ?? 0} ${k.personas?.length === 1 ? "persona" : "personas"}`;
    return `${k.es_automatico ? "Tarea · " : ""}${quienes}${k.archivado_en ? " · Solo lectura" : k.descripcion ? ` · ${k.descripcion}` : ""}`;
  };
  const previa = (k: Canal) => {
    if (!k.ultimo_texto) return <i>Sin mensajes</i>;
    if (k.ultimo_autor === SISTEMA) return k.ultimo_texto;
    const quien = k.ultimo_autor === yo ? "Tú" : persona(k.ultimo_autor)?.nombre ?? k.ultimo_autor?.split("@")[0];
    return <>{k.tipo === "canal" || k.ultimo_autor === yo ? `${quien}: ` : ""}{textoPlano(k.ultimo_texto, equipo)}</>;
  };
  const icono = (k: Canal) => (k.es_automatico ? Ico.plan({ t: 17 }) : k.visibilidad === "privado" ? Ico.candado({ t: 16 }) : "#");
  const meta = (k: Canal | undefined) => (
    <span className="chat-conv-meta"><small>{cuando(k?.ultimo_en ?? null)}</small>
      {k && k.sin_leer > 0 && <em className={k.menciones > 0 ? "mencion" : ""} title={k.menciones > 0 ? `${k.menciones} te mencionan` : `${k.sin_leer} sin leer`}>{k.menciones > 0 ? "@" : ""}{k.sin_leer > 99 ? "99+" : k.sin_leer}</em>}</span>
  );
  const fila = (k: Canal) => (
    <li key={k.id}>
      <button className={`chat-conv${k.id === actual?.id ? " on" : ""}${k.sin_leer ? " nuevo" : ""}`} onClick={() => abrir(k.id)} aria-current={k.id === actual?.id || undefined}>
        <span className="chat-av eq-av-canal" aria-hidden="true">{icono(k)}</span>
        <span className="chat-conv-txt"><b title={k.titulo ?? undefined}>{k.titulo ?? k.nombre}</b><small>{previa(k)}</small></span>
        {meta(k)}
      </button>
    </li>
  );

  const cerrarInfo = useCallback(() => abrir(actual?.id ?? null), [abrir, actual?.id]);

  /** Saltar a un mensaje desde el documento: si el chat no está a la vista, se abre al lado (o encima, en celular). */
  function irAMensaje(id: string) {
    if (info) cerrarInfo();
    else if (vista === "documento") { abrir(actual!.id, angosta ? "chat" : "dividido"); }
    setIrA(id);
  }

  const avatar = actual?.tipo === "directo" && actual.con_email
    ? <Avatar email={actual.con_email} persona={persona(actual.con_email)} />
    : actual && <span className="chat-av eq-av-canal" aria-hidden="true">{icono(actual)}</span>;
  const conDocumento = vista !== "chat";
  const cabecera = actual && (
    <CabeceraCanal canal={actual} titulo={titulo(actual)} subtitulo={subtitulo(actual)} avatar={avatar} vista={vista} onVista={(v) => abrir(actual.id, v)}
      onInfo={conVentana && vista === "chat" ? () => abrir(actual.id, "dividido") : undefined}
      onDesprender={() => { ponerFlotante(actual.id); if (tieneDocumento(actual)) abrir(actual.id, "documento"); }}
      onRenombrar={() => setDialogo("renombrar")} onArchivar={(si) => void archivar(actual, si)} onEliminar={() => setDialogo("eliminar")}
      volver={<button type="button" className={`btn chico${conDocumento ? "" : " solo-movil"}`} onClick={() => abrir(conDocumento && !angosta ? actual.id : null)}>← Canales</button>} />
  );

  return (
    <>
      <div className="barra"><h1>Chat del equipo</h1></div>
      {aviso && <p className="eq-aviso" role="status">{aviso}<button type="button" onClick={() => setAviso("")} aria-label="Cerrar aviso">{Ico.cerrar({ t: 12 })}</button></p>}
      <div className={`cuerpo chat-bandeja eq-chat${pedido ? " con-chat" : ""}${conDocumento ? " con-doc" : ""}`}>
        {!conDocumento && (
          <div className="chat-lado" role="navigation" aria-label="Canales del equipo">
            <div className="chat-convs">
              <p className="eq-seccion">
                <span>Canales</span>
                <button type="button" className="eq-nuevo" onClick={() => setDialogo("crear")} title="Crear canal" aria-label="Crear canal">{Ico.mas({ t: 14 })}</button>
              </p>
              <ul>{canales === null ? <li className="chat-vacio-lado">Cargando…</li> : grupos.equipo.map(fila)}</ul>

              {grupos.privados.length > 0 && <>
                <p className="eq-seccion"><span>Tareas y privados</span></p>
                <ul>{grupos.privados.map(fila)}</ul>
              </>}

              <p className="eq-seccion"><span>Mensajes directos</span></p>
              <ul>
                {companeros.length === 0 ? <li className="chat-vacio-lado">Cargando…</li> : companeros.map((p) => {
                  const k = directos.get(p.email);
                  return (
                    <li key={p.email}>
                      <button className={`chat-conv${k && k.id === actual?.id ? " on" : ""}${k?.sin_leer ? " nuevo" : ""}`} onClick={() => void abrirCon(p)}>
                        <Avatar email={p.email} persona={p} />
                        <span className="chat-conv-txt"><b>{p.completo}</b><small>{k ? previa(k) : cargoDe(p.completo)}</small></span>
                        {meta(k)}
                      </button>
                    </li>
                  );
                })}
              </ul>

              {grupos.archivados.length > 0 && (
                <details className="eq-archivo" open={actual?.archivado_en ? true : undefined}>
                  <summary className="eq-seccion"><span>Archivados ({grupos.archivados.length})</span></summary>
                  <ul>{grupos.archivados.map(fila)}</ul>
                </details>
              )}
            </div>
            {error && <p className="aviso-error eq-error">{error}</p>}
          </div>
        )}

        {actual && yo ? (
          conDocumento
            ? <Dividido chat={vista === "dividido"}
                documento={<Documento key={`doc-${actual.id}`} canal={actual} yo={yo} equipo={equipo} cabecera={cabecera} onIrAMensaje={irAMensaje} />}
                conversacion={vista === "dividido" && <Conversacion key={`chat-${actual.id}`} canal={actual} yo={yo} equipo={equipo} irA={irA} alLlegar={llego} enfocar={false} cabecera={
                  <header className="chat-cab eq-cab-chat"><div><b>Chat del canal</b></div>
                    <span className="chat-cab-acc">
                      <button type="button" className="eq-boton" onClick={() => { ponerFlotante(actual.id); abrir(actual.id, "documento"); }} title="Desprender el chat" aria-label="Desprender el chat">{Ico.expandir({ t: 15 })}</button>
                      <button type="button" className="eq-boton" onClick={() => abrir(actual.id, "documento")} title="Ocultar el chat" aria-label="Ocultar el chat">{Ico.cerrar({ t: 14 })}</button>
                    </span>
                  </header>} />} />
            : <section className="chat-zona"><Conversacion key={actual.id} canal={actual} yo={yo} equipo={equipo} irA={irA} alLlegar={llego} cabecera={cabecera} /></section>
        ) : (
          <section className="chat-zona"><div className="chat-elige">{Ico.chat({ t: 30 })}<b>{canales === null ? "Cargando…" : "Elige un canal o una persona"}</b><small>Solo el equipo ve este chat. Los clientes no tienen acceso.</small></div></section>
        )}
      </div>

      {info && actual && yo && (
        <Modal tamano="lg" className="eq-info" titulo={titulo(actual)} subtitulo={subtitulo(actual)} onCerrar={cerrarInfo}>
          <Documento key={`info-${actual.id}`} canal={actual} yo={yo} equipo={equipo} cabecera={null} onIrAMensaje={irAMensaje} />
        </Modal>
      )}
      {dialogo === "crear" && yo && <CrearCanal equipo={equipo} yo={yo} onCerrar={cerrarDialogo} onCreado={async (id) => { setDialogo(null); await recargar(); abrir(id); }} />}
      {dialogo === "renombrar" && actual && <RenombrarCanal canal={actual} onCerrar={cerrarDialogo} onListo={() => { setDialogo(null); void recargar(); }} />}
      {dialogo === "eliminar" && actual && <EliminarCanal canal={actual} onCerrar={cerrarDialogo} onListo={(que) => {
        setDialogo(null);
        if (que === "archivado") setAviso(`Se archivó #${actual.nombre}. Queda en «Archivados», solo para leer.`);
        else { setAviso(`Se eliminó #${actual.nombre}. Te llevamos a #general.`); abrir(null); }
        void recargar();
      }} />}
    </>
  );
}

/** Documento a la izquierda y chat a la derecha, con una barra para repartir el ancho (también con las flechas). */
function Dividido({ chat, documento, conversacion }: { chat: boolean; documento: React.ReactNode; conversacion: React.ReactNode }) {
  const caja = useRef<HTMLElement>(null);
  const moviendo = useRef(false);
  const [ancho, setAncho] = useState(anchoGuardado);
  const fijar = (n: number) => {
    const v = Math.round(Math.min(70, Math.max(25, n)));
    setAncho(v);
    try { localStorage.setItem(LLAVE_ANCHO, String(v)); } catch { /* no importa */ }
  };
  return (
    <section ref={caja} className={`eq-dividido${chat ? " con-lado" : ""}`} style={chat ? { gridTemplateColumns: `minmax(0, ${100 - ancho}fr) 14px minmax(0, ${ancho}fr)` } : undefined}>
      {documento}
      {chat && (
        <div className="eq-barra" role="separator" aria-orientation="vertical" aria-label="Ancho del chat" aria-valuenow={ancho} aria-valuemin={25} aria-valuemax={70} tabIndex={0}
          onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); moviendo.current = true; }}
          onPointerMove={(e) => { const r = caja.current?.getBoundingClientRect(); if (moviendo.current && r) fijar(((r.right - e.clientX) / r.width) * 100); }}
          onPointerUp={() => { moviendo.current = false; }} onPointerCancel={() => { moviendo.current = false; }}
          onKeyDown={(e) => { if (e.key === "ArrowLeft") fijar(ancho + 3); if (e.key === "ArrowRight") fijar(ancho - 3); }} />
      )}
      {conversacion}
    </section>
  );
}
