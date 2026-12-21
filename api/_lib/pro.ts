/**
 * The server side of paying for Pro (CLAUDE.md, Payments). The browser never
 * decides a payment worked: these functions start every payment, check it with
 * Paystack, and only then set "Pro until", once per payment.
 *
 * Folders starting with "_" are not routes on Vercel, so this file is shared code only.
 */
import { createHmac, timingSafeEqual } from 'node:crypto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/** ₦15,000, in kobo (naira × 100). The same price as src/lib/plan.ts. */
export const PRO_PRICE_KOBO = 1_500_000;
export const CURRENCY = 'NGN';
const PAYSTACK = 'https://api.paystack.co';

/** A key the server needs is not set in Vercel. */
export class NotSetUp extends Error {}

function env(...names: string[]): string {
  for (const name of names) {
    const value = process.env[name];
    if (value) return value;
  }
  throw new NotSetUp(`${names[0]} is not set`);
}

/** Supabase with the secret key: only ever on the server. */
export function serverDb(): SupabaseClient {
  return createClient(env('SUPABASE_URL', 'VITE_SUPABASE_URL'), env('SUPABASE_SECRET_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function json(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: { 'cache-control': 'no-store' } });
}

/** Who is asking, from the browser's sign-in token. Null when nobody is signed in. */
export async function signedInUser(db: SupabaseClient, request: Request) {
  const header = request.headers.get('authorization') ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return null;
  const { data, error } = await db.auth.getUser(token);
  if (error || !data.user) return null;
  return { id: data.user.id, email: data.user.email ?? null };
}

/** The address the app is on (staging or production), to come back to after paying. */
export function appOrigin(request: Request): string {
  const url = new URL(request.url);
  const host = request.headers.get('x-forwarded-host') ?? url.host;
  const proto = request.headers.get('x-forwarded-proto') ?? (url.hostname === 'localhost' ? 'http' : 'https');
  return `${proto}://${host}`;
}

export async function paystack(path: string, init?: { method: 'POST'; body: unknown }) {
  const res = await fetch(PAYSTACK + path, {
    method: init?.method ?? 'GET',
    headers: { Authorization: `Bearer ${env('PAYSTACK_SECRET_KEY')}`, 'Content-Type': 'application/json' },
    body: init ? JSON.stringify(init.body) : undefined,
  });
  const body = await res.json().catch(() => null);
  return { ok: res.ok && body?.status === true, body };
}

/** The webhook's signature: an HMAC-SHA512 of the raw body. */
export function signatureMatches(rawBody: string, signature: string, key: string): boolean {
  const expected = createHmac('sha512', key).update(rawBody).digest('hex');
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(signature.trim().toLowerCase(), 'utf8');
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * paid: checked and counted (or counted before). declined: Paystack says it
 * failed or was cancelled. pending: not finished yet. unsure: Paystack couldn't
 * be asked, or it was paid but not for Pro's full price in naira by this person.
 */
export type Outcome =
  | { status: 'paid'; proUntil: string | null }
  | { status: 'declined' }
  | { status: 'pending' }
  | { status: 'unsure' };

function metadataUser(metadata: unknown): string | null {
  let m = metadata;
  if (typeof m === 'string') {
    try { m = JSON.parse(m); } catch { return null; }
  }
  const id = (m as { user_id?: unknown } | null)?.user_id;
  return typeof id === 'string' ? id : null;
}

/**
 * The one check, used when the designer comes back and by the webhook. With a
 * userId, the payment must be that person's. Null: no such payment (for them).
 */
export async function checkPayment(db: SupabaseClient, reference: string, userId?: string): Promise<Outcome | null> {
  const { data: row, error } = await db
    .from('payments')
    .select('reference, user_id, amount_kobo, currency')
    .eq('reference', reference)
    .maybeSingle();
  if (error) throw error;
  if (!row || (userId && row.user_id !== userId)) return null;

  const { ok, body } = await paystack(`/transaction/verify/${encodeURIComponent(reference)}`);
  if (!ok || !body?.data) return { status: 'unsure' };
  const t = body.data;

  if (t.status === 'success') {
    const right =
      t.reference === reference &&
      t.currency === CURRENCY && row.currency === CURRENCY &&
      t.amount === PRO_PRICE_KOBO && row.amount_kobo === PRO_PRICE_KOBO &&
      metadataUser(t.metadata) === row.user_id;
    if (!right) {
      console.error('Payment paid but not for Pro by this person; not counted', { reference, amount: t.amount, currency: t.currency });
      return { status: 'unsure' };
    }
    const { data, error: countError } = await db.rpc('count_pro_payment', {
      p_reference: reference,
      p_paystack_id: typeof t.id === 'number' ? t.id : null,
      p_paid_at: t.paid_at ?? t.paidAt ?? new Date().toISOString(),
    });
    if (countError) throw countError;
    const result = Array.isArray(data) ? data[0] : data;
    return { status: 'paid', proUntil: result?.pro_until ?? null };
  }

  if (t.status === 'failed' || t.status === 'abandoned' || t.status === 'reversed') {
    await db.from('payments').update({ status: 'failed' }).eq('reference', reference).is('counted_at', null);
    return { status: 'declined' };
  }
  return { status: 'pending' };
}

/** A safe answer for anything unexpected: the browser shows "didn't open" or keeps checking. */
export function failure(err: unknown): Response {
  if (err instanceof NotSetUp) {
    console.error('Payments are not set up:', err.message);
    return json({ error: 'Payments are not set up yet.' }, 503);
  }
  console.error(err);
  return json({ error: 'Something went wrong.' }, 500);
}
