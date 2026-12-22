import { useMemo, useState } from "react";
import { useSesion } from "../auth/sesion";
import { Ico } from "../disenio/iconos";
import { invocar, plata, fecha } from "../lib/supabase";
import { useEmpresa, useLista } from "./empresa";
import { conceptoDe } from "./pago";
import { Aviso } from "./piezas";
import { nombreCobro, type CobroCliente, type PagoCliente } from "./tipos";

/** Estado interno → lo que le dice algo a quien paga. */
const ESTADO: Record<string, [string, string]> = {
  pagado: ["Pagado", "ok"], pendiente: ["Sin terminar", "warn"], reembolsado: ["Reembolsado", "gris"],
  reembolso_parcial: ["Reembolso parcial", "gris"], contracargo: ["En revisión", "warn"], anulado: ["Anulado", "gris"],
};
const CON_COMPROBANTE = ["pagado", "reembolsado", "reembolso_parcial"];

/**
 * Lo que la persona encargada de pagos ve de lo que su empresa tiene contratado, y sus comprobantes.
 *
 * Quien no es encargado no llega acá (`PortalCliente` lo devuelve al inicio) y, aunque llegara, `cliente_cobros` y
 * `cliente_pagos` le responden que no: el permiso vive en la membresía y lo revisa la base.
 *
 * YA NO HAY "UN PLAN" (21-ago-2026)
 * ---------------------------------------------------------------------------
 * Esta pantalla mostraba una mensualidad y su próximo cobro, porque eso era
 * todo lo que la ficha del cliente sabía guardar. Ahora un cliente puede tener
 * varios cobros — dos trabajos puntuales y una mensualidad, por ejemplo — así
 * que se listan todos, cada uno con lo que pagó de él.
 */
