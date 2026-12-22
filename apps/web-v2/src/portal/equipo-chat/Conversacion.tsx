import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Ico } from "../disenio/iconos";
import { useConfirmacion } from "../disenio/Confirmacion";
import type { Persona } from "../staff/personas";
import { AlCerebro } from "./AlCerebro";
import { cargoDe } from "./cargos";
import {
  agregarItem, archivarCanal, editarMensaje, eliminarMensaje, esMioAMano, esReservado, LISTAS, nombreVisible, revisarImagen, SISTEMA, tieneDocumento, TIPOS_IMAGEN,
  useConversacionEquipo, vidaEnlace, type Canal, type MensajeEquipo,
} from "./datos";
import { buscar, conEmojis, escribiendoEmoji, recortar, useCatalogo } from "./emojis";
import { Avatar, Lightbox, Mensaje, type AccionesMensaje } from "./Mensaje";
import { SelectorEmoji } from "./SelectorEmoji";
import { aGuardar, textoPlano, type Etiqueta } from "./texto";

function dia(iso: string) {
  const d = new Date(iso), hoy = new Date(), ayer = new Date(); ayer.setDate(hoy.getDate() - 1);
  if (d.toDateString() === hoy.toDateString()) return "Hoy";
  if (d.toDateString() === ayer.toDateString()) return "Ayer";
  return d.toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long" });
}

/** Normaliza para buscar en el selector de `@`: sin tildes y en minúscula. */
const sinTildes = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** `@todos` como si fuera una persona más del selector. */
const TODOS: Persona = { email: "todos", nombre: "todos", completo: "todos", apodo: "everyone" };

/**
 * La conversación de un canal: historial, cuadro para escribir y acciones de cada mensaje. La misma pieza se usa
 * en la página del chat, al lado del documento y en el panel flotante, así que todo funciona igual en los tres.
 */
