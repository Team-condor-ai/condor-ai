import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Ico } from "../disenio/iconos";
import { Modal } from "../disenio/Dialogos";
import { useSesion } from "../auth/sesion";
import { iniciales, tono, useEquipo, type Persona } from "../staff/personas";
import { EQUIPO_CONDOR } from "../staff/tipos";
import { abrirDirecto, crearCanal, nombreCanal, useCanales, useConversacionEquipo, type Canal } from "./datos";
import "./chat-equipo.css";

const hora = (iso: string) => new Date(iso).toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" });
const completa = (iso: string) => new Date(iso).toLocaleString("es-CL", { dateStyle: "full", timeStyle: "short" });
function dia(iso: string) {
  const d = new Date(iso), hoy = new Date(), ayer = new Date(); ayer.setDate(hoy.getDate() - 1);
  if (d.toDateString() === hoy.toDateString()) return "Hoy";
  if (d.toDateString() === ayer.toDateString()) return "Ayer";
  return d.toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long" });
}
function cuando(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso), hoy = new Date();
  if (d.toDateString() === hoy.toDateString()) return hora(iso);
  const dias = Math.floor((hoy.getTime() - d.getTime()) / 86400000);
  return dias < 7 ? d.toLocaleDateString("es-CL", { weekday: "short" }) : d.toLocaleDateString("es-CL", { day: "numeric", month: "short" });
}

/** Enlaces clickeables: solo http(s), y sin arrastrar el punto o la coma final de la frase. */
const URL_EN_TEXTO = /(https?:\/\/[^\s<]+[^\s<.,;:!?)\]"'»])/g;
const enlaces = (t: string) =>
  t.split(URL_EN_TEXTO).map((p, i) => (i % 2 === 1 ? <a key={i} href={p} target="_blank" rel="noopener noreferrer">{p}</a> : p));

/** Cargo de cada integrante: el mismo que muestra el menú lateral (`EQUIPO_CONDOR`). */
const cargoDe = (email: string) => EQUIPO_CONDOR.find((m) => m.email === email)?.rol ?? "Equipo Cóndor";

function Avatar({ email, persona, chico }: { email: string; persona?: Persona; chico?: boolean }) {
  const nombre = persona?.completo ?? email.split("@")[0];
  return (
    <span className={`chat-av${chico ? " eq-av-chico" : ""}`} style={persona?.foto ? undefined : { background: tono(email) }} aria-hidden="true">
      {persona?.foto ? <img src={persona.foto} alt="" /> : iniciales(nombre)}
    </span>
  );
}

/**
 * Chat interno del equipo (20-dic-2026): #general, canales por área o tema y mensajes directos. Solo vive en
 * las rutas de staff y se carga en diferido; la seguridad real está en la base (ver `datos.ts`).
 * A la izquierda los canales y las personas; a la derecha la conversación. En celular, una cosa a la vez.
 */
