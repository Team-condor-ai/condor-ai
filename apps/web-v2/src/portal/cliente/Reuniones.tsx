import { Link } from "react-router-dom";
import { useLista } from "./empresa";
import { Aviso, Tarjeta } from "./piezas";
import { RUTA, type ReunionCliente } from "./tipos";

const cuando = (iso: string) => new Date(iso).toLocaleString("es-CL", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

export function Reuniones() {
  const r = useLista<ReunionCliente>("cliente_reuniones");
  const corte = new Date().getTime() - 90 * 60000;
  const proximas = r.datos?.filter((x) => new Date(x.fecha_hora).getTime() >= corte) ?? null;
  const pasadas = r.datos?.filter((x) => new Date(x.fecha_hora).getTime() < corte).reverse() ?? [];
  return (
    <>
      <div className="barra"><h1>Reuniones</h1></div>
      <div className="cuerpo dash">
        <Tarjeta titulo="Próximas">
          <Aviso de={{ ...r, datos: proximas }} vacio="No hay reuniones agendadas." />
          {!!proximas?.length && (
            <ul className="dash-lista cli-reuniones">
              {proximas.map((x) => (
                <li key={x.id}><div><b>{x.titulo}</b><small>{cuando(x.fecha_hora)}{x.duracion_min ? ` · ${x.duracion_min} min` : ""}</small></div>
                  {x.meet_url && <a className="btn chico solido" href={x.meet_url} target="_blank" rel="noreferrer">Entrar</a>}</li>
              ))}
            </ul>
          )}
          <p className="dash-vacio">¿Quieres agendar o mover una? <Link to={RUTA.hablar}>Habla con una persona del equipo</Link>.</p>
        </Tarjeta>
        {pasadas.length > 0 && (
          <Tarjeta titulo="Anteriores">
            <ul className="dash-lista cli-reuniones">{pasadas.map((x) => <li key={x.id}><div><b>{x.titulo}</b><small>{cuando(x.fecha_hora)}</small></div></li>)}</ul>
          </Tarjeta>
        )}
      </div>
    </>
  );
}
