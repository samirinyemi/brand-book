/**
 * A designer's plan: free, or Pro until a date.
 *
 * The plan lives only in the database (public.plans). The browser can read its
 * own row and never write it: only the server sets "Pro until", after it has
 * checked a payment with Paystack. Nothing about the plan is kept in the
 * browser, so changing it there is undone by the next reload.
 */
import type { SupabaseClient } from '@supabase/supabase-js';

export type Plan = 'free' | 'pro';

/** Pro: ₦15,000, paid once, for one year. Paystack counts in kobo, 100 to a naira. */
export const PRO_PRICE_NAIRA = 15_000;
export const PRO_PRICE_KOBO = PRO_PRICE_NAIRA * 100;

export interface PlanInfo {
  plan: Plan;
  /** When Pro ends; null on free. */
  proUntil: Date | null;
}

export const FREE: PlanInfo = { plan: 'free', proUntil: null };

export function planFrom(proUntil: string | null | undefined, now = new Date()): PlanInfo {
  const until = proUntil ? new Date(proUntil) : null;
  return until && until > now ? { plan: 'pro', proUntil: until } : FREE;
}

export async function loadPlan(db: SupabaseClient, userId: string): Promise<PlanInfo> {
  const { data, error } = await db.from('plans').select('pro_until').eq('user_id', userId).maybeSingle();
  if (error) throw error;
  return planFrom(data?.pro_until as string | null | undefined);
}

export const naira = (n: number) => `₦${n.toLocaleString('en-NG')}`;

export function longDate(d: Date): string {
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}
