/* Utilidades compartidas: escape de HTML, CSP y página de redirección para URLs retiradas. */
import { createHash } from "node:crypto";
import { SITIO } from "./datos.mjs";

/* ── Política de seguridad del navegador (CSP) ──────────────────────────
   GitHub Pages no permite cabeceras HTTP propias (ignora `public/_headers`), así que la CSP va como
   <meta> en cada página. Limitaciones del <meta>: no admite `frame-ancestors` ni modo «solo avisar»,
   por eso `frame-ancestors`, `X-Frame-Options`, `nosniff` y `Permissions-Policy` quedan en `_headers`
   para cuando el sitio pase a Cloudflare.
   Los <script> en línea se permiten por su hash (se calcula sobre la página ya armada): si alguien
   cambia uno, el hash cambia solo. El JSON-LD no se ejecuta y no necesita hash. */
const SUPABASE = "https://rqpmtczyzjlpecurlekb.supabase.co";
const hashScript = (s) => `'sha256-${createHash("sha256").update(s, "utf8").digest("base64")}'`;
export const MARCA_CSP = "<!--csp-->";
export function conCSP(html) {
  const hashes = [...html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => hashScript(m[1]));
  const csp = [
    "default-src 'self'",
    `script-src 'self'${hashes.length ? " " + [...new Set(hashes)].join(" ") : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src 'self' ${SUPABASE}`,
    "media-src 'self'",
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "upgrade-insecure-requests",
  ].join("; ");
  return html.replace(MARCA_CSP, `<meta http-equiv="Content-Security-Policy" content="${csp}">\n<meta name="referrer" content="strict-origin-when-cross-origin">`);
}

export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Se conserva el enlace, no la oferta. */
export const redireccion = (destino) => conCSP(`<!doctype html>
<html lang="es"><head><meta charset="utf-8">${MARCA_CSP}<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Cóndor AI</title><meta name="robots" content="noindex,follow">
<link rel="canonical" href="${SITIO}${destino}"><meta http-equiv="refresh" content="0;url=${destino}">
<script>location.replace(${JSON.stringify(destino)} + location.search + location.hash)</script>
</head><body><p>Esta página se movió. <a href="${destino}">Ir a la nueva</a>.</p></body></html>
`);
