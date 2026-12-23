import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { salir } from "../auth/sesion";
import { Ico } from "./iconos";
import { Lateral, type Grupo } from "./Lateral";

/**
 * El armazón visual del portal: menú lateral y zona de contenido. Lo comparten el equipo y los clientes para que se
 * vean iguales, y no sabe nada de ninguno: no pide datos ni conoce rutas. Lo propio de cada uno llega por props.
 */
export function Marco({ menu, nombre, detalle, foto, cuenta, buscador = false, sinLeer = 0, arriba, afuera, children }: {
  menu: Grupo[]; nombre: string; detalle: string; foto?: string; cuenta: string;
  /** Botón «Buscar» del menú (solo equipo: abre su buscador global). */
  buscador?: boolean;
  /** Mensajes sin leer, para el título de la pestaña del navegador. */
  sinLeer?: number;
  /** Sobre el contenido de cada página. */
  arriba?: ReactNode;
  /** Fuera de la zona de contenido (ventanas y botones flotantes). */
  afuera?: ReactNode;
  children: ReactNode;
}) {
  const [abierto, setAbierto] = useState(false);
  const navega = useNavigate();
  useEffect(() => {
    const base = document.title.replace(/^\(\d+\+?\) /, "");
    document.title = sinLeer ? `(${sinLeer}) ${base}` : base;
  }, [sinLeer]);

  return (
    <div className="app">
      <Lateral
        buscador={buscador} grupos={menu} nombre={nombre} detalle={detalle} foto={foto} cuenta={cuenta}
        abierto={abierto} cerrar={() => setAbierto(false)}
        onSalir={async () => { await salir(); navega("/acceso"); }}
      />
      <main>
        <div className="lienzo">
          <button className="icono-btn quemenu" onClick={() => setAbierto((v) => !v)} aria-label="Menú">{Ico.menu()}</button>
          {arriba}
          {children}
        </div>
      </main>
      {afuera}
    </div>
  );
}
