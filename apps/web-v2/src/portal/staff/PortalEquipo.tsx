import { Suspense, lazy, useMemo, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { CambiarClave } from "../auth/CambiarClave";
import { Bandeja } from "../chat/Bandeja";
import { useNoLeidos } from "../chat/datos";
import { usePorRevisar } from "../cotizador/datos";
import { BuscadorGlobal } from "../disenio/BuscadorGlobal";
import type { Grupo } from "../disenio/Lateral";
import { Marco } from "../disenio/Marco";
import { Biblioteca } from "./Biblioteca";
import { AvisoCerebro } from "./cerebro/AvisoCerebro";
import { Cerebro } from "./cerebro/Cerebro";
import { Contabilidad } from "./contabilidad/Contabilidad";
import { Dashboard } from "./Dashboard";
import { Equipo } from "./Equipo";
import { Leads } from "./Leads";
import { MiPerfil } from "./MiPerfil";
import { Organizacion } from "./organizacion/Organizacion";
import { useYo } from "./personas";
import { Productos } from "./Productos";
import { Ranking } from "./Ranking";
import { EQUIPO_CONDOR } from "./tipos";

const Cotizaciones = lazy(() => import("../cotizador/Cotizaciones").then((m) => ({ default: m.Cotizaciones })));
const EditorCotizacion = lazy(() => import("../cotizador/Editor").then((m) => ({ default: m.Editor })));
const ServiciosCotizador = lazy(() => import("../cotizador/Servicios").then((m) => ({ default: m.Servicios })));
const ChatEquipo = lazy(() => import("../equipo-chat/ChatEquipo"));
const ContadorEquipo = lazy(() => import("../equipo-chat/Contador"));
const ChatFlotante = lazy(() => import("../equipo-chat/ChatFlotante"));

const cargando = <div className="cuerpo"><p className="vacio">Cargando…</p></div>;
const dif = (n: React.ReactNode) => <Suspense fallback={cargando}>{n}</Suspense>;

/**
 * El menu del equipo, en bloques con nombre.
 *
 * POR QUE DEJO DE SER UNA LISTA PLANA (21-ago-2026)
 * ---------------------------------------------------------------------------
 * Eran doce entradas seguidas, sin jerarquia: para encontrar una habia que
 * leerlas todas. Agrupadas por para-que-sirve se salta directo al bloque, y
 * cada bloque se puede plegar cuando no se usa.
 *
 * "Clientes" pasó a ser "Productos" el 2-sept-2026 (pedido de Joaquín):
 * una pestaña por línea de negocio (Sites/Ecommerce/Track) con su logo,
 * en vez de una lista mezclando todo. Rat.IA salió del menú por completo
 * -- es un producto B2C aparte, no una línea de Cóndor.ai.
 */
const MENU_STAFF: Grupo[] = [
  { titulo: "Inicio", clave: "resumen", icono: "panel",
    entradas: [
      { a: "/acceso/dashboard", texto: "Panel", icono: "panel" },
      { a: "/acceso/ranking", texto: "Ranking", icono: "trofeo" },
    ] },
  { titulo: "Equipo", clave: "organizacion", icono: "tablero",
    entradas: [
      { a: "/acceso/chat-equipo", texto: "Chat equipo", icono: "chat" },
      { a: "/acceso/organizacion/tablero", texto: "Tareas", icono: "tablero" },
      { a: "/acceso/organizacion/calendario", texto: "Calendario", icono: "reuniones" },
      { a: "/acceso/cerebro", texto: "Cerebro", icono: "grafo" },
      { a: "/acceso/equipo", texto: "Personas", icono: "clientes" },
      { a: "/acceso/mi-cuenta", texto: "Mi cuenta", icono: "ajustes" },
    ] },
  { titulo: "Comercial", clave: "operacion", icono: "contacto",
    entradas: [
      { a: "/acceso/leads", texto: "Leads", icono: "contacto" },
      { a: "/acceso/cotizaciones", texto: "Cotizaciones", icono: "documentos" },
      // Herramienta aparte (repo condor-prospeccion-nueva): pide iniciar sesión con la misma cuenta del portal
      { a: "https://condor-prospeccion-nueva.prospeccioncondor.workers.dev/", texto: "Prospección", icono: "buscar", externo: true },
    ] },
  { titulo: "Clientes", clave: "productos", icono: "clientes",
    entradas: [
      { a: "/acceso/productos/sites", texto: "Sites", icono: "sitesProducto", imagen: "/condor/marca/producto-sites-chico.svg" },
      { a: "/acceso/productos/ecommerce", texto: "Ecommerce", icono: "ecommerceProducto", imagen: "/condor/marca/producto-ecommerce-chico.svg" },
      { a: "/acceso/productos/crm", texto: "CRM", icono: "trackProducto", imagen: "/condor/marca/producto-crm-chico.svg" },
      { a: "/acceso/chat", texto: "Chat", icono: "chat" },
    ] },
  { titulo: "Recursos", clave: "biblioteca", icono: "biblioteca",
    entradas: [{ a: "/acceso/biblioteca", texto: "Biblioteca", icono: "biblioteca" }] },
  { titulo: "Finanzas", clave: "finanzas", icono: "libro",
    entradas: [{ a: "/acceso/contabilidad", texto: "Contabilidad y cobros", icono: "libro" }] },
];

/**
 * El portal del equipo. `Portal.tsx` lo pide solo cuando la base dice que la persona es del equipo, así que un cliente
 * nunca descarga este código. Igual la barrera real está en la base: `es_admin()` exige estar en `admins` y 2FA.
 */
export default function PortalEquipo({ correo }: { correo: string }) {
  // Nombre, rol y foto reales cuando el correo es de alguien del equipo (2-sept-2026, pedido de Joaquín). Sin match
  // cae al correo: no se inventa un rol para alguien que no está en la lista.
  const miembro = EQUIPO_CONDOR.find((m) => m.email === correo);
  const yo = useYo(correo);
  const noLeidos = useNoLeidos(true);
  const porRevisar = usePorRevisar(true);
  // Chat interno: el número lo entrega `ContadorEquipo`.
  const [equipoChat, setEquipoChat] = useState({ sinLeer: 0, menciones: 0 });
  const menu = useMemo(() => MENU_STAFF.map((g) => ({ ...g, entradas: g.entradas.map((e) => (
    e.a === "/acceso/chat" ? { ...e, insignia: noLeidos }
    : e.a === "/acceso/cotizaciones" ? { ...e, insignia: porRevisar }
    : e.a === "/acceso/chat-equipo" ? { ...e, insignia: equipoChat.sinLeer }
    : e)) })), [noLeidos, equipoChat.sinLeer, porRevisar]);
  const rol = miembro?.rol ?? "Equipo Cóndor";

  return (
    <Marco
      buscador menu={menu} cuenta="/acceso/mi-cuenta" sinLeer={noLeidos + equipoChat.sinLeer} foto={miembro?.foto}
      nombre={yo?.completo ?? miembro?.nombre ?? correo.split("@")[0]} detalle={yo?.apodo ? `@${yo.apodo} · ${rol}` : rol}
      arriba={<AvisoCerebro />}
      afuera={<>
        <BuscadorGlobal grupos={MENU_STAFF} />
        <Suspense fallback={null}><ContadorEquipo onCambio={setEquipoChat} /></Suspense>
        {/* Chat desprendido: vive acá, y no en su página, para seguir abierto al navegar. */}
        <Suspense fallback={null}><ChatFlotante /></Suspense>
      </>}
    >
      <Routes>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="ranking" element={<Ranking />} />
        <Route path="chat" element={<Bandeja />} />
        <Route path="chat-equipo" element={dif(<ChatEquipo />)} />
        <Route path="solicitudes" element={<Navigate to="/acceso/chat" replace />} />
        {/* "clientes" (sin línea) sigue viva por los links viejos que
            traen `?ver=<id>` desde Cobros/Panel/Mapa -- Productos lee ese
            query param sin importar qué línea muestre. */}
        <Route path="clientes" element={<Productos />} />
        <Route path="productos/:linea" element={<Productos />} />
        <Route path="leads" element={<Leads />} />
        <Route path="cotizaciones" element={dif(<Cotizaciones />)} />
        <Route path="cotizaciones/servicios" element={dif(<ServiciosCotizador />)} />
        <Route path="cotizaciones/:id" element={dif(<EditorCotizacion />)} />
        <Route path="prospeccion" element={<Navigate to="/acceso/leads" replace />} />
        <Route path="contabilidad" element={<Contabilidad />} />
        <Route path="organizacion/:vista" element={<Organizacion />} />
        <Route path="reuniones" element={<Navigate to="/acceso/organizacion/calendario" replace />} />
        {/* Cobros y Rat.IA se fusionaron/retiraron el 2-sept-2026 --
            redirecciones para que un marcador o link viejo no rompa. */}
        <Route path="suscripciones" element={<Navigate to="/acceso/contabilidad?tab=cobros" replace />} />
        <Route path="cobros" element={<Navigate to="/acceso/contabilidad?tab=cobros" replace />} />
        <Route path="ratia" element={<Navigate to="/acceso/clientes" replace />} />
        <Route path="equipo" element={<Equipo />} />
        <Route path="mi-cuenta" element={<><div className="barra"><h1>Mi cuenta</h1></div><div className="cuerpo"><MiPerfil /><div className="bloque"><CambiarClave /></div></div></>} />
        <Route path="claves" element={<Biblioteca tabInicial="passwords" />} />
        <Route path="cerebro" element={<>
          <div className="barra"><div><p className="rotulo-mini">La memoria compartida del equipo</p><h1>Cerebro</h1></div></div>
          <div className="cuerpo"><Cerebro /></div>
        </>} />
        <Route path="biblioteca" element={<Biblioteca />} />
        <Route path="*" element={<Navigate to="/acceso/dashboard" replace />} />
      </Routes>
    </Marco>
  );
}
