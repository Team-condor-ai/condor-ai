// Cloudflare NO aplica `public/_headers` a las respuestas que arma un Worker, así
// que el portal necesita estas cabeceras acá. `npm run cf:check` falla si dejan
// de coincidir con las de `public/_headers`.
export const CABECERAS_SEGURIDAD = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
  "Content-Security-Policy": "frame-ancestors 'none'; object-src 'none'; base-uri 'self'",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "Strict-Transport-Security": "max-age=31536000",
};
