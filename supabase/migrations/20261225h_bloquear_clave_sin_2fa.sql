-- 25-dic-2026 · Dashboard de clientes, paso 8: ninguna contraseña cambia sin un 2FA recién confirmado.
-- NO aplicar antes de publicar la web y las funciones `cambiar-clave` y `crear-acceso`: el portal anterior no
-- podría cambiar contraseñas.
--
-- El bloqueo va en las tablas de Supabase Auth porque sus propias rutas también cambian la clave: con una sesión
-- abierta, con un enlace de recuperación o con la API de administración. Todas terminan en este UPDATE.
--
-- PARA DESACTIVARLO: ver «Confirmación con 2FA» en docs/DASHBOARD_CLIENTES.md.

-- 1 ── Contraseña ─────────────────────────────────────────────────────────────────────────────────
-- La función escribe el permiso en app_metadata dentro del mismo cambio (una persona no puede escribir ahí). Auth guarda
-- primero la clave y después los metadatos, por eso se revisa al cerrar la transacción: sin permiso, se deshace todo.
create or replace function public.exigir_permiso_clave() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_permiso text;
begin
  select u.raw_app_meta_data ->> 'permiso_clave' into v_permiso from auth.users u where u.id = new.id;
  if not found then return null; end if; -- la cuenta se borró en la misma transacción

  update public.permisos_sensibles p set usado_en = clock_timestamp()
  where p.id::text = v_permiso and p.accion = 'cambiar_clave' and p.objetivo = new.id
    and p.usado_en is null and p.vence_en > clock_timestamp();
  if not found then
    raise exception 'Confirma con tu código de 2 pasos antes de cambiar la contraseña.' using errcode = '42501';
  end if;
  return null;
end;
$$;

-- 2 ── El 2FA mismo ───────────────────────────────────────────────────────────────────────────────
-- Si una sesión abierta pudiera cambiar de app autenticadora, podría confirmarse a sí misma.
create or replace function public.cuidar_factores_2fa() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'DELETE' then
    if old.status::text <> 'verified' or not exists (select 1 from auth.users u where u.id = old.user_id) then
      return old; -- un intento a medias, o se está borrando la cuenta completa
    end if;
    update public.permisos_sensibles set usado_en = clock_timestamp()
    where id = (select p.id from public.permisos_sensibles p
                where p.accion = 'reiniciar_2fa' and p.objetivo = old.user_id and p.usado_en is null and p.vence_en > clock_timestamp()
                order by p.creado_en limit 1 for update);
    if not found then
      raise exception 'El 2FA solo lo reinicia el equipo, confirmando con su propio código.' using errcode = '42501';
    end if;
    return old;
  end if;

  if new.status::text = 'verified' and (tg_op = 'INSERT' or old.status is distinct from new.status) then
    perform pg_advisory_xact_lock(hashtextextended('2fa:' || new.user_id::text, 0));
    if exists (select 1 from auth.mfa_factors f where f.user_id = new.user_id and f.id <> new.id and f.status::text = 'verified') then
      raise exception 'Esta cuenta ya tiene su 2FA activo.' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

revoke execute on function public.exigir_permiso_clave(), public.cuidar_factores_2fa() from public, anon, authenticated;

do $$
begin
  if not exists (select 1 from pg_trigger where tgname = 'exigir_permiso_clave' and tgrelid = 'auth.users'::regclass) then
    create constraint trigger exigir_permiso_clave after update of encrypted_password on auth.users
      deferrable initially deferred for each row
      when (old.encrypted_password is distinct from new.encrypted_password)
      execute function public.exigir_permiso_clave();
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'cuidar_factores_2fa' and tgrelid = 'auth.mfa_factors'::regclass) then
    create trigger cuidar_factores_2fa before insert or delete or update of status on auth.mfa_factors
      for each row execute function public.cuidar_factores_2fa();
  end if;
end $$;
