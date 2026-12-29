-- 29-dic-2026 · Las tareas terminadas se archivan cada semana. No se borran: el tablero las puede volver a mostrar.
alter table public.tareas add column if not exists archivada_en timestamptz;

-- Archiva lo terminado ANTES de esta semana (lunes 00:00 de Chile). Lo de la semana en curso sigue a la vista.
create or replace function public.archivar_tareas_hechas()
returns integer language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  update public.tareas set archivada_en = now()
   where estado = 'hecha' and archivada_en is null
     and hecha_en < (date_trunc('week', now() at time zone 'America/Santiago') at time zone 'America/Santiago');
  get diagnostics n = row_count;
  return n;
end $$;
revoke execute on function public.archivar_tareas_hechas() from public, anon, authenticated;

-- Reabrir una tarea archivada la saca del archivo.
create or replace function public.trg_tarea_desarchivar() returns trigger language plpgsql set search_path = public as $$
begin
  if new.estado <> 'hecha' then new.archivada_en := null; end if;
  return new;
end $$;
drop trigger if exists tarea_desarchivar on public.tareas;
create trigger tarea_desarchivar before insert or update on public.tareas for each row execute function public.trg_tarea_desarchivar();

-- Lunes 04:00 UTC (00:00 o 01:00 en Chile, según la época del año).
select cron.schedule('archivar-tareas-semanal', '0 4 * * 1', 'select public.archivar_tareas_hechas()');

notify pgrst, 'reload schema';
