-- Cola de propuestas del cerebro (22-dic-2026).
-- Un análisis semanal (scripts/curador-cerebro.mjs, workflow curador-cerebro.yml) lee la actividad real del equipo
-- (commits, notas de reuniones, tareas cerradas, notas de clientes), la contrasta con el cerebro y deja aquí lo que
-- PODRÍA entrar (crear / actualizar), lo que parece desactualizado (revisar) y lo que vio y decidió NO incluir (no_incluir).
-- Nada entra al cerebro solo: una persona del equipo acepta (se abre el editor con el borrador) o descarta con un motivo.
create table if not exists public.cerebro_propuestas (
  id uuid primary key default gen_random_uuid(),
  creado_en timestamptz not null default now(),
  semana text not null,                                   -- p. ej. 2026-W52
  accion text not null check (accion in ('crear','actualizar','revisar','no_incluir')),
  titulo text not null check (length(titulo) between 3 and 200),
  ruta_sugerida text,                                     -- crear: carpeta/Nombre.md
  ruta_existente text,                                    -- actualizar / revisar: nota que ya existe
  tipo text check (tipo in ('feedback','project','reference')),
  descripcion text,
  cuerpo text check (cuerpo is null or length(cuerpo) <= 20000),
  fuente text,
  por_que text not null,                                  -- por qué sirve (o por qué no se incluye)
  confianza text check (confianza in ('alta','media','baja')),
  evidencia jsonb not null default '[]',                  -- [{tipo, ref, detalle}]: commit / reunion / tarea / cliente
  estado text not null default 'pendiente' check (estado in ('pendiente','aceptada','descartada','informativa')),
  revisada_por text, revisada_en timestamptz, motivo_descarte text
);
create index if not exists cerebro_propuestas_estado on public.cerebro_propuestas (estado, creado_en desc);

alter table public.cerebro_propuestas enable row level security;
drop policy if exists cerebro_propuestas_equipo_lee on public.cerebro_propuestas;
create policy cerebro_propuestas_equipo_lee on public.cerebro_propuestas for select using (public.es_admin());
drop policy if exists cerebro_propuestas_equipo_resuelve on public.cerebro_propuestas;
create policy cerebro_propuestas_equipo_resuelve on public.cerebro_propuestas for update using (public.es_admin()) with check (public.es_admin());
revoke all on public.cerebro_propuestas from anon, authenticated;
grant select on public.cerebro_propuestas to authenticated;
-- Desde el navegador solo se puede resolver (aceptar/descartar): nunca cambiar lo propuesto ni crear propuestas.
grant update (estado, motivo_descarte) on public.cerebro_propuestas to authenticated;

create or replace function public.cerebro_propuestas_resolver() returns trigger
  language plpgsql set search_path = public as $$
begin
  if new.estado is distinct from old.estado then
    if old.estado <> 'pendiente' then raise exception 'Esta propuesta ya fue resuelta'; end if;
    if new.estado not in ('aceptada','descartada') then raise exception 'Estado inválido'; end if;
    new.revisada_por := coalesce(auth.jwt() ->> 'email', old.revisada_por);
    new.revisada_en := now();
  end if;
  return new;
end $$;
drop trigger if exists cerebro_propuestas_resolver on public.cerebro_propuestas;
create trigger cerebro_propuestas_resolver before update on public.cerebro_propuestas
  for each row execute function public.cerebro_propuestas_resolver();
