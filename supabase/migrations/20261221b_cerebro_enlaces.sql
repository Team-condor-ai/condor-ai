-- Mapa del cerebro (21-dic-2026): qué nota enlaza a cuál.
-- Los enlaces viven dentro del texto como [[Nombre]] o [[Nombre|texto]] o [[Nombre#sección]]; se resuelven
-- por el nombre de la nota. Es security invoker: la RLS de cerebro_notas aplica, así que solo el equipo ve el mapa.
create or replace function public.cerebro_enlaces()
  returns table (origen text, destino text)
  language sql stable set search_path = public as $$
  with m as (
    select n.ruta as origen, btrim(split_part(split_part(x[1], '|', 1), '#', 1)) as nombre
    from public.cerebro_notas n, regexp_matches(n.cuerpo, '\[\[([^\]]+)\]\]', 'g') as x
  )
  select distinct m.origen, d.ruta
  from m join public.cerebro_notas d on d.nombre = m.nombre
  where d.ruta <> m.origen and d.nombre <> 'SKILL';
$$;
revoke all on function public.cerebro_enlaces() from anon;
grant execute on function public.cerebro_enlaces() to authenticated;
