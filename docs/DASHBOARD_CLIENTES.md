# Dashboard de clientes

Portal propio de cada empresa cliente en `/acceso/cliente/*`. Comparte el diseño del panel del equipo, no sus rutas, menú, consultas ni código.

## Cómo está separado

| Capa | Qué la protege |
|---|---|
| Base | `cliente_usuarios` une persona y empresa. `es_cliente(empresa)` exige membresía activa, empresa vigente y 2FA (aal2). |
| Columnas | El cliente no lee tablas: llama a `mis_empresas()` y `cliente_*()`, que nombran cada columna. Un campo interno nuevo no se publica solo. |
| Pagos | `cliente_ve_pagos(empresa)` mira `puede_ver_pagos` de esa membresía. También lo exigen `crear-pago`, `verificar-pago`, aceptar términos y cancelar. |
| Archivos | Buckets privados `entregables` (lo publicado) y `chat` (adjuntos), por carpeta de empresa. La Bóveda nunca se comparte. |
| Interfaz | El rol decide qué se descarga: un cliente no baja `PortalEquipo`. ESLint impide importar código del equipo o leer tablas desde `portal/cliente/`. |

**Pausa.** `clientes.acceso_pausado` (o `archivado`) corta datos, chat, archivos y tiempo real. La persona ve un aviso con WhatsApp y correo. Se maneja desde la ficha del cliente, en «Acceso al portal».

**«Hablar con una persona del equipo».** Visible en todas las páginas para todas las personas de la empresa. No comparte tablas, funciones ni canales con el chat interno (`equipo_*`).

**Términos.** Los acepta la persona encargada de pagos; las demás entran sin pasar por esa pantalla. La cláusula 5.3 nombra la sección «Mi plan»: no renombrarla sin una versión nueva de los términos.

**Contraseñas.** Ninguna cambia sin un código 2FA verificado en ese momento. Ver «Confirmación con 2FA».

**Cursos.** Quedaron fuera del portal del cliente por ahora. Las políticas ya funcionan por membresía, así que volver a mostrarlos es agregar la página.

## Pasar a producción

Antes:

1. Respaldo de la base.
2. Todas las personas del equipo con 2FA activo. Quien no lo tenga no ve nada hasta activarlo.
3. Revisar que todo trigger que llama a una función interna corra como dueño. Esta consulta no debe mostrar ninguno que use `contabilizar_*`, `encolar_mensaje` ni `correo_autorizado`:
   ```sql
   select distinct p.proname, p.prosrc from pg_trigger t join pg_proc p on p.oid = t.tgfoid
   where not t.tgisinternal and not p.prosecdef and p.pronamespace = 'public'::regnamespace;
   ```
4. Confirmar que las tareas externas usan `service_role` y no la clave pública.

`supabase/instalar/instalar.mjs` hace los pasos 1–7 (`antes`) y 9–10 (`despues`): primero en el proyecto de pruebas y después en producción. Guarda las definiciones actuales fuera del repositorio, pide confirmación escrita, se detiene al primer error y no corre `despues` si la web nueva no está publicada. No respalda datos.

Orden (cada archivo se puede repetir sin daño, respetando el orden: repetir `c` obliga a repetir `f`):

| Paso | Qué | Efecto en el portal ya publicado |
|---|---|---|
| 1 | `20261225a` permisos de base | Ninguno |
| 2 | `20261225b` 2FA en la base | Ninguno para quien tiene 2FA |
| 3 | `20261225c` personas y empresas | Ninguno: quien entra con el correo de la ficha conserva su acceso y sus pagos |
| 4 | `20261225d` conversaciones | Ninguno: el chat anterior sigue andando |
| 5 | `20261225e` funciones del portal | Ninguno |
| 6 | `20261225g` confirmación con 2FA | Ninguno |
| 7 | Desplegar `cambiar-clave` (nueva), `crear-acceso`, `crear-pago`, `verificar-pago`, `gestionar-suscripcion`, `crear-plan-suscripcion`, `revelar-credencial`, `cerebro-token`, `enviar-correos` | Compatibles, salvo dar accesos y restablecer claves: la web anterior no pide el código y recibe un aviso. Seguir de inmediato con el paso 8 |
| 8 | Unir la rama a `main` (publica la web) | Aparece el dashboard nuevo |
| 9 | `20261225f` retirar acceso directo | Termina la separación. **No antes del paso 8** |
| 10 | `20261225h` bloquear cambios de clave sin 2FA | Cierra el cambio directo por la API. **No antes del paso 8**: la web anterior no podría cambiar claves |

Después: crear una empresa de prueba y recorrer encargado de pagos, persona sin pagos, pausa, chat, cambio de contraseña y restablecimiento desde el equipo.

## Probar el portal con Supabase real

