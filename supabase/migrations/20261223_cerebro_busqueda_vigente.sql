-- La búsqueda manda las notas históricas (estado = 'historial') al final: pesan 70 % menos.
-- Así una nota superada no tapa a la vigente que dice lo mismo.
create or replace function public.cerebro_buscar(consulta text, tipo_f text default null, prefijo text default null, lim integer default 10)
  returns table (ruta text, nombre text, descripcion text, tipo text, fecha date, estado text, rank real, fragmento text)
  language sql stable set search_path = public as $$
  select n.ruta, n.nombre, n.descripcion, n.tipo, n.fecha, n.estado,
         (ts_rank(n.buscable, q) * case when n.estado = 'historial' then 0.3 else 1 end)::real as rank,
         ts_headline('spanish', n.cuerpo, q, 'MaxWords=28, MinWords=12, MaxFragments=1, StartSel=«, StopSel=»')
  from public.cerebro_notas n, websearch_to_tsquery('spanish', consulta) q
  where n.buscable @@ q
    and (tipo_f is null or n.tipo = tipo_f)
    and (case when prefijo is null then n.ruta not like '08-skills/%'
              else n.ruta like replace(replace(prefijo, '%', ''), '_', '\_') || '%' end)
  order by rank desc, n.fecha desc
  limit least(greatest(coalesce(lim, 10), 1), 50);
$$;
revoke all on function public.cerebro_buscar(text, text, text, integer) from anon;
grant execute on function public.cerebro_buscar(text, text, text, integer) to authenticated;
