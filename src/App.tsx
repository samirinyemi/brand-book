import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Session, SupabaseClient, User } from '@supabase/supabase-js';
import { loadClient, storeClient, type Client } from './lib/client';
import { cloudStore, type CloudStore } from './lib/cloud';
import { supabase } from './lib/supabase';
import { AuthScreen } from './screens/Auth';
import { BrandBookScreen, type SaveState } from './screens/BrandBook';
import { ChooseTemplateScreen } from './screens/ChooseTemplate';
import { ClientsScreen, type ClientsState } from './screens/Clients';
import { NewClientScreen } from './screens/NewClient';

// /preview: a made-up client with no sign-in, for checking templates. Only in `npm run dev`;
// the build drops it, so the live app has no such page.
const Preview = import.meta.env.DEV ? lazy(() => import('./screens/Preview')) : null;

export function App() {
  if (Preview && window.location.pathname === '/preview') {
    return <Suspense fallback={<div className="app-state" role="status">Opening the preview…</div>}><Preview /></Suspense>;
  }
  // With Supabase set up, designers sign in and their clients are saved to their account.
  return supabase ? <Account db={supabase} /> : <LocalStudio />;
}

/** Without Supabase settings: one client, kept in this browser (stage 1). */
function LocalStudio() {
  const [client, setClient] = useState<Client | null>(() => loadClient());
  const [screen, setScreen] = useState<'new-client' | 'brand-book'>(client ? 'brand-book' : 'new-client');
  // A client made on New client, waiting for its template.
  const [draft, setDraft] = useState<{ client: Client; choosing: boolean } | null>(null);

  useEffect(() => storeClient(client), [client]);

  if (draft?.choosing) {
    return (
      <ChooseTemplateScreen
        client={draft.client}
        onBack={() => setDraft({ ...draft, choosing: false })}
        onPick={(t) => {
          setClient({ ...draft.client, templateId: t.id, pairingId: t.pairings[0].id });
          setDraft(null);
          setScreen('brand-book');
        }}
      />
    );
  }
  if (screen === 'new-client' || !client) {
    return (
      <NewClientScreen
        current={client}
        draft={draft?.client}
        onBack={client ? () => { setDraft(null); setScreen('brand-book'); } : undefined}
        onCreate={(c) => setDraft({ client: c, choosing: true })}
      />
    );
  }
  return <BrandBookScreen client={client} onChange={setClient} onNewClient={() => setScreen('new-client')} />;
}

