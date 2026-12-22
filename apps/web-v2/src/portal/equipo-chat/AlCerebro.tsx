import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Modal } from "../disenio/Dialogos";
import { CARPETAS, revisar, TIPOS, type Tipo } from "../staff/cerebro/tipos";
import type { Persona } from "../staff/personas";
import { esReservado, guardarEnCerebro, LISTAS, notaPrevia, type Canal, type Doc, type MensajeEquipo, type NotaPrevia } from "./datos";
import { recortar } from "./emojis";
import { conNombres } from "./texto";

/** Se avisa (no se bloquea): a veces el correo es de un proveedor público, pero casi siempre sobra. */
const PERSONALES: [RegExp, string][] = [
  [/[\w.+-]+@(?!condorai\.cl)[\w-]+\.[\w.-]+/, "un correo"],
  [/(?<![\d<])\+?\d{1,3}[\s-]?\d{3,4}[\s-]?\d{4}(?!\d)/, "un teléfono"],
];

/** El resumen que se propone al guardar un canal: las cuatro listas del documento. Lo que venía de un mensaje
 *  eliminado no se propone: quien lo borró no quiso que quedara. */
function resumenDe(doc: Doc | null, titulo: string, equipo: Persona[]) {
  const partes = [`# ${titulo.replace(/^# /, "")}`, "", "**Qué se decidió**", "- ", ""];
  for (const l of LISTAS) {
    const its = doc?.items.filter((i) => i.lista === l.id && i.origen !== "eliminado") ?? [];
    if (!its.length) continue;
    partes.push(`**${l.texto}**`, ...its.map((i) => `- ${i.hecho ? "[hecho] " : ""}${conNombres(i.texto, equipo).replace(/\s+/g, " ")}`), "");
  }
  return partes.join("\n").trimEnd() + "\n";
}

/** Sin los rótulos que quedaron sin llenar. */
const sinVacios = (t: string) => t.replace(/^\*\*[^\n]+\*\*\n(?:-\s*\n)+\n*/gm, "").trim();