export function Pagos() {
  const email = useSesion().email ?? "";
  const { resumen } = useEmpresa();
  const lc = useLista<CobroCliente>("cliente_cobros");
  const lp = useLista<PagoCliente>("cliente_pagos");
  const [bajando, setBajando] = useState<string | null>(null);
  const [pagando, setPagando] = useState<string | null>(null);
  const [errorPago, setErrorPago] = useState("");

  const pagadoDe = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of lp.datos ?? []) {
      if (p.estado !== "pagado" || !p.cobro_id) continue;
      m.set(p.cobro_id, (m.get(p.cobro_id) ?? 0) + (p.monto ?? 0));
    }
    return m;
  }, [lp.datos]);

  async function bajar(p: PagoCliente) {
    // Generar el PDF descarga e incrusta cinco fuentes: en un teléfono lento toma un segundo largo. Sin este
    // estado el botón se ve muerto y se aprieta tres veces.
    setBajando(p.id); setErrorPago("");
    try { await (await import("./descargarComprobante")).descargarComprobante({ negocio: resumen.negocio, plan: resumen.plan, email }, p); }
    catch { setErrorPago("No pudimos preparar el comprobante. Inténtalo de nuevo."); }
    finally { setBajando(null); }
  }

  async function pagar(cobro: CobroCliente) {
    setPagando(cobro.id);
    setErrorPago("");
    try {
      // Se consulta siempre al backend aunque haya un link guardado: ahí se
      // valida que pertenezca a la cuenta de Mercado Pago actual y no a la
      // integración antigua.
      const respuesta = await invocar<{ init_point?: string }>("crear-pago", {
        cobro_id: cobro.id,
      });
      const link = respuesta?.init_point || "";
      if (!link) throw new Error("Mercado Pago no devolvió un enlace.");
      window.location.assign(link);
    } catch (e) {
      setErrorPago(e instanceof Error ? e.message : "No se pudo iniciar el pago.");
      setPagando(null);
    }
  }

  // Lo que sigue vivo arriba; lo cerrado o anulado no le interesa al cliente en
  // esta lista — su rastro queda en el historial de pagos de más abajo.
  const vigentes = lc.datos?.filter(
    (x) => x.estado === "pendiente" || x.estado === "activa" || x.estado === "pausada",
  ) ?? null;
  // Los intentos rechazados o reemplazados no son plata que haya entrado: no se listan.
  const pagos = lp.datos?.filter((p) => p.estado !== "rechazado") ?? null;

  return (
    <>
      <div className="barra">
        <h1>Mi plan y pagos</h1>
      </div>

      <div className="cuerpo">
        <section className="bloque estado-cuenta">
          <div className="estado-cuenta-cab">
            <div>
              <p className="pago-eyebrow">Estado de cuenta</p>
              <h3>Lo que tienes contratado</h3>
            </div>
            <span className="pago-seguro">Pago protegido por Mercado Pago</span>
          </div>

          {errorPago && <p className="error">{errorPago}</p>}
          <Aviso de={{ ...lc, datos: vigentes }} vacio="No tienes cobros abiertos ahora mismo." />
          {!!vigentes?.length && (
            <div className="cobros-cliente">
              {vigentes.map((x) => {
                const pagado = pagadoDe.get(x.id) ?? 0;
                const falta = Math.max(0, (x.monto ?? 0) - pagado);
                const pendiente = x.estado === "pendiente";
                return (
                  <article className="cobro-cliente" key={x.id}>
                    <div className="cobro-cliente-principal">
                      <span className={`pill ${x.tipo === "mensual" ? "azul" : "gris"}`}>
                        {x.tipo === "mensual" ? "Mensual" : "Una vez"}
                      </span>
                      <h4>{nombreCobro(x)}</h4>
                      <p>
                        {x.tipo === "mensual"
                          ? x.estado === "activa"
                            ? `Cobro automático · próximo ${fecha(x.proximo_cobro)}`
                            : x.estado === "pausada"
                              ? "La mensualidad está en pausa"
                              : "Autoriza una vez; luego se cobra automáticamente"
                          : pagado > 0 && falta > 0
                            ? `Has abonado ${plata(pagado, x.moneda)}`
                            : "Pago único pendiente"}
                      </p>
                    </div>
                    <div className="cobro-cliente-monto">
                      <strong>{plata(x.tipo === "unico" ? falta : x.monto, x.moneda)}</strong>
                      <small>{x.tipo === "mensual" ? "cada mes" : pagado > 0 ? "saldo pendiente" : "total"}</small>
                    </div>
                    <div className="cobro-cliente-accion">
                      {pendiente ? (
                        <button
                          className="btn solido"
                          disabled={pagando === x.id}
                          onClick={() => void pagar(x)}
                        >
                          {pagando === x.id
                            ? "Abriendo…"
                            : x.tipo === "mensual"
                              ? "Activar con Mercado Pago"
                              : "Pagar ahora"}
                        </button>
                      ) : (
                        <span className={`pill ${x.estado === "activa" ? "ok" : "warn"}`}>
                          {x.estado === "activa" ? "Activa" : "En pausa"}
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <div className="pago-pasos pago-pasos-compacto" aria-label="Cómo funciona el pago">
            <span className="listo">Elige tu cobro</span>
            <span>Mercado Pago</span>
            <span>Confirmación automática</span>
          </div>
        </section>

        <section className="bloque">
          <h3>Pagos</h3>
          <Aviso de={{ ...lp, datos: pagos }} vacio="Todavía no hay pagos registrados." />
          {!!pagos?.length && (
            <div className="tabla-caja">
              <table>
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Concepto</th>
                    <th className="num">Monto</th>
                    <th>Estado</th>
                    <th>Comprobante</th>
                  </tr>
                </thead>
                <tbody>
                  {pagos.map((p) => (
                    <tr key={p.id}>
                      <td>{fecha(p.fecha ?? p.creado_en)}</td>
                      <td>
                        {conceptoDe(p)}
                        {p.periodo && <span className="conteo"> · {fecha(p.periodo)}</span>}
                      </td>
                      <td className="num">{plata(p.monto, p.moneda)}</td>
                      <td>
                        <span className={"pill " + (ESTADO[p.estado]?.[1] ?? "gris")}>
                          {ESTADO[p.estado]?.[0] ?? "En proceso"}
                        </span>
                      </td>
                      <td className="acciones">
                        {CON_COMPROBANTE.includes(p.estado) && (
                          <button className="icono-btn" title="Descargar comprobante" aria-label={`Descargar comprobante de ${conceptoDe(p)}`}
                            disabled={bajando === p.id} onClick={() => void bajar(p)}>{Ico.descargar({ t: 15 })}</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

      </div>
    </>
  );
}
