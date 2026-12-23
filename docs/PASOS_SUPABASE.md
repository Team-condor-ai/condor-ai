# Pasos en Supabase · Endurecimiento de seguridad (Fase 1)

Rama: `chore/security-hardening` · Proyecto: `rqpmtczyzjlpecurlekb` · Fecha: 22-dic-2026

Todo se corre en **PowerShell** desde la raíz del repo, solo con el token personal `sbp_…`
(Management API + Supabase CLI). No hace falta el panel web ni la contraseña de Postgres.

> El token **nunca** se pega en el chat ni se guarda en el repo. Se escribe en la terminal
> (oculto) y vive solo en esa ventana.

**Qué cambia**
1. Registro cerrado: nadie puede crearse una cuenta; solo el equipo desde el portal.
2. Sin clave inicial común: cada acceso nuevo o restablecido recibe una clave temporal aleatoria.
3. 2FA (TOTP) obligatorio para entrar al portal.
4. `lead-whatsapp` con límites de intentos, validación y campo trampa.
5. CSP en la web (va en el HTML; no necesita nada en Supabase).

**Qué NO cambia en esta fase:** las políticas de `ingresos_clientes` y `comision_tramos`
(se decidió dejarlas como están). No hay migración SQL en esta fase.

---

## 0. Preparar la terminal (cada vez que abras una nueva)

Ábrela **en la carpeta del repo** (los pasos leen archivos con rutas relativas), por ejemplo
`cd C:\Users\<tu-usuario>\condor-ai`. Funciona en Windows PowerShell 5.1 y en PowerShell 7.

```powershell
$ref = "rqpmtczyzjlpecurlekb"
$sec = Read-Host "Pega tu token sbp_ (no se muestra)" -AsSecureString
$env:SUPABASE_ACCESS_TOKEN = [System.Net.NetworkCredential]::new("", $sec).Password
$api = "https://api.supabase.com/v1/projects/$ref"
$h = @{ Authorization = "Bearer $env:SUPABASE_ACCESS_TOKEN" }

function Invoke-SupabaseApi($metodo, $ruta, $cuerpo) {
  $p = @{ Method = $metodo; Uri = "$api$ruta"; Headers = $h }
  if ($null -ne $cuerpo) {
    $p.ContentType = "application/json; charset=utf-8"
    $p.Body = [Text.Encoding]::UTF8.GetBytes(($cuerpo | ConvertTo-Json -Depth 5 -Compress))
  }
  Invoke-RestMethod @p
}
function Invoke-SupabaseSql($sql) { Invoke-SupabaseApi Post "/database/query" @{ query = $sql } }
```

Prueba rápida (debe mostrar el nombre del proyecto):

```powershell
(Invoke-RestMethod -Uri $api -Headers $h).name
```

Si responde **401/403**, ese token no tiene permiso sobre el proyecto: ver «Lo que hay que pedir al administrador» al final.

---

## ANTES DEL MERGE

Estos pasos no rompen nada de lo que hay hoy en producción.

### 1. Ver la configuración de Auth actual

```powershell
Invoke-SupabaseApi Get "/config/auth" | Select-Object disable_signup, external_email_enabled, mfa_totp_enroll_enabled, mfa_totp_verify_enabled, mfa_max_enrolled_factors
```

### 2. Habilitar 2FA (TOTP)

Solo permite inscribir factores; nadie queda obligado hasta que salga la web nueva.

```powershell
Invoke-SupabaseApi Patch "/config/auth" @{ mfa_totp_enroll_enabled = $true; mfa_totp_verify_enabled = $true } | Select-Object mfa_totp_enroll_enabled, mfa_totp_verify_enabled
```

Debe mostrar `True  True`.

### 3. Cerrar el registro público

Bloquea `signUp` y que `signInWithOtp` cree cuentas nuevas. **No** afecta lo que se hace con
`service_role`: `crear-acceso` y `solicitar-acceso` siguen creando cuentas.

```powershell
Invoke-SupabaseApi Patch "/config/auth" @{ disable_signup = $true } | Select-Object disable_signup
```

Comprobación desde afuera, con la clave pública (debe fallar con `signup_disabled`, normalmente código **422**):

