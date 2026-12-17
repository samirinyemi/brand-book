import { useEffect, useState } from 'react';
import { loadClient, storeClient, type Client } from './lib/client';
import { hasShare, isLive, readShare } from './lib/share';
import { setLiveMediaSource } from './lib/media';
import { BrandBookScreen } from './screens/BrandBook';
import { NewClientScreen } from './screens/NewClient';

type Screen = 'new-client' | 'brand-book';

export function App() {
  // A share link opens the book view only, and never touches the designer's own saved client.
  const [shared] = useState(() => hasShare());
  // Pasting another link into the same tab changes only the part after "#": start again from it.
  useEffect(() => {
    const onHash = () => { if (shared || hasShare()) location.reload(); };
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, [shared]);
  if (shared) return <SharedBook />;
  return <Studio />;
}

function SharedBook() {
  const [client, setClient] = useState<Client | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    // Pictures the designer added come from the live link when this browser doesn't have them.
    setLiveMediaSource(isLive() ? location.hash.replace(/^#live=/, '') : null);
    const load = () => readShare().then((c) => { if (live) setClient((old) => (c === null && old ? old : c)); });
    load();
    // A live link: check for the designer's latest when the reader comes back to the tab, and every minute.
    if (!isLive()) return () => { live = false; };
    const onShow = () => { if (document.visibilityState === 'visible') load(); };
    document.addEventListener('visibilitychange', onShow);
    const timer = setInterval(onShow, 60_000);
    return () => { live = false; document.removeEventListener('visibilitychange', onShow); clearInterval(timer); };
  }, []);
  if (client === undefined) return <div className="share-state" role="status">Opening the brand book…</div>;
  if (client === null) {
    return (
      <div className="share-state" role="alert">
        {isLive() ? 'This link has been taken down, or Brand Book can’t be reached right now. Ask for the link again.' : 'This link is broken or cut short. Ask for the link again.'}
      </div>
    );
  }
  return <BrandBookScreen client={client} viewOnly onChange={() => {}} onNewClient={() => {}} />;
}

function Studio() {
  const [client, setClient] = useState<Client | null>(() => loadClient());
  const [screen, setScreen] = useState<Screen>(client ? 'brand-book' : 'new-client');

  useEffect(() => storeClient(client), [client]);

  if (screen === 'new-client' || !client) {
    return (
      <NewClientScreen
        current={client}
        onBack={client ? () => setScreen('brand-book') : undefined}
        onCreate={(c) => {
          setClient(c);
          setScreen('brand-book');
        }}
      />
    );
  }
  return <BrandBookScreen client={client} onChange={setClient} onNewClient={() => setScreen('new-client')} />;
}
