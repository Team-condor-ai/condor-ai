import { useState } from "react";
import { Ico } from "../disenio/iconos";
import { sb } from "../lib/supabase";
import { useEmpresa, useLista } from "./empresa";
import { Aviso, ListaHitos, Tarjeta, TuSitio } from "./piezas";
import type { Archivo, Hito } from "./tipos";

const peso = (b: number | null) => (!b ? "" : b > 1048576 ? ` · ${(b / 1048576).toFixed(1)} MB` : ` · ${Math.max(1, Math.round(b / 1024))} KB`);

export function Proyecto() {
  const { resumen } = useEmpresa();
  const hitos = useLista<Hito>("cliente_avance");
  const archivos = useLista<Archivo>("cliente_archivos");
  const [error, setError] = useState("");

  async function bajar(a: Archivo) {
    setError("");
    // El enlace dura un minuto y solo lo entrega Storage si el archivo está publicado para esta empresa.
    const { data } = await sb.storage.from("entregables").createSignedUrl(a.ruta, 60, { download: a.archivo });
    if (data?.signedUrl) window.location.assign(data.signedUrl);
    else setError("No pudimos descargar ese archivo. Inténtalo de nuevo o escríbenos.");
  }

  return (
    <>
      <div className="barra"><h1>Proyecto</h1></div>
      <div className="cuerpo dash">
        <Tarjeta titulo="Etapas">
          <Aviso de={hitos} vacio="Todavía no publicamos las etapas de tu proyecto." />
          {!!hitos.datos?.length && <ListaHitos hitos={hitos.datos} />}
        </Tarjeta>
        <div className="dash-dos">
          <Tarjeta titulo="Archivos entregados">
            {error && <p className="error">{error}</p>}
            <Aviso de={archivos} vacio="Cuando te entreguemos algo, queda guardado acá." />
            {!!archivos.datos?.length && (
              <ul className="dash-lista cli-archivos">
                {archivos.datos.map((a) => (
                  <li key={a.id}>
                    <button onClick={() => void bajar(a)}>
                      <div><b>{a.titulo}</b><small>{a.archivo}{peso(a.bytes)}</small></div>{Ico.descargar({ t: 16 })}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Tarjeta>
          <div className="cli-pila">
            <Tarjeta titulo="Tu sitio"><TuSitio url={resumen.web_url} /></Tarjeta>
            <Tarjeta titulo="Qué incluye tu plan"><p className="parrafo">{resumen.concepto || resumen.plan || "Escríbenos y te detallamos tu plan."}</p></Tarjeta>
          </div>
        </div>
      </div>
    </>
  );
}
