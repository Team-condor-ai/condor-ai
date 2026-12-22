import { useCallback, useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { sb } from "../lib/supabase";
import { conEmojis, recortar } from "./emojis";

/**
 * Chat interno del equipo (20-dic-2026). Solo para el equipo: el módulo se carga en diferido desde las rutas
 * de staff, y aunque alguien llegara a llamar estas funciones siendo cliente, la base responde 403.
 *
 * - Todo va por funciones (`equipo_*`): las tablas no tienen privilegios para la API (ver las migraciones
 *   `20261220_chat_equipo.sql`, `20261223_equipo_canales_tareas_documento.sql` y
 *   `20261224_equipo_reacciones_archivado.sql`).
 * - Los mensajes llegan por Broadcast en el tópico privado del canal (`Canal.topico`), que publica un trigger.
 *   En un canal privado ese tópico CAMBIA cuando alguien sale: así deja de recibir en el acto.
 * - `equipo:avisos` solo dice «algo cambió»: sirve para refrescar la lista y la insignia.
 * - Las fotos viven en el bucket PRIVADO `equipo-chat` y se ven con URL firmada; las menciones las extrae la
 *   base del propio texto.
 */
export type Canal = {
  id: string; tipo: "canal" | "directo"; nombre: string | null; descripcion: string | null;
  /** Directo: el correo de la otra persona. */
  con_email: string | null;
  ultimo_texto: string | null; ultimo_autor: string | null; ultimo_en: string | null; sin_leer: number;
  /** De los `sin_leer`, cuántos me mencionan. */
  menciones: number;
  visibilidad: "equipo" | "privado";
  /** Canal de tarea: el título de la tarea, tal cual. */
  titulo: string | null;
  tarea_id: string | null; es_automatico: boolean; es_base: boolean;
  /** Con fecha = solo lectura. */
  archivado_en: string | null; archivo_motivo: "hecha" | "eliminada" | "manual" | null;
  topico: string;
  /** Lo creé yo. */
  es_mio: boolean;
  /** Solo en los privados: correos de quienes están. */
  personas: string[] | null;
};

/** Un emoji y quiénes lo pusieron (correos). */
export type Reaccion = { emoji: string; personas: string[] };

export type MensajeEquipo = {
  id: string; canal_id: string; autor_email: string; texto: string | null; creado_en: string;
  imagen_ruta: string | null; imagen_nombre: string | null; imagen_tipo: string | null; imagen_bytes: number | null;
  /** Correos del equipo mencionados en el texto; los pone la base, no el navegador. */
  menciones: string[];
  responde_a: string | null;
  /** Del mensaje citado, para pintar la cita sin pedirlo aparte. */
  cita_autor: string | null; cita_texto: string | null; cita_tiene_imagen: boolean | null;
  editado_en: string | null;
  /** Eliminado: queda la marca, sin texto ni foto. */
  eliminado_en: string | null;
  /** No viene al enviar: un mensaje recién hecho no tiene. */
  reacciones?: Reaccion[];
  /** Solo en pantalla: enviado pero todavía sin confirmar por la base. */
  pendiente?: boolean;
  /** Solo en pantalla: la foto local mientras sube. */
  previaLocal?: string;
};

export type Lista = "por_hacer" | "corregir" | "trabajar" | "enfoques";
export const LISTAS: { id: Lista; texto: string; ayuda: string }[] = [
  { id: "por_hacer", texto: "Por hacer", ayuda: "Pendientes con dueño o fecha" },
  { id: "corregir", texto: "Corregir", ayuda: "Errores y ajustes detectados" },
  { id: "trabajar", texto: "Trabajar", ayuda: "Lo que está en curso" },
  { id: "enfoques", texto: "Enfoques", ayuda: "Prioridades y decisiones" },
];
export type Item = {
  id: string; lista: Lista; texto: string; hecho: boolean; hecho_por: string | null; hecho_en: string | null;
  autor_email: string; creado_en: string; version: number;
  mensaje_origen_id: string | null; origen: "vigente" | "editado" | "eliminado" | null;
};
export type Doc = {
  items: Item[];
  personas: string[];
  tarea: { id: string; titulo: string; estado: string; vence: string | null;
    /** Responsables escritos a mano que no calzan con una sola persona del equipo. */
    sin_cuenta: string[] } | null;
};
export type FotoCanal = { mensaje_id: string; ruta: string; nombre: string | null; bytes: number | null; autor_email: string; creado_en: string };

/** Los mensajes que escribe la base («Ana entró al canal»). */
export const SISTEMA = "sistema";

/** Nombre visible de un canal que no es directo. */
export const nombreVisible = (k: Canal) => k.titulo ?? `# ${k.nombre}`;
/** ¿Lo que se dice acá lo ven solo algunas personas? */
export const esReservado = (k: Canal) => k.tipo === "directo" || k.visibilidad === "privado";
/** ¿Es un canal que creé yo a mano? Solo esos se renombran, archivan o eliminan desde el chat. */
export const esMioAMano = (k: Canal) => k.tipo === "canal" && k.es_mio && !k.es_base && !k.es_automatico;
/** Todos los canales tienen documento, salvo los de base y los directos. */
export const tieneDocumento = (k: Canal) => k.tipo === "canal" && !k.es_base;

/** Lo que se puede adjuntar: una imagen, dentro de estos tipos y este tamaño. */
export const TIPOS_IMAGEN = ["image/png", "image/jpeg", "image/webp", "image/gif"];
export const MAX_IMAGEN = 5 * 1024 * 1024;

/** Dice por qué NO se puede adjuntar este archivo, o null si está bien. */
export function revisarImagen(f: File): string | null {
  if (!TIPOS_IMAGEN.includes(f.type)) return "Solo se pueden subir imágenes PNG, JPG, WEBP o GIF.";
  if (f.size > MAX_IMAGEN) return "La imagen pesa más de 5 MB.";
  return null;
}

/** Llama a una función de la base y lanza su mensaje en palabras que se entiendan. */
async function rpc<T = unknown>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await sb.rpc(fn, args);
  if (error) throw new Error(/^forbidden$/i.test(error.message) ? "No tienes acceso a este canal." : error.message);
  return data as T;
}

