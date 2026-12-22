# Canales por tarea y documento vivo · orden de salida

Todo se pega en el SQL Editor de Supabase, en este orden:

1. `1_vista_previa.sql`: solo lee. Muestra qué canales se crearían y qué nombres no calzan con una persona.
2. `supabase/migrations/20261223_equipo_canales_tareas_documento.sql`: la migración. Se puede repetir.
3. `5_verificar_con_rollback.sql`: 76 pruebas (a)–(j). Todas deben decir `ok = true`; no deja nada.
4. Fusionar el PR: publica la web. La web anterior sigue funcionando con la base nueva; la nueva **no** funciona
   sin la migración, así que nunca al revés.
5. `3_carga_inicial.sql`: crea los canales de las tareas que ya existen. Se puede repetir sin duplicar.
6. `4_registro_en_el_cerebro.sql`: la nota de mejoras y el formato para las próximas. Se puede repetir.
