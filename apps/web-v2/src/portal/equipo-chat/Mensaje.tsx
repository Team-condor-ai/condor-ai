import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Ico } from "../disenio/iconos";
import { iniciales, tono, type Persona } from "../staff/personas";
import { cargoDe } from "./cargos";
import { RAPIDOS } from "./emojis";
import { enlaceImagen, LISTAS, SISTEMA, type Lista, type MensajeEquipo } from "./datos";
import { Menu, type Opcion } from "./Menu";
import { Reacciones } from "./Reacciones";
import { SelectorEmoji } from "./SelectorEmoji";
import { aEditar, aGuardar, pintarTexto, quienes, textoPlano, type Etiqueta } from "./texto";

const hora = (iso: string) => new Date(iso).toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" });
const completa = (iso: string) => new Date(iso).toLocaleString("es-CL", { dateStyle: "full", timeStyle: "short" });
const peso = (b: number | null) => (!b ? "" : b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

export function Avatar({ email, persona, chico, mini }: { email: string; persona?: Persona; chico?: boolean; mini?: boolean }) {
  const nombre = persona?.completo ?? email.split("@")[0];
  return (
    <span className={`chat-av${chico ? " eq-av-chico" : ""}${mini ? " eq-av-mini" : ""}`}
      style={persona?.foto ? undefined : { background: tono(email) }} aria-hidden="true">
      {persona?.foto ? <img src={persona.foto} alt="" /> : iniciales(nombre)}
    </span>
  );
}

/**
 * Una foto del bucket privado: la URL firmada se pide al mostrarla. Si el enlace venció antes de que el
 * navegador la bajara (una galería larga que se deja abierta), se pide otro una vez.
 */
export function FotoPrivada({ ruta, vida, alt, className = "eq-foto", titulo, onAmpliar }: {
  ruta: string; vida: number; alt: string; className?: string; titulo?: string; onAmpliar: (url: string) => void;
}) {
  const [url, setUrl] = useState<string | null>(null);
  const [falla, setFalla] = useState(false);
  const reintentada = useRef(false);
  useEffect(() => {
    let vivo = true;
    void enlaceImagen(ruta, vida).then((u) => { if (vivo) { setUrl(u); setFalla(!u); } });
    return () => { vivo = false; };
  }, [ruta, vida]);

  async function otraVez() {
    if (reintentada.current) { setFalla(true); return; }
    reintentada.current = true;
    const u = await enlaceImagen(ruta, vida, true);
    setUrl(u); setFalla(!u);
  }

  if (falla) return <span className={`${className} sin-foto`}>Foto no disponible</span>;
  if (!url) return <span className={`${className} cargando`} />;
  return (
    <button type="button" className={className} title={titulo} onClick={() => void enlaceImagen(ruta, vida).then((u) => onAmpliar(u ?? url))}>
      <img src={url} alt={alt} loading="lazy" onError={() => void otraVez()} />
    </button>
  );
}

/** Visor ampliado. Esc o clic afuera lo cierran. */
export function Lightbox({ url, pie, onCerrar, onAntes, onDespues }: { url: string; pie?: React.ReactNode; onCerrar: () => void; onAntes?: () => void; onDespues?: () => void }) {
  useEffect(() => {
    const t = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); onCerrar(); }
      if (e.key === "ArrowLeft") onAntes?.();
      if (e.key === "ArrowRight") onDespues?.();
    };
    window.addEventListener("keydown", t);
    const html = document.documentElement; const antes = html.style.overflow; html.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", t); html.style.overflow = antes; };
  }, [onCerrar, onAntes, onDespues]);
  return createPortal(
    <div className="eq-visor" role="dialog" aria-modal="true" aria-label="Foto ampliada" onMouseDown={(e) => e.target === e.currentTarget && onCerrar()}>
      <button type="button" className="eq-visor-x" onClick={onCerrar} aria-label="Cerrar">{Ico.cerrar({ t: 18 })}</button>
      <img src={url} alt="" />
      {pie && <div className="eq-visor-pie">{pie}</div>}
      {onAntes && <button type="button" className="eq-visor-x izq" onClick={onAntes} aria-label="Foto anterior">‹</button>}
      {onDespues && <button type="button" className="eq-visor-x der" onClick={onDespues} aria-label="Foto siguiente">›</button>}
    </div>,
    document.body,
  );
}

