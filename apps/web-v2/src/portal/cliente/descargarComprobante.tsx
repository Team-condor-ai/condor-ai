import { pdf } from "@react-pdf/renderer";
import { Comprobante, type Titular } from "./Comprobante";
import { folioDe } from "./pago";
import type { PagoCliente } from "./tipos";

/** Genera el PDF en el navegador y lo descarga. Este módulo pesa ~1 MB: `Pagos` lo pide recién al apretar el botón. */
export async function descargarComprobante(c: Titular, p: PagoCliente) {
  const url = URL.createObjectURL(await pdf(<Comprobante c={c} p={p} />).toBlob());
  const a = document.createElement("a");
  a.href = url;
  a.download = `comprobante-${folioDe(p)}.pdf`;
  a.click();
  URL.revokeObjectURL(url);
}
