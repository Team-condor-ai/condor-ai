import { sb, FUNCIONES, SUPABASE_ANON } from "../../lib/supabase";

export type PcCerebro = { id: string; nombre: string; creado_en: string; ultimo_uso: string | null };
export type EstadoCerebro = { tiene: boolean; creado_en: string | null; ultimo_uso: string | null; equipos?: PcCerebro[] };

/** Pide a `cerebro-token` el estado de la conexión de ESTA persona (nunca trae el token). */
export async function pedirEstadoCerebro(equipo = false): Promise<unknown> {
  const { data: { session } } = await sb.auth.getSession();
  const r = await fetch(`${FUNCIONES}/cerebro-token${equipo ? "?equipo=1" : ""}`, { headers: { Authorization: `Bearer ${session?.access_token ?? ""}`, apikey: SUPABASE_ANON } });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error ?? "No se pudo");
  return j;
}
