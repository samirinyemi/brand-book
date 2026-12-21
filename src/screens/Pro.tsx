/*
 * Pro: what Pro gives, the price in naira, and "Pay". The states come from
 * docs/04-flows-and-screens.md. The page never decides a payment worked: it
 * shows "You're on Pro" only when the plan read from the database says so.
 */
import { ArrowLeft, Check, FileCheck2, LoaderCircle, Shapes, Users } from 'lucide-react';
import { longDate, naira, PRO_PRICE_NAIRA, type PlanInfo } from '../lib/plan';

/** What sent the designer here, so the first line answers why. */
export type ProReason = 'client' | 'clean' | 'figma' | 'plan';

/**
 * idle: ready to pay. starting: on the way to Paystack. confirming: back from
 * Paystack, waiting for the server's check. declined: Paystack said no.
 * failed: the payment couldn't be started at all. unsure: back from Paystack,
 * but the server couldn't confirm it yet (the "paid, but still free" case).
 */
export type PayStatus = 'idle' | 'starting' | 'confirming' | 'declined' | 'failed' | 'unsure';

const WHY: Record<ProReason, string> = {
  client: 'Free keeps one client. Pro gives you as many as you need.',
  clean: 'Pro downloads are clean, with no “Made with Brand Book”.',
  figma: 'The Figma download comes with Pro.',
  plan: 'Everything a client job needs, for a year.',
};

const GIVES = [
  { Icon: FileCheck2, title: 'Clean downloads', text: 'PDF and PNG pages with no “Made with Brand Book”.' },
  { Icon: Shapes, title: 'The Figma download', text: 'The logo’s versions and colours as SVG files that open in Figma.' },
  { Icon: Users, title: 'Every client', text: 'As many clients as you need. Free keeps one.' },
];

export function ProScreen({ plan, reason, status, backLabel, onPay, onCheck, onBack }: {
  plan: PlanInfo;
  reason: ProReason;
  status: PayStatus;
  /** Where "Back" goes, in words: "Back to clients", "Back to the brand book". */
  backLabel: string;
  onPay: () => void;
  /** Ask the server again about the payment just made. */
  onCheck?: () => void;
  onBack: () => void;
}) {
  const onPro = plan.plan === 'pro';
  const busy = status === 'starting' || status === 'confirming';

  return (
    <div className="nc">
      <div className="nc-card pro-card">
        <button className="btn btn-quiet btn-sm nc-back" onClick={onBack} disabled={busy}>
          <ArrowLeft size={16} strokeWidth={1.75} aria-hidden />{backLabel}
        </button>

        <div className="nc-head">
          <span className="t-label t-muted">Pro</span>
          <h1 className="t-title" role={onPro ? 'status' : undefined}>{onPro ? 'You’re on Pro.' : 'Clean files, Figma files and every client.'}</h1>
          <p className="t-small t-muted" style={{ margin: 0 }}>
            {onPro && plan.proUntil ? `Pro runs until ${longDate(plan.proUntil)}.` : WHY[reason]}
          </p>
        </div>

        <ul className="pro-gives">
          {GIVES.map(({ Icon, title, text }) => (
            <li key={title}>
              <span className="pro-gives-icon"><Icon size={18} strokeWidth={1.75} aria-hidden /></span>
              <span className="pro-gives-text"><strong>{title}</strong><span className="t-small t-muted">{text}</span></span>
              {onPro && <Check size={18} strokeWidth={1.75} className="pro-gives-on" aria-label="On" />}
            </li>
          ))}
        </ul>

        {onPro ? (
          <button className="btn btn-primary pro-pay" onClick={onBack}>{backLabel}</button>
        ) : (
          <>
            <div className="pro-price">
              <span className="t-display">{naira(PRO_PRICE_NAIRA)}</span>
              <span className="t-small t-muted">Paid once, for one year. It doesn’t renew by itself.</span>
            </div>

            {status === 'declined' && <p className="pro-error t-small" role="alert">Payment didn’t go through. You weren’t charged.</p>}
            {status === 'failed' && <p className="pro-error t-small" role="alert">The payment page didn’t open. You weren’t charged. Try again.</p>}

            {status === 'unsure' && (
              <p className="pro-error t-small" role="status">
                We couldn’t confirm your payment yet. If you paid, Pro shows here within a few minutes. Don’t pay again.
              </p>
            )}

            {status === 'unsure' && onCheck ? (
              <button className="btn btn-primary pro-pay" onClick={onCheck}>Check again</button>
            ) : status === 'confirming' ? (
              <p className="pro-wait t-body" role="status">
                <LoaderCircle size={18} strokeWidth={1.75} className="spin" aria-hidden />Confirming your payment…
              </p>
            ) : (
              <button className="btn btn-pro pro-pay" onClick={onPay} disabled={busy} aria-live="polite">
                {status === 'starting'
                  ? <><LoaderCircle size={18} strokeWidth={1.75} className="spin" aria-hidden />Taking you to pay…</>
                  : <>{status === 'declined' || status === 'failed' ? 'Try again' : `Pay ${naira(PRO_PRICE_NAIRA)}`}</>}
              </button>
            )}

            <p className="t-small t-muted" style={{ margin: 0 }}>
              You pay on Paystack’s own page, in naira. Brand Book never sees your card.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