// ── Tópicos compartidos ──────────────────────────────────────────────────────────
// Una sola suscripción por tópico para toda la pestaña: la página del chat, el documento y el panel flotante
// pueden mirar el mismo canal a la vez, y dos canales con el mismo tópico se pisan en supabase-js.
// Además del evento de la base, se emite «listo» cada vez que la conexión queda viva (también al reconectar).
type Oyente = (evento: string, datos: unknown) => void;
const EVENTOS = ["aviso", "mensaje", "doc", "reaccion"];
const topicos = new Map<string, { ch: RealtimeChannel; oyentes: Set<Oyente> }>();

function escuchar(topico: string, f: Oyente) {
  let t = topicos.get(topico);
  if (!t) {
    const ch = sb.channel(topico, { config: { private: true } });
    const nuevo = { ch, oyentes: new Set<Oyente>() };
    t = nuevo;
    topicos.set(topico, nuevo);
    const emitir = (evento: string, datos: unknown) => [...nuevo.oyentes].forEach((o) => o(evento, datos));
    void sb.realtime.setAuth().then(() => {
      if (topicos.get(topico) !== nuevo) return;
      for (const e of EVENTOS) ch.on("broadcast", { event: e }, ({ payload }) => emitir(e, payload));
      ch.subscribe((estado) => { if (estado === "SUBSCRIBED") emitir("listo", null); });
    });
  }
  t.oyentes.add(f);
  const este = t;
  return () => {
    este.oyentes.delete(f);
    if (este.oyentes.size === 0 && topicos.get(topico) === este) { topicos.delete(topico); void sb.removeChannel(este.ch); }
  };
}

const AVISOS = "equipo:avisos";
/** Refresca listas e insignias de esta pestaña sin esperar a la base. */
const avisar = () => topicos.get(AVISOS)?.oyentes.forEach((o) => o("aviso", null));

