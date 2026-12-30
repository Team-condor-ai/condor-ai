-- Varios PC por persona: un token por equipo. Conectar un PC nuevo ya no desconecta los demás.
alter table public.cerebro_tokens drop constraint if exists cerebro_tokens_email_key;
alter table public.cerebro_tokens add column if not exists id uuid not null default gen_random_uuid();
alter table public.cerebro_tokens add column if not exists nombre text not null default 'Mi PC' check (length(nombre) between 1 and 40);
create unique index if not exists cerebro_tokens_id on public.cerebro_tokens (id);
create index if not exists cerebro_tokens_email on public.cerebro_tokens (email);
