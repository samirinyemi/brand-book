-- The same payment twice, on the real database. Run with the Supabase connector
-- (the browser can't call this function at all). It counts one made-up payment
-- for the test account twice, then undoes everything: the last line raises an
-- error on purpose, which rolls the whole block back, and its message is the result.
do $$
declare
  tester uuid := (select id from auth.users where email = 'tester@example.com');
  first record;
  second record;
begin
  insert into public.payments (reference, user_id, amount_kobo, currency)
  values ('bb_test_count_once', tester, 1500000, 'NGN');

  select * into first from public.count_pro_payment('bb_test_count_once', 1, now());
  select * into second from public.count_pro_payment('bb_test_count_once', 1, now());

  if first.counted and not second.counted and second.pro_until = first.pro_until
     and first.pro_until between now() + interval '364 days' and now() + interval '366 days' then
    raise exception 'PASS (rolled back): first counted, second did not; Pro until % both times', first.pro_until;
  else
    raise exception 'FAIL (rolled back): first %/%, second %/%', first.counted, first.pro_until, second.counted, second.pro_until;
  end if;
end $$;
