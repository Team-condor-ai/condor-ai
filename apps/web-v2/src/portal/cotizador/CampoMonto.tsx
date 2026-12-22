import { useState } from "react";
import { leerMonto, monto } from "./tipos";

/** Campo de precio: con formato al salir, y se puede escribir con puntos o comas sin que salte el cursor. */
export function CampoMonto({ valor, moneda, onCambio, etiqueta, disabled }: { valor: number | null; moneda: string; onCambio: (n: number | null) => void; etiqueta: string; disabled?: boolean }) {
  const [t, setT] = useState<string | null>(null);
  return <input inputMode="decimal" aria-label={etiqueta} disabled={disabled} placeholder="Sin valor" value={t ?? (valor == null ? "" : monto(valor, moneda))}
    onFocus={(e) => { setT(valor == null ? "" : monto(valor, moneda)); const x = e.target; window.setTimeout(() => x.select(), 0); }}
    onChange={(e) => { setT(e.target.value); onCambio(leerMonto(e.target.value, moneda)); }} onBlur={() => setT(null)} />;
}

/** Una línea por elemento. Guarda el texto tal cual mientras se escribe, para no comerse los saltos de línea. */
export function CampoLista({ valor, onCambio, filas = 4, etiqueta }: { valor: string[]; onCambio: (x: string[]) => void; filas?: number; etiqueta: string }) {
  const [t, setT] = useState<string | null>(null);
  return <label>{etiqueta}<textarea rows={filas} value={t ?? valor.join("\n")} onFocus={() => setT(valor.join("\n"))} onBlur={() => setT(null)}
    onChange={(e) => { setT(e.target.value); onCambio(e.target.value.split("\n").map((x) => x.trim()).filter(Boolean)); }} /></label>;
}
