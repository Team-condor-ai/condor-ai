import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { sb, FUNCIONES, SUPABASE_ANON } from "../../lib/supabase";
import { Ico } from "../../disenio/iconos";
import { Cajon } from "../../disenio/Dialogos";
import { useConfirmacion } from "../../disenio/Confirmacion";
import { Mapa } from "./Mapa";
import { OrigenNota } from "../../equipo-chat/OrigenNota";
import { Recientes } from "./Recientes";
import { Imagenes } from "./Imagenes";
import { Cuerpo } from "./Cuerpo";
import { Propuestas, type Propuesta } from "./Propuestas";
import { type EstadoCerebro, pedirEstadoCerebro } from "./estadoCerebro";
import { type Borrador, type NotaCompleta, type NotaFila, type Resultado, CARPETAS, COLS, TIPOS, autoria, revisar, textoAutoria } from "./tipos";

const hace = (f: string) => new Date(f).toLocaleDateString("es-CL", { day: "numeric", month: "short", year: "numeric" });

/**
 * El Cerebro de Cóndor dentro del portal (20-dic-2026). La base es la única fuente: lo que escribe
 * una persona (aquí o desde su Claude por MCP) lo ve el resto en el acto, y cada cambio guarda su
 * versión anterior. Solo el equipo entra (RLS `es_admin`).
 */
