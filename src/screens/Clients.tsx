import { LogOut, Plus, RotateCw } from 'lucide-react';
import type { PlanInfo } from '../lib/plan';
import { LogoMark } from '../components/book';
import type { ClientCard } from '../lib/cloud';

export type ClientsState =
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'ready'; clients: ClientCard[] };

function changed(iso: string): string {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return 'Changed just now';
  if (mins < 60) return `Changed ${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `Changed ${hours} hour${hours === 1 ? '' : 's'} ago`;
  return `Changed ${new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}`;
}

export function ClientsScreen({ email, plan, state, onOpen, onNew, onPlan, onRetry, onLogOut }: {
  email: string;
  plan: PlanInfo;
  /** Opens Pro from the Free or Pro badge. */
  onPlan: () => void;
  state: ClientsState;
  onOpen: (id: string) => void;
  onNew: () => void;
  onRetry: () => void;
  onLogOut: () => void;
}) {
  return (
    <div className="cl">
      <header className="cl-top">
        <span className="t-label">Brand Book</span>
        <div className="cl-account">
          <button className={`cl-plan t-label${plan.plan === 'pro' ? ' is-pro' : ''}`} onClick={onPlan}
            title={plan.plan === 'pro' ? 'Your Pro plan' : 'See what Pro gives'}>
            {plan.plan === 'pro' ? 'Pro' : 'Free'}
          </button>
          <span className="t-small t-muted cl-email" title={email}>{email}</span>
          <button className="btn btn-quiet btn-sm" onClick={onLogOut}>
            <LogOut size={16} strokeWidth={1.75} aria-hidden /> Log out
          </button>
        </div>
      </header>

      <main className="cl-main">
        <div className="cl-head">
          <h1 className="t-title">Clients</h1>
          <button className="btn btn-primary" onClick={onNew}>
            <Plus size={18} strokeWidth={1.75} aria-hidden /> New client
          </button>
        </div>

        {state.kind === 'loading' && (
          <ul className="cl-grid" aria-busy="true" aria-label="Loading your clients">
            {[0, 1, 2].map((i) => <li key={i} className="cl-card is-ghost" aria-hidden />)}
          </ul>
        )}

        {state.kind === 'error' && (
          <div className="cl-empty" role="alert">
            <p className="t-body">Couldn’t load your clients. Try again.</p>
            <button className="btn btn-secondary" onClick={onRetry}><RotateCw size={16} strokeWidth={1.75} aria-hidden /> Try again</button>
          </div>
        )}

        {state.kind === 'ready' && state.clients.length === 0 && (
          <div className="cl-empty">
            <p className="t-heading">No clients yet. Make your first brand book.</p>
            <button className="btn btn-primary" onClick={onNew}><Plus size={18} strokeWidth={1.75} aria-hidden /> New client</button>
          </div>
        )}

        {state.kind === 'ready' && state.clients.length > 0 && (
          <ul className="cl-grid">
            {state.clients.map((c) => (
              <li key={c.id}>
                <button className="cl-card" onClick={() => onOpen(c.id)}>
                  <span className={`cl-logo${c.logo?.tone === 'light' ? ' is-dark' : ''}`}>
                    {c.logo && <LogoMark logo={c.logo} height={72} style={{ maxWidth: '80%', objectFit: 'contain' }} />}
                  </span>
                  <span className="cl-name t-heading">{c.name}</span>
                  <span className="t-small t-muted">{changed(c.updatedAt)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
