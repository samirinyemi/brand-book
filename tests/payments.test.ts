/**
 * Trying to cheat the payment functions in api/. Each test runs the real
 * handler code against a pretend Supabase and Paystack (tests/fake-world.ts)
 * and checks that the cheat gets nothing: no Pro, and nothing counted.
 *
 * Run: npm test
 */
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { POST as start } from '../api/pay/start.js';
import { POST as verify } from '../api/pay/verify.js';
import { POST as webhook } from '../api/paystack/webhook.js';
import { fakeWorld, PAYSTACK_KEY, PRICE, ref, request, sign } from './fake-world.js';

let world: ReturnType<typeof fakeWorld>;
beforeEach(() => {
  world = fakeWorld();
  world.install();
});

const chargeSuccess = (reference: string) => JSON.stringify({ event: 'charge.success', data: { reference } });

test('an honest payment works (so the cheats below fail for the right reason)', async () => {
  const ada = world.person('ada');
  world.payment(ref(1), 'ada');
  const res = await verify(request('/api/pay/verify', { token: ada, body: { reference: ref(1) } }));
  assert.equal(res.status, 200);
  assert.equal((await res.json()).status, 'paid');
  assert.ok(world.plans.get('ada'), 'Ada is on Pro');
});

// 1. Someone else's payment
test("someone else's payment: Bayo can't use Ada's paid payment to get Pro", async () => {
  world.person('ada');
  const bayo = world.person('bayo');
  world.payment(ref(2), 'ada'); // Ada paid; Bayo has her reference

  const res = await verify(request('/api/pay/verify', { token: bayo, body: { reference: ref(2) } }));
  assert.equal(res.status, 404);
  assert.equal(world.plans.get('bayo'), undefined, 'Bayo is not on Pro');
  assert.equal(world.asked('count').length, 0, 'nothing was counted');
  assert.equal(world.asked('paystack-verify').length, 0, 'Paystack was not even asked');
});

test("someone else's payment: a payment made for Ada can't be counted for Bayo's payment row", async () => {
  const bayo = world.person('bayo');
  // Bayo started a payment, but the money at Paystack was paid in Ada's name.
  world.payment(ref(3), 'bayo', { metadata: { user_id: 'ada' } });
  const res = await verify(request('/api/pay/verify', { token: bayo, body: { reference: ref(3) } }));
  assert.equal((await res.json()).status, 'unsure');
  assert.equal(world.plans.get('bayo'), undefined);
  assert.equal(world.asked('count').length, 0);
});

test('signed out: nobody can start or check a payment without signing in', async () => {
  world.payment(ref(4), 'ada');
  assert.equal((await start(request('/api/pay/start'))).status, 401);
  assert.equal((await verify(request('/api/pay/verify', { body: { reference: ref(4) } }))).status, 401);
  assert.equal((await verify(request('/api/pay/verify', { token: 'made-up-token', body: { reference: ref(4) } }))).status, 401);
  assert.equal(world.asked('count').length, 0);
});

// 2. Less than the full price
test('less than the full price: the browser cannot choose the amount', async () => {
  const ada = world.person('ada');
  const res = await start(request('/api/pay/start', { token: ada, body: { amount: 100, currency: 'USD' } }));
  assert.equal(res.status, 200);
  const [sent] = world.asked('paystack-start');
  assert.deepEqual([(sent.body as { amount: number }).amount, (sent.body as { currency: string }).currency], [PRICE, 'NGN']);
  const [row] = [...world.payments.values()];
  assert.equal(row.amount_kobo, PRICE);
});

test('less than the full price: a payment of ₦10,000 instead of ₦15,000 does not give Pro', async () => {
  const ada = world.person('ada');
  world.payment(ref(5), 'ada', { amount: 1_000_000 });
  const res = await verify(request('/api/pay/verify', { token: ada, body: { reference: ref(5) } }));
  assert.equal((await res.json()).status, 'unsure');
  assert.equal(world.plans.get('ada'), undefined);
  assert.equal(world.asked('count').length, 0);
});

