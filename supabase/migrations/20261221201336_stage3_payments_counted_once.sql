-- Applied to the brand-book Supabase project with the Supabase connector.
-- Every Pro payment the server starts, by its Paystack reference. Only the server
-- (the secret key) reads or writes this table: the browser has no rights to it.
create table public.payments (
  reference text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  amount_kobo integer not null check (amount_kobo > 0),
  currency text not null default 'NGN',
  status text not null default 'started' check (status in ('started', 'paid', 'failed')),
  paystack_id bigint,
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  -- Set once, when the payment gives Pro. A payment with this set never counts again.
  counted_at timestamptz
);

create index payments_user_id_idx on public.payments (user_id);

alter table public.payments enable row level security;
revoke all on public.payments from anon, authenticated;

-- Counts a checked payment once: marks it counted and moves "Pro until" a year on,
-- in one step. A payment already counted changes nothing and says so.
create or replace function public.count_pro_payment(p_reference text, p_paystack_id bigint, p_paid_at timestamptz)
returns table (counted boolean, pro_until timestamptz)
language plpgsql
set search_path = ''
as $$
declare
  v_user uuid;
  v_until timestamptz;
begin
  update public.payments
     set status = 'paid', paystack_id = p_paystack_id, paid_at = p_paid_at, counted_at = now()
   where reference = p_reference and counted_at is null
  returning user_id into v_user;

  if v_user is null then
    select pl.pro_until into v_until
      from public.payments pay join public.plans pl on pl.user_id = pay.user_id
     where pay.reference = p_reference;
    return query select false, v_until;
    return;
  end if;

  insert into public.plans as pl (user_id, pro_until, updated_at)
  values (v_user, now() + interval '1 year', now())
  on conflict (user_id) do update
    set pro_until = greatest(coalesce(pl.pro_until, now()), now()) + interval '1 year',
        updated_at = now()
  returning pl.pro_until into v_until;

  return query select true, v_until;
end;
$$;

revoke all on function public.count_pro_payment(text, bigint, timestamptz) from public, anon, authenticated;
grant execute on function public.count_pro_payment(text, bigint, timestamptz) to service_role;