const enTitulo = (t: string) => recortar(t.replace(/[\\/:*?"<>|@]/g, " ").replace(/\s+/g, " ").trim(), 90);

/**
 * Pasa algo del chat al cerebro, a mano y revisado (23-dic-2026): un mensaje (`mensaje`) o el resumen del canal.
 * Nada se guarda solo. Un mensaje ya registrado abre su nota; un resumen ya guardado se actualiza sobre la misma.
 * El cerebro lo lee todo el equipo, así que lo que sale de un canal privado o un directo pide confirmación. La
 * base repite todos los controles (`equipo_al_cerebro`): esto solo avisa antes.
 */
export function AlCerebro({ canal, equipo, mensaje, doc, titulo, onCerrar }: {
  canal: Canal; equipo: Persona[]; mensaje: MensajeEquipo | null; doc?: Doc | null; titulo: string; onCerrar: () => void;
}) {
  const mensajeId = mensaje?.id ?? null;
  const reservado = esReservado(canal);
  // El nombre de un canal privado hecho a mano no se propone: el cerebro lo lee gente que no está en él.
  const visible = reservado && !canal.es_automatico ? "Resumen" : titulo;
  const [previa, setPrevia] = useState<NotaPrevia | null | undefined>(undefined);
  const [f, setF] = useState(() => {
    const cuerpo = mensaje ? conNombres(mensaje.texto ?? "", equipo) : resumenDe(doc ?? null, visible, equipo);
    return {
      nombre: mensaje ? enTitulo(cuerpo.split("\n")[0]) : visible === "Resumen" ? "" : enTitulo(`${visible.replace(/^# /, "")} · resumen`),
      carpeta: "", tipo: (mensaje ? "feedback" : "project") as Tipo, descripcion: "", etiquetas: "", cuerpo,
    };
  });
  const [confirmo, setConfirmo] = useState(false);
  const [problemas, setProblemas] = useState<string[]>([]);
  const [guardando, setGuardando] = useState(false);
  const [lista, setLista] = useState<{ ruta: string; estado: string } | null>(null);
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));

  useEffect(() => {
    let vivo = true;
    notaPrevia(canal.id, mensajeId).then((n) => {
      if (!vivo) return;
      setPrevia(n);
      if (n && !mensajeId) setF({ nombre: n.nombre, carpeta: n.ruta.split("/")[0], tipo: n.tipo as Tipo, descripcion: n.descripcion, etiquetas: n.etiquetas.join(", "), cuerpo: n.cuerpo });
    }).catch((e: Error) => { if (vivo) { setPrevia(null); setProblemas([e.message]); } });
    return () => { vivo = false; };
  }, [canal.id, mensajeId]);

  const actualizar = !!previa && !mensaje;
  const personales = PERSONALES.filter(([re]) => re.test(`${f.nombre}\n${f.descripcion}\n${f.cuerpo}`)).map(([, que]) => que);

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    const malos = revisar({ ruta: `${f.carpeta}/${f.nombre.trim()}.md`, descripcion: f.descripcion, tipo: f.tipo, fuente: "chat del equipo", estado: "vigente", etiquetas: f.etiquetas, cuerpo: sinVacios(f.cuerpo) }, !actualizar);
    if (reservado && !confirmo) malos.push("Confirma que se puede compartir con todo el equipo.");
    setProblemas(malos);
    if (malos.length) return;
    setGuardando(true);
    try {
      setLista(await guardarEnCerebro({
        c: canal.id, m: mensajeId, carpeta: f.carpeta, nombre: f.nombre.trim(), descripcion: f.descripcion.trim(), tipo: f.tipo,
        etiquetas: f.etiquetas.split(",").map((t) => t.trim()).filter(Boolean), cuerpo: sinVacios(f.cuerpo), confirmo, v: actualizar ? previa.version : null,
      }));
    } catch (err) { setProblemas([(err as Error).message]); }
    setGuardando(false);
  }

  const ver = (ruta: string) => <Link className="btn solido" to={`/acceso/cerebro?nota=${encodeURIComponent(ruta)}`} onClick={onCerrar}>Abrir la nota</Link>;
  const cerrar = <button type="button" className="btn" onClick={onCerrar}>Cerrar</button>;

  if (previa === undefined) return <Modal tamano="sm" titulo="Registrar en el cerebro" onCerrar={onCerrar}><p className="dlg-texto">Revisando si ya está…</p></Modal>;
  if (lista) return (
    <Modal tamano="sm" titulo={lista.estado === "existente" ? "Ya estaba en el cerebro" : lista.estado === "actualizada" ? "Resumen actualizado" : "Guardado en el cerebro"} onCerrar={onCerrar} pie={<>{cerrar}{ver(lista.ruta)}</>}>
      <p className="dlg-texto">{lista.ruta}</p>
    </Modal>
  );
  if (previa && mensaje) return (
    <Modal tamano="sm" titulo="Este mensaje ya está en el cerebro" onCerrar={onCerrar} pie={<>{cerrar}{ver(previa.ruta)}</>}>
      <p className="dlg-texto">{previa.nombre}{"\n"}Para cambiar algo, edita la nota: así no quedan dos versiones.</p>
    </Modal>
  );

  return (
    <Modal tamano="lg" titulo={actualizar ? "Actualizar el resumen en el cerebro" : mensaje ? "Registrar en el cerebro" : "Guardar resumen en el cerebro"}
      subtitulo="Lo lee todo el equipo, y también el Claude de cada persona. Deja solo lo que sirva después." onCerrar={onCerrar}
      pie={<><button type="button" className="btn" onClick={onCerrar}>Cancelar</button>
        <button type="submit" form="eq-cerebro" className="btn solido" disabled={guardando}>{guardando ? "Guardando…" : actualizar ? "Actualizar" : "Guardar"}</button></>}>
      <form id="eq-cerebro" className="dlg-rejilla" onSubmit={(e) => void guardar(e)}>
        <label className="ancho">Título (dice la lección)<input value={f.nombre} onChange={(e) => set("nombre", e.target.value)} maxLength={120} disabled={actualizar} autoFocus={!actualizar} /></label>
        <label>Carpeta<select value={f.carpeta} onChange={(e) => set("carpeta", e.target.value)} disabled={actualizar}><option value="">Elige…</option>
          {CARPETAS.filter((c) => c.id !== "08-skills").map((c) => <option key={c.id} value={c.id}>{c.texto}</option>)}</select></label>
        <label>Tipo<select value={f.tipo} onChange={(e) => set("tipo", e.target.value as Tipo)}>{TIPOS.map((t) => <option key={t.id} value={t.id}>{t.texto}</option>)}</select></label>
        <label className="ancho">Descripción (qué dice y cuándo usarla)<input value={f.descripcion} onChange={(e) => set("descripcion", e.target.value)} placeholder="Una línea" /></label>
        <label className="ancho">Contenido<textarea rows={mensaje ? 7 : 12} value={f.cuerpo} onChange={(e) => set("cuerpo", e.target.value)} /></label>
        <label className="ancho">Etiquetas (separadas por coma, opcional)<input value={f.etiquetas} onChange={(e) => set("etiquetas", e.target.value)} /></label>
        {actualizar && <p className="ancho eq-nota">Estás editando el resumen que ya se guardó.{" "}
          <button type="button" className="eq-enlace" onClick={() => set("cuerpo", resumenDe(doc ?? null, visible, equipo))}>Volver a armarlo con el documento de hoy</button></p>}
        {personales.length > 0 && <p className="ancho eq-nota ojo">Parece llevar {personales.join(" y ")}. Si es de un cliente o de una persona, quítalo.</p>}
        {reservado && (
          <label className="ancho eq-confirmo"><input type="checkbox" checked={confirmo} onChange={(e) => setConfirmo(e.target.checked)} />
            <span><b>Esta conversación es privada.</b> Al guardarla, lo que escribas acá lo podrá leer todo el equipo, incluidas personas que no están en el canal. Confirmo que se puede compartir.</span></label>
        )}
      </form>
      {problemas.length > 0 && <ul className="error eq-problemas" role="alert">{problemas.map((p) => <li key={p}>{p}</li>)}</ul>}
    </Modal>
  );
}