export function Conversacion({ canal, yo, equipo, cabecera, irA, alLlegar, enfocar = true }: {
  canal: Canal; yo: string; equipo: Persona[]; cabecera: React.ReactNode;
  /** Mensaje al que hay que saltar (desde la galería, un ítem o una nota). */
  irA?: string | null; alLlegar?: () => void;
  enfocar?: boolean;
}) {
  const c = useConversacionEquipo(canal.id, canal.topico, yo);
  const confirmar = useConfirmacion();
  const [texto, setTexto] = useState("");
  const [imagen, setImagen] = useState<File | null>(null);
  const [respondiendo, setRespondiendo] = useState<MensajeEquipo | null>(null);
  const [arrastrando, setArrastrando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [resaltado, setResaltado] = useState<string | null>(null);
  const [visor, setVisor] = useState<string | null>(null);
  const [aviso, setAviso] = useState("");
  const [hecho, setHecho] = useState("");
  const [cerebro, setCerebro] = useState<MensajeEquipo | null>(null);
  // El `@`: qué se está escribiendo tras el arroba y cuál de la lista está marcada.
  const [buscaArroba, setBuscaArroba] = useState<string | null>(null);
  const [marcada, setMarcada] = useState(0);
  // Lo mismo con `:nombre` de un emoji, y el selector que abre el botón de la carita.
  const [buscaEmoji, setBuscaEmoji] = useState<string | null>(null);
  const [eligiendo, setEligiendo] = useState(false);
  const carita = useRef<HTMLButtonElement>(null);
  const catalogo = useCatalogo(buscaEmoji !== null);
  // Etiquetas insertadas en este borrador: en el cuadro se lee «@Nombre», y al enviar se cambia por
  // `<@correo>`, que es como la base guarda una mención (ver `texto.tsx`).
  const etiquetas = useRef<Etiqueta[]>([]);
  const lista = useRef<HTMLDivElement>(null);
  const caja = useRef<HTMLTextAreaElement>(null);
  const archivo = useRef<HTMLInputElement>(null);
  const alFondo = useRef(true);
  const quitarResaltado = useRef<number | undefined>(undefined);
  const quitarHecho = useRef<number | undefined>(undefined);
  const archivado = canal.archivado_en !== null;

  useLayoutEffect(() => {
    const l = lista.current; if (!l) return;
    if (alFondo.current) l.scrollTop = l.scrollHeight;
  }, [c.mensajes]);
  // Al achicar o agrandar el panel, si estaba al final se queda al final.
  useEffect(() => {
    const l = lista.current; if (!l) return;
    const o = new ResizeObserver(() => { if (alFondo.current) l.scrollTop = l.scrollHeight; });
    o.observe(l);
    return () => o.disconnect();
  }, []);
  useEffect(() => { if (enfocar) caja.current?.focus(); }, [enfocar]);
  // La vista previa del adjunto es un objeto en memoria: se deriva del archivo y se suelta al cambiarlo.
  const previa = useMemo(() => (imagen ? URL.createObjectURL(imagen) : null), [imagen]);
  useEffect(() => () => { if (previa) URL.revokeObjectURL(previa); }, [previa]);
  useEffect(() => () => { window.clearTimeout(quitarResaltado.current); window.clearTimeout(quitarHecho.current); }, []);

  // A quién se puede mencionar: en un canal privado, solo a quienes están en él.
  const mencionables = useMemo(() => {
    const gente = canal.personas ? equipo.filter((p) => canal.personas!.includes(p.email)) : canal.tipo === "directo" ? equipo.filter((p) => p.email === canal.con_email) : equipo;
    return canal.tipo === "directo" ? gente : [...gente, TODOS];
  }, [canal, equipo]);
  const candidatos = useMemo(() => {
    if (buscaArroba === null) return [];
    const q = sinTildes(buscaArroba);
    return mencionables.filter((p) => !q || sinTildes(p.completo).includes(q) || sinTildes(p.apodo ?? "").includes(q)).slice(0, 8);
  }, [buscaArroba, mencionables]);

  const emojis = useMemo(() => (buscaEmoji && catalogo ? buscar(catalogo, buscaEmoji, 8) : []), [buscaEmoji, catalogo]);

  function avisarHecho(t: string) {
    setHecho(t);
    window.clearTimeout(quitarHecho.current);
    quitarHecho.current = window.setTimeout(() => setHecho(""), 2600);
  }

  function adjuntar(f: File | null | undefined) {
    if (!f || archivado) return;
    const mal = revisarImagen(f);
    if (mal) { setAviso(mal); return; }
    setAviso(""); setImagen(f);
  }

  /** Mira lo escrito hasta el cursor: si viene un `@palabra` o un `:emoji`, abre las sugerencias. */
  function revisarCursor(el: HTMLTextAreaElement) {
    const hasta = el.value.slice(0, el.selectionStart ?? 0);
    const m = /(?:^|\s)@([^\s@]{0,30})$/.exec(hasta);
    setBuscaArroba(m ? m[1] : null);
    setBuscaEmoji(escribiendoEmoji(hasta));
    setMarcada(0);
  }

  function elegirMencion(p: Persona) {
    const el = caja.current; if (!el) return;
    const pos = el.selectionStart ?? el.value.length;
    const antes = el.value.slice(0, pos).replace(/@[^\s@]{0,30}$/, "");
    const etiqueta = `@${p.completo}`;
    const nuevo = `${antes}${etiqueta} ${el.value.slice(pos)}`;
    // «@todos» no necesita etiqueta: `aGuardar` lo reconoce aunque se escriba a mano.
    if (p !== TODOS && !etiquetas.current.some((e) => e.email === p.email)) etiquetas.current.push({ etiqueta, email: p.email });
    setTexto(nuevo);
    setBuscaArroba(null);
    requestAnimationFrame(() => {
      el.focus();
      const cursor = antes.length + etiqueta.length + 1;
      el.setSelectionRange(cursor, cursor);
    });
  }

  /** Pone un emoji donde está el cursor. Con `quita`, reemplaza el `:nombre` a medio escribir. */
  function ponerEmoji(e: string, quita = false) {
    const el = caja.current; if (!el) return;
    const desde = el.selectionStart ?? el.value.length, hasta = quita ? desde : el.selectionEnd ?? desde;
    const antes = quita ? el.value.slice(0, desde).replace(/:[^\s:]*$/, "") : el.value.slice(0, desde);
    const puesto = quita ? `${e} ` : e;
    setTexto(`${antes}${puesto}${el.value.slice(hasta)}`);
    setBuscaEmoji(null);
    const cursor = antes.length + puesto.length;
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(cursor, cursor); });
  }

  async function irAMensaje(id: string) {
    alFondo.current = false;
    if (!(await c.cargarHasta(id))) { setAviso("Ese mensaje ya no está en el canal."); return; }
    // Un cuadro después: si hubo que traer historial, React todavía no lo dibuja.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      document.getElementById(`eq-msg-${id}`)?.scrollIntoView({ block: "center" });
      setResaltado(id);
      window.clearTimeout(quitarResaltado.current);
      quitarResaltado.current = window.setTimeout(() => setResaltado(null), 1800);
    }));
  }

  const cargado = c.mensajes !== null;
  const saltar = useRef(irAMensaje);
  useEffect(() => { saltar.current = irAMensaje; });
  useEffect(() => {
    if (!irA || !cargado) return;
    void saltar.current(irA).then(() => alLlegar?.());
  }, [irA, cargado, alLlegar]);

  async function verAnteriores() {
    const l = lista.current; if (!l) return;
    alFondo.current = false;
    const alto = l.scrollHeight, arriba = l.scrollTop;
    await c.anteriores();
    // Que no salte: lo que se estaba leyendo queda en el mismo lugar.
    requestAnimationFrame(() => { l.scrollTop = arriba + l.scrollHeight - alto; });
  }

  async function mandar() {
    if (enviando || (!texto.trim() && !imagen)) return;
    setEnviando(true); alFondo.current = true;
    const t = aGuardar(texto, etiquetas.current);
    const img = imagen, resp = respondiendo;
    setTexto(""); setImagen(null); setRespondiendo(null); setBuscaArroba(null); setBuscaEmoji(null); setAviso("");
    etiquetas.current = [];
    if (caja.current) caja.current.style.height = "auto";
    await c.enviar(await conEmojis(t), img, resp);
    setEnviando(false);
    caja.current?.focus();
  }

  const intentar = async (f: () => Promise<unknown>) => { try { setAviso(""); await f(); return true; } catch (e) { setAviso((e as Error).message); return false; } };

  const acciones: AccionesMensaje = {
    onResponder: archivado ? undefined : (m) => { setRespondiendo(m); caja.current?.focus(); },
    onEditar: archivado ? undefined : async (m, t) => { await intentar(() => editarMensaje(m.id, t)); },
    onReaccionar: archivado ? undefined : (m, e) => { void intentar(() => c.reaccionar(m, e)); },
    onEliminar: archivado ? undefined : async (m) => {
      if (!await confirmar("¿Eliminar este mensaje?", m.imagen_ruta ? "Se borran el texto y la foto para todos. No se puede deshacer." : "Se borra para todos. No se puede deshacer.", "Eliminar")) return;
      await intentar(() => eliminarMensaje(m.id));
    },
    onADocumento: archivado || !tieneDocumento(canal) ? undefined : async (m, l) => {
      if (await intentar(() => agregarItem(canal.id, l, m.texto ?? `Foto: ${m.imagen_nombre ?? "sin nombre"}`, m.id))) avisarHecho(`Agregado a «${LISTAS.find((x) => x.id === l)?.texto}»`);
    },
    onAlCerebro: setCerebro,
  };

  const persona = (email: string) => equipo.find((p) => p.email === email);
  const ms = c.mensajes ?? [];
  let diaPrevio = "";
  return (
    <div className={`chat eq-conversacion${arrastrando ? " soltar" : ""}`}
      onDragOver={(e) => { if (!archivado && e.dataTransfer.types.includes("Files")) { e.preventDefault(); setArrastrando(true); } }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setArrastrando(false); }}
      onDrop={(e) => { if (!e.dataTransfer.types.includes("Files")) return; e.preventDefault(); setArrastrando(false); adjuntar(e.dataTransfer.files?.[0]); }}>
      {cabecera}
      {archivado && <p className="eq-banda" role="status">{Ico.archivar({ t: 14 })}Chat archivado · Solo lectura</p>}

      <div className="chat-lista" ref={lista} onLoadCapture={() => { const l = lista.current; if (l && alFondo.current) l.scrollTop = l.scrollHeight; }} onScroll={(e) => { const l = e.currentTarget; alFondo.current = l.scrollHeight - l.scrollTop - l.clientHeight < 80; }}>
        {c.hayMas && <button type="button" className="eq-anteriores" onClick={() => void verAnteriores()}>Ver mensajes anteriores</button>}
        {c.mensajes === null ? <p className="chat-vacio">Cargando…</p> : ms.length === 0 ? (
          <div className="chat-vacio">
            <span>{Ico.chat({ t: 26 })}</span>
            <b>{canal.tipo === "canal" ? `Todavía no hay mensajes en ${canal.titulo ? "este canal" : `#${canal.nombre}`}` : "Todavía no se han escrito"}</b>
            {!archivado && <small>Escribe el primero. Enter envía; Shift + Enter baja de línea.</small>}
          </div>
        ) : ms.map((m, i) => {
          const d = dia(m.creado_en); const sep = d !== diaPrevio; diaPrevio = d;
          // Seguido: mismo autor que el mensaje de arriba, el mismo día y a menos de 5 min; no repite avatar ni nombre.
          const ant = ms[i - 1];
          const seguido = !!ant && !sep && !m.responde_a && ant.autor_email === m.autor_email && ant.autor_email !== SISTEMA
            && new Date(m.creado_en).getTime() - new Date(ant.creado_en).getTime() < 5 * 60 * 1000;
          return (
            <div key={m.id} className="chat-bloque">
              {sep && <p className="chat-dia"><span>{d}</span></p>}
              <Mensaje m={m} seguido={seguido} persona={persona(m.autor_email)} equipo={equipo} yo={yo} vida={vidaEnlace(canal)} acciones={acciones}
                onIrACita={(id) => void irAMensaje(id)} onAmpliar={setVisor} resaltado={resaltado === m.id} />
            </div>
          );
        })}
      </div>

      {hecho && <p className="eq-hecho" role="status">{Ico.cheque({ t: 14 })}{hecho}</p>}
      {(c.error || aviso) && <p className="aviso-error chat-error" role="alert">{c.error || aviso}</p>}

      {archivado ? (
        <p className="eq-archivado">{Ico.archivar({ t: 15 })}<span>{canal.archivo_motivo === "eliminada"
          ? "La tarea se eliminó. Este canal queda como archivo, solo para leer."
          : canal.archivo_motivo === "hecha" ? "La tarea está hecha: el canal es de solo lectura. Si la reabres, vuelve a funcionar."
          : esMioAMano(canal) ? "Archivaste este chat. Si lo desarchivas, vuelve a funcionar." : "Este chat se archivó. Quien lo creó puede desarchivarlo."}</span>
          {canal.archivo_motivo === "manual" && esMioAMano(canal) && <button type="button" className="btn chico" onClick={() => void intentar(() => archivarCanal(canal.id, false))}>Desarchivar</button>}</p>
      ) : <>
        {respondiendo && (
          <div className="eq-respondiendo">
            {Ico.volver({ t: 14 })}
            <span>Respondiendo a <b>{persona(respondiendo.autor_email)?.completo ?? respondiendo.autor_email.split("@")[0]}</b>
              {respondiendo.texto ? <i>{recortar(textoPlano(respondiendo.texto, equipo), 60)}</i> : <i>[Imagen]</i>}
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
            <ul className="eq-arrobas" role="listbox" aria-label="Mencionar a alguien">
              {candidatos.map((p, i) => (
                <li key={p.email}>
                  <button type="button" className={i === marcada ? "on" : ""} onMouseEnter={() => setMarcada(i)}
                    onMouseDown={(e) => { e.preventDefault(); elegirMencion(p); }} role="option" aria-selected={i === marcada}>
                    {p === TODOS ? <span className="chat-av eq-av-mini eq-av-canal" aria-hidden="true">@</span> : <Avatar email={p.email} persona={p} mini />}
                    <b>{p.completo}</b><small>{p === TODOS ? (esReservado(canal) ? `Avisa a las ${canal.personas?.length ?? 2} personas del canal` : "Avisa a todo el equipo") : cargoDe(p.completo)}</small>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {emojis.length > 0 && (
            <ul className="eq-arrobas" role="listbox" aria-label="Elegir un emoji">
              {emojis.map(({ emoji, nombre }, i) => (
                <li key={emoji.e}>
                  <button type="button" className={i === marcada ? "on" : ""} onMouseEnter={() => setMarcada(i)}
                    onMouseDown={(e) => { e.preventDefault(); ponerEmoji(emoji.e, true); }} role="option" aria-selected={i === marcada}>
                    <span className="eq-emoji">{emoji.e}</span><b>:{nombre}:</b>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <button type="button" className="chat-clip" onClick={() => archivo.current?.click()} title="Adjuntar una foto" aria-label="Adjuntar una foto">{Ico.subir({ t: 18 })}</button>
          <input ref={archivo} type="file" hidden accept={TIPOS_IMAGEN.join(",")}
            onChange={(e) => { adjuntar(e.target.files?.[0]); e.target.value = ""; }} />
          <button ref={carita} type="button" className="chat-clip eq-carita" onClick={() => setEligiendo((v) => !v)} title="Emojis" aria-label="Elegir un emoji" aria-haspopup="dialog" aria-expanded={eligiendo}>{Ico.carita({ t: 19 })}</button>
          {eligiendo && <SelectorEmoji ancla={carita} lado="izq" onCerrar={() => setEligiendo(false)} onElegir={(e) => { setEligiendo(false); ponerEmoji(e); }} />}
          <textarea ref={caja} rows={1} value={texto} maxLength={4000} aria-label="Escribe un mensaje"
            placeholder={canal.tipo === "directo" ? `Escríbele a ${persona(canal.con_email ?? "")?.nombre ?? "tu compañero"}…` : canal.titulo ? "Escribe en este canal…" : `Escribe en #${canal.nombre}…`}
            onChange={(e) => {
              setTexto(e.target.value);
              revisarCursor(e.currentTarget);
              const t = e.currentTarget; t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight, 160) + "px";
            }}
            onClick={(e) => revisarCursor(e.currentTarget)}
            onKeyDown={(e) => {
              const cuantos = candidatos.length || emojis.length;
              if (cuantos > 0) {
                if (e.key === "ArrowDown") { e.preventDefault(); setMarcada((i) => (i + 1) % cuantos); return; }
                if (e.key === "ArrowUp") { e.preventDefault(); setMarcada((i) => (i - 1 + cuantos) % cuantos); return; }
                if ((e.key === "Enter" && !e.shiftKey) || e.key === "Tab") {
                  e.preventDefault();
                  if (candidatos.length) elegirMencion(candidatos[marcada]); else ponerEmoji(emojis[marcada].emoji.e, true);
                  return;
                }
                if (e.key === "Escape") { e.preventDefault(); setBuscaArroba(null); setBuscaEmoji(null); return; }
              }
              if (e.key === "Escape" && respondiendo) { e.preventDefault(); setRespondiendo(null); return; }
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void mandar(); }
            }}
            onPaste={(e) => { const f = [...e.clipboardData.files][0]; if (f) { e.preventDefault(); adjuntar(f); } }} />
          <button className="chat-enviar" disabled={enviando || (!texto.trim() && !imagen)} aria-label="Enviar">{Ico.enviar({ t: 18 })}</button>
        </form>
      </>}

      {arrastrando && <div className="chat-soltar">Suelta la foto para adjuntarla</div>}
      {visor && <Lightbox url={visor} onCerrar={() => setVisor(null)} />}
      {cerebro && <AlCerebro canal={canal} equipo={equipo} mensaje={cerebro} titulo={canal.tipo === "directo" ? "Mensaje directo" : nombreVisible(canal)} onCerrar={() => setCerebro(null)} />}
    </div>
  );
}