```powershell
$anon = (Select-String -Path apps/web-v2/src/portal/lib/supabase.ts -Pattern 'eyJ[\w.-]+').Matches[0].Value
try {
  Invoke-RestMethod -Method Post -Uri "https://$ref.supabase.co/auth/v1/signup" -Headers @{ apikey = $anon } -ContentType "application/json" -Body '{"email":"prueba-registro@example.invalid","password":"NoDeberiaCrearse-123"}'
  "ERROR: el registro sigue abierto"
} catch { "OK, bloqueado: " + $_.Exception.Response.StatusCode.value__ }
```

> Si otra app (fuera de este repo) usa este mismo proyecto de Supabase con `signUp`, dejará de poder
> registrar gente. En este repo no hay ningún `signUp`.

### 4. Revisar cuentas desconocidas

Cuentas de acceso que no son ni del equipo ni de un cliente:

```powershell
Invoke-SupabaseSql @"
select u.email, u.created_at::date as creada, u.last_sign_in_at::date as ultimo_ingreso
from auth.users u
where not exists (select 1 from public.admins a where lower(a.email) = lower(u.email))
  and not exists (select 1 from public.clientes c where lower(c.email) = lower(u.email))
order by u.created_at desc;
"@ | Format-Table -AutoSize
```

Si aparece alguien que no reconocen, se bloquea (no se borra, por si hay que revisar):

```powershell
$correo = "correo-a-bloquear@ejemplo.com"
Invoke-SupabaseSql "update auth.users set banned_until = 'infinity' where lower(email) = lower('$correo') returning email, banned_until;"
```

### 5. Ver quién tiene todavía la clave inicial común

Son las cuentas creadas con `crear-acceso` que **nunca** eligieron su contraseña
(`cambiar_clave = true`). La clave común sigue en el historial público del repo, así que hay que
cambiársela (paso 9, después del merge). Por ahora, solo mirar la lista:

```powershell
Invoke-SupabaseSql @"
select u.email, u.created_at::date as creada, u.last_sign_in_at::date as ultimo_ingreso,
       exists (select 1 from public.admins a where lower(a.email) = lower(u.email)) as es_equipo
from auth.users u
where coalesce(u.raw_user_meta_data ->> 'cambiar_clave', 'false') = 'true'
order by es_equipo desc, u.email;
"@ | Format-Table -AutoSize
```

> Si **tú** apareces en esa lista, entra al portal y cambia tu contraseña antes del paso 9.

### 6. Desplegar las dos funciones (justo antes del merge)

**Este orden importa.** La `crear-acceso` que está publicada hoy no conoce «Reiniciar 2FA»: si el
portal nuevo sale antes que ella, ese botón le pondría a la persona la clave común antigua. Al revés
no hay riesgo: con la función nueva y el portal viejo, crear accesos queda bloqueado unos minutos
(pide 2FA) y `lead-whatsapp` sigue funcionando igual con el formulario actual.

Desde la raíz del repo, en la rama del PR. `--use-api` empaqueta en el servidor (no necesita Docker).
El CLI toma el token de `$env:SUPABASE_ACCESS_TOKEN`.

```powershell
git switch chore/security-hardening; git pull
npx.cmd -y supabase@latest functions deploy crear-acceso --project-ref $ref --use-api
npx.cmd -y supabase@latest functions deploy lead-whatsapp --project-ref $ref --use-api --no-verify-jwt
```

- `crear-acceso` mantiene la verificación de JWT (sin `--no-verify-jwt`).
- `lead-whatsapp` es pública (la llama un formulario sin login), como antes.

Ver que quedaron activas:

```powershell
(Invoke-SupabaseApi Get "/functions") | Where-Object { $_.slug -in "crear-acceso","lead-whatsapp" } | Select-Object slug, version, status, verify_jwt
```

---

## MERGE

Merge del PR a `main` en cuanto terminen los despliegues del paso 6. El workflow `deploy-web.yml`
publica la web en unos minutos. Confirma que la web nueva está publicada (debe mostrar `True`):

```powershell
(Invoke-WebRequest -UseBasicParsing https://condorai.cl/).Content.Contains("Content-Security-Policy")
```

---

## DESPUÉS DEL MERGE

### 7. Borrar el secreto `CLAVE_INICIAL`

La función nueva ya no lo usa. Primero mira qué secretos hay (solo nombres, nunca valores):

```powershell
(Invoke-SupabaseApi Get "/secrets") | Select-Object -ExpandProperty name | Sort-Object
```

Si aparece `CLAVE_INICIAL`, bórralo:

