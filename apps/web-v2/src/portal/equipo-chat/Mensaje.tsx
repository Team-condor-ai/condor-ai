import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Ico } from "../disenio/iconos";
import { iniciales, tono, type Persona } from "../staff/personas";
import { cargoDe } from "./cargos";
import { enlaceImagen, type MensajeEquipo } from "./datos";
import { pintarTexto, textoPlano } from "./texto";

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

/** La foto de un mensaje. El bucket es privado: se pide una URL firmada al momento de mostrarla. */
function Foto({ m, onAmpliar }: { m: MensajeEquipo; onAmpliar: (url: string) => void }) {
  const [firmada, setFirmada] = useState<string | null>(null);
  useEffect(() => {
    // Mientras sube, se ve la copia local; una vez guardada, se pide la URL firmada del bucket privado.
    if (m.previaLocal || !m.imagen_ruta) return;
    let vivo = true;
    void enlaceImagen(m.imagen_ruta).then((u) => { if (vivo) setFirmada(u); });
    return () => { vivo = false; };
  }, [m.imagen_ruta, m.previaLocal]);
  const url = m.previaLocal ?? firmada;

  if (!m.imagen_ruta && !m.previaLocal) return null;
  if (!url) return <span className="eq-foto cargando" />;
  return (
    <button type="button" className="eq-foto" onClick={() => onAmpliar(url)} title={`${m.imagen_nombre ?? "Foto"} · ${peso(m.imagen_bytes)}`}>
      <img src={url} alt={m.imagen_nombre ?? "Foto"} loading="lazy" />
    </button>
  );
}

/** Visor ampliado. Esc o clic afuera lo cierran. */
export function Lightbox({ url, onCerrar }: { url: string; onCerrar: () => void }) {
  useEffect(() => {
    const t = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); onCerrar(); } };
    window.addEventListener("keydown", t);
    const html = document.documentElement; const antes = html.style.overflow; html.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", t); html.style.overflow = antes; };
  }, [onCerrar]);
  return createPortal(
    <div className="eq-visor" onMouseDown={(e) => e.target === e.currentTarget && onCerrar()}>
      <button type="button" className="eq-visor-x" onClick={onCerrar} aria-label="Cerrar">{Ico.cerrar({ t: 18 })}</button>
      <img src={url} alt="" />
    </div>,
    document.body,
  );
}

/**
 * Una fila del chat del equipo (21-dic-2026): avatar, nombre, cargo, hora y el mensaje.
 *
 * Si responde a otro, encima va la cita en una línea — mini avatar, autor y un trozo del texto — unida al
 * avatar por una línea curva (`.eq-cita-linea`), al estilo de Discord. Al hacer clic, la lista salta al
 * mensaje original y lo resalta un momento.
 */
export function Mensaje({ m, persona, equipo, yo, onResponder, onIrACita, onAmpliar, resaltado }: {
  m: MensajeEquipo;
  persona?: Persona;
  equipo: Persona[];
  yo: string;
  onResponder: (m: MensajeEquipo) => void;
  onIrACita: (id: string) => void;
  onAmpliar: (url: string) => void;
  resaltado: boolean;
}) {
  const mio = m.autor_email === yo;
  const meMenciona = m.menciones?.includes(yo) ?? false;
  const citaPersona = m.cita_autor ? equipo.find((p) => p.email === m.cita_autor) : undefined;

  return (
    <div id={`eq-msg-${m.id}`}
      className={`eq-msg${mio ? " mio" : ""}${m.pendiente ? " pendiente" : ""}${meMenciona ? " mencionado" : ""}${resaltado ? " resaltado" : ""}${m.responde_a ? " con-cita" : ""}`}>
      {m.responde_a && (
        <button type="button" className="eq-cita" onClick={() => onIrACita(m.responde_a!)}
          title="Ir al mensaje original">
          <span className="eq-cita-linea" aria-hidden="true" />
          {m.cita_autor
            ? <>
                <Avatar email={m.cita_autor} persona={citaPersona} mini />
                <b>{citaPersona?.completo ?? m.cita_autor.split("@")[0]}</b>
                <span className="eq-cita-txt">
                  {m.cita_texto ? textoPlano(m.cita_texto, equipo) : m.cita_tiene_imagen ? "[Imagen]" : ""}
                  {m.cita_texto && m.cita_tiene_imagen ? " [Imagen]" : ""}
                </span>
              </>
            : <span className="eq-cita-txt">Mensaje no disponible</span>}
        </button>
      )}

      <Avatar email={m.autor_email} persona={persona} chico />
      <div className="eq-msg-cuerpo">
        <div className="eq-msg-cab">
          <b>{persona?.completo ?? m.autor_email.split("@")[0]}</b>
          <span className="eq-cargo">{cargoDe(persona?.completo)}</span>
          <time dateTime={m.creado_en} title={completa(m.creado_en)}>{m.pendiente ? "Enviando…" : hora(m.creado_en)}</time>
        </div>
        <Foto m={m} onAmpliar={onAmpliar} />
        {m.texto && <p>{pintarTexto(m.texto, equipo, yo)}</p>}
      </div>

      <button type="button" className="eq-responder" onClick={() => onResponder(m)} title="Responder" aria-label="Responder">
        {Ico.volver({ t: 14 })}
      </button>
    </div>
  );
}
