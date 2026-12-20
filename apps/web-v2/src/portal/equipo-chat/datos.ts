import { useCallback, useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { sb } from "../lib/supabase";

/**
 * Chat interno del equipo (20-dic-2026). Solo para el equipo: el módulo se carga en diferido desde las rutas
 * de staff, y aunque alguien llegara a llamar estas funciones siendo cliente, la base responde 403.
 *
 * - Todo va por funciones (`equipo_*`): las tablas no tienen privilegios para la API (ver la migración
 *   `20261220_chat_equipo.sql`).
 * - Los mensajes nuevos llegan por Broadcast en el canal privado `equipo:<canal_id>`, que publica un trigger.
 * - `equipo:avisos` solo trae el id del canal que cambió: sirve para refrescar la lista y la insignia.
 * - Fotos, menciones y respuestas: `20261221_equipo_chat_extras.sql`. Las fotos viven en el bucket PRIVADO
 *   `equipo-chat` y se ven con URL firmada de 1 h; las menciones las extrae la base del propio texto.
 */
export type Canal = {
  id: string; tipo: "canal" | "directo"; nombre: string | null; descripcion: string | null;
  /** Directo: el correo de la otra persona. */
  con_email: string | null;
  ultimo_texto: string | null; ultimo_autor: string | null; ultimo_en: string | null; sin_leer: number;
  /** De los `sin_leer`, cuántos me mencionan. */
  menciones: number;
};

export type MensajeEquipo = {
  id: string; canal_id: string; autor_email: string; texto: string | null; creado_en: string;
  imagen_ruta: string | null; imagen_nombre: string | null; imagen_tipo: string | null; imagen_bytes: number | null;
  /** Correos del equipo mencionados en el texto; los pone la base, no el navegador. */
  menciones: string[];
  responde_a: string | null;
  /** Del mensaje citado, para pintar la cita sin pedirlo aparte. */
  cita_autor: string | null; cita_texto: string | null; cita_tiene_imagen: boolean | null;
  /** Solo en pantalla: enviado pero todavía sin confirmar por la base. */
  pendiente?: boolean;
  /** Solo en pantalla: vista previa local mientras la foto sube. */
  previaLocal?: string;
};

/** Lo que se puede adjuntar: una imagen, dentro de estos tipos y este tamaño. */
export const TIPOS_IMAGEN = ["image/png", "image/jpeg", "image/webp", "image/gif"];
export const MAX_IMAGEN = 5 * 1024 * 1024;

/** Dice por qué NO se puede adjuntar este archivo, o null si está bien. */
export function revisarImagen(f: File): string | null {
  if (!TIPOS_IMAGEN.includes(f.type)) return "Solo se pueden subir imágenes PNG, JPG, WEBP o GIF.";
  if (f.size > MAX_IMAGEN) return "La imagen pesa más de 5 MB.";
  return null;
}

// ── Avisos compartidos ─────────────────────────────────────────────────────────────────────────────────
// Una sola suscripción a `equipo:avisos` para toda la pestaña (la insignia del menú y la lista de canales
// la usan a la vez; dos canales con el mismo tópico se pisan en supabase-js).
const oyentes = new Set<() => void>();
let canalAvisos: RealtimeChannel | null = null;

function avisar() { oyentes.forEach((f) => f()); }

function escucharAvisos(f: () => void) {
  oyentes.add(f);
  if (!canalAvisos) {
    const ch = sb.channel("equipo:avisos", { config: { private: true } });
    canalAvisos = ch;
    void sb.realtime.setAuth().then(() => {
      if (canalAvisos !== ch) return;
      ch.on("broadcast", { event: "aviso" }, avisar).subscribe();
    });
  }
  return () => {
    oyentes.delete(f);
    if (oyentes.size === 0 && canalAvisos) { void sb.removeChannel(canalAvisos); canalAvisos = null; }
  };
}

// ── Lista de canales ───────────────────────────────────────────────────────────────────────────────────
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
    let espera: number | undefined;
    const quitar = escucharAvisos(() => { window.clearTimeout(espera); espera = window.setTimeout(() => void cargar(), 300); });
    return () => { window.clearTimeout(espera); quitar(); };
  }, [cargar]);

  return { canales, error, recargar: cargar };
}