/** El cuadro para editar un mensaje propio, en el mismo lugar del mensaje. */
function Edicion({ m, equipo, onGuardar, onCancelar }: { m: MensajeEquipo; equipo: Persona[]; onGuardar: (t: string) => Promise<void>; onCancelar: () => void }) {
  const [inicial] = useState(() => aEditar(m.texto ?? "", equipo));
  const [texto, setTexto] = useState(inicial.texto);
  const [guardando, setGuardando] = useState(false);
  const etiquetas: Etiqueta[] = inicial.etiquetas;
  const vacio = !texto.trim() && !m.imagen_ruta;
  async function guardar() {
    if (vacio || guardando) return;
    setGuardando(true);
    await onGuardar(aGuardar(texto, etiquetas));
    setGuardando(false);
  }
  return (
    <form className="eq-edicion" onSubmit={(e) => { e.preventDefault(); void guardar(); }}>
      <textarea autoFocus value={texto} maxLength={4000} rows={Math.min(8, texto.split("\n").length + 1)} aria-label="Editar mensaje"
        onChange={(e) => setTexto(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") { e.preventDefault(); onCancelar(); }
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void guardar(); }
        }} />
      <span><button type="button" className="btn chico" onClick={onCancelar}>Cancelar</button>
        <button type="submit" className="btn chico solido" disabled={vacio || guardando}>{guardando ? "Guardando…" : "Guardar"}</button></span>
    </form>
  );
}

/** Lo que se puede hacer con un mensaje. Lo que no viene, no se ofrece. */
export type AccionesMensaje = {
  onResponder?: (m: MensajeEquipo) => void;
  onEditar?: (m: MensajeEquipo, texto: string) => Promise<void>;
  onEliminar?: (m: MensajeEquipo) => void;
  onReaccionar?: (m: MensajeEquipo, emoji: string) => void;
  onADocumento?: (m: MensajeEquipo, lista: Lista) => void;
  onAlCerebro: (m: MensajeEquipo) => void;
};

/**
 * Una fila del chat del equipo (21-dic-2026): avatar, nombre, cargo, hora y el mensaje.
 *
 * Si responde a otro, encima va la cita en una línea — mini avatar, autor y un trozo del texto — unida al
 * avatar por una línea curva (`.eq-cita-linea`), al estilo de Discord. Al hacer clic, la lista salta al
 * mensaje original y lo resalta un momento.
 */
