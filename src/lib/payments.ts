/**
 * Paying for Pro. The browser only asks the server to start a payment, follows
 * the link it gets back to Paystack's own page, and on return asks the server
 * how it went. Whether a payment worked is decided on the server, never here
 * (CLAUDE.md, Payments).
 */
import type { SupabaseClient } from '@supabase/supabase-js';

async function call(db: SupabaseClient, path: string, body: unknown) {
  const { data } = await db.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error('Not signed in.');
  const res = await fetch(path, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = res.headers.get('content-type')?.includes('application/json') ? await res.json() : null;
  return { ok: res.ok, json };
}

export async function startPayment(db: SupabaseClient): Promise<string> {
  const { ok, json } = await call(db, '/api/pay/start', {});
  if (!ok || typeof json?.url !== 'string') throw new Error('The payment could not be started.');
  return json.url;
}

/** What the server found when it asked Paystack. */
export type PayCheck = 'paid' | 'declined' | 'pending' | 'unsure';

/** cancelled: they came back by cancelling on Paystack's page. */
export async function verifyPayment(db: SupabaseClient, reference: string, cancelled = false): Promise<PayCheck> {
  const { ok, json } = await call(db, '/api/pay/verify', { reference, cancelled });
  const status = json?.status;
  if (ok && (status === 'paid' || status === 'declined' || status === 'pending' || status === 'unsure')) return status;
  return 'unsure';
}

/**
 * Where the designer was when they clicked Pay, kept in this tab while they are
 * on Paystack's page, so they come back to the same place.
 */
const RETURN = 'brandbook.pay.return';
export function rememberReturn(place: unknown) {
  sessionStorage.setItem(RETURN, JSON.stringify(place));
}
export function takeReturn<T>(): T | null {
  const raw = sessionStorage.getItem(RETURN);
  sessionStorage.removeItem(RETURN);
  try { return raw ? (JSON.parse(raw) as T) : null; } catch { return null; }
}

/**
 * The payment Paystack's return put in the address, if any, taken out of the
 * address. cancelled: they came back by cancelling.
 */
export function takeReturnReference(): { reference: string; cancelled: boolean } | null {
  const url = new URL(window.location.href);
  const reference = url.searchParams.get('pay') ?? url.searchParams.get('reference');
  if (!reference) return null;
  const cancelled = url.searchParams.get('cancelled') === '1';
  for (const key of ['pay', 'reference', 'trxref', 'cancelled']) url.searchParams.delete(key);
  window.history.replaceState(null, '', url.pathname + url.search + url.hash);
  return { reference, cancelled };
}
