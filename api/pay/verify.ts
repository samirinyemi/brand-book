/**
 * POST /api/pay/verify { reference }: when the designer comes back from
 * Paystack, the server asks Paystack how it went. Only a payment that was
 * paid, in naira, for the full price, by this person, counts, and only once.
 *
 * { cancelled: true } means they came back by cancelling on Paystack's page.
 * Paystack still calls such a payment unfinished for a while, so then it is
 * reported as declined. A payment Paystack says was paid always counts.
 */
import { checkPayment, failure, json, serverDb, signedInUser } from '../_lib/pro.js';

export async function POST(request: Request): Promise<Response> {
  try {
    const db = serverDb();
    const user = await signedInUser(db, request);
    if (!user) return json({ error: 'Not signed in.' }, 401);
    const body = await request.json().catch(() => null);
    const reference = typeof body?.reference === 'string' ? body.reference : '';
    if (!/^bb_[0-9a-f]{32}$/.test(reference)) return json({ error: 'No such payment.' }, 404);

    const outcome = await checkPayment(db, reference, user.id);
    if (!outcome) return json({ error: 'No such payment.' }, 404);
    if (body?.cancelled === true && outcome.status === 'pending') return json({ status: 'declined' });
    return json(outcome);
  } catch (err) {
    return failure(err);
  }
}