```powershell
$p = @{ Method = "Delete"; Uri = "$api/secrets"; Headers = $h; ContentType = "application/json"; Body = '["CLAVE_INICIAL"]' }
Invoke-RestMethod @p
(Invoke-SupabaseApi Get "/secrets") | Where-Object name -eq "CLAVE_INICIAL" | Measure-Object | Select-Object -ExpandProperty Count
```

El último comando debe dar `0`.

### 8. Cada persona del equipo activa su 2FA

Al entrar en `condorai.cl/acceso` con su contraseña, el portal le pide escanear un QR con una app
de autenticación (Google Authenticator, Microsoft Authenticator, 1Password…) y escribir el código.
Desde ahí, cada ingreso pide el código de 6 dígitos.

Seguimiento (quién ya lo activó):

```powershell
Invoke-SupabaseSql @"
select a.email,
       exists (select 1 from auth.mfa_factors f join auth.users u on u.id = f.user_id
               where lower(u.email) = lower(a.email) and f.status = 'verified') as tiene_2fa
from public.admins a order by tiene_2fa, a.email;
"@ | Format-Table -AutoSize
```

> **Importante:** gestionar accesos (crear, restablecer, reiniciar 2FA) exige haber pasado el 2FA.
> Quien despliega debe activar su 2FA antes de usar esos botones.

### 9. Anular la clave inicial común en las cuentas que la siguen usando

> Con `20261225h` aplicada, este SQL se rechaza: la base solo acepta cambios de clave confirmados con 2FA.

Cambia la contraseña de las cuentas del paso 5 por una aleatoria que nadie conoce. Esas personas
reciben después una clave temporal nueva desde el portal («Restablecer» en Equipo o
«Crear o restablecer acceso» en la ficha del cliente).

Corre esto **antes** de entregar claves temporales nuevas: también tienen `cambiar_clave = true`
y quedarían anuladas.

```powershell
Invoke-SupabaseSql @"
update auth.users
set encrypted_password = extensions.crypt(encode(extensions.gen_random_bytes(32), 'base64'), extensions.gen_salt('bf'))
where coalesce(raw_user_meta_data ->> 'cambiar_clave', 'false') = 'true'
returning email;
"@ | Format-Table -AutoSize
```

---

## Comprobación final (solo lectura, termina en `rollback`)

Una sola consulta que resume el estado. No modifica nada.

```powershell
Invoke-SupabaseSql @"
begin;
select
  (select count(*) from auth.users u
     where not exists (select 1 from public.admins a where lower(a.email) = lower(u.email))
       and not exists (select 1 from public.clientes c where lower(c.email) = lower(u.email))
       and (u.banned_until is null or u.banned_until < now()))                          as cuentas_desconocidas_activas,
  (select count(*) from auth.users
     where coalesce(raw_user_meta_data ->> 'cambiar_clave', 'false') = 'true')           as pendientes_de_elegir_clave,
  (select count(*) from public.admins)                                                    as equipo,
  (select count(distinct u.id) from public.admins a join auth.users u on lower(u.email) = lower(a.email)
     join auth.mfa_factors f on f.user_id = u.id and f.status = 'verified')               as equipo_con_2fa,
  (select count(*) from public.rate_limits where clave like 'wsp-%')                     as limites_lead_whatsapp;
rollback;
"@ | Format-List
```

---

## Pruebas

### Crear una cuenta sin clave fija
1. Portal → **Equipo** → Agregar a alguien con un correo de prueba que controles.
2. Aparece una clave temporal tipo `Kq7m-Xa2P-…`, **una sola vez**. Cópiala.
3. Ventana privada → `condorai.cl/acceso` → entra con ese correo y la clave.
4. Te pide activar el 2FA (QR + código) → después elegir contraseña, confirmando con un código → entra al portal.
5. Repite «Restablecer» y comprueba que la clave nueva es distinta y la anterior ya no sirve.
6. Quita a la persona de prueba.

### 2FA obligatorio
1. Cierra sesión y vuelve a entrar: debe pedir el código de 6 dígitos.
2. Un código equivocado muestra «Ese código no es válido o ya venció».
3. **Reiniciar 2FA** (botón con flechas en Equipo): al entrar, pide activarlo de nuevo.

### Límite de `lead-whatsapp`
Con ids que no existen (no toca ningún lead real). Te bloquea a ti por 15 minutos: es lo esperado.

