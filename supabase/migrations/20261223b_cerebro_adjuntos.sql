-- Imágenes del cerebro (23-dic-2026): capturas, diagramas y fotos que acompañan a una nota.
-- Archivo en un bucket PRIVADO; cada imagen lleva una descripción escrita (lo que se ve y el texto importante),
-- y esa descripción también queda en el cuerpo de la nota para que la búsqueda la encuentre.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cerebro-adjuntos', 'cerebro-adjuntos', false, 4194304, array['image/png','image/jpeg','image/webp','image/gif'])
on conflict (id) do update set public = false, file_size_limit = 4194304, allowed_mime_types = excluded.allowed_mime_types;

create table if not exists public.cerebro_adjuntos (
  id           uuid primary key default gen_random_uuid(),
  nota_ruta    text not null references public.cerebro_notas(ruta) on update cascade on delete cascade,
  nombre       text not null check (nombre ~ '^[A-Za-z0-9._ -]{1,80}\.(png|jpe?g|webp|gif)$'),
  archivo      text not null,                       -- ruta dentro del bucket
  mime         text not null,
  bytes        integer not null check (bytes > 0 and bytes <= 4194304),
  sha256       text not null,
  descripcion  text not null check (length(descripcion) >= 20),
  creado_por   text,
  creado_en    timestamptz not null default now(),
  unique (nota_ruta, nombre)
);
create index if not exists cerebro_adjuntos_nota on public.cerebro_adjuntos (nota_ruta);
create index if not exists cerebro_adjuntos_sha on public.cerebro_adjuntos (sha256);

alter table public.cerebro_adjuntos enable row level security;
drop policy if exists cerebro_adjuntos_equipo on public.cerebro_adjuntos;
create policy cerebro_adjuntos_equipo on public.cerebro_adjuntos for select using (public.es_admin());
revoke all on public.cerebro_adjuntos from anon;
revoke insert, update, delete, truncate on public.cerebro_adjuntos from authenticated;
grant select on public.cerebro_adjuntos to authenticated;

-- El equipo lee los archivos desde el portal (con URL firmada); escribir solo lo hacen las funciones.
drop policy if exists cerebro_adjuntos_leer on storage.objects;
create policy cerebro_adjuntos_leer on storage.objects for select to authenticated
  using (bucket_id = 'cerebro-adjuntos' and public.es_admin());
