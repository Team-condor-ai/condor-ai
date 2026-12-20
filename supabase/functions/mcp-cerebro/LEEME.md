# Cerebro de Cóndor en la base (MCP)

El cerebro (antes un vault de Obsidian sincronizado por GitHub) vive en la tabla `cerebro_notas`.
Todos leen y escriben lo mismo en el acto; cada cambio guarda la versión anterior.

## Activarlo (una sola vez, con acceso al proyecto de Supabase)
```bash
supabase link --project-ref rqpmtczyzjlpecurlekb
supabase db push                                         # crea tablas, triggers, búsqueda y RLS (20261220_cerebro.sql)
supabase functions deploy mcp-cerebro --no-verify-jwt     # su auth es el token cc_…, no un JWT
supabase functions deploy cerebro-token                   # este sí valida la sesión del portal
```
Después: portal → Biblioteca → **Cerebro** → *Conectar mi Claude* (saca el token y arma el comando).

## Importar el vault actual
```bash
CEREBRO_TOKEN=cc_... node scripts/importar-cerebro.mjs "<carpeta del vault>" --seco   # solo cuenta
CEREBRO_TOKEN=cc_... node scripts/importar-cerebro.mjs "<carpeta del vault>"          # sube (repetible)
```

## Seguridad
- Solo el equipo (`es_admin()`); un cliente del portal no ve ninguna nota (RLS).
- El token se guarda hasheado (sha256), se muestra una sola vez y se rota desde el portal; si la persona sale de `admins`, deja de servir.
- Al guardar se rechazan claves/tokens y se avisa de correos o teléfonos. El MCP no puede borrar.
- Un guardado sobre una nota que otra persona editó antes se rechaza (control de versión).
