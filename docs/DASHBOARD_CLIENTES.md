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

Orden (cada archivo se puede repetir sin daño):

| Paso | Qué | Efecto en el portal ya publicado |
|---|---|---|
| 1 | `20261225a` permisos de base | Ninguno |
| 2 | `20261225b` 2FA en la base | Ninguno para quien tiene 2FA |
| 3 | `20261225c` personas y empresas | Ninguno: quien entra con el correo de la ficha conserva su acceso y sus pagos |
| 4 | `20261225d` conversaciones | Ninguno: el chat anterior sigue andando |
| 5 | `20261225e` funciones del portal | Ninguno |
| 6 | Desplegar `crear-acceso`, `crear-pago`, `verificar-pago`, `gestionar-suscripcion`, `crear-plan-suscripcion`, `revelar-credencial`, `cerebro-token`, `enviar-correos` | Compatibles con la web anterior |
| 7 | Unir la rama a `main` (publica la web) | Aparece el dashboard nuevo |
| 8 | `20261225f` retirar acceso directo | Termina la separación. **No antes del paso 7** |

Después: crear una empresa de prueba y recorrer encargado de pagos, persona sin pagos, pausa y chat.

## Pruebas

```
cd supabase/pruebas && npm ci && npm test     # migraciones reales en una base local, con datos inventados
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