/** Junta varias señales seguidas en una sola llamada. */
function agrupar(f: () => void, ms = 300) {
  let t: number | undefined;
  return { ya: () => { window.clearTimeout(t); t = window.setTimeout(f, ms); }, parar: () => window.clearTimeout(t) };
}

// ── Lista de canales ─────────────────────────────────────────────────────────────
export function useCanales() {
  const [canales, setCanales] = useState<Canal[] | null>(null);
  const [error, setError] = useState("");

  const cargar = useCallback(
    () => sb.rpc("equipo_canales_lista").then(({ data, error: e }) => {
      setError(e ? "No se pudieron cargar los canales: " + e.message : "");
      if (!e) setCanales((data ?? []) as Canal[]);
    }),
    [],
  );

  useEffect(() => {
    void cargar();
    const g = agrupar(() => void cargar());
    const quitar = escuchar(AVISOS, g.ya);
    return () => { g.parar(); quitar(); };
  }, [cargar]);

  return { canales, error, recargar: cargar };
}

/** Mensajes del equipo sin leer, y cuántos de ellos me mencionan (insignia de «Chat equipo» en el menú). */
export function useNoLeidosEquipo() {
  const [n, setN] = useState({ sinLeer: 0, menciones: 0 });
  useEffect(() => {
    let vivo = true;
    const g = agrupar(() => {
      void sb.rpc("equipo_no_leidos").then(({ data, error }) => {
        if (!vivo || error) return;
        const f = (Array.isArray(data) ? data[0] : data) as { sin_leer?: number; menciones?: number } | undefined;
        setN({ sinLeer: Number(f?.sin_leer) || 0, menciones: Number(f?.menciones) || 0 });
      });
    });
    g.ya();
    const quitar = escuchar(AVISOS, g.ya);
    return () => { vivo = false; g.parar(); quitar(); };
  }, []);
  return n;
}

// ── Canales: crear, renombrar, borrar ────────────────────────────────────────────
/** Nombre de canal válido: minúsculas, números y guiones, sin tildes (igual que la regla de la base). */
export const nombreCanal = (t: string) =>
  t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/^#/, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/-+$/, "");

/** `personas` vacío = lo ve todo el equipo. */
export const crearCanal = (nombre: string, descripcion: string, personas: string[]) =>
  rpc<string>("equipo_crear_canal", { n: nombre, d: descripcion || null, ...(personas.length ? { vis: "privado", personas } : {}) });

export const renombrarCanal = (id: string, nombre: string) => rpc<string>("equipo_renombrar_canal", { c: id, n: nombre });

export async function archivarCanal(id: string, archivar: boolean) {
  await rpc("equipo_archivar_canal", { c: id, archivar });
  avisar();
}

export async function borrarCanal(id: string) {
  await rpc("equipo_borrar_canal", { c: id });
  await limpiarFotos();
}

export const abrirDirecto = (email: string) => rpc<string>("equipo_abrir_directo", { con: email });

/**
 * Borra del bucket las fotos que la base anotó como sobrantes (de mensajes o canales que YO eliminé). Va por la
 * API de Storage porque borrarlas por SQL dejaría el archivo huérfano. Si falla o se cierra la pestaña, quedan
 * anotadas y se reintenta la próxima vez que se abre el chat.
 */
export async function limpiarFotos() {
  try {
    const rutas = await rpc<string[]>("equipo_fotos_pendientes");
    if (!rutas?.length) return;
    for (let i = 0; i < rutas.length; i += 100) await sb.storage.from("equipo-chat").remove(rutas.slice(i, i + 100));
    await rpc("equipo_fotos_pendientes");
  } catch { /* se reintenta solo la próxima vez */ }
}

// ── Fotos ────────────────────────────────────────────────────────────────────────
/** Nombre de archivo sin tildes ni rarezas, para que la ruta del bucket sea previsible. */
const limpio = (n: string) =>
  n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\w.-]+/g, "_").slice(-80);

/**
 * Sube la foto al bucket PRIVADO `equipo-chat`, en la carpeta del canal.
 * La carpeta importa: las políticas del bucket (y `equipo_enviar`) exigen que sea la de ESE canal.
 */
