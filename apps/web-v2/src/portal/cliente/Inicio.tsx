import { Link } from "react-router-dom";
import { Ico } from "../disenio/iconos";
import { plata } from "../lib/supabase";
import { useEmpresa, useLista } from "./empresa";
import { Aviso, ListaHitos, Tarjeta, TuSitio } from "./piezas";
import { LINEA, RUTA, nombreCobro, type Archivo, type CobroCliente, type CotizacionCliente, type Hito, type ReunionCliente } from "./tipos";

const cuando = (iso: string) => new Date(iso).toLocaleString("es-CL", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const dia = (f: string) => new Date(f + "T12:00:00").toLocaleDateString("es-CL", { day: "numeric", month: "short" });

/**
 * Inicio del cliente: mismo armado que el Panel del equipo, con otras preguntas. ¿Cómo va mi proyecto? ¿Cuándo nos
 * juntamos? ¿Debo algo? ¿Me respondieron? Los pagos ni se piden si la persona no es la encargada.
 */
export function Inicio({ sinLeer }: { sinLeer: number }) {
  const { empresa, resumen } = useEmpresa();
  const pagos = empresa.puede_ver_pagos;
  const hitos = useLista<Hito>("cliente_avance");
  const reuniones = useLista<ReunionCliente>("cliente_reuniones");
  const archivos = useLista<Archivo>("cliente_archivos");
  const cotizaciones = useLista<CotizacionCliente>("cliente_cotizaciones");
  const cobros = useLista<CobroCliente>("cliente_cobros", pagos);

  const ahora = new Date();
  const hoy = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, "0")}-${String(ahora.getDate()).padStart(2, "0")}`;
  const saludo = ahora.getHours() < 12 ? "Buenos días" : ahora.getHours() < 20 ? "Buenas tardes" : "Buenas noches";
  const fecha = ahora.toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long" });
  const nombre = resumen.persona?.split(" ")[0];

  const lh = hitos.datos ?? [];
  const listos = lh.filter((h) => h.estado === "listo").length;
  const actual = lh.find((h) => h.estado === "en_curso") ?? lh.find((h) => h.estado === "pendiente");
  const proximas = (reuniones.datos ?? []).filter((r) => new Date(r.fecha_hora).getTime() >= ahora.getTime() - 90 * 60000);
  const porPagar = (cobros.datos ?? []).filter((c) => c.estado === "pendiente");
  const vencidos = porPagar.filter((c) => c.proximo_cobro && c.proximo_cobro < hoy);
  const mensual = (cobros.datos ?? []).find((c) => c.tipo === "mensual" && c.estado === "activa");
  const proximo = vencidos[0] ?? porPagar[0] ?? mensual;
  const porResponder = (cotizaciones.datos ?? []).filter((q) => q.estado === "enviada").length;

  return (
    <>
      <div className="barra">
        <div>
          <p className="rotulo-mini">{fecha.charAt(0).toUpperCase() + fecha.slice(1)}{resumen.linea && LINEA[resumen.linea] ? ` · ${LINEA[resumen.linea]}` : ""}</p>
          <h1>{nombre ? `${saludo}, ${nombre}` : saludo}</h1>
        </div>
      </div>

      <div className="cuerpo dash">
        <div className="dash-kpis">
          <Link to={RUTA.proyecto} className="dash-kpi"><span>Avance del proyecto</span><b>{lh.length ? `${listos} de ${lh.length}` : "—"}</b><small>{actual ? actual.titulo : lh.length ? "Todo listo" : "Pronto verás las etapas acá"}</small></Link>
          <Link to={RUTA.reuniones} className="dash-kpi"><span>Próxima reunión</span><b>{proximas[0] ? new Date(proximas[0].fecha_hora).toLocaleDateString("es-CL", { day: "numeric", month: "short" }) : "—"}</b><small>{proximas[0] ? cuando(proximas[0].fecha_hora) : "Ninguna agendada"}</small></Link>
          {pagos
            ? <Link to={RUTA.pagos} className={`dash-kpi${vencidos.length ? " alerta" : ""}`}><span>{vencidos.length ? "Pago vencido" : "Próximo pago"}</span><b>{proximo ? plata(proximo.monto, proximo.moneda) : "—"}</b><small>{proximo ? proximo.proximo_cobro ? `${proximo.proximo_cobro < hoy ? "Venció" : "Vence"} el ${dia(proximo.proximo_cobro)}` : "Pendiente" : "Nada pendiente"}</small></Link>
            : <Link to={RUTA.cotizaciones} className="dash-kpi"><span>Cotizaciones</span><b>{cotizaciones.datos?.length ?? "—"}</b><small>{porResponder ? `${porResponder} por responder` : "Nada por responder"}</small></Link>}
          <Link to={RUTA.hablar} className={`dash-kpi${sinLeer ? " cli-ojo" : ""}`}><span>Hablar con una persona</span><b>{sinLeer ? `${sinLeer} sin leer` : "Escríbenos"}</b><small>{sinLeer ? "Tienes respuesta del equipo" : "Te responde alguien del equipo"}</small></Link>
        </div>

        <div className="dash-dos">
          <Tarjeta titulo="Cómo va tu proyecto" a={RUTA.proyecto} enlace="Ver proyecto">
            <Aviso de={hitos} vacio="Todavía no publicamos las etapas de tu proyecto." />
            {lh.length > 0 && <ListaHitos hitos={lh.slice(0, 5)} />}
          </Tarjeta>

          <Tarjeta titulo="Próximas reuniones" a={RUTA.reuniones} enlace="Ver todas">
            <Aviso de={reuniones.datos ? { ...reuniones, datos: proximas } : reuniones} vacio="No hay reuniones agendadas." />
            {proximas.length > 0 && (
              <ul className="dash-lista">
                {proximas.slice(0, 4).map((r) => (
                  <li key={r.id}>{r.meet_url
                    ? <a href={r.meet_url} target="_blank" rel="noreferrer"><div><b>{r.titulo}</b><small>{cuando(r.fecha_hora)}</small></div><span className="dash-sello azul">Entrar</span></a>
                    : <Link to={RUTA.reuniones}><div><b>{r.titulo}</b><small>{cuando(r.fecha_hora)}</small></div></Link>}</li>
                ))}
              </ul>
            )}
          </Tarjeta>

          {pagos && (
            <Tarjeta titulo="Por pagar" a={RUTA.pagos} enlace="Mi plan y pagos">
              <Aviso de={cobros.datos ? { ...cobros, datos: porPagar } : cobros} vacio="Estás al día. No hay nada pendiente." />
              {porPagar.length > 0 && (
                <ul className="dash-lista">
                  {porPagar.slice(0, 5).map((c) => (
                    <li key={c.id}><Link to={RUTA.pagos}><div><b>{nombreCobro(c)}</b><small>{c.tipo === "mensual" ? "Mensual" : "Pago único"}{c.proximo_cobro ? ` · ${c.proximo_cobro < hoy ? "venció" : "vence"} ${dia(c.proximo_cobro)}` : ""}</small></div>{c.proximo_cobro && c.proximo_cobro < hoy && <span className="dash-sello">Vencido</span>}<span className="dash-monto">{plata(c.monto, c.moneda)}</span></Link></li>
                  ))}
                </ul>
              )}
            </Tarjeta>
          )}

          <Tarjeta titulo="Archivos entregados" a={RUTA.proyecto} enlace="Ver todos">
            <Aviso de={archivos} vacio="Cuando te entreguemos algo, queda guardado acá." />
            {!!archivos.datos?.length && (
              <ul className="dash-lista">
                {archivos.datos.slice(0, 4).map((a) => <li key={a.id}><Link to={RUTA.proyecto}><div><b>{a.titulo}</b><small>{new Date(a.creado_en).toLocaleDateString("es-CL", { day: "numeric", month: "short" })}</small></div></Link></li>)}
              </ul>
            )}
          </Tarjeta>

          <Tarjeta titulo="Tu sitio"><TuSitio url={resumen.web_url} /></Tarjeta>

          <Tarjeta titulo="¿Necesitas algo?">
            <p className="dash-vacio cli-ayuda">Cambios, dudas o ideas: escríbele al equipo y te responde una persona, acá mismo.</p>
            <Link className="btn solido" to={RUTA.hablar}>{Ico.chat({ t: 15 })} Hablar con una persona</Link>
          </Tarjeta>
        </div>
      </div>
    </>
  );
}
