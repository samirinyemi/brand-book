/**
 * POST /api/paystack/webhook: Paystack tells the server about a payment. The
 * signature is checked first: Paystack-Signature with PAYSTACK_WEBHOOK_SECRET
 * if that is set, else x-paystack-signature with the Paystack secret key.
 * Then the same check as coming back from Paystack, and the same payment never
 * counts twice.
 */
import { checkPayment, failure, json, serverDb, signatureMatches } from '../_lib/pro.js';

export async function POST(request: Request): Promise<Response> {
  const raw = await request.text();
  const webhookSecret = process.env.PAYSTACK_WEBHOOK_SECRET;
  const signature = webhookSecret ? request.headers.get('paystack-signature') : request.headers.get('x-paystack-signature');
  const key = webhookSecret || process.env.PAYSTACK_SECRET_KEY;
  if (!key) return failure(new Error('PAYSTACK_SECRET_KEY is not set'));
  if (!signature || !signatureMatches(raw, signature, key)) return json({ error: 'Bad signature.' }, 401);

  let event: { event?: string; data?: { reference?: unknown } };
  try {
    event = JSON.parse(raw);
  } catch {
    return json({ error: 'Not JSON.' }, 400);
  }
  if (event.event !== 'charge.success' || typeof event.data?.reference !== 'string') return json({ ok: true });

  try {
    const outcome = await checkPayment(serverDb(), event.data.reference);
    // A payment Brand Book didn't start is not ours: say OK so Paystack stops sending it.
    return json({ ok: true, status: outcome?.status ?? 'not ours' });
  } catch (err) {
    return failure(err); // an error makes Paystack send it again later
  }
}