export function Mensaje({ m, seguido, persona, equipo, yo, vida, acciones, onIrACita, onAmpliar, resaltado }: {
  m: MensajeEquipo;
  /** Sigue a otro mensaje del mismo autor: sin avatar ni cabecera (la hora sale al pasar el cursor). */
  seguido?: boolean;
  persona?: Persona;
  equipo: Persona[];
  yo: string;
  /** Segundos que vale el enlace a una foto de este canal. */
  vida: number;
  acciones: AccionesMensaje;
  onIrACita: (id: string) => void;
  onAmpliar: (url: string) => void;
  resaltado: boolean;
}) {
  const [editando, setEditando] = useState(false);
  const [eligiendo, setEligiendo] = useState(false);
  const barra = useRef<HTMLSpanElement>(null);
  if (m.autor_email === SISTEMA) return <p className="eq-sistema" id={`eq-msg-${m.id}`}>{m.texto}<time dateTime={m.creado_en} title={completa(m.creado_en)}>{hora(m.creado_en)}</time></p>;

  const mio = m.autor_email === yo;
  const eliminado = m.eliminado_en !== null;
  const meMenciona = m.menciones?.includes(yo) ?? false;
  const citaPersona = m.cita_autor ? equipo.find((p) => p.email === m.cita_autor) : undefined;
  const { onEditar, onEliminar, onADocumento, onReaccionar } = acciones;
  const reacciones = m.reacciones ?? [];

  const opciones: Opcion[] = [
    ...(onReaccionar ? [{ emojis: RAPIDOS, elegir: (e: string) => onReaccionar(m, e), mas: () => setEligiendo(true) }] : []),
    // Sin cursor no hay globo que diga quién reaccionó: se lee acá.
    ...reacciones.map((r) => ({ rotulo: `${r.emoji} ${quienes(r.personas, equipo, yo)}`, soloTactil: true })),
    ...(onADocumento ? [{ rotulo: "Enviar a documento" }, ...LISTAS.map((l) => ({ texto: l.texto, icono: Ico.plan({ t: 15 }), hacer: () => onADocumento(m, l.id) })), { rotulo: "Mensaje" }] : []),
    { texto: "Registrar en el cerebro", icono: Ico.memoria({ t: 15 }), hacer: () => acciones.onAlCerebro(m) },
    ...(mio && onEditar ? [{ texto: "Editar", icono: Ico.editar({ t: 15 }), hacer: () => setEditando(true) }] : []),
    ...(mio && onEliminar ? [{ texto: "Eliminar", icono: Ico.eliminar({ t: 15 }), hacer: () => onEliminar(m), peligro: true }] : []),
  ];

  return (
    <div id={`eq-msg-${m.id}`}
      className={`eq-msg${mio ? " mio" : ""}${m.pendiente ? " pendiente" : ""}${meMenciona ? " mencionado" : ""}${resaltado ? " resaltado" : ""}${m.responde_a ? " con-cita" : ""}${seguido ? " seguido" : ""}`}>
      {m.responde_a && (
        <button type="button" className="eq-cita" onClick={() => onIrACita(m.responde_a!)}
          title="Ir al mensaje original">
          <span className="eq-cita-linea" aria-hidden="true" />
          {m.cita_autor
            ? <>
                <Avatar email={m.cita_autor} persona={citaPersona} mini />
                <b>{citaPersona?.completo ?? m.cita_autor.split("@")[0]}</b>
                <span className="eq-cita-txt">
                  {m.cita_texto ? textoPlano(m.cita_texto, equipo) : m.cita_tiene_imagen ? "[Imagen]" : "Mensaje eliminado"}
                  {m.cita_texto && m.cita_tiene_imagen ? " [Imagen]" : ""}
                </span>
              </>
            : <span className="eq-cita-txt">Mensaje no disponible</span>}
        </button>
      )}

      {seguido
        ? <time className="eq-hora-lado" dateTime={m.creado_en} title={completa(m.creado_en)}>{m.pendiente ? "…" : hora(m.creado_en)}</time>
        : <Avatar email={m.autor_email} persona={persona} chico />}
      <div className="eq-msg-cuerpo">
        {!seguido && <div className="eq-msg-cab">
          <b>{persona?.completo ?? m.autor_email.split("@")[0]}</b>
          <span className="eq-cargo">{cargoDe(persona?.completo)}</span>
          <time dateTime={m.creado_en} title={completa(m.creado_en)}>{m.pendiente ? "Enviando…" : hora(m.creado_en)}</time>
          {m.editado_en && !eliminado && <small className="eq-editado" title={`Editado: ${completa(m.editado_en)}`}>editado</small>}
        </div>}
        {eliminado ? <p className="eq-eliminado">Mensaje eliminado</p> : <>
          {m.previaLocal
            ? <button type="button" className="eq-foto" onClick={() => onAmpliar(m.previaLocal!)}><img src={m.previaLocal} alt={m.imagen_nombre ?? "Foto"} /></button>
            : m.imagen_ruta && <FotoPrivada ruta={m.imagen_ruta} vida={vida} alt={m.imagen_nombre ?? "Foto"} titulo={`${m.imagen_nombre ?? "Foto"} · ${peso(m.imagen_bytes)}`} onAmpliar={onAmpliar} />}
          {editando && onEditar
            ? <Edicion m={m} equipo={equipo} onCancelar={() => setEditando(false)} onGuardar={async (t) => { await onEditar(m, t); setEditando(false); }} />
            : m.texto && <p>{pintarTexto(m.texto, equipo, yo)}</p>}
          <Reacciones reacciones={reacciones} equipo={equipo} yo={yo} onReaccionar={onReaccionar && !m.pendiente ? (e) => onReaccionar(m, e) : undefined} />
        </>}
      </div>

      {!eliminado && !m.pendiente && !editando && (
        <span ref={barra} className={`eq-acciones${eligiendo ? " on" : ""}`}>
          {onReaccionar && <span className="eq-rapidas">
            {RAPIDOS.map((e) => <button key={e} type="button" className="eq-boton" title={`Reaccionar con ${e}`} aria-label={`Reaccionar con ${e}`}
              onClick={(ev) => { if (ev.detail) ev.currentTarget.blur(); onReaccionar(m, e); }}>{e}</button>)}
            <button type="button" className={`eq-boton${eligiendo ? " on" : ""}`} title="Más emojis" aria-label="Más emojis" aria-haspopup="dialog" aria-expanded={eligiendo} onClick={() => setEligiendo((v) => !v)}>{Ico.mas({ t: 14 })}</button>
          </span>}
          {acciones.onResponder && <button type="button" className="eq-boton" onClick={() => acciones.onResponder?.(m)} title="Responder" aria-label="Responder">{Ico.volver({ t: 14 })}</button>}
          <Menu opciones={opciones} etiqueta="Más acciones" />
          {eligiendo && onReaccionar && <SelectorEmoji ancla={barra} onCerrar={() => setEligiendo(false)} onElegir={(e) => { setEligiendo(false); onReaccionar(m, e); }} />}
        </span>
      )}
    </div>
  );
}
