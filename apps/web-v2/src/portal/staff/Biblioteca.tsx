import { Navigate, useSearchParams } from "react-router-dom";
import { Ico } from "../disenio/iconos";
import { Cursos } from "./cursos/Cursos";
import { Explorador } from "./boveda/Explorador";
import { Servicios } from "./Servicios";
import { CURSOS_EN_PAUSA } from "./cursos/pausa";

const TABS = [
  { id: "cursos", texto: "Cursos", ico: "plan" },
  { id: "passwords", texto: "Passwords", ico: "candado" },
  { id: "archivos", texto: "Archivos", ico: "documentos" },
  { id: "suscripciones", texto: "Suscripciones", ico: "cobros" },
] as const;
type Tab = (typeof TABS)[number]["id"];
const TABS_VISIBLES = TABS.filter((t) => !(CURSOS_EN_PAUSA && t.id === "cursos"));

/**
 * La Biblioteca del equipo (24-oct-2026): cursos, passwords, archivos y suscripciones en un solo lugar.
 * Lo secreto (claves y archivos) vive en la Bóveda, que es privada y registra quién ve cada clave;
 * los cursos pueden marcarse «visibles para clientes» y entonces aparecen en el portal de cada cliente.
 */
export function Biblioteca({ tabInicial = CURSOS_EN_PAUSA ? "passwords" : "cursos" }: { tabInicial?: Tab }) {
  const [params, setParams] = useSearchParams();
  const pedida = params.get("tab") as Tab | null;
  const tab: Tab = TABS_VISIBLES.some((t) => t.id === pedida) ? (pedida as Tab) : tabInicial;
  const ir = (t: Tab) => setParams(new URLSearchParams({ tab: t }));
  // El Cerebro ya no es una pestaña de la Biblioteca: tiene su propia entrada en el grupo Equipo (enlaces y marcadores viejos siguen sirviendo).
  if (params.get("tab") === "cerebro") return <Navigate to={`/acceso/cerebro${params.get("conectar") === "1" ? "?conectar=1" : ""}`} replace />;

  return (
    <>
      <div className="barra">
        <div><p className="rotulo-mini">Todo lo que el equipo necesita saber y tener a mano</p><h1>Biblioteca</h1></div>
      </div>
      <div className="cuerpo">
        <div className="bib-tabs" role="tablist" aria-label="Secciones de la biblioteca">
          {TABS_VISIBLES.map((t) => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} className={tab === t.id ? "on" : ""} onClick={() => ir(t.id)}>
              {Ico[t.ico]({ t: 16 })}<span>{t.texto}</span>
            </button>
          ))}
        </div>
        {tab === "cursos" && !CURSOS_EN_PAUSA && <Cursos editable />}
        {tab === "passwords" && <Explorador key="claves" seccion="claves" />}
        {tab === "archivos" && <Explorador key="archivos" seccion="archivos" />}
        {tab === "suscripciones" && <Servicios />}
      </div>
    </>
  );
}