export function Cerebro() {
  const confirmar = useConfirmacion();
  const [notas, setNotas] = useState<NotaFila[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [busca, setBusca] = useState("");
  const [res, setRes] = useState<Resultado[] | null>(null);
  const [abierta, setAbierta] = useState<NotaCompleta | null>(null);
  const [editando, setEditando] = useState<NotaCompleta | "nueva" | null>(null);
  const [params, setParams] = useSearchParams();
  const [conectar, setConectar] = useState(() => params.get("conectar") === "1");
  const [aviso, setAviso] = useState("");
  /** Filtro de la lista por quién subió: "" = todas, "__importadas" = las del vault, o el nombre de una persona. */
  const [quien, setQuien] = useState("");
  const [enlaces, setEnlaces] = useState<[string, string][]>([]);
  const [vista, setVista] = useState<"mapa" | "lista" | "revisar">(() => { const v = localStorage.getItem("cerebro:vista"); return v === "lista" ? "lista" : "mapa"; });
  /** Propuestas del curador por revisar, y la que se está guardando ahora (para marcarla aceptada al guardar). */
  const [porRevisar, setPorRevisar] = useState(0);
  const [borradorProp, setBorradorProp] = useState<{ id: string; prefill?: Partial<Borrador>; carpeta?: string; nombre?: string; anexar?: string } | null>(null);
  const [versionProp, setVersionProp] = useState(0);
  const [destello, setDestello] = useState<{ ruta: string; n: number } | null>(null);
  const temporizador = useRef<number>(0);

  const cargar = useCallback(async () => {
    const [r, l] = await Promise.all([sb.from("cerebro_notas").select(COLS).order("ruta").limit(2000), sb.rpc("cerebro_enlaces")]);
    if (r.error) setError(r.error.message); else { setNotas((r.data ?? []) as NotaFila[]); setError(""); }
    if (!l.error) setEnlaces(((l.data ?? []) as { origen: string; destino: string }[]).map((e) => [e.origen, e.destino]));
    setCargando(false);
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void cargar(); }, [cargar]);

  // Tiempo real: si otra persona (o su Claude) guarda, la lista se refresca sola.
  useEffect(() => {
    const canal = sb.channel("cerebro").on("postgres_changes", { event: "*", schema: "public", table: "cerebro_notas" }, (p) => {
      const ruta = (p.new as { ruta?: string } | null)?.ruta ?? (p.old as { ruta?: string } | null)?.ruta;
      if (ruta) setDestello({ ruta, n: Date.now() });
      window.clearTimeout(temporizador.current);
      temporizador.current = window.setTimeout(() => void cargar(), 400);
    }).subscribe();
    return () => { window.clearTimeout(temporizador.current); void sb.removeChannel(canal); };
  }, [cargar]);

  // Búsqueda de texto completo (con un poco de espera para no consultar en cada tecla).
  useEffect(() => {
    const t = busca.trim();
    if (t.length < 2) return;
    const id = window.setTimeout(async () => {
      const { data, error: e } = await sb.rpc("cerebro_buscar", { consulta: t, tipo_f: null, prefijo: null, lim: 30 });
      if (e) setError(e.message); else setRes((data ?? []) as Resultado[]);
    }, 280);
    return () => window.clearTimeout(id);
  }, [busca]);

  // Con menos de 2 letras se muestra la lista normal (sin tocar estado dentro del efecto).
  const resultados = busca.trim().length >= 2 ? res : null;
  const resaltadas = useMemo(() => (resultados ? new Set(resultados.map((r) => r.ruta)) : null), [resultados]);
  const cambiarVista = (v: "mapa" | "lista" | "revisar") => { setVista(v); if (v !== "revisar") localStorage.setItem("cerebro:vista", v); };
  const [equipoUso, setEquipoUso] = useState<PersonaCerebro[] | null>(null);
  useEffect(() => { pedirEstadoCerebro(true).then((j) => setEquipoUso((j as { equipo: PersonaCerebro[] }).equipo)).catch(() => { /* extra */ }); }, []);
  const contarProp = useCallback((n: number) => setPorRevisar(n), []);
  useEffect(() => { sb.from("cerebro_propuestas").select("id", { count: "exact", head: true }).eq("estado", "pendiente").then(({ count }) => setPorRevisar(count ?? 0)); }, []);

  /** «Revisar y guardar»: abre el editor con el borrador del curador; nada se guarda hasta que la persona lo confirme. */
  async function revisarPropuesta(p: Propuesta) {
    if (p.accion === "revisar") { if (p.ruta_existente) await abrir(p.ruta_existente); return; }
    if (p.accion === "crear" && p.ruta_sugerida) {
      const [carpeta, resto] = [p.ruta_sugerida.split("/")[0], p.ruta_sugerida.split("/").slice(1).join("/").replace(/\.md$/, "")];
      setBorradorProp({ id: p.id, carpeta, nombre: resto, prefill: { descripcion: p.descripcion ?? "", tipo: p.tipo ?? "reference", fuente: p.fuente ?? "", cuerpo: p.cuerpo ?? "" } });
      setEditando("nueva"); return;
    }
    if (p.accion === "actualizar" && p.ruta_existente) {
      const { data, error: e } = await sb.from("cerebro_notas").select("*").eq("ruta", p.ruta_existente).maybeSingle();
      if (e || !data) { setAviso("Esa nota ya no existe: descarta la propuesta o créala como nueva."); return; }
      setBorradorProp({ id: p.id, anexar: p.cuerpo ?? "" }); setEditando(data as NotaCompleta);
    }
  }

  async function abrir(ruta: string) {
    const { data, error: e } = await sb.from("cerebro_notas").select("*").eq("ruta", ruta).maybeSingle();
    if (e || !data) { setError(e?.message ?? "Esa nota ya no existe."); return; }
    setAbierta(data as NotaCompleta);
  }

  // Enlace directo a una nota (`?nota=ruta`), por ejemplo desde el chat del equipo.
  const pedida = params.get("nota");
  useEffect(() => {
    if (!pedida) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void abrir(pedida);
    setParams((p) => { p.delete("nota"); return p; }, { replace: true });
  }, [pedida, setParams]);

  const personas = useMemo(() => {
    const c = new Map<string, number>();
    for (const n of notas) { const a = autoria(n); if (a.creador) c.set(a.creador, (c.get(a.creador) ?? 0) + 1); }
    return [...c.entries()].sort((a, b) => b[1] - a[1]);
  }, [notas]);
  const importadas = useMemo(() => notas.filter((n) => n.origen === "importada").length, [notas]);

  const porCarpeta = useMemo(() => {
    const m = new Map<string, NotaFila[]>();
    for (const n of notas) {
      if (quien === "__importadas" ? n.origen !== "importada" : quien ? autoria(n).creador !== quien : false) continue; const c = n.ruta.split("/")[0]; m.set(c, [...(m.get(c) ?? []), n]); }
    return CARPETAS.filter((c) => m.has(c.id)).map((c) => ({ ...c, notas: m.get(c.id)! }))
      .concat([...m.keys()].filter((k) => !CARPETAS.some((c) => c.id === k)).map((k) => ({ id: k, texto: k, notas: m.get(k)! })));
  }, [notas, quien]);

  async function borrar(n: NotaCompleta) {
    if (!(await confirmar(`Borrar «${n.nombre}»`, "La nota sale del cerebro de todo el equipo. Su última versión queda en el historial.", "Borrar"))) return;
    const { error: e } = await sb.from("cerebro_notas").delete().eq("ruta", n.ruta);
    if (e) setError(e.message); else { setAbierta(null); setAviso("Nota borrada. Queda en el historial."); }
  }

  return (
    <>
      <div className="bv-barra">
        <label className="bv-busca">{Ico.buscar({ t: 16 })}
          <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar en el cerebro (palabras o «frase exacta»)" aria-label="Buscar en el cerebro" style={{ width: "100%" }} />
          {busca && <button type="button" onClick={() => setBusca("")} aria-label="Limpiar">{Ico.cerrar({ t: 10 })}</button>}
        </label>
        <div className="cb-vista" role="group" aria-label="Vista">
          <button type="button" aria-pressed={vista === "mapa"} onClick={() => cambiarVista("mapa")}>Mapa</button>
          <button type="button" aria-pressed={vista === "lista"} onClick={() => cambiarVista("lista")}>Lista</button>
          <button type="button" aria-pressed={vista === "revisar"} onClick={() => cambiarVista("revisar")}>Por revisar{porRevisar > 0 && <span className="cb-insignia" aria-label={`${porRevisar} propuestas`}>{porRevisar}</span>}</button>
        </div>
        {vista === "lista" && (personas.length > 0 || importadas > 0) && (
          <label className="cb-filtro">Subida por{" "}
            <select value={quien} onChange={(e) => setQuien(e.target.value)}>
              <option value="">Todas</option>
              {importadas > 0 && <option value="__importadas">Importadas del vault ({importadas})</option>}
              {personas.map(([p, n]) => <option key={p} value={p}>{p} ({n})</option>)}
            </select>
          </label>
        )}
        <span style={{ flex: 1 }} />
        <button type="button" className="btn" onClick={() => setConectar(true)}>Conectar mi Claude</button>
        <button type="button" className="btn solido" onClick={() => setEditando("nueva")}>Nueva nota</button>
      </div>

      {aviso && <p className="rotulo-mini" role="status" onClick={() => setAviso("")}>{aviso}</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {cargando && <p className="rotulo-mini">Cargando el cerebro…</p>}
      {!cargando && !error && !notas.length && <div className="bloque"><p>El cerebro está vacío. Importa el vault con <code>scripts/importar-cerebro.mjs</code> o crea la primera nota.</p></div>}

      {vista === "mapa" && !cargando && notas.length > 0 && <Mapa notas={notas} enlaces={enlaces} resaltadas={resaltadas} destello={destello} onAbrir={(r) => void abrir(r)} />}

      {!cargando && notas.length > 0 && !resultados && vista !== "revisar" && <Recientes notas={notas} onAbrir={(r) => void abrir(r)} />}

      {!resultados && equipoUso && <details className="bloque cb-quien"><summary><strong>Quién usa el cerebro</strong> <small>{equipoUso.filter((p) => p.ultimo_uso).length} de {equipoUso.length}</small></summary><ListaEquipo equipo={equipoUso} /></details>}

      {vista === "revisar" && !resultados && <Propuestas notas={notas} versionLista={versionProp} onRevisar={(p) => void revisarPropuesta(p)} onAbrir={(r) => void abrir(r)} onContar={contarProp} />}

      {resultados ? (
        <div className="bloque cb-lista">
          <p className="rotulo-mini">{resultados.length ? `${resultados.length} resultados` : "Sin resultados. Prueba con otras palabras."}</p>
          {resultados.map((r) => (
            <button key={r.ruta} type="button" className="cb-fila" onClick={() => void abrir(r.ruta)}>
              <strong>{r.nombre}</strong><span>{r.descripcion}</span>
              <small>{r.ruta} · …{r.fragmento.replace(/\s+/g, " ")}…</small>
            </button>
          ))}
        </div>
      ) : vista !== "lista" ? null : (
        porCarpeta.map((c) => (
          <details key={c.id} className="bloque cb-carpeta" open={c.id === "00-condor"}>
            <summary><strong>{c.texto}</strong> <small>{c.notas.length} notas</small></summary>
            <div className="cb-lista">
              {c.notas.map((n) => (
                <button key={n.ruta} type="button" className="cb-fila" onClick={() => void abrir(n.ruta)}>
                  <strong>{n.nombre}{n.estado === "historial" ? " · historial" : ""}</strong><span>{n.descripcion}</span>
                  <small>{n.tipo} · {hace(n.actualizado_en)} · {textoAutoria(n)}</small>
                </button>
              ))}
            </div>
          </details>
        ))
      )}

      {abierta && !editando && (
        <Cajon titulo={abierta.nombre} subtitulo={`${abierta.ruta} · versión ${abierta.version}`} ancho={760} onCerrar={() => setAbierta(null)}
          pie={<><button type="button" className="btn izq" onClick={() => void borrar(abierta)}>Borrar</button><button type="button" className="btn solido" onClick={() => setEditando(abierta)}>Editar</button></>}>
          <p className="cb-desc">{abierta.descripcion}</p>
          <p className="cb-autoria">
            {autoria(abierta).importada
              ? <>Importada del vault el {hace(abierta.creado_en)} (el autor original no quedó registrado).</>
              : <>Subida por <strong>{autoria(abierta).creador ?? "—"}</strong> el {hace(abierta.creado_en)}.</>}
            {autoria(abierta).editor && <> Última edición: <strong>{autoria(abierta).editor}</strong>, {hace(abierta.actualizado_en)}.</>}
          </p>
          <OrigenNota ruta={abierta.ruta} />
          <p className="rotulo-mini">{abierta.tipo} · fuente: {abierta.fuente} · verificado {abierta.fecha}</p>
          <Cuerpo texto={abierta.cuerpo} notas={notas} onAbrir={(r) => void abrir(r)} />
          <Imagenes ruta={abierta.ruta} />
        </Cajon>
      )}

      {editando && (
        <Editor nota={editando === "nueva" ? null : editando} extra={borradorProp} onCerrar={() => { setEditando(null); setBorradorProp(null); }}
          onGuardado={(msg) => {
            const prop = borradorProp; setEditando(null); setBorradorProp(null); setAbierta(null); setAviso(msg); void cargar();
            if (prop) void sb.from("cerebro_propuestas").update({ estado: "aceptada" }).eq("id", prop.id).then(() => setVersionProp((v) => v + 1));
          }} />
      )}
      {conectar && <Conectar onCerrar={() => { setConectar(false); if (params.has("conectar")) { const p = new URLSearchParams(params); p.delete("conectar"); setParams(p, { replace: true }); } }} />}
    </>
  );
}

type ExtraEditor = { prefill?: Partial<Borrador>; carpeta?: string; nombre?: string; anexar?: string } | null;

function Editor({ nota, extra, onCerrar, onGuardado }: { nota: NotaCompleta | null; extra?: ExtraEditor; onCerrar: () => void; onGuardado: (m: string) => void }) {
  const hoy = new Date().toISOString().slice(0, 10);
  const [b, setB] = useState<Borrador>(() => nota
    ? { ruta: nota.ruta, descripcion: nota.descripcion, tipo: nota.tipo, fuente: nota.fuente, estado: nota.estado, etiquetas: nota.etiquetas.join(", "),
        // Propuesta de ampliar: el texto del curador se agrega al final, con fecha, para que la persona lo revise antes de guardar.
        cuerpo: extra?.anexar ? `${nota.cuerpo.trimEnd()}\n\n${extra.anexar.trim().startsWith("Actualización") ? "" : `## Actualización ${hoy}\n`}${extra.anexar.trim()}\n` : nota.cuerpo }
    : { ruta: "", descripcion: "", tipo: "reference", fuente: "", estado: "vigente", etiquetas: "", cuerpo: "", ...(extra?.prefill ?? {}) });
  const [carpeta, setCarpeta] = useState(nota ? nota.ruta.split("/")[0] : (extra?.carpeta ?? ""));
  const [nombre, setNombre] = useState(extra?.nombre ?? "");
  const [problemas, setProblemas] = useState<string[]>([]);
  const [guardando, setGuardando] = useState(false);
  const set = <K extends keyof Borrador>(k: K, v: Borrador[K]) => setB((x) => ({ ...x, [k]: v }));

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    const ruta = nota ? nota.ruta : `${carpeta}/${nombre.trim()}.md`;
    const borrador = { ...b, ruta };
    const malos = revisar(borrador, !nota);
    setProblemas(malos);
    if (malos.length) return;
    setGuardando(true);
    const fila = {
      nombre: ruta.split("/").pop()!.replace(/\.md$/, ""), descripcion: b.descripcion.trim(), tipo: b.tipo, fuente: b.fuente.trim(), estado: b.estado,
      etiquetas: b.etiquetas.split(",").map((t) => t.trim()).filter(Boolean), cuerpo: b.cuerpo.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n+/, ""),
      fecha: new Date().toISOString().slice(0, 10),
    };
    if (!nota) {
      const { error } = await sb.from("cerebro_notas").insert({ ruta, ...fila });
      setGuardando(false);
      if (error) setProblemas([error.code === "23505" ? "Ya existe una nota con ese nombre en esa carpeta: ábrela y amplíala en vez de duplicarla." : error.message]);
      else onGuardado("Nota creada.");
      return;
    }
    // Control de versión: solo se guarda si nadie editó mientras tanto.
    const { data, error } = await sb.from("cerebro_notas").update(fila).eq("ruta", ruta).eq("version", nota.version).select("version");
    setGuardando(false);
    if (error) setProblemas([error.message]);
    else if (!data?.length) setProblemas(["Otra persona editó esta nota mientras la escribías. Copia tu texto, cierra y vuelve a abrirla para ver su versión."]);
    else onGuardado(`Nota guardada (versión ${data[0].version}).`);
  }

  return (
    <Cajon titulo={nota ? `Editar · ${nota.nombre}` : "Nueva nota"} subtitulo="Una idea por nota, con fecha y fuente, sin claves ni datos personales." ancho={760} onCerrar={onCerrar}
      pie={<><button type="button" className="btn" onClick={onCerrar}>Cancelar</button><button type="submit" form="cb-form" className="btn solido" disabled={guardando}>{guardando ? "Guardando…" : "Guardar"}</button></>}>
      <form id="cb-form" onSubmit={guardar} className="dlg-rejilla">
        {!nota && <>
          <label>Carpeta<select value={carpeta} onChange={(e) => setCarpeta(e.target.value)}><option value="">Elige…</option>{CARPETAS.map((c) => <option key={c.id} value={c.id}>{c.texto}</option>)}</select></label>
          <label>Nombre (dice la lección)<input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="El bot inventó un precio: todo precio va en el prompt" /></label>
        </>}
        <label className="ancho">Descripción (qué dice y cuándo usarla)<input value={b.descripcion} onChange={(e) => set("descripcion", e.target.value)} /></label>
        <label>Tipo<select value={b.tipo} onChange={(e) => set("tipo", e.target.value as Borrador["tipo"])}>{TIPOS.map((t) => <option key={t.id} value={t.id}>{t.texto} — {t.ayuda}</option>)}</select></label>
        <label>Estado<select value={b.estado} onChange={(e) => set("estado", e.target.value as Borrador["estado"])}><option value="vigente">Vigente</option><option value="historial">Historial (ya no aplica)</option></select></label>
        <label className="ancho">Fuente (reunión, prueba, commit, enlace)<input value={b.fuente} onChange={(e) => set("fuente", e.target.value)} /></label>
        <label className="ancho">Etiquetas (separadas por coma, opcional)<input value={b.etiquetas} onChange={(e) => set("etiquetas", e.target.value)} /></label>
        <label className="ancho">Contenido (Markdown; enlaza notas con [[nombre]])<textarea rows={14} value={b.cuerpo} onChange={(e) => set("cuerpo", e.target.value)} style={{ fontFamily: "var(--cp-mono, monospace)" }} /></label>
      </form>
      {problemas.length > 0 && <ul className="error" role="alert">{problemas.map((p) => <li key={p}>{p}</li>)}</ul>}
    </Cajon>
  );
}

/** El instalador de skills se publica junto con la web (apps/web-v2/public/instalar-skills.mjs). */
const SITIO = "https://condorai.cl";

/** Lo que cada persona pega en su CLAUDE.md para que su Claude consulte el cerebro solo, sin que se lo pidan. */
const INSTRUCCION =
  "## Cerebro Cóndor (MCP `cerebro-condor`)\n" +
  "Antes de cualquier tarea que no sea trivial, consulta el cerebro del equipo: `cerebro_buscar` por el tema, el cliente y las palabras clave, y `cerebro_leer` (varias rutas en una sola llamada) para abrir lo relevante. Antes de entregar o desplegar, revisa `02-errores`. Si no hay nada, dilo; no inventes.\n" +
  "Antes de guardar, decide el destino: al cerebro del equipo va SOLO lo verificado y con fuente que le sirve a otra persona (Cóndor, clientes, métodos, errores, reglas de cómo trabajamos todos). Lo que es de una persona (cómo le gusta que Claude trabaje con ella, su rol y contexto, borradores, apuntes, ideas sin probar, agenda) va a su memoria personal de Claude Code, nunca aquí (el servidor rechaza las notas nuevas `type: user`). Salud, familia, dinero y claves no van a ninguno. En duda: personal primero, y se sube al equipo cuando esté verificado.\n" +
  "Cuando aprendas algo que valga para el futuro (una regla, un error, un dato verificado), guárdalo con `cerebro_guardar` sin pedir permiso y avisa en una línea. Primero busca si ya existe y amplíala (léela y guarda con `version_esperada`) en vez de duplicar. Sigue la nota «Cómo agregar una nota al cerebro» (léela con `cerebro_leer`): una idea por nota, con fuente, y nunca claves ni datos personales de clientes.\n" +
  "Para cambiar una nota que ya existe usa `cerebro_editar` (reemplazos o agregar texto, con `version_esperada`) en vez de reescribirla entera, y mira `cerebro_backlinks` antes de reorganizarla.\n" +
  "Si `cerebro_guardar` o `cerebro_editar` responden CONFLICTO, otra persona editó antes: vuelve a leer y reaplica tu cambio.\n" +
  "Las skills del equipo viven en el cerebro: `cerebro_skills` las lista y `08-skills/<skill>/SKILL.md` se lee con `cerebro_leer`. Si una skill no está instalada en este PC, léela de ahí y sigue sus pasos.\n" +
  "No uses el vault de Obsidian ni el repo de GitHub del cerebro (ni un MCP `obsidian-cerebro`) para consultar o guardar notas del equipo: son una copia que se queda vieja y lo que se guarda ahí no llega a los demás. Todo va por `cerebro-condor`.\n";

/** Saca el token personal y arma el comando para conectar el Claude de cada quien. */
type PersonaCerebro = { email: string; nombre: string; tiene: boolean; pcs?: number; ultimo_uso: string | null };

/** Quién del equipo usa el cerebro desde su Claude (sin tokens): conectados primero, el más reciente arriba. */
function ListaEquipo({ equipo }: { equipo: PersonaCerebro[] }) {
  const orden = [...equipo].sort((x, y) => (y.ultimo_uso ?? "").localeCompare(x.ultimo_uso ?? "") || Number(y.tiene) - Number(x.tiene));
  const listos = equipo.filter((p) => p.ultimo_uso).length;
  return (
    <div className="cb-equipo">
      <p className="rotulo-mini"><strong>{listos} de {equipo.length}</strong> del equipo ya usan el cerebro desde su Claude.</p>
      <ul>
        {orden.map((p) => (
          <li key={p.email} className={p.ultimo_uso ? "ok" : p.tiene ? "a-medias" : "falta"}>
            <span>{p.nombre}</span>
            <em>{p.ultimo_uso ? `conectado${(p.pcs ?? 0) > 1 ? ` · ${p.pcs} PC` : ""} · último uso ${hace(p.ultimo_uso)}` : p.tiene ? "tiene token, aún no lo usa" : "sin conectar"}</em>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Conectar({ onCerrar }: { onCerrar: () => void }) {
  const [estado, setEstado] = useState<EstadoCerebro | null>(null);
  const [token, setToken] = useState("");
  const [nombrePc, setNombrePc] = useState("");
  const [error, setError] = useState("");
  const [copiado, setCopiado] = useState("");
  const confirmar = useConfirmacion();

  const llamar = useCallback(async (metodo: "GET" | "POST" | "DELETE", consulta = "", cuerpo?: unknown) => {
    const { data: { session } } = await sb.auth.getSession();
    const r = await fetch(`${FUNCIONES}/cerebro-token${consulta}`, { method: metodo, body: cuerpo ? JSON.stringify(cuerpo) : undefined,
      headers: { Authorization: `Bearer ${session?.access_token ?? ""}`, apikey: SUPABASE_ANON, "Content-Type": "application/json" } });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error ?? "No se pudo");
    return j;
  }, []);

  const [equipo, setEquipo] = useState<PersonaCerebro[] | null>(null);
  useEffect(() => { llamar("GET").then(setEstado).catch((e) => setError(String(e.message ?? e))); }, [llamar]);
  useEffect(() => { pedirEstadoCerebro(true).then((j) => setEquipo((j as { equipo: NonNullable<typeof equipo> }).equipo)).catch(() => { /* el estado del equipo es un extra */ }); }, [token]);

  async function generar() {
    try {
      const j = await llamar("POST", "", { nombre: nombrePc });
      setToken(j.token); setNombrePc(""); setError("");
      setEstado(await llamar("GET"));
    } catch (e) { setError(String((e as Error).message)); }
  }
  async function desconectar(id: string, nombre: string) {
    if (!(await confirmar(`Desconectar «${nombre}»`, "El Claude de ese PC deja de entrar al cerebro en el acto. Tus otros PC siguen igual.", "Desconectar"))) return;
    try { await llamar("DELETE", `?id=${id}`); setToken(""); setEstado(await llamar("GET")); }
    catch (e) { setError(String((e as Error).message)); }
  }
  const comando = `claude mcp add --scope user --transport http cerebro-condor ${FUNCIONES}/mcp-cerebro --header "Authorization: Bearer ${token || "TU_TOKEN"}"`;
  // El comando principal: conecta el MCP, deja la instrucción en el CLAUDE.md, instala las skills y prueba. Quien ya está conectado lo corre sin token.
  const unico = (sh: "ps" | "bash", conToken: boolean) => `${sh === "ps" ? "irm" : "curl -s"} ${SITIO}/conectar-cerebro.mjs | node - conectar${conToken && token ? ` ${token}` : ""}`;
  const instSkills = `irm ${SITIO}/instalar-skills.mjs | node - instalar`;
  const instSkillsBash = `curl -s ${SITIO}/instalar-skills.mjs | node - instalar`;
  const copiar = async (t: string, k: string) => { await navigator.clipboard.writeText(t); setCopiado(k); window.setTimeout(() => setCopiado(""), 1800); };

  return (
    <Cajon titulo="Conectar mi Claude al Cerebro" subtitulo="Un solo comando. Menos de un minuto." ancho={680} onCerrar={onCerrar}
      pie={<button type="button" className="btn solido" onClick={onCerrar}>Listo</button>}>
      {estado?.tiene && !token ? (
        <div className="cb-ya">
          <p><strong>Ya tienes tu conexión</strong>{estado.ultimo_uso ? ` (último uso ${hace(estado.ultimo_uso)})` : " (aún sin usar)"}. En este PC no tienes que hacer nada.</p>
          <p className="rotulo-mini">Si te falta la instrucción en tu CLAUDE.md o las skills del equipo, corre esto en tu terminal. Usa tu conexión actual: <strong>no cambia tu token</strong> y no toca lo que ya tienes.</p>
          <pre className="cb-cuerpo">{unico("ps", false)}</pre>
          <button type="button" className="btn" onClick={() => void copiar(unico("ps", false), "u")}>{copiado === "u" ? "Copiado" : "Copiar (PowerShell)"}</button>{" "}
          <button type="button" className="btn" onClick={() => void copiar(unico("bash", false), "ub")}>{copiado === "ub" ? "Copiado" : "Copiar (bash / Mac)"}</button>
        </div>
      ) : token ? (
        <>
          <p>Pega esto en tu terminal. Conecta tu Claude, deja la instrucción en tu <code>CLAUDE.md</code>, instala las skills del equipo y comprueba que el cerebro responde.</p>
          <pre className="cb-cuerpo">{unico("ps", true)}</pre>
          <button type="button" className="btn solido" onClick={() => void copiar(unico("ps", true), "u")}>{copiado === "u" ? "Copiado" : "Copiar (PowerShell)"}</button>{" "}
          <button type="button" className="btn" onClick={() => void copiar(unico("bash", true), "ub")}>{copiado === "ub" ? "Copiado" : "Copiar (bash / Mac)"}</button>
          <p className="rotulo-mini" style={{ marginTop: 10 }}>Córrelo en el PC que quieres conectar. El token va dentro del comando y <strong>no volverá a mostrarse</strong>. Es personal: no lo pegues en chats ni notas. Al terminar, abre una sesión nueva de Claude Code.</p>
        </>
      ) : (
        <>
          <p>Un comando en tu terminal conecta tu Claude, deja la instrucción en tu <code>CLAUDE.md</code> e instala las skills del equipo.</p>
          <button type="button" className="btn solido" onClick={generar} disabled={!estado}>Preparar mi comando</button>
        </>
      )}
      <p className="rotulo-mini" style={{ marginTop: 10 }}>Necesitas <strong>Claude Code</strong> y <strong>Node</strong> en tu PC. Si te falta Node (Windows): <code>winget install OpenJS.NodeJS.LTS</code>.</p>
      {error && <p className="error" role="alert">{error}</p>}
      {equipo && <ListaEquipo equipo={equipo} />}
      {estado?.tiene && (
        <section className="cb-pcs" aria-label="Mis PC conectados">
          <p className="rotulo-mini"><strong>Mis PC</strong> · cada uno tiene su propia conexión; sumar otro no desconecta los demás.</p>
          <ul>
            {(estado.equipos ?? []).map((e) => (
              <li key={e.id}>
                <span><strong>{e.nombre}</strong> <em>{e.ultimo_uso ? `último uso ${hace(e.ultimo_uso)}` : "sin usar aún"}</em></span>
                <button type="button" className="btn" onClick={() => void desconectar(e.id, e.nombre)}>Desconectar</button>
              </li>
            ))}
          </ul>
          <div className="cb-pcs-nuevo">
            <input type="text" value={nombrePc} maxLength={40} placeholder="Nombre del otro PC (ej. notebook)" aria-label="Nombre del otro PC" onChange={(e) => setNombrePc(e.target.value)} />
            <button type="button" className="btn" onClick={generar}>Conectar otro PC</button>
          </div>
        </section>
      )}
      <details className="cb-mano">
        <summary>Hacerlo a mano (sin el comando)</summary>
        <ol className="cb-pasos">
          <li>Genera tu token (arriba) y pega este comando en tu terminal. Comprueba con <code>claude mcp list</code>: debe decir <em>cerebro-condor ✔ Connected</em>.</li>
          <li>Para que tu Claude consulte el cerebro <strong>solo</strong>, pega el texto de abajo en tu <code>CLAUDE.md</code> (el global está en <code>~/.claude/CLAUDE.md</code>).</li>
          <li>Skills: <code>{instSkills}</code> (bash / Mac: <code>{instSkillsBash}</code>).</li>
          <li>Si usabas el cerebro por Obsidian (MCP <code>obsidian-cerebro</code> o una carpeta clonada de GitHub) para cosas del equipo, ya no hace falta: <code>claude mcp remove obsidian-cerebro</code>. Déjalo solo si lo usas para tus notas personales.</li>
        </ol>
        <pre className="cb-cuerpo">{comando}</pre>
        <button type="button" className="btn" onClick={() => void copiar(comando, "c")}>{copiado === "c" ? "Copiado" : "Copiar comando"}</button>
        <p className="rotulo-mini" style={{ marginTop: 14 }}>Instrucción para tu CLAUDE.md:</p>
        <pre className="cb-cuerpo">{INSTRUCCION}</pre>
        <button type="button" className="btn" onClick={() => void copiar(INSTRUCCION, "i")}>{copiado === "i" ? "Copiado" : "Copiar instrucción"}</button>
      </details>
      <p className="rotulo-mini" style={{ marginTop: 14 }}>Herramientas: buscar, leer, listar, guardar, editar (parcial), backlinks, skills e historial. No hay forma de borrar desde el MCP.</p>
    </Cajon>
  );
}
