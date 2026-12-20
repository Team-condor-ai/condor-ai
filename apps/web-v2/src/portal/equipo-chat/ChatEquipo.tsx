import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Ico } from "../disenio/iconos";
import { Modal } from "../disenio/Dialogos";
import { useSesion } from "../auth/sesion";
import { useEquipo, type Persona } from "../staff/personas";
import {
  abrirDirecto, crearCanal, nombreCanal, revisarImagen, TIPOS_IMAGEN,
  useCanales, useConversacionEquipo, type Canal, type MensajeEquipo,
} from "./datos";
import { cargoDe } from "./cargos";
import { Avatar, Lightbox, Mensaje } from "./Mensaje";
import { textoPlano } from "./texto";
import "./chat-equipo.css";

const hora = (iso: string) => new Date(iso).toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" });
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
  const subtitulo = (k: Canal) => (k.tipo === "canal" ? k.descripcion ?? "Canal del equipo" : `${cargoDe(persona(k.con_email)?.completo)} · Mensaje directo`);
  const previa = (k: Canal) => {
    if (!k.ultimo_texto) return <i>Sin mensajes</i>;
    const quien = k.ultimo_autor === yo ? "Tú" : persona(k.ultimo_autor)?.nombre ?? k.ultimo_autor?.split("@")[0];
    return <>{k.tipo === "canal" || k.ultimo_autor === yo ? `${quien}: ` : ""}{textoPlano(k.ultimo_texto, equipo)}</>;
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
                    <span className="chat-conv-meta"><small>{cuando(k.ultimo_en)}</small>{k.sin_leer > 0 && <em className={k.menciones > 0 ? "mencion" : ""} title={k.menciones > 0 ? `${k.menciones} te mencionan` : undefined}>{k.menciones > 0 ? "@" : ""}{k.sin_leer > 99 ? "99+" : k.sin_leer}</em>}</span>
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
                      <span className="chat-conv-txt"><b>{p.completo}</b><small>{k ? previa(k) : cargoDe(p.completo)}</small></span>
                      <span className="chat-conv-meta"><small>{cuando(k?.ultimo_en ?? null)}</small>{k && k.sin_leer > 0 && <em className={k.menciones > 0 ? "mencion" : ""} title={k.menciones > 0 ? `${k.menciones} te mencionan` : undefined}>{k.menciones > 0 ? "@" : ""}{k.sin_leer > 99 ? "99+" : k.sin_leer}</em>}</span>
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

/** Normaliza para buscar en el selector de `@`: sin tildes y en minúscula. */
const sinTildes = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function Conversacion({ canal, yo, equipo, titulo, subtitulo, avatar, volver }: {
  canal: Canal; yo: string; equipo: Persona[]; titulo: string; subtitulo: string; avatar: React.ReactNode; volver: React.ReactNode;
}) {
  const c = useConversacionEquipo(canal.id, yo);
  const [texto, setTexto] = useState("");
  const [imagen, setImagen] = useState<File | null>(null);
  const [respondiendo, setRespondiendo] = useState<MensajeEquipo | null>(null);
  const [arrastrando, setArrastrando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [resaltado, setResaltado] = useState<string | null>(null);
  const [visor, setVisor] = useState<string | null>(null);
  const [aviso, setAviso] = useState("");
  // El `@`: qué se está escribiendo tras el arroba y cuál de la lista está marcada.
  const [buscaArroba, setBuscaArroba] = useState<string | null>(null);
  const [marcada, setMarcada] = useState(0);
  // Etiquetas insertadas en este borrador: en el cuadro se lee «@Nombre», y al enviar se cambia por
  // `<@correo>`, que es como la base guarda una mención (ver `texto.tsx`).
  const etiquetas = useRef<{ etiqueta: string; email: string }[]>([]);
  const lista = useRef<HTMLDivElement>(null);
  const caja = useRef<HTMLTextAreaElement>(null);
  const archivo = useRef<HTMLInputElement>(null);
  const alFondo = useRef(true);
  const quitarResaltado = useRef<number | undefined>(undefined);

  useLayoutEffect(() => {
    const l = lista.current; if (!l) return;
    if (alFondo.current) l.scrollTop = l.scrollHeight;
  }, [c.mensajes]);
  useEffect(() => { caja.current?.focus(); }, []);
  // La vista previa del adjunto es un objeto en memoria: se deriva del archivo y se suelta al cambiarlo.
  const previa = useMemo(() => (imagen ? URL.createObjectURL(imagen) : null), [imagen]);
  useEffect(() => () => { if (previa) URL.revokeObjectURL(previa); }, [previa]);
  useEffect(() => () => window.clearTimeout(quitarResaltado.current), []);

  const candidatos = useMemo(() => {
    if (buscaArroba === null) return [];
    const q = sinTildes(buscaArroba);
    return equipo.filter((p) => !q || sinTildes(p.completo).includes(q) || sinTildes(p.apodo ?? "").includes(q)).slice(0, 6);
  }, [buscaArroba, equipo]);

  function adjuntar(f: File | null | undefined) {
    if (!f) return;
    const mal = revisarImagen(f);
    if (mal) { setAviso(mal); return; }
    setAviso(""); setImagen(f);
  }

  /** Mira lo escrito hasta el cursor: si viene un `@palabra`, abre el selector. */
  function revisarArroba(el: HTMLTextAreaElement) {
    const hasta = el.value.slice(0, el.selectionStart ?? 0);
    const m = /(?:^|\s)@([^\s@]{0,30})$/.exec(hasta);
    setBuscaArroba(m ? m[1] : null);
    setMarcada(0);
  }

  function elegirMencion(p: Persona) {
    const el = caja.current; if (!el) return;
    const pos = el.selectionStart ?? el.value.length;
    const antes = el.value.slice(0, pos).replace(/@[^\s@]{0,30}$/, "");
    const etiqueta = `@${p.completo}`;
    const nuevo = `${antes}${etiqueta} ${el.value.slice(pos)}`;
    if (!etiquetas.current.some((e) => e.email === p.email)) etiquetas.current.push({ etiqueta, email: p.email });
    setTexto(nuevo);
    setBuscaArroba(null);
    requestAnimationFrame(() => {
      el.focus();
      const cursor = antes.length + etiqueta.length + 1;
      el.setSelectionRange(cursor, cursor);
    });
  }

  function irACita(id: string) {
    const el = document.getElementById(`eq-msg-${id}`);
    if (!el) { setAviso("Ese mensaje no está cargado en esta parte del historial."); return; }
    alFondo.current = false;
    el.scrollIntoView({ block: "center", behavior: "smooth" });
    setResaltado(id);
    window.clearTimeout(quitarResaltado.current);
    quitarResaltado.current = window.setTimeout(() => setResaltado(null), 1600);
  }

  async function mandar() {
    if (enviando || (!texto.trim() && !imagen)) return;
    setEnviando(true); alFondo.current = true;
    // Las menciones se guardan como `<@correo>`; las más largas primero, para que «@Ana María» no la
    // parta en dos una etiqueta «@Ana».
    let t = texto;
    for (const e of [...etiquetas.current].sort((a, b) => b.etiqueta.length - a.etiqueta.length)) {
      t = t.split(e.etiqueta).join(`<@${e.email}>`);
    }
    const img = imagen, resp = respondiendo;
    setTexto(""); setImagen(null); setRespondiendo(null); setBuscaArroba(null); setAviso("");
    etiquetas.current = [];
    if (caja.current) caja.current.style.height = "auto";
    await c.enviar(t, img, resp);
    setEnviando(false);
    caja.current?.focus();
  }

  const persona = (email: string) => equipo.find((p) => p.email === email);
  const ms = c.mensajes ?? [];
  let diaPrevio = "";
  return (
    <div className={`chat eq-conversacion${arrastrando ? " soltar" : ""}`}
      onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setArrastrando(true); } }}
      onDragLeave={(e) => { if (e.currentTarget === e.target) setArrastrando(false); }}
      onDrop={(e) => { e.preventDefault(); setArrastrando(false); adjuntar(e.dataTransfer.files?.[0]); }}>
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
          return (
            <div key={m.id} className="chat-bloque">
              {sep && <p className="chat-dia"><span>{d}</span></p>}
              <Mensaje m={m} persona={persona(m.autor_email)} equipo={equipo} yo={yo}
                onResponder={(x) => { setRespondiendo(x); caja.current?.focus(); }}
                onIrACita={irACita} onAmpliar={setVisor} resaltado={resaltado === m.id} />
            </div>
          );
        })}
      </div>

      {(c.error || aviso) && <p className="aviso-error chat-error">{c.error || aviso}</p>}

      {respondiendo && (
        <div className="eq-respondiendo">
          {Ico.volver({ t: 14 })}
          <span>Respondiendo a <b>{persona(respondiendo.autor_email)?.completo ?? respondiendo.autor_email.split("@")[0]}</b>
            {respondiendo.texto ? <i>{textoPlano(respondiendo.texto, equipo).slice(0, 60)}</i> : <i>[Imagen]</i>}
          </span>
          <button type="button" onClick={() => setRespondiendo(null)} aria-label="Cancelar respuesta">{Ico.cerrar({ t: 13 })}</button>
        </div>
      )}

      {previa && (
        <div className="eq-previa-foto">
          <img src={previa} alt="" />
          <span>{imagen?.name}</span>
          <button type="button" onClick={() => setImagen(null)} aria-label="Quitar la foto">{Ico.cerrar({ t: 13 })}</button>
        </div>
      )}

      <form className="chat-escribir eq-escribir" onSubmit={(e) => { e.preventDefault(); void mandar(); }}>
        {buscaArroba !== null && candidatos.length > 0 && (
          <ul className="eq-arrobas" role="listbox" aria-label="Mencionar a alguien del equipo">
            {candidatos.map((p, i) => (
              <li key={p.email}>
                <button type="button" className={i === marcada ? "on" : ""} onMouseEnter={() => setMarcada(i)}
                  onMouseDown={(e) => { e.preventDefault(); elegirMencion(p); }} role="option" aria-selected={i === marcada}>
                  <Avatar email={p.email} persona={p} mini />
                  <b>{p.completo}</b><small>{cargoDe(p.completo)}</small>
                </button>
              </li>
            ))}
          </ul>
        )}
        <button type="button" className="chat-clip" onClick={() => archivo.current?.click()} title="Adjuntar una foto" aria-label="Adjuntar una foto">{Ico.subir({ t: 18 })}</button>
        <input ref={archivo} type="file" hidden accept={TIPOS_IMAGEN.join(",")}
          onChange={(e) => { adjuntar(e.target.files?.[0]); e.target.value = ""; }} />
        <textarea ref={caja} rows={1} value={texto} maxLength={4000}
          placeholder={canal.tipo === "canal" ? `Escribe en #${canal.nombre}…` : `Escríbele a ${titulo.split(" ")[0]}…`}
          onChange={(e) => {
            setTexto(e.target.value);
            revisarArroba(e.currentTarget);
            const t = e.currentTarget; t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight, 160) + "px";
          }}
          onClick={(e) => revisarArroba(e.currentTarget)}
          onKeyDown={(e) => {
            const abierto = buscaArroba !== null && candidatos.length > 0;
            if (abierto) {
              if (e.key === "ArrowDown") { e.preventDefault(); setMarcada((i) => (i + 1) % candidatos.length); return; }
              if (e.key === "ArrowUp") { e.preventDefault(); setMarcada((i) => (i - 1 + candidatos.length) % candidatos.length); return; }
              if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); elegirMencion(candidatos[marcada]); return; }
              if (e.key === "Escape") { e.preventDefault(); setBuscaArroba(null); return; }
            }
            if (e.key === "Escape" && respondiendo) { e.preventDefault(); setRespondiendo(null); return; }
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void mandar(); }
          }}
          onPaste={(e) => { const f = [...e.clipboardData.files][0]; if (f) { e.preventDefault(); adjuntar(f); } }} />
        <button className="chat-enviar" disabled={enviando || (!texto.trim() && !imagen)} aria-label="Enviar">{Ico.enviar({ t: 18 })}</button>
      </form>

      {arrastrando && <div className="chat-soltar">Suelta la foto para adjuntarla</div>}
      {visor && <Lightbox url={visor} onCerrar={() => setVisor(null)} />}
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
