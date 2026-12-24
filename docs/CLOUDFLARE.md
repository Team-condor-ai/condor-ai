# Despliegue de Cóndor AI en Cloudflare Workers

El frontend vive en `apps/web-v2` y se publica como **Workers Static Assets** (plan gratuito).
Supabase sigue siendo un servicio separado y no se despliega con Wrangler.

**Estado (24-dic-2026):** preparado y probado en local. Producción sigue en GitHub Pages.

## Arquitectura

- `dist/index.html`: sitio corporativo estático.
- `dist/404.html`: cáscara React usada por el portal.
- `/acceso` y `/acceso/*`: el Worker entrega `404.html` con estado 200.
- `*.mp4`: el Worker los entrega por tramos (`cloudflare/videos.mjs`). Assets siempre envía el
  archivo completo y Safari no lo reproduce así. `cf:check` divide antes los videos en partes de
  1 MB (`dist/tramos`), para que el Worker lea solo las necesarias y no pase el límite de CPU. Cada petición de video cuenta en el límite
  gratuito de 100.000 al día. Usar solo `.mp4`: `cf:check` rechaza otros formatos de video.
- El resto de los HTML e imágenes se sirve directamente desde Assets.
- Las rutas inexistentes conservan el 404 visual de React.
- Cabeceras de seguridad: `public/_headers` para lo estático y `cloudflare/cabeceras.mjs`
  para el portal. `cf:check` falla si no coinciden.

No se usa el modo SPA global de Cloudflare porque reemplazaría las rutas del
portal con `dist/index.html`, que en este proyecto es la portada estática.

## Workers Builds (publicación automática)

En la **misma cuenta de Cloudflare que ya administra `condorai.cl`**: Workers & Pages → Create →
importar el repositorio `Team-condor-ai/condor-ai`. Dar acceso solo a ese repositorio.

| Campo | Valor |
|---|---|
| Nombre del proyecto | `condor-ai-web` (igual que `name` en `wrangler.jsonc`) |
| Rama de producción | `main` |
| Directorio raíz | `apps/web-v2` |
| Comando de compilación | `npm run build && npm run cf:check` |
| Comando de despliegue | `npx wrangler deploy` |
| Comando para otras ramas | `npx wrangler versions upload` |
| Rutas que disparan la compilación | `apps/web-v2/**` |
| Variable de compilación | `NODE_VERSION` = `22` |

No hace falta cargar claves. `VITE_META_PIXEL_ID` y `VITE_LEADS_API` eran de la campaña de
Colombia retirada: ningún archivo de la web las lee. `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON`
son opcionales; sin ellas se usa la instancia de producción que ya está en el código.

Las vistas previas usan la **base de datos real**: lo que se guarde en ellas queda guardado.

## Pruebas en la dirección temporal

Antes de tocar el dominio, en la dirección `*.workers.dev`:

1. `/`, `/contacto/`, `/colombia/`, `/cotizacion` y una dirección inexistente.
2. `/acceso`: ingreso, verificación en dos pasos, recargar en una ruta interna, chat y archivos.
3. PDF de una cotización y formularios.
4. Videos por tramos, con las mismas peticiones que hace Safari en iOS:

   ```powershell
   npm run cf:video -- https://<dirección>.workers.dev
   ```

5. **En un iPhone real**, reproducir los videos de `/soluciones/one/` y `/soluciones/content/`.
   Revisar también en las métricas del Worker que no haya errores por límite de CPU (10 ms en el
   plan gratuito). Medido en local con `workerd` el 24-dic-2026, como máximo por petición (incluye
   el envío por red), con los videos en uso (8,8 MB): inicio o tramo corto, 1,4–3 ms; video
   completo, 2,5–3 ms; de la mitad al final, 6 ms; casi todo, 9–11 ms. Un video de 23 MB supera
   los 10 ms en tramos largos: conviene que los de la web pesen menos de 9 MB.

## Cambio del dominio

`condorai.cl` ya usa los servidores DNS de Cloudflare, así que **no hay que mover el dominio**.
Hoy sus registros están en "Solo DNS" y apuntan a GitHub Pages. El 24-dic-2026 no había registros
MX ni TXT en `condorai.cl`.

1. SSL/TLS → Edge Certificates: confirmar que el certificado de `condorai.cl` y `*.condorai.cl` esté activo.
2. Agregar al Worker la ruta `condorai.cl/*`. Todavía no cambia nada.
3. Agregar una regla de redirección de `www.condorai.cl/*` a `https://condorai.cl/*` (301, con la consulta).
4. Activar el proxy (nube naranja) en los registros A de `condorai.cl` y en el CNAME de `www`.
   En ese momento la web pasa a Cloudflare.
5. Repetir las pruebas anteriores en `condorai.cl`.

**Volver atrás:** dejar esos registros otra vez en "Solo DNS" (nube gris). GitHub Pages sigue
publicado durante toda la transición.

No activar Bot Fight Mode ni Rocket Loader: pueden inyectar código que la CSP bloquea y frenar
las descargas de `conectar-cerebro.mjs`.

## Después de unos días estables

1. Retirar `deploy-web.yml` y desactivar GitHub Pages.
2. Reemplazar los registros de GitHub por un dominio personalizado del Worker.
3. Hacer privado el repositorio. Con GitHub Free, hacerlo **antes** del cambio de dominio
   desactivaría Pages y dejaría la web caída.

## Validación local

```powershell
cd apps/web-v2
npm ci
npm run cf:preview
```

`cf:check` impide desplegar archivos mayores a 25 MiB y confirma que la portada, la cáscara del
portal, las páginas principales y las cabeceras estén correctas.
