-- Applied to the brand-book Supabase project with the Supabase connector.
-- Each designer's plan: Pro until a date, or free (no row, or a date in the past).
-- People can read their own row. Nobody writes it from the browser: only the
-- server, with the secret key, sets "Pro until" after a checked payment.
create table public.plans (
  user_id uuid primary key references auth.users (id) on delete cascade,
  pro_until timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.plans enable row level security;

create policy "Designers see their own plan"
  on public.plans for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- No insert, update or delete rules, and no rights to them either.
revoke insert, update, delete, truncate on public.plans from anon, authenticated;

-- Helpers for the client rules, kept out of the API's schema.
create schema if not exists private;
grant usage on schema private to authenticated;

create or replace function private.is_pro(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.plans p
    where p.user_id = uid and p.pro_until is not null and p.pro_until > now()
  );
$$;

create or replace function private.has_other_client(uid uuid, client_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.clients c
    where c.user_id = uid and c.id <> client_id
  );
$$;

revoke all on function private.is_pro(uuid) from public;
revoke all on function private.has_other_client(uuid, uuid) from public;
grant execute on function private.is_pro(uuid) to authenticated;
grant execute on function private.has_other_client(uuid, uuid) to authenticated;

-- Free keeps one client: adding a client needs Pro, or no other client.
drop policy "Designers add their own clients" on public.clients;
create policy "Designers add their own clients"
  on public.clients for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and (
      private.is_pro((select auth.uid()))
      or not private.has_other_client((select auth.uid()), id)
    )
  );
