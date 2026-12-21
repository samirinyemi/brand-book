-- Applied to the brand-book Supabase project with the Supabase connector.
-- Saving goes through an upsert, and Postgres checks the insert rule on every
-- upsert, even when it only updates. A client this person already owns must
-- always save, whatever their plan, so the rule lets it through.
create or replace function private.owns_client(uid uuid, client_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.clients c
    where c.user_id = uid and c.id = client_id
  );
$$;

revoke all on function private.owns_client(uuid, uuid) from public;
grant execute on function private.owns_client(uuid, uuid) to authenticated;

drop policy "Designers add their own clients" on public.clients;
create policy "Designers add their own clients"
  on public.clients for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and (
      private.is_pro((select auth.uid()))
      or private.owns_client((select auth.uid()), id)
      or not private.has_other_client((select auth.uid()), id)
    )
  );