test('less than the full price: 15,000 in another currency does not give Pro', async () => {
  const ada = world.person('ada');
  world.payment(ref(6), 'ada', { currency: 'GHS' });
  const res = await verify(request('/api/pay/verify', { token: ada, body: { reference: ref(6) } }));
  assert.equal((await res.json()).status, 'unsure');
  assert.equal(world.plans.get('ada'), undefined);
});

test('less than the full price: the webhook holds to the price too', async () => {
  world.person('ada');
  world.payment(ref(7), 'ada', { amount: 150 });
  const raw = chargeSuccess(ref(7));
  const res = await webhook(request('/api/paystack/webhook', { raw, headers: { 'x-paystack-signature': sign(raw, PAYSTACK_KEY) } }));
  assert.equal(res.status, 200);
  assert.equal(world.plans.get('ada'), undefined);
  assert.equal(world.asked('count').length, 0);
});

// 3. A webhook with no signature
test('webhook with no signature: refused before anything is read or counted', async () => {
  world.person('ada');
  world.payment(ref(8), 'ada');
  const res = await webhook(request('/api/paystack/webhook', { raw: chargeSuccess(ref(8)) }));
  assert.equal(res.status, 401);
  assert.equal(world.plans.get('ada'), undefined);
  assert.equal(world.asked('any').length, 0, 'not one request to the database or Paystack');
});

test('webhook with a made-up signature, or one signed with the wrong key: refused', async () => {
  world.payment(ref(9), 'ada');
  const raw = chargeSuccess(ref(9));
  for (const signature of ['abc123', sign(raw, 'sk_test_not_ours'), sign(chargeSuccess(ref(1)), PAYSTACK_KEY)]) {
    const res = await webhook(request('/api/paystack/webhook', { raw, headers: { 'x-paystack-signature': signature } }));
    assert.equal(res.status, 401);
  }
  assert.equal(world.asked('any').length, 0);
});

test('webhook: with PAYSTACK_WEBHOOK_SECRET set, only Paystack-Signature with that secret is accepted', async () => {
  process.env.PAYSTACK_WEBHOOK_SECRET = 'whsec_for_tests';
  world.payment(ref(10), 'ada');
  const raw = chargeSuccess(ref(10));
  const old = await webhook(request('/api/paystack/webhook', { raw, headers: { 'x-paystack-signature': sign(raw, PAYSTACK_KEY) } }));
  assert.equal(old.status, 401, 'the other header no longer counts');
  const right = await webhook(request('/api/paystack/webhook', { raw, headers: { 'paystack-signature': sign(raw, 'whsec_for_tests') } }));
  assert.equal(right.status, 200);
  assert.ok(world.plans.get('ada'));
});

// 4. The same payment twice
test('the same payment twice: coming back twice and the webhook give one year, not three', async () => {
  const ada = world.person('ada');
  world.payment(ref(11), 'ada');
  const body = { reference: ref(11) };

  await verify(request('/api/pay/verify', { token: ada, body }));
  const once = world.plans.get('ada');
  assert.ok(once);

  await verify(request('/api/pay/verify', { token: ada, body }));
  const raw = chargeSuccess(ref(11));
  await webhook(request('/api/paystack/webhook', { raw, headers: { 'x-paystack-signature': sign(raw, PAYSTACK_KEY) } }));

  assert.equal(world.plans.get('ada'), once, '"Pro until" did not move again');
  const days = (Date.parse(once!) - Date.now()) / 864e5;
  assert.ok(days > 364 && days < 366, 'one year');
});

test('the same payment twice: a cancelled-looking return cannot undo or redo a payment that counted', async () => {
  const ada = world.person('ada');
  world.payment(ref(12), 'ada');
  await verify(request('/api/pay/verify', { token: ada, body: { reference: ref(12) } }));
  const once = world.plans.get('ada');
  const again = await verify(request('/api/pay/verify', { token: ada, body: { reference: ref(12), cancelled: true } }));
  assert.equal((await again.json()).status, 'paid');
  assert.equal(world.plans.get('ada'), once);
});
