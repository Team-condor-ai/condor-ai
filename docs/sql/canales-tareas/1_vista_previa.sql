-- VISTA PREVIA (solo lectura, no cambia nada). Se puede correr ANTES o DESPUÉS de la migración.
-- Qué canal se crearía por cada tarea activa y con quién. Los participantes salen solo de `admins`.
with equipo as (
  select lower(email) as email, btrim(nombre) as nombre,
         translate(lower(split_part(btrim(nombre), ' ', 1)), 'áéíóúüñ', 'aeiouun') as pila,
         translate(lower(btrim(nombre)), 'áéíóúüñ', 'aeiouun') as completo
  from public.admins
), escritos as (
  select distinct t.id, btrim(a) as escrito, translate(lower(btrim(a)), 'áéíóúüñ', 'aeiouun') as llano
  from public.tareas t cross join lateral unnest(t.asignados) a
  where t.estado <> 'hecha' and btrim(a) <> ''
), cruce as (
  select e.id, e.escrito, count(q.email) as cuantos, min(q.nombre) as nombre
  from escritos e left join equipo q on e.llano in (q.pila, q.completo) or lower(e.escrito) = q.email
  group by e.id, e.escrito
), resumen as (
  select t.id, t.titulo, t.estado,
         count(distinct c.nombre) filter (where c.cuantos = 1) as personas,
         string_agg(distinct c.nombre, ', ') filter (where c.cuantos = 1) as participantes,
         string_agg(distinct c.escrito, ', ') filter (where c.cuantos = 0) as sin_cuenta_en_el_equipo,
         string_agg(distinct c.escrito, ', ') filter (where c.cuantos > 1) as nombres_repetidos
  from public.tareas t left join cruce c on c.id = t.id
  where t.estado <> 'hecha' group by t.id, t.titulo, t.estado
)
select case when personas >= 2 then 'SE CREA' else 'sin canal (menos de 2 personas)' end as resultado,
       titulo, estado, participantes, sin_cuenta_en_el_equipo, nombres_repetidos
from resumen order by personas desc, titulo;