export async function subirImagen(canalId: string, mensajeId: string, f: File) {
  const ruta = `${canalId}/${mensajeId}-${limpio(f.name)}`;
  const { error } = await sb.storage.from("equipo-chat").upload(ruta, f, { contentType: f.type || undefined });
  if (error) throw new Error(error.message);
  return { imagen_ruta: ruta, imagen_nombre: f.name, imagen_tipo: f.type || null, imagen_bytes: f.size };
}

/** Cuánto vale un enlace a una foto: poco en lo reservado, por si alguien deja de tener acceso. */
export const vidaEnlace = (k: Canal) => (esReservado(k) ? 600 : 3600);

const enlaces = new Map<string, { url: string; vence: number }>();
/** URL firmada para ver una foto del bucket privado. Se reutiliza mientras le quede más de un minuto. */
export async function enlaceImagen(ruta: string, segundos: number, nuevo = false) {
  const ya = enlaces.get(ruta);
  if (!nuevo && ya && ya.vence > Date.now() + 60_000) return ya.url;
  const { data } = await sb.storage.from("equipo-chat").createSignedUrl(ruta, segundos);
  if (!data?.signedUrl) { enlaces.delete(ruta); return null; }
  enlaces.set(ruta, { url: data.signedUrl, vence: Date.now() + segundos * 1000 });
  return data.signedUrl;
}

/** Todas las fotos de un canal, de la más nueva a la más antigua, por páginas. */
export function useFotos(canal: Canal) {
  const PAGINA = 60;
  const [fotos, setFotos] = useState<FotoCanal[] | null>(null);
  const [hayMas, setHayMas] = useState(false);
  const cuantas = useRef(PAGINA);

  const cargar = useCallback(async () => {
    const todas: FotoCanal[] = [];
    for (;;) {
      const pagina = await rpc<FotoCanal[]>("equipo_fotos_de", { c: canal.id, antes: todas.at(-1)?.creado_en ?? null, limite: PAGINA });
      todas.push(...pagina);
      if (pagina.length < PAGINA) { setHayMas(false); break; }
      if (todas.length >= cuantas.current) { setHayMas(true); break; }
    }
    setFotos(todas);
  }, [canal.id]);

  useEffect(() => {
    let vivo = true;
    const intentar = () => { if (vivo) void cargar().catch(() => setFotos((f) => f ?? [])); };
    intentar();
    const g = agrupar(intentar);
    const quitar = escuchar(canal.topico, (e) => { if (e === "mensaje" || e === "listo") g.ya(); });
    return () => { vivo = false; g.parar(); quitar(); };
  }, [canal.topico, cargar]);

  return { fotos, hayMas, verMas: () => { cuantas.current += PAGINA; void cargar().catch(() => {}); } };
}

// ── Conversación de un canal ─────────────────────────────────────────────────────
const PAGINA_MENSAJES = 200;

