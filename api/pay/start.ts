/**
 * POST /api/pay/start: the server starts a Pro payment. It records the payment
 * as this person's, asks Paystack for its checkout page, and sends back that
 * page's address. Paystack sends the designer back to /?pay=<reference>; if
 * they cancel, to the same address with &cancelled=1.
 */
import { randomUUID } from 'node:crypto';
import { appOrigin, CURRENCY, failure, json, paystack, PRO_PRICE_KOBO, serverDb, signedInUser } from '../_lib/pro.js';

export async function POST(request: Request): Promise<Response> {
  try {
    const db = serverDb();
    const user = await signedInUser(db, request);
    if (!user) return json({ error: 'Not signed in.' }, 401);
    if (!user.email) return json({ error: 'This account has no email.' }, 400);

    const { data: plan, error: planError } = await db.from('plans').select('pro_until').eq('user_id', user.id).maybeSingle();
    if (planError) throw planError;
    if (plan?.pro_until && new Date(plan.pro_until) > new Date()) return json({ error: 'Already on Pro.' }, 409);

    const reference = `bb_${randomUUID().replace(/-/g, '')}`;
    const { error: rowError } = await db.from('payments').insert({
      reference, user_id: user.id, amount_kobo: PRO_PRICE_KOBO, currency: CURRENCY,
    });
    if (rowError) throw rowError;

    const back = `${appOrigin(request)}/?pay=${reference}`;
    const { ok, body } = await paystack('/transaction/initialize', {
      method: 'POST',
      body: {
        email: user.email,
        amount: PRO_PRICE_KOBO,
        currency: CURRENCY,
        reference,
        callback_url: back,
        metadata: { user_id: user.id, plan: 'pro', cancel_action: `${back}&cancelled=1` },
      },
    });
    const url = body?.data?.authorization_url;
    if (!ok || typeof url !== 'string') {
      console.error('Paystack would not start the payment', body?.message);
      await db.from('payments').update({ status: 'failed' }).eq('reference', reference);
      return json({ error: 'The payment could not be started.' }, 502);
    }
    return json({ url });
  } catch (err) {
    return failure(err);
  }
}
