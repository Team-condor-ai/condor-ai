-- Skills dentro del cerebro (21-dic-2026): 08-skills guarda los manuales de las skills instaladas
-- (Cloudflare, Supabase, diseño, etc.) para que el Claude de cualquiera del equipo pueda leerlos.
-- Son cientos de notas de documentación: si entraran en toda búsqueda taparían las reglas y los
-- clientes. Por eso la búsqueda normal las deja fuera; se buscan pidiendo la carpeta 08-skills.
create or replace function public.cerebro_buscar(consulta text, tipo_f text default null, prefijo text default null, lim integer default 10)
  returns table (ruta text, nombre text, descripcion text, tipo text, fecha date, estado text, rank real, fragmento text)
  language sql stable set search_path = public as $$
  select n.ruta, n.nombre, n.descripcion, n.tipo, n.fecha, n.estado,
         ts_rank(n.buscable, q) as rank,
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