export default function ChatEquipo() {
  const yo = useSesion().email?.toLowerCase() ?? null;
  const equipo = useEquipo();
  const { canales, error, recargar } = useCanales();
  const [params, setParams] = useSearchParams();
  const pedido = params.get("c");
  const [creando, setCreando] = useState(false);
  const [aviso, setAviso] = useState("");
  // Estable: el Modal reenfoca su primer campo cada vez que cambia `onCerrar`, y esta página se vuelve a
  // pintar con cada aviso de Realtime.
  const cerrarCrear = useCallback(() => setCreando(false), []);

  const persona = (email: string | null) => (email ? equipo.find((p) => p.email === email) : undefined);
  const publicos = (canales ?? []).filter((k) => k.tipo === "canal");
  const directos = useMemo(() => new Map((canales ?? []).filter((k) => k.tipo === "directo").map((k) => [k.con_email, k])), [canales]);
  const companeros = equipo.filter((p) => p.email !== yo).sort((a, b) => a.completo.localeCompare(b.completo, "es"));
  // Sin canal elegido, en escritorio se abre #general.
  const general = publicos.find((k) => k.nombre === "general") ?? null;
  const actual = (canales ?? []).find((k) => k.id === pedido) ?? (pedido ? null : general);

  const abrir = (id: string | null) => {
    const p = new URLSearchParams(params);
    if (id) p.set("c", id); else p.delete("c");
    setParams(p, { replace: true });
  };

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

  const titulo = (k: Canal) => (k.tipo === "canal" ? `# ${k.nombre}` : persona(k.con_email)?.completo ?? k.con_email ?? "Directo");
  const subtitulo = (k: Canal) => (k.tipo === "canal" ? k.descripcion ?? "Canal del equipo" : `${cargoDe(k.con_email ?? "")} · Mensaje directo`);
  const previa = (k: Canal) => {
    if (!k.ultimo_texto) return <i>Sin mensajes</i>;
    const quien = k.ultimo_autor === yo ? "Tú" : persona(k.ultimo_autor)?.nombre ?? k.ultimo_autor?.split("@")[0];
    return <>{k.tipo === "canal" || k.ultimo_autor === yo ? `${quien}: ` : ""}{k.ultimo_texto}</>;
  };

  return (
    <>
      <div className="barra"><h1>Chat del equipo</h1></div>
      <div className={`cuerpo chat-bandeja eq-chat${pedido ? " con-chat" : ""}`}>
        <div className="chat-lado" role="navigation" aria-label="Canales del equipo">
          <div className="chat-convs">
            <p className="eq-seccion">
              <span>Canales</span>
              <button type="button" className="eq-nuevo" onClick={() => setCreando(true)} title="Crear canal" aria-label="Crear canal">{Ico.mas({ t: 14 })}</button>
            </p>
            <ul>
              {canales === null ? <li className="chat-vacio-lado">Cargando…</li> : publicos.map((k) => (
                <li key={k.id}>
                  <button className={`chat-conv${k.id === actual?.id ? " on" : ""}${k.sin_leer ? " nuevo" : ""}`} onClick={() => abrir(k.id)}>
                    <span className="chat-av eq-av-canal" aria-hidden="true">#</span>
                    <span className="chat-conv-txt"><b>{k.nombre}</b><small>{previa(k)}</small></span>
                    <span className="chat-conv-meta"><small>{cuando(k.ultimo_en)}</small>{k.sin_leer > 0 && <em>{k.sin_leer > 99 ? "99+" : k.sin_leer}</em>}</span>
                  </button>
                </li>
              ))}
            </ul>

            <p className="eq-seccion"><span>Mensajes directos</span></p>
            <ul>
              {companeros.length === 0 ? <li className="chat-vacio-lado">Cargando…</li> : companeros.map((p) => {
                const k = directos.get(p.email);
                return (
                  <li key={p.email}>
                    <button className={`chat-conv${k && k.id === actual?.id ? " on" : ""}${k?.sin_leer ? " nuevo" : ""}`} onClick={() => void abrirCon(p)}>
                      <Avatar email={p.email} persona={p} />
                      <span className="chat-conv-txt"><b>{p.completo}</b><small>{k ? previa(k) : cargoDe(p.email)}</small></span>
                      <span className="chat-conv-meta"><small>{cuando(k?.ultimo_en ?? null)}</small>{k && k.sin_leer > 0 && <em>{k.sin_leer > 99 ? "99+" : k.sin_leer}</em>}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
          {(error || aviso) && <p className="aviso-error eq-error">{error || aviso}</p>}
        </div>

        <section className="chat-zona">
          {actual && yo ? (
            <Conversacion key={actual.id} canal={actual} yo={yo} equipo={equipo} titulo={titulo(actual)} subtitulo={subtitulo(actual)}
              avatar={actual.tipo === "directo" && actual.con_email ? <Avatar email={actual.con_email} persona={persona(actual.con_email)} /> : <span className="chat-av eq-av-canal" aria-hidden="true">#</span>}
              volver={<button className="btn chico solo-movil" onClick={() => abrir(null)}>← Canales</button>} />
          ) : (
            <div className="chat-elige">{Ico.chat({ t: 30 })}<b>Elige un canal o una persona</b><small>Solo el equipo ve este chat. Los clientes no tienen acceso.</small></div>
          )}
        </section>
      </div>

      {creando && <CrearCanal onCerrar={cerrarCrear} onCreado={async (id) => { setCreando(false); await recargar(); abrir(id); }} />}
    </>
  );
}

function Conversacion({ canal, yo, equipo, titulo, subtitulo, avatar, volver }: {
  canal: Canal; yo: string; equipo: Persona[]; titulo: string; subtitulo: string; avatar: React.ReactNode; volver: React.ReactNode;
}) {
  const c = useConversacionEquipo(canal.id, yo);
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const lista = useRef<HTMLDivElement>(null);
  const caja = useRef<HTMLTextAreaElement>(null);
  const alFondo = useRef(true);

  // Baja al último mensaje si ya estaba abajo (si estaba leyendo más arriba, no lo mueve).
  useLayoutEffect(() => {
    const l = lista.current; if (!l) return;
    if (alFondo.current) l.scrollTop = l.scrollHeight;
  }, [c.mensajes]);
  useEffect(() => { caja.current?.focus(); }, []);

  async function mandar() {
    if (enviando || !texto.trim()) return;
    setEnviando(true); alFondo.current = true;
    const t = texto;
    setTexto("");
    if (caja.current) caja.current.style.height = "auto";
    await c.enviar(t);
    setEnviando(false);
    caja.current?.focus();
  }

  const persona = (email: string) => equipo.find((p) => p.email === email);
  const ms = c.mensajes ?? [];
  let diaPrevio = "";
  return (
    <div className="chat eq-conversacion">
      <header className="chat-cab">
        {avatar}
        <div><b>{titulo}</b><small>{subtitulo}</small></div>
        <span className="chat-cab-acc">{volver}</span>
      </header>

      <div className="chat-lista" ref={lista} onScroll={(e) => { const l = e.currentTarget; alFondo.current = l.scrollHeight - l.scrollTop - l.clientHeight < 80; }}>
        {c.mensajes === null ? <p className="chat-vacio">Cargando…</p> : ms.length === 0 ? (
          <div className="chat-vacio">
            <span>{Ico.chat({ t: 26 })}</span>
            <b>{canal.tipo === "canal" ? `Todavía no hay mensajes en #${canal.nombre}` : "Todavía no se han escrito"}</b>
            <small>Escribe el primero. Enter envía; Shift + Enter baja de línea.</small>
          </div>
        ) : ms.map((m) => {
          const d = dia(m.creado_en); const sep = d !== diaPrevio; diaPrevio = d;
          const p = persona(m.autor_email);
          return (
            <div key={m.id} className="chat-bloque">
              {sep && <p className="chat-dia"><span>{d}</span></p>}
              <div className={`eq-msg${m.autor_email === yo ? " mio" : ""}${m.pendiente ? " pendiente" : ""}`}>
                <Avatar email={m.autor_email} persona={p} chico />
                <div className="eq-msg-cuerpo">
                  <div className="eq-msg-cab">
                    <b>{p?.completo ?? m.autor_email.split("@")[0]}</b>
                    <span className="eq-cargo">{cargoDe(m.autor_email)}</span>
                    <time dateTime={m.creado_en} title={completa(m.creado_en)}>{m.pendiente ? "Enviando…" : hora(m.creado_en)}</time>
                  </div>
                  <p>{enlaces(m.texto)}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {c.error && <p className="aviso-error chat-error">{c.error}</p>}
      <form className="chat-escribir" onSubmit={(e) => { e.preventDefault(); void mandar(); }}>
        <textarea ref={caja} rows={1} value={texto} maxLength={4000}
          placeholder={canal.tipo === "canal" ? `Escribe en #${canal.nombre}…` : `Escríbele a ${titulo.split(" ")[0]}…`}
          onChange={(e) => { setTexto(e.target.value); const t = e.currentTarget; t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight, 160) + "px"; }}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void mandar(); } }} />
        <button className="chat-enviar" disabled={enviando || !texto.trim()} aria-label="Enviar">{Ico.enviar({ t: 18 })}</button>
      </form>
    </div>
  );
}

function CrearCanal({ onCerrar, onCreado }: { onCerrar: () => void; onCreado: (id: string) => void }) {
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [error, setError] = useState("");
  const [trabajando, setTrabajando] = useState(false);
  const limpio = nombreCanal(nombre);

  async function guardar() {
    if (!limpio || trabajando) return;
    setTrabajando(true); setError("");
    try { onCreado(await crearCanal(limpio, descripcion.trim().slice(0, 200))); }
    catch (e) { setError((e as Error).message); setTrabajando(false); }
  }

  return (
    <Modal tamano="sm" titulo="Nuevo canal" subtitulo="Para un área o un tema de trabajo. Lo ve todo el equipo." onCerrar={onCerrar}
      pie={<>
        <button type="button" className="btn" onClick={onCerrar}>Cancelar</button>
        <button type="submit" form="eq-crear-canal" className="btn solido" disabled={!limpio || trabajando}>{trabajando ? "Creando…" : "Crear canal"}</button>
      </>}>
      <form id="eq-crear-canal" onSubmit={(e) => { e.preventDefault(); void guardar(); }}>
        <label className="dlg-campo"><span>Nombre</span>
          <input autoFocus value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="ventas, soporte-sites, diseño…" maxLength={60} />
        </label>
        {nombre && <p className="eq-previa">Quedará como <b>#{limpio || "…"}</b></p>}
        <label className="dlg-campo"><span>Descripción (opcional)</span>
          <input value={descripcion} onChange={(e) => setDescripcion(e.target.value)} placeholder="De qué se habla acá" maxLength={200} />
        </label>
        {error && <p className="aviso-error">{error}</p>}
      </form>
    </Modal>
  );
}