/** Mensajes del equipo sin leer, y cuántos de ellos me mencionan (insignia de «Chat equipo» en el menú). */
export function useNoLeidosEquipo() {
  const [n, setN] = useState({ sinLeer: 0, menciones: 0 });
  useEffect(() => {
    let vivo = true;
    let espera: number | undefined;
    const contar = () => {
      window.clearTimeout(espera);
      espera = window.setTimeout(() => {
        void sb.rpc("equipo_no_leidos").then(({ data, error }) => {
          if (!vivo || error) return;
          const f = (Array.isArray(data) ? data[0] : data) as { sin_leer?: number; menciones?: number } | undefined;
          setN({ sinLeer: Number(f?.sin_leer) || 0, menciones: Number(f?.menciones) || 0 });
        });
      }, 300);
    };
    contar();
    const quitar = escucharAvisos(contar);
    return () => { vivo = false; window.clearTimeout(espera); quitar(); };
  }, []);
  return n;
}

// ── Acciones ───────────────────────────────────────────────────────────────────────────────────────────
/** Nombre de canal válido: minúsculas, números y guiones, sin tildes (igual que la regla de la base). */
export const nombreCanal = (t: string) =>
  t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/^#/, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);

export async function crearCanal(nombre: string, descripcion: string) {
  const { data, error } = await sb.rpc("equipo_crear_canal", { n: nombre, d: descripcion || null });
  if (error) throw new Error(error.code === "23505" ? "Ya existe un canal con ese nombre." : error.message);
  return data as string;
}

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

/** URL firmada (1 h) para ver una foto del bucket privado. Sin sesión del equipo, la base no la entrega. */
export async function enlaceImagen(ruta: string, descargar?: string) {
  const { data } = await sb.storage.from("equipo-chat").createSignedUrl(ruta, 3600, descargar ? { download: descargar } : undefined);
  return data?.signedUrl ?? null;
}

export async function abrirDirecto(email: string) {
  const { data, error } = await sb.rpc("equipo_abrir_directo", { con: email });
  if (error) throw new Error(error.message);
  return data as string;
}

// ── Conversación de un canal ───────────────────────────────────────────────────────────────────────────
export function useConversacionEquipo(canalId: string | null, yo: string | null) {
  const [mensajes, setMensajes] = useState<MensajeEquipo[] | null>(null);
  const [error, setError] = useState("");
  const canal = useRef<RealtimeChannel | null>(null);

  const marcarLeido = useCallback(() => {
    if (!canalId || document.visibilityState !== "visible") return;
    // Una consulta de supabase-js solo se envía cuando alguien espera su resultado; sin `.then` no corre.
    void sb.rpc("equipo_marcar_leido", { c: canalId }).then(({ error: e }) => { if (!e) avisar(); });
  }, [canalId]);

  useEffect(() => {
    if (!canalId) return;
    let vivo = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMensajes(null); setError("");
    void sb.rpc("equipo_mensajes_de", { c: canalId }).then(({ data, error: e }) => {
      if (!vivo) return;
      setError(e ? "No se pudo cargar el canal: " + e.message : "");
      setMensajes(((data ?? []) as MensajeEquipo[]).reverse());
      if (!e) marcarLeido();
    });

    (async () => {
      await sb.realtime.setAuth();
      if (!vivo) return;
      const ch = sb.channel(`equipo:${canalId}`, { config: { private: true } });
      ch.on("broadcast", { event: "mensaje" }, ({ payload }) => {
        const m = payload as MensajeEquipo;
        if (!m?.id || m.canal_id !== canalId) return;
        setMensajes((ms) => {
          if (!ms) return ms;
          const i = ms.findIndex((x) => x.id === m.id);
          if (i >= 0) { const n = [...ms]; n[i] = m; return n; }
          return [...ms, m];
        });
        if (m.autor_email !== yo) marcarLeido();
      });
      ch.subscribe();
      canal.current = ch;
    })();

    const alVolver = () => marcarLeido();
    document.addEventListener("visibilitychange", alVolver);
    return () => {
      vivo = false;
      document.removeEventListener("visibilitychange", alVolver);
      if (canal.current) void sb.removeChannel(canal.current);
      canal.current = null;
    };
  }, [canalId, yo, marcarLeido]);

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
      cita_autor: respondeA?.autor_email ?? null, cita_texto: respondeA?.texto?.slice(0, 140) ?? null,
      cita_tiene_imagen: respondeA ? respondeA.imagen_ruta !== null : null,
      pendiente: true, previaLocal,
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
    if (e) { fallar("No se pudo enviar: " + e.message); return; }
    const fila = (Array.isArray(data) ? data[0] : data) as MensajeEquipo | undefined;
    if (previaLocal) URL.revokeObjectURL(previaLocal);
    if (fila) setMensajes((ms) => ms?.map((m) => (m.id === id ? fila : m)) ?? null);
  }

  return { mensajes, error, enviar };
}
