import { useState } from "react";
import { Ico } from "../disenio/iconos";
import type { Persona } from "../staff/personas";
import { AlCerebro } from "./AlCerebro";
import { nombreVisible, useDocumento, type Canal } from "./datos";
import { Galeria } from "./Galeria";
import { ListasDocumento, type Filtro } from "./ListasDocumento";
import { Avatar } from "./Mensaje";

const ESTADOS: Record<string, string> = { por_hacer: "Por hacer", en_curso: "En curso", bloqueada: "Bloqueada", hecha: "Hecha" };
const FILTROS: { id: Filtro; texto: string }[] = [{ id: "todos", texto: "Todo" }, { id: "pendientes", texto: "Pendientes" }, { id: "resueltos", texto: "Resueltos" }];

/**
 * El documento vivo de un canal (23-dic-2026): lo que importa de la conversación, sin tener que buscarlo hacia
 * atrás. Arriba el estado y las personas, después las cuatro listas y al final todas las fotos del chat.
 */
export function Documento({ canal, yo, equipo, cabecera, onIrAMensaje }: {
  canal: Canal; yo: string; equipo: Persona[]; cabecera: React.ReactNode; onIrAMensaje: (id: string) => void;
}) {
  const d = useDocumento(canal);
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [cerebro, setCerebro] = useState(false);
  const t = d.doc?.tarea;
  const gente = (d.doc?.personas ?? []).map((email) => ({ email, persona: equipo.find((p) => p.email === email) }));
  const nombres = gente.map((g) => g.persona?.nombre ?? g.email.split("@")[0]).join(", ");
  const soloLeer = canal.archivado_en !== null;

  return (
    <div className="chat eq-doc">
      {cabecera}
      <div className="eq-doc-cuerpo">
        <div className="eq-doc-datos">
          {t && <span className={`eq-estado ${t.estado}`}>{ESTADOS[t.estado] ?? t.estado}</span>}
          {canal.archivo_motivo === "eliminada" && <span className="eq-estado">Tarea eliminada</span>}
          {canal.archivo_motivo === "manual" && <span className="eq-estado">Archivado</span>}
          {t?.vence && <span className="eq-dato">Vence el {new Date(t.vence + "T12:00:00").toLocaleDateString("es-CL", { day: "numeric", month: "long" })}</span>}
          <span className="eq-gente" title={nombres}>
            {gente.slice(0, 6).map((g) => <Avatar key={g.email} email={g.email} persona={g.persona} mini />)}
            <span>{canal.visibilidad === "equipo" ? "Todo el equipo" : nombres}</span>
          </span>
          <button type="button" className="btn chico" disabled={!d.doc} onClick={() => setCerebro(true)}>{Ico.memoria({ t: 14 })}Guardar resumen en el cerebro</button>
        </div>
        {!!t?.sin_cuenta.length && (
          <p className="eq-nota ojo">Sin acceso a este canal: <b>{t.sin_cuenta.join(", ")}</b>. Ese nombre no calza con una sola persona del equipo; corrígelo en los responsables de la tarea.</p>
        )}
        {soloLeer && <p className="eq-nota">Chat archivado · Solo lectura{canal.archivo_motivo === "eliminada" ? ": la tarea se eliminó." : canal.archivo_motivo === "hecha" ? ": la tarea está hecha." : "."}</p>}
        {d.error && <p className="aviso-error" role="alert">{d.error}</p>}

        <div className="eq-vistas eq-filtro" role="group" aria-label="Qué ítems mostrar">
          {FILTROS.map((f) => <button key={f.id} type="button" aria-pressed={filtro === f.id} onClick={() => setFiltro(f.id)}>{f.texto}</button>)}
        </div>
        {d.doc === null ? !d.error && <p className="eq-nada">Cargando…</p>
          : <ListasDocumento d={d} equipo={equipo} yo={yo} filtro={filtro} soloLeer={soloLeer} onIrAMensaje={onIrAMensaje} />}
        <Galeria canal={canal} equipo={equipo} onIrAMensaje={onIrAMensaje} />
      </div>
      {cerebro && d.doc && <AlCerebro canal={canal} equipo={equipo} mensaje={null} doc={d.doc} titulo={nombreVisible(canal)} onCerrar={() => setCerebro(false)} />}
    </div>
  );
}