`node supabase/instalar/cuenta-prueba.mjs <ref-de-pruebas>` crea una cuenta de cliente y una del equipo en el proyecto de pruebas, con claves al azar que muestra una sola vez, y deja `apps/web-v2/.env.pruebas.local` (fuera de git). Después, en `apps/web-v2`: `npx vite --mode pruebas --port 5174` y abrir `http://localhost:5174/acceso`.

## Confirmación con 2FA

Supabase Auth exige aal2 para cambiar la clave de una cuenta con 2FA, pero no que la verificación sea reciente: con una sesión abierta bastaba una llamada. Y a una cuenta sin 2FA no le pide nada. Por eso el control está en la base:

1. El portal llama a `pedir_confirmacion_2fa()`. La base anota la última verificación TOTP de esa sesión.
2. La persona escribe el código. Lo valida Supabase Auth; no pasa por nuestras funciones.
3. `cambiar-clave` (la propia) o `crear-acceso` (la de otra persona, con el código de quien lo hace) pide `emitir_permiso()`, que exige una verificación posterior al punto 1. El permiso sirve una vez, para una acción y una cuenta, por 60 segundos.
4. El trigger `exigir_permiso_clave` de `auth.users` deshace cualquier cambio de clave sin ese permiso, venga de la API de Auth, de un enlace de recuperación, de la API de administración o de SQL.

`cuidar_factores_2fa` impide que una sesión abierta borre su 2FA activo o agregue otro para confirmarse a sí misma. `permisos_sensibles` queda como registro de quién cambió qué y cuándo, sin claves ni códigos.

Cinco códigos incorrectos en 15 minutos bloquean nuevas confirmaciones de esa cuenta. Auth tiene además su límite por IP.

**Contraseña olvidada.** No hay enlace de recuperación en el portal. La persona entra con el código al correo, confirma con su app y elige otra. Si tampoco tiene la app, el equipo reinicia su 2FA y le da una clave temporal. El endpoint de recuperación de Supabase no se puede apagar por separado, pero su sesión nace en aal1: no lee datos y no cambia la clave.

**Emergencia** (nadie del equipo puede entrar), desde el editor SQL, cambiando el correo:

```sql
-- Reiniciar el 2FA
insert into public.permisos_sensibles (accion, actor, objetivo) select 'reiniciar_2fa', id, id from auth.users where email = 'persona@ejemplo.com';
delete from auth.mfa_factors where user_id = (select id from auth.users where email = 'persona@ejemplo.com');
```

**Desactivar el bloqueo:** `drop trigger exigir_permiso_clave on auth.users; drop trigger cuidar_factores_2fa on auth.mfa_factors;` Volver a aplicar `20261225h` lo repone.

**Comprobado con Supabase real (22-dic-2026).** `supabase/pruebas/supabase-real.mjs` carga las migraciones y las dos funciones en un proyecto de pruebas y recorre 12 casos contra Auth: sin 2FA, sesión abierta sin confirmar, código válido, recuperación, reinicio de 2FA y exceso de intentos. Pasaron todos. Se niega a correr contra producción.

**A futuro.** Si Supabase activa el cifrado de claves en `auth.users`, el primer ingreso de cada persona reescribe su clave y el trigger lo rechazaría: revisar antes.

## Pruebas

```
cd supabase/pruebas && npm ci && npm test     # migraciones reales en una base local, con datos inventados
cd supabase/pruebas && node supabase-real.mjs <ref>   # Auth real, solo en un proyecto de pruebas; pide el token sin mostrarlo
cd apps/web-v2 && VITE_PORTAL_DEMO=1 npm run dev   # la interfaz con datos inventados
```

Usuarios del demo (cualquier clave y código): `cliente@demo.cl` encargada de pagos · `cliente2@demo.cl` dos empresas, pagos solo en una · `cliente3@demo.cl` en pausa · `demo@condorai.cl` equipo.

## Dejar una sola empresa por persona

1. Correr la consulta de `supabase/opcionales/una_empresa_por_persona.sql`: muestra quién tiene más de una.
2. Aplicar su `UNIQUE (user_id)`.
3. `VARIAS_EMPRESAS = false` en `apps/web-v2/src/portal/cliente/configuracion.ts`.

Las políticas y funciones no cambian. Para volver atrás, se quita la restricción y se repone el valor.

## Tener varios hilos de chat por empresa

1. `drop index public.chat_una_abierta_por_empresa;`
2. Una función que cree conversaciones con su `asunto`. Hoy las crea `chat_conversacion_activa`.
3. En `cliente/Hablar.tsx` y en la bandeja del equipo, listar `chat_conversaciones` y abrir `<Conversacion conversacionId={…}>` en vez de `<ConversacionActiva>`.

Mensajes, permisos, adjuntos, leídos y tiempo real ya funcionan por conversación.
