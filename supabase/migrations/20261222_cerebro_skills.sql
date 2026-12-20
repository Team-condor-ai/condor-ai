-- Skills instalables desde el cerebro (22-dic-2026).
-- Cada skill se guarda COMPLETA (SKILL.md + references + scripts + assets), para poder instalarla en cualquier PC.
-- Los .md además quedan como notas en 08-skills (para buscarlas y leerlas); esta tabla es la fuente para instalar.
-- Solo la función mcp-cerebro (service role) la toca: sin políticas para anon ni authenticated.
create table if not exists public.cerebro_skills (
  skill text primary key check (skill ~ '^[a-z0-9][a-z0-9._-]{1,60}$'),
  descripcion text not null,
  archivos jsonb not null,            -- [{ruta, b64}]
  n_archivos int not null,
  bytes int not null,
  version int not null default 1,
  creado_por text, creado_en timestamptz not null default now(),
  actualizado_por text, actualizado_en timestamptz not null default now()
);
create table if not exists public.cerebro_skills_historial (
  like public.cerebro_skills,
  archivado_en timestamptz not null default now()
);
alter table public.cerebro_skills enable row level security;
alter table public.cerebro_skills_historial enable row level security;
revoke all on public.cerebro_skills, public.cerebro_skills_historial from anon, authenticated;

create or replace function public.cerebro_skills_version() returns trigger
  language plpgsql set search_path = public as $$
begin
  insert into public.cerebro_skills_historial select old.*, now();
  new.version := old.version + 1;
  new.actualizado_en := now();
  new.creado_por := old.creado_por; new.creado_en := old.creado_en;
  return new;
end $$;
drop trigger if exists cerebro_skills_version on public.cerebro_skills;
create trigger cerebro_skills_version before update on public.cerebro_skills
  for each row execute function public.cerebro_skills_version();
