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

/** A made-up bakery: a round badge with white details inside, and a wordmark. */
const SAMPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 160">
  <circle cx="80" cy="80" r="72" fill="#1F4D3A"/>
  <path d="M80 34c14 16 14 34 0 50c-14-16-14-34 0-50z" fill="#FFFFFF"/>
  <path d="M48 92h64v10H48zM56 110h48v10H56z" fill="#FFFFFF"/>
  <path d="M188 44h30c22 0 34 10 34 26s-12 26-34 26h-12v20h-18zm18 16v20h11c9 0 15-4 15-10s-6-10-15-10z" fill="#1F4D3A"/>
  <path d="M262 44h18v72h-18zM296 44h52v16h-34v12h30v15h-30v29h-18z" fill="#1F4D3A"/>
  <path d="M362 44h18l30 42V44h18v72h-18l-30-42v42h-18z" fill="#E0A526"/>
  <path d="M444 44h18v28h32V44h18v72h-18V88h-32v28h-18z" fill="#E0A526"/>
</svg>`;

function sampleClient(): Client {
  const t = templates[templates.length - 1];
  return createClient('Marrow & Finch Bakery', {
    svg: SAMPLE_SVG, width: 560, height: 160, fileName: 'marrow-and-finch.svg', tone: 'dark',
  }, t.id, t.pairings[0].id);
}

type View = { name: 'book' } | { name: 'new'; draft?: Client } | { name: 'choose'; draft: Client };

export default function Preview() {
  const [client, setClient] = useState<Client>(sampleClient);
  const [view, setView] = useState<View>({ name: 'book' });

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
  return <BrandBookScreen client={client} onChange={setClient} onNewClient={() => setView({ name: 'new' })} plan="free" />;
}
