-- Tabla de mensajes del chat de la página.
-- Pégalo completo en Supabase > SQL Editor > New query y ejecútalo una sola vez.

create table if not exists public.mensajes_contacto (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  nombre       text not null check (char_length(nombre) between 1 and 120),
  necesidad    text not null check (char_length(necesidad) between 1 and 500),
  contacto     text not null check (char_length(contacto) between 3 and 160),
  detalle      text check (char_length(detalle) <= 2000),
  conversacion jsonb not null default '[]'::jsonb check (pg_column_size(conversacion) < 20000),
  pagina       text check (char_length(pagina) <= 300),
  -- etapa del pipeline comercial; la cambias tú desde el Table Editor
  estado       text not null default 'nuevo'
               check (estado in ('nuevo','en_conversacion','calificado','diagnostico','propuesta','cliente','perdido','seguimiento')),
  notas        text
);

create index if not exists mensajes_contacto_created_at_idx on public.mensajes_contacto (created_at desc);

-- Seguridad: los visitantes solo pueden ENVIAR. Nadie puede leer, cambiar ni borrar desde la página.
alter table public.mensajes_contacto enable row level security;

drop policy if exists "visitantes envian mensajes" on public.mensajes_contacto;
create policy "visitantes envian mensajes"
  on public.mensajes_contacto
  for insert
  to anon
  with check (estado = 'nuevo' and notas is null);

revoke select, update, delete on public.mensajes_contacto from anon;