function Account({ db }: { db: SupabaseClient }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  useEffect(() => {
    db.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = db.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, [db]);
  if (session === undefined) return <div className="app-state" role="status">Opening Brand Book…</div>;
  if (!session) return <AuthScreen db={db} />;
  return <SignedIn key={session.user.id} db={db} user={session.user} />;
}

type View =
  | { name: 'clients' }
  | { name: 'new'; draft?: Client }
  | { name: 'choose'; draft: Client }
  | { name: 'book'; id: string; fresh?: Client };

function SignedIn({ db, user }: { db: SupabaseClient; user: User }) {
  const store = useMemo(() => cloudStore(db, user.id), [db, user.id]);

  // A reload opens the book the designer was in.
  const OPEN = `brandbook.open.${user.id}`;
  const [view, setView] = useState<View>(() => {
    const id = localStorage.getItem(OPEN);
    return id ? { name: 'book', id } : { name: 'clients' };
  });
  useEffect(() => {
    if (view.name === 'book') localStorage.setItem(OPEN, view.id);
    else localStorage.removeItem(OPEN);
  }, [view, OPEN]);

  const [list, setList] = useState<ClientsState>({ kind: 'loading' });
  const refresh = useCallback(async () => {
    setList({ kind: 'loading' });
    try {
      setList({ kind: 'ready', clients: await store.list() });
    } catch {
      setList({ kind: 'error' });
    }
  }, [store]);

  // The stage 1 client in this browser moves into the account first, then the list loads.
  useEffect(() => {
    store.moveLocalClient().catch((err) => console.error('Moving the browser’s client failed', err)).finally(refresh);
  }, [store, refresh]);

  const toClients = () => { setView({ name: 'clients' }); refresh(); };

  if (view.name === 'new') {
    return (
      <NewClientScreen
        current={null}
        draft={view.draft}
        onBack={toClients}
        onCreate={(c) => setView({ name: 'choose', draft: c })}
      />
    );
  }
  if (view.name === 'choose') {
    const { draft } = view;
    return (
      <ChooseTemplateScreen
        client={draft}
        onBack={() => setView({ name: 'new', draft })}
        onPick={(t) => {
          const c = { ...draft, templateId: t.id, pairingId: t.pairings[0].id };
          setView({ name: 'book', id: c.id, fresh: c });
        }}
      />
    );
  }
  if (view.name === 'book') {
    return <CloudBook key={view.id} store={store} id={view.id} fresh={view.fresh} onClients={toClients} />;
  }
  return (
    <ClientsScreen
      email={user.email ?? ''}
      state={list}
      onOpen={(id) => setView({ name: 'book', id })}
      onNew={() => setView({ name: 'new' })}
      onRetry={refresh}
      onLogOut={() => db.auth.signOut()}
    />
  );
}

/** One client's brand book, saved to the account a moment after each change. */
function CloudBook({ store, id, fresh, onClients }: {
  store: CloudStore;
  id: string;
  /** A client just made on New client: not saved yet. */
  fresh?: Client;
  onClients: () => void;
}) {
  const [client, setClient] = useState<Client | null | undefined>(fresh);
  const [failed, setFailed] = useState(false);
  const [saved, setSaved] = useState<SaveState>(fresh ? 'saving' : 'saved');
  const [loadTry, setLoadTry] = useState(0);
  const [saveTry, setSaveTry] = useState(0);
  // Each change gets a number, so an older save finishing late never marks a newer change as saved.
  const version = useRef(fresh ? 1 : 0);
  const done = useRef(0);

  useEffect(() => {
    if (fresh) return;
    let live = true;
    store.open(id).then((c) => {
      if (!live) return;
      if (c) setClient(c);
      else onClients(); // Not this account's, or removed: back to the list.
    }).catch(() => live && setFailed(true));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store, id, loadTry]);

  useEffect(() => {
    if (!client || version.current === done.current) return;
    const v = version.current;
    setSaved('saving');
    const t = setTimeout(async () => {
      try {
        await store.save(client);
        done.current = Math.max(done.current, v);
        if (version.current === v) setSaved('saved');
      } catch {
        setSaved('error');
        setTimeout(() => setSaveTry((a) => a + 1), 4000);
      }
    }, 700);
    return () => clearTimeout(t);
  }, [client, store, saveTry]);

  // Leaving with a change still on its way: the browser asks first.
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (version.current !== done.current) e.preventDefault(); };
    addEventListener('beforeunload', warn);
    return () => removeEventListener('beforeunload', warn);
  }, []);

  if (failed) {
    return (
      <div className="app-state" role="alert">
        <div className="cl-empty">
          <p className="t-body">Couldn’t open this brand book. Try again.</p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
            <button className="btn btn-secondary" onClick={onClients}>Back to clients</button>
            <button className="btn btn-primary" onClick={() => { setFailed(false); setLoadTry((a) => a + 1); }}>Try again</button>
          </div>
        </div>
      </div>
    );
  }
  if (!client) return <div className="app-state" role="status">Opening the brand book…</div>;

  return (
    <BrandBookScreen
      client={client}
      saved={saved}
      onChange={(c) => { version.current += 1; setClient(c); }}
      onNewClient={async () => {
        // Back to the list: send the last change first, so the list shows it.
        if (version.current !== done.current) await store.save(client).catch(() => undefined);
        onClients();
      }}
    />
  );
}
