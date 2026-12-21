/**
 * Paying for Pro. The browser only asks the server to start a payment and
 * follows the link it gets back to Paystack's own page. Whether a payment
 * worked is decided on the server, never here (CLAUDE.md, Payments).
 */
import type { SupabaseClient } from '@supabase/supabase-js';

export async function startPayment(db: SupabaseClient): Promise<string> {
  const { data } = await db.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error('Not signed in.');
  const res = await fetch('/api/pay/start', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ returnTo: window.location.pathname }),
  });
  const body = res.headers.get('content-type')?.includes('application/json') ? await res.json() : null;
  if (!res.ok || typeof body?.url !== 'string') throw new Error('The payment could not be started.');
  return body.url;
}
