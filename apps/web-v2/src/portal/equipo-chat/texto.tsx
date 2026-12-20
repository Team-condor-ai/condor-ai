import type { Persona } from "../staff/personas";

/**
 * El texto de un mensaje del chat del equipo, convertido a React (21-dic-2026).
 *
 * CÓMO SE GUARDA UNA MENCIÓN
 * ---------------------------------------------------------------------------
 * En la base, una mención se guarda como `<@correo>`. Así el texto no depende de cómo se llame la persona
 * hoy: si cambia su nombre en `admins`, la mención sigue apuntando a quien corresponde. En pantalla NUNCA
 * se ve el correo — se resuelve contra el equipo y se pinta el nombre.
 *
 * `equipo_enviar` relee el texto al insertar y arma `menciones` por su cuenta, así que escribir `<@…>` a
 * mano no sirve para mencionar a alguien que no exista en `admins`.
 */

/** Trozos del texto: lo literal, los enlaces y las menciones. */
const PARTES = /(<@[^<>\s]+>)|(https?:\/\/[^\s<]+[^\s<.,;:!?)\]"'»])/g;

/** Nombre que se muestra en una mención, con el correo como último recurso. */
export const nombreMencion = (correo: string, equipo: Persona[]) =>
  equipo.find((p) => p.email === correo.toLowerCase())?.completo ?? correo.split("@")[0];

/** Marca para escribir una mención en el texto. */
export const marcaMencion = (p: Persona) => `<@${p.email}>`;

/**
 * Pinta el texto: menciones como pastilla y enlaces clickeables. `yo` resalta mi propia mención.
 * Todo lo demás se devuelve tal cual (React escapa el contenido, así que no hay HTML que inyectar).
 */
export function pintarTexto(texto: string, equipo: Persona[], yo: string | null) {
  const trozos: React.ReactNode[] = [];
  let desde = 0;
  for (const m of texto.matchAll(PARTES)) {
    const i = m.index ?? 0;
    if (i > desde) trozos.push(texto.slice(desde, i));
    if (m[1]) {
      const correo = m[1].slice(2, -1).toLowerCase();
      trozos.push(
        <span key={i} className={`eq-mencion${correo === yo ? " yo" : ""}`}>@{nombreMencion(correo, equipo)}</span>,
      );
    } else {
      trozos.push(<a key={i} href={m[2]} target="_blank" rel="noopener noreferrer">{m[2]}</a>);
    }
    desde = i + m[0].length;
  }
  if (desde < texto.length) trozos.push(texto.slice(desde));
  return trozos;
}

/** El texto en una línea, para la cita de una respuesta: las menciones quedan como «@Nombre». */
export function textoPlano(texto: string, equipo: Persona[]) {
  return texto.replace(/<@([^<>\s]+)>/g, (_, c: string) => `@${nombreMencion(c, equipo)}`).replace(/\s+/g, " ").trim();
}
