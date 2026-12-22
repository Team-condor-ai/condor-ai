import { fecha } from "../lib/supabase";
import { useEmpresa, useLista } from "./empresa";
import { Aviso, Tarjeta } from "./piezas";
import type { CotizacionCliente } from "./tipos";

const ESTADO = { enviada: ["Por responder", "warn"], cambios: ["Pediste cambios", "azul"], aceptada: ["Aceptada", "ok"] } as const;

/** Los valores y el enlace (con el que se acepta) llegan solo al encargado de pagos: la base no los manda a los demás. */
export function Cotizaciones() {
  const { empresa } = useEmpresa();
  const q = useLista<CotizacionCliente>("cliente_cotizaciones");
  return (
    <>
      <div className="barra"><h1>Cotizaciones</h1></div>
      <div className="cuerpo dash">
        <Tarjeta titulo="Las que te hemos enviado">
          <Aviso de={q} vacio="Todavía no tienes cotizaciones." />
          {!!q.datos?.length && (
            <ul className="dash-lista cli-reuniones">
              {q.datos.map((c) => (
                <li key={c.id}>
                  <div><b>{c.servicios.join(" + ") || "Cotización"}</b><small>{c.numero ?? ""}{c.estado === "aceptada" && c.aceptada_en ? ` · aceptada el ${fecha(c.aceptada_en)}` : c.valida_hasta ? ` · válida hasta el ${fecha(c.valida_hasta)}` : ""}</small></div>
                  <span className={`pill ${ESTADO[c.estado][1]}`}>{ESTADO[c.estado][0]}</span>
                  {c.token && <a className="btn chico" href={`/cotizacion/?c=${c.token}`} target="_blank" rel="noreferrer">Abrir</a>}
                </li>
              ))}
            </ul>
          )}
          {!empresa.puede_ver_pagos && !!q.datos?.length && <p className="dash-vacio">Los valores los ve la persona encargada de pagos de tu empresa.</p>}
        </Tarjeta>
      </div>
    </>
  );
}
