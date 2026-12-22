import type { Doc } from "./tipos";

export async function descargarPdf(d: Doc, numero: string, enlace?: string) {
  const { hacerPdf } = await import("./DocumentoPdf");
  const url = URL.createObjectURL(await hacerPdf(d, numero, enlace));
  const a = document.createElement("a");
  a.href = url; a.download = `${numero} Cóndor para ${d.empresa.trim() || "cliente"}.pdf`.replace(/[\\/:*?"<>|]/g, "");
  document.body.appendChild(a); a.click(); a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}