export function useConversacionEquipo(canalId: string | null, topico: string | null, yo: string | null) {
  const [mensajes, setMensajes] = useState<MensajeEquipo[] | null>(null);
  const [hayMas, setHayMas] = useState(false);
  const [error, setError] = useState("");
  const actuales = useRef<MensajeEquipo[] | null>(null);
  useEffect(() => { actuales.current = mensajes; }, [mensajes]);

  const marcarLeido = useCallback(() => {
    if (!canalId || document.visibilityState !== "visible") return;
    // Una consulta de supabase-js solo se envía cuando alguien espera su resultado; sin `.then` no corre.
    void sb.rpc("equipo_marcar_leido", { c: canalId }).then(({ error: e }) => { if (!e) avisar(); });
  }, [canalId]);

  const ponerReacciones = useCallback((id: string, reacciones: Reaccion[]) => {
    setMensajes((ms) => ms?.map((m) => (m.id === id ? { ...m, reacciones } : m)) ?? null);
  }, []);

  // Los últimos mensajes. Al reconectar se mezclan con lo que ya había (incluido lo que se está enviando).
  const traer = useCallback(async () => {
    if (!canalId) return;
    const { data, error: e } = await sb.rpc("equipo_mensajes_de", { c: canalId, limite: PAGINA_MENSAJES });
    if (e) { setError("No se pudo cargar el canal: " + (e.message === "forbidden" ? "ya no tienes acceso." : e.message)); setMensajes((m) => m ?? []); return; }
    const nuevos = ((data ?? []) as MensajeEquipo[]).reverse();
    setError("");
    setMensajes((ms) => {
      if (!ms) { setHayMas(nuevos.length === PAGINA_MENSAJES); return nuevos; }
      const ids = new Set(nuevos.map((m) => m.id));
      const desde = nuevos[0]?.creado_en ?? "";
      return [...ms.filter((m) => !ids.has(m.id) && !m.pendiente && m.creado_en < desde), ...nuevos, ...ms.filter((m) => m.pendiente && !ids.has(m.id))];
    });
    marcarLeido();
  }, [canalId, marcarLeido]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMensajes(null); setError(""); setHayMas(false);
    void traer();
    const alVolver = () => marcarLeido();
    document.addEventListener("visibilitychange", alVolver);
    return () => document.removeEventListener("visibilitychange", alVolver);
  }, [traer, marcarLeido]);

  useEffect(() => {
    if (!canalId || !topico) return;
    return escuchar(topico, (evento, datos) => {
      // Al quedar viva la conexión se vuelve a pedir: puede haber pasado algo mientras no lo estaba.
      if (evento === "listo") { void traer(); return; }
      if (evento === "reaccion") {
        const r = datos as { mensaje_id: string; canal_id: string; reacciones: Reaccion[] };
        if (r?.canal_id === canalId) ponerReacciones(r.mensaje_id, r.reacciones);
        return;
      }
      if (evento !== "mensaje") return;
      const m = datos as MensajeEquipo;
      if (!m?.id || m.canal_id !== canalId) return;
      setMensajes((ms) => {
        if (!ms) return ms;
        const i = ms.findIndex((x) => x.id === m.id);
        if (i >= 0) { const n = [...ms]; n[i] = m; return conCitas(n, m); }
        return m.editado_en || m.eliminado_en ? conCitas(ms, m) : [...ms, m];
      });
      if (m.autor_email !== yo) marcarLeido();
    });
  }, [canalId, topico, yo, traer, marcarLeido, ponerReacciones]);

  /** Trae la página anterior. Devuelve los mensajes que llegaron. */
  const anteriores = useCallback(async (limite = PAGINA_MENSAJES) => {
    const primero = actuales.current?.find((m) => !m.pendiente);
    if (!canalId || !primero) return [];
    const { data, error: e } = await sb.rpc("equipo_mensajes_de", { c: canalId, antes: primero.creado_en, limite });
    if (e) return [];
    const viejos = ((data ?? []) as MensajeEquipo[]).reverse();
    setHayMas(viejos.length === limite);
    const juntos = (ms: MensajeEquipo[] | null) => { const ids = new Set(ms?.map((m) => m.id)); return [...viejos.filter((m) => !ids.has(m.id)), ...(ms ?? [])]; };
    actuales.current = juntos(actuales.current);
    setMensajes(juntos);
    return viejos;
  }, [canalId]);

  /** Se asegura de que un mensaje esté cargado, yendo hacia atrás en el historial si hace falta. */
  const cargarHasta = useCallback(async (id: string) => {
    for (let vueltas = 0; vueltas < 20; vueltas++) {
      if (actuales.current?.some((m) => m.id === id)) return true;
      if (!(await anteriores(500)).length) return false;
    }
    return false;
  }, [anteriores]);

  async function enviar(texto: string, imagen?: File | null, respondeA?: MensajeEquipo | null) {
    if (!canalId || !yo) return;
    const t = texto.trim();
    if (!t && !imagen) return;
    if (t.length > 4000) { setError("El mensaje pasa de 4.000 caracteres."); return; }
    if (imagen) {
      const mal = revisarImagen(imagen);
      if (mal) { setError(mal); return; }
    }
    setError("");
    const id = crypto.randomUUID();
    // La vista previa local se ve mientras la foto sube; se libera cuando la base confirma el mensaje.
    const previaLocal = imagen ? URL.createObjectURL(imagen) : undefined;
    const optimista: MensajeEquipo = {
      id, canal_id: canalId, autor_email: yo, texto: t || null, creado_en: new Date().toISOString(),
      imagen_ruta: null, imagen_nombre: imagen?.name ?? null, imagen_tipo: imagen?.type ?? null, imagen_bytes: imagen?.size ?? null,
      menciones: [], responde_a: respondeA?.id ?? null,
      cita_autor: respondeA?.autor_email ?? null, cita_texto: respondeA?.texto ? recortar(respondeA.texto, 140) : null,
      cita_tiene_imagen: respondeA ? respondeA.imagen_ruta !== null : null,
      editado_en: null, eliminado_en: null, pendiente: true, previaLocal,
    };
    setMensajes((ms) => [...(ms ?? []), optimista]);

    const fallar = (msg: string) => {
      setError(msg);
      if (previaLocal) URL.revokeObjectURL(previaLocal);
      setMensajes((ms) => ms?.filter((m) => m.id !== id) ?? null);
    };

    let img: Awaited<ReturnType<typeof subirImagen>> | null = null;
    if (imagen) {
      try { img = await subirImagen(canalId, id, imagen); }
      catch (err) { fallar("No se pudo subir la foto: " + (err as Error).message); return; }
    }

    const { data, error: e } = await sb.rpc("equipo_enviar", {
      c: canalId, t: t || null, i: id, responde: respondeA?.id ?? null,
      img_ruta: img?.imagen_ruta ?? null, img_nombre: img?.imagen_nombre ?? null,
      img_tipo: img?.imagen_tipo ?? null, img_bytes: img?.imagen_bytes ?? null,
    });
    if (e) { fallar("No se pudo enviar: " + (e.message === "forbidden" ? "ya no tienes acceso a este canal." : e.message)); return; }
    const fila = (Array.isArray(data) ? data[0] : data) as MensajeEquipo | undefined;
    if (previaLocal) URL.revokeObjectURL(previaLocal);
    if (fila) setMensajes((ms) => ms?.map((m) => (m.id === id ? { ...fila, reacciones: m.reacciones } : m)) ?? null);
  }

  /** Pone mi reacción, o la quita si ya estaba. Se ve al tiro; si la base la rechaza, vuelve a como estaba. */
  const turnos = useRef(new Map<string, number>());
  async function reaccionar(m: MensajeEquipo, emoji: string) {
    if (!yo) return;
    const antes = actuales.current?.find((x) => x.id === m.id)?.reacciones ?? [];
    const r = antes.find((x) => x.emoji === emoji), poner = !r?.personas.includes(yo);
    const despues = poner
      ? r ? antes.map((x) => (x === r ? { ...x, personas: [...x.personas, yo] } : x)) : [...antes, { emoji, personas: [yo] }]
      : antes.map((x) => (x === r ? { ...x, personas: x.personas.filter((p) => p !== yo) } : x)).filter((x) => x.personas.length);
    const turno = (turnos.current.get(m.id) ?? 0) + 1;
    turnos.current.set(m.id, turno);
    ponerReacciones(m.id, despues);
    try {
      const quedaron = await rpc<Reaccion[]>("equipo_reaccionar", { m: m.id, e: emoji, poner });
      // Con varios clics seguidos solo vale la última respuesta.
      if (turnos.current.get(m.id) === turno) ponerReacciones(m.id, quedaron);
    } catch (e) {
      if (turnos.current.get(m.id) === turno) void traer();
      throw e;
    }
  }

  return { mensajes, hayMas, error, enviar, anteriores, cargarHasta, reaccionar };
}

