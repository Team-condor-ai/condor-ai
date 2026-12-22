-- CARGA INICIAL: crea los canales de las tareas activas. Requiere la migración `20261223_equipo_canales_tareas_documento.sql`.
-- Se puede correr las veces que sea: no duplica canales ni membresías. Conviene hacerlo con la web nueva ya publicada.
do $$ declare t record; begin
  for t in select id from public.tareas where estado <> 'hecha' order by creado_en loop
    perform public.equipo_sincronizar_tarea(t.id, true);
  end loop;
end $$;

select k.titulo as canal, t.estado, count(m.email) as personas, string_agg(public.equipo_nombre_de(m.email), ', ' order by m.email) as participantes
from public.equipo_canales k join public.tareas t on t.id = k.tarea_id
left join public.equipo_canal_miembros m on m.canal_id = k.id
group by k.id, k.titulo, t.estado order by k.titulo;
