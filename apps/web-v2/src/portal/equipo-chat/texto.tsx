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
 * `<@todos>` es toda la gente que ve ESE canal: en uno privado, solo sus miembros. `@everyone` es lo mismo.
 *
 * `equipo_enviar` relee el texto al insertar y arma `menciones` por su cuenta, así que escribir `<@…>` a
 * mano no sirve para mencionar a alguien que no exista en `admins` o que no esté en el canal.
 */

/** Trozos del texto: lo literal, los enlaces y las menciones. */
const PARTES = /(<@[^<>\s]+>)|(https?:\/\/[^\s<]+[^\s<.,;:!?)\]"'»])/g;
const TODOS = /^(todos|everyone)$/i;

/** Nombre que se muestra en una mención, con el correo como último recurso. */
export const nombreMencion = (correo: string, equipo: Persona[]) =>
  TODOS.test(correo) ? "todos" : equipo.find((p) => p.email === correo.toLowerCase())?.completo ?? correo.split("@")[0];

/** Lo que se inserta en el cuadro («@Ana Pérez») y a quién apunta. */
export type Etiqueta = { etiqueta: string; email: string };

/** Del cuadro de escritura a como se guarda: «@Ana Pérez» → `<@correo>`, «@todos» → `<@todos>`. */
export function aGuardar(texto: string, etiquetas: Etiqueta[]) {
  let t = texto;
  // Las más largas primero, para que «@Ana María» no la parta en dos una etiqueta «@Ana».
  for (const e of [...etiquetas].sort((a, b) => b.etiqueta.length - a.etiqueta.length)) t = t.split(e.etiqueta).join(`<@${e.email}>`);
  return t.replace(/(^|[\s(¡¿])@(?:todos|everyone)(?![\p{L}\p{N}_-])/giu, "$1<@todos>");
}

/** Lo contrario, para editar un mensaje ya enviado. */
export function aEditar(texto: string, equipo: Persona[]) {
  const etiquetas: Etiqueta[] = [];
  const t = texto.replace(/<@([^<>\s]+)>/g, (_, c: string) => {
    const etiqueta = `@${nombreMencion(c, equipo)}`;
    if (!TODOS.test(c) && !etiquetas.some((e) => e.email === c)) etiquetas.push({ etiqueta, email: c });
    return etiqueta;
  });
  return { texto: t, etiquetas };
}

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
        <span key={i} className={`eq-mencion${correo === yo || TODOS.test(correo) ? " yo" : ""}`}>@{nombreMencion(correo, equipo)}</span>,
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
  return conNombres(texto, equipo).replace(/\s+/g, " ").trim();
}

/** Igual, pero respetando los saltos de línea. */
export const conNombres = (texto: string, equipo: Persona[]) =>
  texto.replace(/<@([^<>\s]+)>/g, (_, c: string) => `@${nombreMencion(c, equipo)}`);

/** «Tú, Ana y Beto». */
export function quienes(correos: string[], equipo: Persona[], yo: string) {
  const nombres = [...correos].sort((a, b) => Number(b === yo) - Number(a === yo))
    .map((c) => (c === yo ? "Tú" : equipo.find((p) => p.email === c)?.completo ?? c.split("@")[0]));
  return nombres.length < 2 ? nombres.join("") : `${nombres.slice(0, -1).join(", ")} y ${nombres.at(-1)}`;
}
