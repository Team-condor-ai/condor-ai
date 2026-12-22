/* Utilidades compartidas: escape de HTML y página de redirección para URLs retiradas. */
import { SITIO } from "./datos.mjs";

export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Se conserva el enlace, no la oferta. */
export const redireccion = (destino) => `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Cóndor AI</title><meta name="robots" content="noindex,follow">
<link rel="canonical" href="${SITIO}${destino}"><meta http-equiv="refresh" content="0;url=${destino}">
<script>location.replace(${JSON.stringify(destino)} + location.search + location.hash)</script>
</head><body><p>Esta página se movió. <a href="${destino}">Ir a la nueva</a>.</p></body></html>
`;
