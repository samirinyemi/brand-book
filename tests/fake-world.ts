/**
 * A pretend Supabase and Paystack for the payment tests. The real code in api/
 * runs unchanged: only the network is replaced, so every request it makes to
 * the database or to Paystack is answered here and written down.
 *
 * count_pro_payment here does what the real database function does (counts a
 * payment once); tests/count-once.sql checks the real one.
 */
import { createHmac } from 'node:crypto';

export const PRICE = 1_500_000;
export const PAYSTACK_KEY = 'sk_test_fake_for_tests';
const DB = 'https://db.test';

type Payment = { reference: string; user_id: string; amount_kobo: number; currency: string; status: string; counted_at: string | null };
type Txn = { id: number; reference: string; status: string; amount: number; currency: string; paid_at: string; metadata: unknown };
type Call = { host: string; path: string; method: string; body: unknown };

export function fakeWorld() {
  const users = new Map<string, { id: string; email: string }>(); // sign-in token -> person
  const payments = new Map<string, Payment>();
  const plans = new Map<string, string>(); // user id -> pro_until
  const paystack = new Map<string, Txn>(); // what Paystack says about each reference
  const calls: Call[] = [];

  const json = (body: unknown, status = 200) =>
    new Response(body === undefined ? null : JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
  const eq = (v: string | null) => (v ?? '').replace(/^eq\./, '');

  async function fetch(input: string | URL | Request, init?: RequestInit): Promise<Response> {
    const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url);
    const method = (init?.method ?? 'GET').toUpperCase();
    const headers = new Headers(init?.headers);
    const body = typeof init?.body === 'string' && init.body ? JSON.parse(init.body) : undefined;
    calls.push({ host: url.host, path: url.pathname, method, body });

    if (url.origin === DB) {
      if (url.pathname === '/auth/v1/user') {
        const user = users.get((headers.get('authorization') ?? '').replace(/^Bearer /, ''));
        return user ? json({ id: user.id, email: user.email, aud: 'authenticated', role: 'authenticated' }) : json({ msg: 'invalid JWT' }, 401);
      }
      const one = (headers.get('accept') ?? '').includes('vnd.pgrst.object');
      const answer = (rows: unknown[]) => (one ? (rows.length === 1 ? json(rows[0]) : json({ message: 'no rows' }, 406)) : json(rows));
      if (url.pathname === '/rest/v1/payments') {
        const ref = eq(url.searchParams.get('reference'));
        if (method === 'GET') return answer(payments.has(ref) ? [payments.get(ref)] : []);
        if (method === 'POST') {
          payments.set(body.reference, { status: 'started', counted_at: null, currency: 'NGN', ...body });
          return json(undefined, 201);
        }
        if (method === 'PATCH') {
          const row = payments.get(ref);
          if (row && (url.searchParams.get('counted_at') !== 'is.null' || row.counted_at === null)) Object.assign(row, body);
          return json(undefined, 204);
        }
      }
      if (url.pathname === '/rest/v1/plans' && method === 'GET') {
        const id = eq(url.searchParams.get('user_id'));
        return answer(plans.has(id) ? [{ pro_until: plans.get(id) }] : []);
      }
      if (url.pathname === '/rest/v1/rpc/count_pro_payment' && method === 'POST') {
        const row = payments.get(body.p_reference);
        if (!row || row.counted_at) return json([{ counted: false, pro_until: row ? plans.get(row.user_id) ?? null : null }]);
        row.counted_at = new Date().toISOString();
        row.status = 'paid';
        const from = Math.max(Date.now(), Date.parse(plans.get(row.user_id) ?? '') || 0);
        plans.set(row.user_id, new Date(from + 365 * 864e5).toISOString());
        return json([{ counted: true, pro_until: plans.get(row.user_id) }]);
      }
    }

    if (url.host === 'api.paystack.co') {
      if (headers.get('authorization') !== `Bearer ${PAYSTACK_KEY}`) return json({ status: false, message: 'Invalid key' }, 401);
      if (url.pathname === '/transaction/initialize') {
        return json({ status: true, data: { authorization_url: 'https://checkout.paystack.com/fake', reference: body.reference } });
      }
      const ref = decodeURIComponent(url.pathname.replace('/transaction/verify/', ''));
      const txn = paystack.get(ref);
      return txn ? json({ status: true, data: txn }) : json({ status: false, message: 'Transaction reference not found' }, 400);
    }
    throw new Error(`The code asked for something the tests don't expect: ${method} ${url}`);
  }

  return {
    users, payments, plans, paystack, calls,
    install() {
      process.env.SUPABASE_URL = DB;
      process.env.SUPABASE_SECRET_KEY = 'sb_secret_fake_for_tests';
      process.env.PAYSTACK_SECRET_KEY = PAYSTACK_KEY;
      delete process.env.PAYSTACK_WEBHOOK_SECRET;
      globalThis.fetch = fetch as typeof globalThis.fetch;
    },
    /** A person who can sign in; returns their sign-in token. */
    person(id: string) {
      const token = `token-${id}`;
      users.set(token, { id, email: `${id}@example.com` });
      return token;
    },
    /** A payment the server started for someone, and what Paystack says about it. */
    payment(reference: string, userId: string, paystackSays: Partial<Txn> = {}) {
      payments.set(reference, { reference, user_id: userId, amount_kobo: PRICE, currency: 'NGN', status: 'started', counted_at: null });
      paystack.set(reference, {
        id: 1000 + paystack.size, reference, status: 'success', amount: PRICE, currency: 'NGN',
        paid_at: new Date().toISOString(), metadata: { user_id: userId, plan: 'pro' }, ...paystackSays,
      });
    },
    /** Requests the code made to Paystack, or to count a payment. */
    asked: (what: 'paystack-verify' | 'paystack-start' | 'count' | 'any') =>
      calls.filter((c) =>
        what === 'any' ? true
        : what === 'count' ? c.path === '/rest/v1/rpc/count_pro_payment'
        : what === 'paystack-start' ? c.path === '/transaction/initialize'
        : c.path.startsWith('/transaction/verify/')),
  };
}

export function request(path: string, opts: { token?: string; body?: unknown; raw?: string; headers?: Record<string, string> } = {}) {
  const headers: Record<string, string> = { 'content-type': 'application/json', ...opts.headers };
  if (opts.token) headers.authorization = `Bearer ${opts.token}`;
  return new Request(`https://staging.brandbookdemo.site${path}`, {
    method: 'POST', headers, body: opts.raw ?? JSON.stringify(opts.body ?? {}),
  });
}

export const sign = (raw: string, key: string) => createHmac('sha512', key).update(raw).digest('hex');
export const ref = (n: number) => `bb_${String(n).padStart(32, '0')}`;
