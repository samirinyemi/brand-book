/*
 * /preview: the whole designer flow with a made-up client, no sign-in and no
 * saving. It exists only in `npm run dev` (App.tsx loads it behind
 * import.meta.env.DEV), so it never reaches the live app. Nothing here touches
 * Supabase or this browser's saved client.
 */
import { useState } from 'react';
import { createClient, type Client } from '../lib/client';
import { templates } from '../templates';
import { BrandBookScreen } from './BrandBook';
import { ChooseTemplateScreen } from './ChooseTemplate';
import { NewClientScreen } from './NewClient';
import { ProScreen, type PayStatus, type ProReason } from './Pro';
import { FREE, planFrom, type PlanInfo } from '../lib/plan';

/** A made-up bakery: a round badge with white details inside, and a wordmark. */
const SAMPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 160">
  <circle cx="80" cy="80" r="72" fill="#1F4D3A"/>
  <path d="M80 34c14 16 14 34 0 50c-14-16-14-34 0-50z" fill="#FFFFFF"/>
  <path d="M48 92h64v10H48zM56 110h48v10H56z" fill="#FFFFFF"/>
  <text x="176" y="76" font-family="Georgia, 'Times New Roman', serif" font-size="58" font-weight="700" fill="#1F4D3A">Marrow</text>
  <text x="176" y="138" font-family="Georgia, 'Times New Roman', serif" font-size="58" font-weight="700" fill="#E0A526">&amp; Finch</text>
</svg>`;

function sampleClient(): Client {
  const t = templates[templates.length - 1];
  return createClient('Marrow & Finch Bakery', {
    svg: SAMPLE_SVG, width: 430, height: 160, fileName: 'marrow-and-finch.svg', tone: 'dark',
  }, t.id, t.pairings[0].id);
}

type View = { name: 'book' } | { name: 'new'; draft?: Client } | { name: 'choose'; draft: Client } | { name: 'pro'; reason: ProReason };

/** Every state of Pro, to look at here. Nothing is paid: "Pay" only steps through them. */
const STATES: { id: string; label: string; status: PayStatus; pro?: boolean }[] = [
  { id: 'idle', label: 'Ready', status: 'idle' },
  { id: 'starting', label: 'Taking you to pay', status: 'starting' },
  { id: 'confirming', label: 'Confirming', status: 'confirming' },
  { id: 'declined', label: 'Declined', status: 'declined' },
  { id: 'failed', label: 'Didn’t open', status: 'failed' },
  { id: 'unsure', label: 'Not confirmed yet', status: 'unsure' },
  { id: 'done', label: 'You’re on Pro', status: 'idle', pro: true },
];
const PRO_A_YEAR = () => planFrom(new Date(Date.now() + 365 * 864e5).toISOString());

export default function Preview() {
  const [client, setClient] = useState<Client>(sampleClient);
  const [view, setView] = useState<View>({ name: 'book' });
  // ?plan=pro shows the book as a Pro designer sees it.
  const [plan, setPlan] = useState<PlanInfo>(() => (new URLSearchParams(location.search).get('plan') === 'pro' ? PRO_A_YEAR() : FREE));
  const [state, setState] = useState(STATES[0]);

  if (view.name === 'pro') {
    return (
      <>
        <ProScreen plan={state.pro ? PRO_A_YEAR() : plan} reason={view.reason} status={state.status} backLabel="Back to the brand book"
          onBack={() => setView({ name: 'book' })} onPay={() => setState(STATES[1])} onCheck={() => setState(STATES[2])} />
        <div className="pv-states" role="group" aria-label="Pro states (preview only)">
          {STATES.map((st) => (
            <button key={st.id} className={`btn btn-sm ${st.id === state.id ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setState(st)}>{st.label}</button>
          ))}
          <button className="btn btn-sm btn-quiet" onClick={() => { setPlan(plan.plan === 'pro' ? FREE : PRO_A_YEAR()); }}>
            Book on {plan.plan === 'pro' ? 'Pro' : 'free'}
          </button>
        </div>
      </>
    );
  }

  if (view.name === 'new') {
    return (
      <NewClientScreen current={client} draft={view.draft} onBack={() => setView({ name: 'book' })}
        onCreate={(c) => setView({ name: 'choose', draft: c })} />
    );
  }
  if (view.name === 'choose') {
    const { draft } = view;
    return (
      <ChooseTemplateScreen client={draft} onBack={() => setView({ name: 'new', draft })}
        onPick={(t) => { setClient({ ...draft, templateId: t.id, pairingId: t.pairings[0].id }); setView({ name: 'book' }); }} />
    );
  }
  return <BrandBookScreen client={client} onChange={setClient} onNewClient={() => setView({ name: 'new' })} plan={plan.plan}
    onPro={(reason) => { setState(STATES[0]); setView({ name: 'pro', reason }); }} />;
}
