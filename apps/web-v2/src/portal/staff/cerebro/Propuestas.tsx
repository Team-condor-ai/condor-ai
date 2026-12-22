import { useCallback, useEffect, useMemo, useState } from "react";
import { sb } from "../../lib/supabase";
import { type NotaFila, type Tipo, CORTE_IMPORTACION, aMs, nombreCarpeta } from "./tipos";

export type Evidencia = { tipo: string; ref: string; detalle: string };
export type Propuesta = {
  id: string; creado_en: string; semana: string; accion: "crear" | "actualizar" | "revisar" | "no_incluir"; titulo: string;
  ruta_sugerida: string | null; ruta_existente: string | null; tipo: Tipo | null; descripcion: string | null; cuerpo: string | null; fuente: string | null;
  por_que: string; confianza: "alta" | "media" | "baja" | null; evidencia: Evidencia[]; estado: "pendiente" | "aceptada" | "descartada" | "informativa";
  revisada_por: string | null; revisada_en: string | null; motivo_descarte: string | null;
};

const REPO = "https://github.com/Team-condor-ai/condor-ai/commit/";
const MOTIVOS = ["Ya lo sabemos o ya existe", "Es personal, no del equipo", "No está verificado", "No aporta", "Otro"];
const ETIQUETA: Record<string, string> = { crear: "Nota nueva", actualizar: "Ampliar una nota", revisar: "Revisar vigencia" };
const fecha = (f: string) => new Date(f).toLocaleDateString("es-CL", { day: "numeric", month: "short" });
const nombrePersona = (s: string | null) => (s ?? "").split(" <")[0].trim();

/** Cuánto está escribiendo el equipo de verdad: sin contar lo importado del vault ni las skills. */
function actividad(notas: NotaFila[]) {
  const desde = Math.max(Date.now() - 30 * 864e5, aMs(CORTE_IMPORTACION));
  const personas = new Map<string, number>();
  let total = 0;
  for (const n of notas) {
    if (n.ruta.startsWith("08-skills/")) continue;
    const nueva = n.origen !== "importada" && aMs(n.creado_en) > desde;
    const editada = n.version > 1 && aMs(n.actualizado_en) > desde;
    if (!nueva && !editada) continue;
    total++;
    const p = nombrePersona(nueva ? n.creado_por : n.actualizado_por) || "—";
    personas.set(p, (personas.get(p) ?? 0) + 1);
  }
  return { total, personas: [...personas.entries()].sort((a, b) => b[1] - a[1]) };
}

/**
 * Cola de propuestas del curador semanal: qué podría entrar al cerebro y qué se vio y se decidió no incluir.
 * Nada entra solo: «Revisar y guardar» abre el editor con el borrador para que una persona lo verifique.
 */
