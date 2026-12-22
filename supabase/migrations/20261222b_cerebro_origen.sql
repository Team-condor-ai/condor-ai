-- Autoría honesta (22-dic-2026): las 661 notas llegaron por la importación del vault del 20-dic, así que `creado_por`
-- dice «Alberto Huerta» aunque muchas las escribieron otras personas (el git del vault tenía una sola cuenta: no se puede recuperar).
-- `origen = 'importada'` lo deja explícito; las notas nuevas quedan con `origen null` y su autor real (lo pone el servidor).
--
-- Sin tocar triggers ni filas: agregar la columna CON default rellena las existentes al instante (solo metadatos en Postgres ≥ 11:
-- no reescribe la tabla, no sube versiones ni llena el historial), y después se quita el default para que las nuevas queden en null.
alter table public.cerebro_notas add column if not exists origen text default 'importada' check (origen in ('importada'));
alter table public.cerebro_notas alter column origen drop default;