/** Al editar o eliminar un mensaje, las respuestas que lo citan muestran lo mismo que él. */
function conCitas(ms: MensajeEquipo[], m: MensajeEquipo) {
  if (!m.editado_en && !m.eliminado_en) return ms;
  return ms.map((x) => (x.responde_a === m.id ? { ...x, cita_texto: m.texto ? recortar(m.texto, 140) : null, cita_tiene_imagen: m.imagen_ruta !== null } : x));
}

export const editarMensaje = async (id: string, texto: string) => rpc("equipo_editar_mensaje", { m: id, t: await conEmojis(texto) });
export async function eliminarMensaje(id: string) {
  await rpc("equipo_eliminar_mensaje", { m: id });
  void limpiarFotos();
}

// ── Documento ────────────────────────────────────────────────────────────────────
export function useDocumento(canal: Canal) {
  const [doc, setDoc] = useState<Doc | null>(null);
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    try { setDoc(await rpc<Doc>("equipo_doc", { c: canal.id })); setError(""); }
    catch (e) { setError((e as Error).message); }
  }, [canal.id]);

  // También con los avisos: el estado de la tarea y las personas cambian fuera del documento.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void cargar();
    const g = agrupar(() => void cargar(), 150);
    const quitar = [
      escuchar(canal.topico, (e, datos) => {
        const m = datos as MensajeEquipo | null;
        if (e === "doc" || e === "listo" || (e === "mensaje" && (m?.editado_en || m?.eliminado_en))) g.ya();
      }),
      escuchar(AVISOS, g.ya),
    ];
    return () => { g.parar(); quitar.forEach((q) => q()); };
  }, [canal.topico, cargar]);

  /** Muestra el cambio al tiro y lo confirma con la base; si falla, vuelve a lo que diga la base. */
  async function hacer(accion: Promise<unknown>, antes?: (items: Item[]) => Item[]) {
    if (antes) setDoc((d) => d && { ...d, items: antes(d.items) });
    try { await accion; setError(""); }
    catch (e) { await cargar(); setError((e as Error).message); return false; }
    await cargar();
    return true;
  }

  return {
    doc, error,
    agregar: (lista: Lista, texto: string) => hacer(agregarItem(canal.id, lista, texto)),
    editar: (i: Item, texto: string) => hacer(conEmojis(texto).then((t) => rpc("equipo_doc_editar", { i: i.id, t, v: i.version }))),
    marcar: (i: Item, hecho: boolean) => hacer(rpc("equipo_doc_marcar", { i: i.id, h: hecho }), (its) => its.map((x) => (x.id === i.id ? { ...x, hecho } : x))),
    borrar: (i: Item) => hacer(rpc("equipo_doc_borrar", { i: i.id }), (its) => its.filter((x) => x.id !== i.id)),
    /** `antesDe` nulo = al final de la lista. */
    mover: (i: Item, lista: Lista, antesDe: string | null) => hacer(rpc("equipo_doc_mover", { i: i.id, l: lista, antes_de: antesDe }), (its) => {
      const resto = its.filter((x) => x.id !== i.id);
      const donde = antesDe ? resto.findIndex((x) => x.id === antesDe) : -1;
      resto.splice(donde < 0 ? resto.length : donde, 0, { ...i, lista });
      return resto;
    }),
  };
}

export const agregarItem = async (canalId: string, lista: Lista, texto: string, mensajeId?: string) =>
  rpc<string>("equipo_doc_agregar", { c: canalId, l: lista, t: await conEmojis(texto), mensaje: mensajeId ?? null });

// ── Cerebro ──────────────────────────────────────────────────────────────────────
export type NotaPrevia = { ruta: string; nombre: string; descripcion: string; tipo: string; etiquetas: string[]; cuerpo: string; version: number };
export const notaPrevia = (canalId: string, mensajeId: string | null) => rpc<NotaPrevia | null>("equipo_cerebro_previo", { c: canalId, m: mensajeId });
export const guardarEnCerebro = (n: {
  c: string; m: string | null; carpeta: string; nombre: string; descripcion: string; tipo: string; etiquetas: string[]; cuerpo: string; confirmo: boolean; v: number | null;
}) => rpc<{ estado: "creada" | "existente" | "actualizada"; ruta: string }>("equipo_al_cerebro", n);