export function Propuestas({ notas, versionLista, onRevisar, onAbrir, onContar }: {
  notas: NotaFila[]; versionLista: number;
  onRevisar: (p: Propuesta) => void; onAbrir: (ruta: string) => void; onContar: (n: number) => void;
}) {
  const [filas, setFilas] = useState<Propuesta[] | null>(null);
  const [error, setError] = useState("");
  const [descartando, setDescartando] = useState<string | null>(null);
  const [motivo, setMotivo] = useState(MOTIVOS[0]);

  const cargar = useCallback(async () => {
    const { data, error: e } = await sb.from("cerebro_propuestas").select("*").order("creado_en", { ascending: false }).limit(300);
    if (e) { setError(e.message); return; }
    setError(""); setFilas((data ?? []) as Propuesta[]);
    onContar(((data ?? []) as Propuesta[]).filter((p) => p.estado === "pendiente").length);
  }, [onContar]);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void cargar(); }, [cargar, versionLista]);

  const pendientes = useMemo(() => (filas ?? []).filter((p) => p.estado === "pendiente"), [filas]);
  const vistas = useMemo(() => {
    const ultima = (filas ?? []).find((p) => p.accion === "no_incluir")?.semana;
    return (filas ?? []).filter((p) => p.accion === "no_incluir" && p.semana === ultima);
  }, [filas]);
  const resueltas = useMemo(() => (filas ?? []).filter((p) => p.estado === "aceptada" || p.estado === "descartada").slice(0, 8), [filas]);
  const act = useMemo(() => actividad(notas), [notas]);
  const ultima = filas?.[0]?.creado_en;

  async function descartar(p: Propuesta) {
    const { error: e } = await sb.from("cerebro_propuestas").update({ estado: "descartada", motivo_descarte: motivo }).eq("id", p.id);
    if (e) { setError(e.message); return; }
    setDescartando(null); setMotivo(MOTIVOS[0]); void cargar();
  }

  return (
    <div className="cb-rev">
      <section className="bloque cb-rev-act" aria-label="Actividad del equipo en el cerebro">
        <p className="rotulo-mini">Últimos 30 días en el cerebro</p>
        <p className="cb-rev-cifra"><strong>{act.total}</strong> {act.total === 1 ? "nota nueva o editada" : "notas nuevas o editadas"} por <strong>{act.personas.length}</strong> {act.personas.length === 1 ? "persona" : "personas"}
          {act.personas.length > 0 && <span> · {act.personas.map(([p, n]) => `${p} ${n}`).join(" · ")}</span>}</p>
        <p className="rotulo-mini">No cuenta lo importado del vault ni las skills. {ultima ? `Último análisis del curador: ${fecha(ultima)}.` : "El curador corre cada lunes."}</p>
      </section>

      {error && <p className="error" role="alert">{error}</p>}
      {!filas && !error && <p className="rotulo-mini">Cargando propuestas…</p>}
      {filas && !pendientes.length && (
        <div className="bloque"><p><strong>No hay nada por revisar.</strong></p>
          <p className="rotulo-mini">Cada lunes el curador revisa los commits, las notas de reuniones, las tareas cerradas y las notas de clientes de la semana, y deja aquí lo que podría entrar al cerebro. Si esa semana no hay nada que valga la pena, no propone nada.</p></div>
      )}

      {pendientes.map((p) => (
        <article key={p.id} className="bloque cb-prop">
          <div className="cb-prop-cab">
            <span className={`cb-chip ${p.accion}`}>{ETIQUETA[p.accion]}</span>
            {p.ruta_sugerida && <span className="cb-chip">{nombreCarpeta(p.ruta_sugerida.split("/")[0])}</span>}
            {p.confianza && <span className={`cb-chip conf-${p.confianza}`}>confianza {p.confianza}</span>}
            <time dateTime={p.creado_en}>{fecha(p.creado_en)}</time>
          </div>
          <h3>{p.titulo}</h3>
          <p>{p.por_que}</p>
          {p.ruta_existente && <p className="rotulo-mini">Nota: <button type="button" className="cb-link" onClick={() => onAbrir(p.ruta_existente!)}>{p.ruta_existente}</button></p>}
          {p.evidencia.length > 0 && (
            <ul className="cb-evid" aria-label="Evidencia">
              {p.evidencia.map((e, i) => (
                <li key={i}><small>{e.tipo}</small>{" "}
                  {e.tipo === "commit" ? <a href={REPO + e.ref} target="_blank" rel="noreferrer noopener">{e.ref.slice(0, 7)}</a> : null}{" "}
                  <span>{e.detalle}</span></li>
              ))}
            </ul>
          )}
          {p.cuerpo && <details className="cb-borrador"><summary>Ver el borrador de la nota</summary><pre className="cb-cuerpo">{p.cuerpo}</pre></details>}
          {descartando === p.id ? (
            <div className="cb-prop-acc">
              <label>Motivo <select value={motivo} onChange={(e) => setMotivo(e.target.value)}>{MOTIVOS.map((m) => <option key={m}>{m}</option>)}</select></label>
              <button type="button" className="btn solido" onClick={() => void descartar(p)}>Confirmar descarte</button>
              <button type="button" className="btn" onClick={() => setDescartando(null)}>Cancelar</button>
            </div>
          ) : (
            <div className="cb-prop-acc">
              <button type="button" className="btn solido" onClick={() => onRevisar(p)}>{p.accion === "revisar" ? "Abrir la nota" : "Revisar y guardar"}</button>
              <button type="button" className="btn" onClick={() => { setDescartando(p.id); setMotivo(MOTIVOS[0]); }}>Descartar</button>
            </div>
          )}
        </article>
      ))}

      {vistas.length > 0 && (
        <details className="bloque cb-vistas">
          <summary><strong>Vistas y no incluidas</strong> <small>{vistas.length} · último análisis</small></summary>
          <p className="rotulo-mini">Lo que el curador miró y decidió que no es para el cerebro. Si no estás de acuerdo con algún criterio, dilo y se ajusta.</p>
          <ul>{vistas.map((v) => <li key={v.id}><strong>{v.titulo}</strong> — {v.por_que}</li>)}</ul>
        </details>
      )}
      {resueltas.length > 0 && (
        <details className="bloque cb-vistas">
          <summary><strong>Resueltas recientemente</strong> <small>{resueltas.length}</small></summary>
          <ul>{resueltas.map((v) => <li key={v.id}><strong>{v.titulo}</strong> — {v.estado === "aceptada" ? "guardada" : `descartada (${v.motivo_descarte ?? "sin motivo"})`} · {nombrePersona(v.revisada_por)}</li>)}</ul>
        </details>
      )}
    </div>
  );
}
