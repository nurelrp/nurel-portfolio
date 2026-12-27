-- Messages from the portfolio contact form. Only the site's server can reach this table.
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('Сайт', 'Приложение', 'Игра', 'Другое')),
  name text not null check (char_length(name) between 2 and 80),
  contact text not null check (char_length(contact) between 3 and 120),
  text text not null check (char_length(text) between 10 and 2000)
);

create index messages_created_at_idx on public.messages (created_at desc);

-- No policies on purpose: browsers get nothing, the server uses the secret key.
alter table public.messages enable row level security;
revoke all on public.messages from anon, authenticated, service_role;
grant select, insert on public.messages to service_role;