```powershell
$anon = (Select-String -Path apps/web-v2/src/portal/lib/supabase.ts -Pattern 'eyJ[\w.-]+').Matches[0].Value
$url = "https://$ref.supabase.co/functions/v1/lead-whatsapp"
$hh = @{ apikey = $anon; Authorization = "Bearer $anon" }
function Send-LeadPrueba($cuerpo) {
  try { (Invoke-WebRequest -UseBasicParsing -Method Post -Uri $url -Headers $hh -ContentType "application/json" -Body $cuerpo).StatusCode }
  catch { $_.Exception.Response.StatusCode.value__ }
}
# Por lead: el mismo id 5 veces → 200, 200, 200, 429, 429
1..5 | ForEach-Object { "mismo lead, intento $_ -> " + (Send-LeadPrueba '{"lead_id":999999999900}') }
```

Por IP (en otra ventana de 15 minutos, o desde otra red): ids distintos 12 veces → del 1 al 10 dan
200 y desde el 11 dan **429**.

```powershell
1..12 | ForEach-Object { "lead $_ -> " + (Send-LeadPrueba ('{"lead_id":9999999999' + ('{0:D2}' -f $_) + '}')) }
```

Validación y campo trampa (se revisan antes de los límites, así que funcionan aunque estés bloqueado):

```powershell
foreach ($b in '{"lead_id":"abc"}', '{"lead_id":1,"website_url":"http://bot"}') { "$b -> " + (Send-LeadPrueba $b) }
```

Esperado: `abc` → **400**; con `website_url` → **200** sin tocar nada (el bot cree que funcionó).

### Consola sin errores de CSP
En Chrome, abre con la consola (F12) cada una: `/`, `/agendar/` (elige un día: deben cargar las
horas), `/blog/`, un artículo, `/productos/track/` (debe redirigir) y `/acceso/` (login, entrar,
abrir un curso con video). No debe aparecer ningún «Content Security Policy». Para ver la política:

```powershell
(Invoke-WebRequest -UseBasicParsing https://condorai.cl/).Content -split "`n" | Select-String "Content-Security-Policy"
```

---

## Qué queda cubierto hoy y qué queda para Cloudflare

| Protección | Hoy (GitHub Pages) | Con Cloudflare |
|---|---|---|
| Content-Security-Policy | ✅ como `<meta>` en cada página | ✅ (más `frame-ancestors`) |
| Referrer-Policy | ✅ `<meta name="referrer">` | ✅ cabecera |
| Anti-incrustación (clickjacking) | ⚠️ solo en el portal, por JavaScript | ✅ `X-Frame-Options: DENY` + `frame-ancestors 'none'` |
| X-Content-Type-Options | ❌ (Pages no permite cabeceras) | ✅ `nosniff` |
| Permissions-Policy | ❌ | ✅ |
| HSTS | ✅ (lo pone GitHub) | ✅ |

Las cabeceras de Cloudflare ya están escritas en `apps/web-v2/public/_headers`.

---

## Volver atrás

- **Web:** revertir el merge en `main`; el workflow vuelve a publicar la versión anterior.
- **Funciones:** solo **después** de que la web vieja esté publicada otra vez (por el mismo motivo
  del paso 6), desde el commit anterior, repetir los `functions deploy`.
- **Registro:** `Invoke-SupabaseApi Patch "/config/auth" @{ disable_signup = $false }` (no recomendado).
- **2FA de alguien:** botón «Reiniciar 2FA», o por SQL si no queda nadie del equipo con acceso (con `20261225h`
  aplicada, usar el de «Emergencia» en `DASHBOARD_CLIENTES.md`):
  ```powershell
  $correo = "persona@ejemplo.com"
  Invoke-SupabaseSql "delete from auth.mfa_factors where user_id = (select id from auth.users where lower(email) = lower('$correo')) returning id;"
  ```

## Lo que hay que pedir al administrador

Si el token `sbp_` responde **401/403** en alguno de estos, pedírselo a quien sea dueño u owner del
proyecto en la organización de Supabase:

- `PATCH /config/auth` (pasos 2 y 3): requiere permiso para cambiar la configuración del proyecto.
- `/secrets` (paso 7) y `functions deploy` (paso 6): requieren rol con acceso a Edge Functions.
- `/database/query` (pasos 4, 5, 8, 9): requiere acceso de lectura y escritura a la base.
