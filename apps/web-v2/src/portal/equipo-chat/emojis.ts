import { useEffect, useState } from "react";
import type { Emoji } from "./emojis-catalogo";

/**
 * Emojis del chat (24-dic-2026). Solo Unicode: lo que se guarda es el emoji mismo («🔥»), nunca `:fire:`. Así las
 * citas, el documento y el cerebro lo muestran sin hacer nada especial. Sin librería: el catálogo es una lista de
 * texto propia que se descarga aparte, y solo cuando hace falta.
 */
type Catalogo = typeof import("./emojis-catalogo");
let cargado: Catalogo | null = null;
export async function catalogo(): Promise<Catalogo> {
  cargado ??= await import("./emojis-catalogo");
  return cargado;
}

/** El catálogo, cuando hace falta. `null` mientras se descarga (o si no se pudo). */
export function useCatalogo(hace: boolean) {
  const [c, setC] = useState<Catalogo | null>(cargado);
  useEffect(() => {
    if (!hace || c) return;
    let vivo = true;
    catalogo().then((x) => { if (vivo) setC(x); }, () => { /* sin catálogo se escribe igual */ });
    return () => { vivo = false; };
  }, [hace, c]);
  return c;
}

/** Los que aparecen al pasar el cursor por un mensaje. */
export const RAPIDOS = ["👍", "❤️", "😂", "✅", "👀"];

const llano = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Lo que no se toca: código, enlaces y menciones. Un bloque ``` sin cerrar protege hasta el final. */
const INTOCABLE = /```[\s\S]*?(?:```|$)|`[^`\n]+`|<@[^<>\s]+>|(?:https?:\/\/|www\.)\S+/gi;
/** Uno o más `:nombre:` seguidos, sueltos: ni dentro de una hora (18:56:30) ni de una ruta (/a/:id:/b). */
const CODIGOS = /(?<![\p{L}\p{N}_/\\:.-])(?::[\p{L}\p{N}_+-]+:)+(?![\p{L}\p{N}_/\\:])/gu;

export function reemplazar(texto: string, porNombre: Map<string, string>) {
  const cambiar = (t: string) => t.replace(CODIGOS, (serie) => serie.replace(/:([^:]+):/g, (todo, n: string) => porNombre.get(llano(n)) ?? todo));
  let salida = "", desde = 0;
  for (const m of texto.matchAll(INTOCABLE)) {
    // Se cambia el trozo con su vecino a la vista: el límite entre ambos también cuenta.
    salida += cambiar(texto.slice(desde, m.index)) + m[0];
    desde = m.index + m[0].length;
  }
  return salida + cambiar(texto.slice(desde));
}

/** Convierte los `:nombre:` que se escribieron a mano, justo antes de guardar. */
export async function conEmojis(texto: string) {
  if (!/:[\p{L}\p{N}_+-]+:/u.test(texto)) return texto;
  try { return reemplazar(texto, (await catalogo()).PORNOMBRE); } catch { return texto; }
}

/** ¿Se está escribiendo un `:nombre`? Devuelve lo que va después de los dos puntos. Pide dos letras: «:D» no molesta. */
export function escribiendoEmoji(hasta: string): string | null {
  const m = /(?<![\p{L}\p{N}_/\\:.-]):([\p{L}\p{N}_+-]{2,30})$/u.exec(hasta);
  if (!m) return null;
  // Dentro de código no se sugiere nada.
  if ((hasta.match(/```/g)?.length ?? 0) % 2 === 1) return null;
  const linea = hasta.slice(hasta.lastIndexOf("\n") + 1).replace(/```/g, "");
  return (linea.match(/`/g)?.length ?? 0) % 2 === 1 ? null : m[1];
}

/** Los que calzan con lo escrito: primero el nombre exacto, luego los que empiezan así (los más usados antes). */
export function buscar(c: Catalogo, q: string, cuantos: number): { emoji: Emoji; nombre: string }[] {
  const t = llano(q.trim()).replace(/^:|:$/g, "").replace(/\s+/g, "_");
  if (!t) return [];
  const hallados: { emoji: Emoji; nombre: string; nota: number }[] = [];
  c.TODOS.forEach((emoji, i) => {
    let mejor: { nombre: string; nota: number } | null = null;
    for (const nombre of emoji.nombres) {
      const nota = nombre === t ? 0 : nombre.startsWith(t) ? 1 : nombre.includes(`_${t}`) ? 2 : t.length > 2 && nombre.includes(t) ? 3 : 9;
      if (nota < 9 && (!mejor || nota < mejor.nota)) mejor = { nombre, nota };
    }
    if (!mejor) return;
    const uso = c.FRECUENTES.indexOf(emoji);
    hallados.push({ emoji, nombre: mejor.nombre, nota: mejor.nota * 10000 + (uso < 0 ? 1000 + i : uso) });
  });
  return hallados.sort((a, b) => a.nota - b.nota).slice(0, cuantos);
}

/** Corta sin partir un emoji por la mitad (medio emoji es un texto que la base rechaza). */
export const recortar = (t: string, n: number) => [...new Intl.Segmenter("es").segment(t)].slice(0, n).map((s) => s.segment).join("");
