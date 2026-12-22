# Canales por tarea, documento vivo, reacciones y archivado · orden de salida

Todo se pega en el SQL Editor de Supabase.

## Entrega 1 · canales y documento (aplicada el 22-dic-2026)

1. `1_vista_previa.sql`: solo lee. Muestra qué canales se crearían y qué nombres no calzan con una persona.
2. `supabase/migrations/20261223_equipo_canales_tareas_documento.sql`: la migración. No volver a correrla una vez
   aplicada la de la entrega 2: devolvería funciones a su versión anterior.
3. `3_carga_inicial.sql` y `4_registro_en_el_cerebro.sql`: se pueden repetir sin duplicar.

## Entrega 2 · emojis, reacciones y archivado

1. `supabase/migrations/20261224_equipo_reacciones_archivado.sql`: la migración. Se puede repetir.
2. `5_verificar_con_rollback.sql`: 155 pruebas (a)–(n). Todas deben decir `ok = true`; no deja nada. Requiere las dos
   migraciones.
3. Fusionar el PR: publica la web. La web anterior sigue funcionando con la base nueva; la nueva **no** reacciona ni
   archiva sin la migración, así que nunca al revés.
