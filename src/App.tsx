import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Session, SupabaseClient, User } from '@supabase/supabase-js';
import { loadClient, storeClient, type Client } from './lib/client';
import { cloudStore, type CloudStore } from './lib/cloud';
import { recoveringId, setRecovering, setWaitingEmail } from './lib/auth-links';
import { FORGOT_HREF, LOG_IN_HREF, OLD_LINK_HREF, START_HREF } from './lib/links';
import { rememberReturn, startPayment, takeReturn, takeReturnReference, verifyPayment } from './lib/payments';
import { FREE, loadPlan, type PlanInfo } from './lib/plan';
import { supabase } from './lib/supabase';
import { AuthScreen } from './screens/Auth';
import { BrandBookScreen, type SaveState } from './screens/BrandBook';
import { ChooseTemplateScreen } from './screens/ChooseTemplate';
import { ClientsScreen, type ClientsState } from './screens/Clients';
import { ForgotPasswordScreen, NewPasswordScreen, OldLinkScreen } from './screens/Email';
import { NewClientScreen } from './screens/NewClient';
import { ProScreen, type PayStatus, type ProReason } from './screens/Pro';

// The website, with its motion code, loads only for visitors who aren't signed in.
const Landing = lazy(() => import('./screens/Landing').then((m) => ({ default: m.Landing })));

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
  // Set when someone came through a "Choose a new password" link, until they save one.
  const [recovering, setRecoveringNow] = useState(recoveringId);
  useEffect(() => {
    db.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = db.auth.onAuthStateChange((event, s) => {
      if (event === 'SIGNED_OUT') setRecovering(null);
      setRecoveringNow(recoveringId());
      setSession(s);
    });
    // The link may have opened in another tab: this one follows.
    const follow = () => setRecoveringNow(recoveringId());
    window.addEventListener('storage', follow);
    return () => { data.subscription.unsubscribe(); window.removeEventListener('storage', follow); };
  }, [db]);
  // A visitor sees Home; "Start free" (#/start) and "Log in" (#/log-in) open the sign-in screen.
  const [hash, clearHash] = useHash();
  // Once signed in, #/start or #/log-in leaves the address, so logging out later opens Home.
  useEffect(() => {
    if (session) setWaitingEmail(null);
    if (session && [START_HREF, LOG_IN_HREF, FORGOT_HREF].includes(hash)) clearHash();
  }, [session, hash, clearHash]);
  if (session === undefined) return <div className="app-state" role="status">Opening Brand Book…</div>;
  if (hash.startsWith(OLD_LINK_HREF)) {
    return <OldLinkScreen db={db} kind={hash.endsWith('confirm') ? 'confirm' : 'reset'} onContinue={session ? clearHash : undefined} />;
  }
  if (!session) {
    // A good link that Supabase couldn't check, for example with no connection: it still works on another try.
    if (hash.startsWith('#access_token=')) {
      return (
        <div className="app-state" role="alert">
          <div className="app-state-in">
            Brand Book can’t be reached. Check your connection and try again.
            <button type="button" className="btn btn-secondary" onClick={() => window.location.reload()}>Try again</button>
          </div>
        </div>
      );
    }
    if (hash === FORGOT_HREF) return <ForgotPasswordScreen db={db} />;
    if (hash === START_HREF || hash === LOG_IN_HREF) {
      return <AuthScreen key={hash} db={db} start={hash === START_HREF ? 'sign-up' : 'log-in'} />;
    }
    return <Suspense fallback={<div className="app-state" role="status">Opening Brand Book…</div>}><Landing /></Suspense>;
  }
  if (recovering === session.user.id) {
    return (
      <NewPasswordScreen db={db} user={session.user} onSaved={() => {
        localStorage.removeItem(openKey(session.user.id)); // Clients opens next, not the last book.
        setRecovering(null);
        setRecoveringNow(null);
      }} />
    );
  }
  return <SignedIn key={session.user.id} db={db} user={session.user} />;
}

/** The address's #part, kept up to date as links and Back change it. */
function useHash(): [string, () => void] {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const update = () => setHash(window.location.hash);
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  const clear = useCallback(() => {
    history.replaceState(null, '', location.pathname + location.search);
    setHash('');
  }, []);
  return [hash, clear];
}

/** Where the browser keeps which book a designer had open. */
const openKey = (userId: string) => `brandbook.open.${userId}`;

type Place =
  | { name: 'clients' }
  | { name: 'new'; draft?: Client }
  | { name: 'choose'; draft: Client }
  | { name: 'book'; id: string; fresh?: Client };
/** Pro remembers where the designer came from, to take them back there. */
type View = Place | { name: 'pro'; reason: ProReason; back: Place };

function SignedIn({ db, user }: { db: SupabaseClient; user: User }) {
  const store = useMemo(() => cloudStore(db, user.id), [db, user.id]);

  // A reload opens the book the designer was in.
  const OPEN = openKey(user.id);
  // Back from Paystack: the address holds the payment's reference.
  const [returning] = useState(() => takeReturnReference());
  const [view, setView] = useState<View>(() => {
    if (returning) {
      const was = takeReturn<{ reason: ProReason; back: Place }>();
      return { name: 'pro', reason: was?.reason ?? 'plan', back: was?.back ?? { name: 'clients' } };
    }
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

  // The plan is read from the database, never kept in the browser.
  const [plan, setPlan] = useState<PlanInfo>(FREE);
  const [planRead, setPlanRead] = useState(false);
  const readPlan = useCallback(() => loadPlan(db, user.id)
    .then((p) => { setPlan(p); setPlanRead(true); })
    .catch((err) => console.error('Reading the plan failed', err)), [db, user.id]);
  useEffect(() => { readPlan(); }, [readPlan]);

  const [payStatus, setPayStatus] = useState<PayStatus>(returning ? 'confirming' : 'idle');

  // Ask the server how the payment went. It checks with Paystack; this page only
  // shows "You're on Pro" once the plan read from the database says so.
  const confirm = useCallback(async (reference: string, cancelled = false) => {
    setPayStatus('confirming');
    for (let tries = 0; tries < 8; tries++) {
      const result = await verifyPayment(db, reference, cancelled).catch(() => 'unsure' as const);
      if (result === 'paid') { await readPlan(); setPayStatus('idle'); return; }
      if (result === 'declined') { setPayStatus('declined'); return; }
      await new Promise((r) => setTimeout(r, 2500));
    }
    await readPlan();
    setPayStatus('unsure');
  }, [db, readPlan]);
  useEffect(() => { if (returning) confirm(returning.reference, returning.cancelled); }, [returning, confirm]);
  const openPro = (reason: ProReason, back: Place) => {
    setPayStatus('idle');
    setView({ name: 'pro', reason, back });
    readPlan();
  };
  // Free keeps one client: a second one starts on Pro. (The database holds to this too.)
  const newClient = () => {
    if (planRead && plan.plan === 'free' && list.kind === 'ready' && list.clients.length >= 1) openPro('client', { name: 'clients' });
    else setView({ name: 'new' });
  };

  if (view.name === 'pro') {
    const { back } = view;
    return (
      <ProScreen
        plan={plan}
        reason={view.reason}
        status={payStatus}
        backLabel={back.name === 'book' ? 'Back to the brand book' : 'Back to clients'}
        onBack={() => (back.name === 'clients' ? toClients() : setView(back))}
        onCheck={returning ? () => confirm(returning.reference) : undefined}
        onPay={() => {
          setPayStatus('starting');
          rememberReturn({ reason: view.reason, back });
          startPayment(db).then((url) => window.location.assign(url)).catch((err) => {
            console.error(err);
            setPayStatus('failed');
          });
        }}
      />
    );
  }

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
    const here = view;
    return <CloudBook key={view.id} store={store} id={view.id} fresh={view.fresh} plan={plan.plan}
      onPro={(reason) => openPro(reason, { name: 'book', id: here.id })} onClients={toClients} />;
  }
  return (
    <ClientsScreen
      email={user.email ?? ''}
      plan={plan}
      state={list}
      onOpen={(id) => setView({ name: 'book', id })}
      onNew={newClient}
      onPlan={() => openPro('plan', { name: 'clients' })}
      onRetry={refresh}
      onLogOut={() => db.auth.signOut()}
    />
  );
}

/** One client's brand book, saved to the account a moment after each change. */
function CloudBook({ store, id, fresh, plan, onPro, onClients }: {
  store: CloudStore;
  id: string;
  plan: PlanInfo['plan'];
  onPro: (reason: ProReason) => void;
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
      plan={plan}
      onPro={onPro}
      onChange={(c) => { version.current += 1; setClient(c); }}
      onNewClient={async () => {
        // Back to the list: send the last change first, so the list shows it.
        if (version.current !== done.current) await store.save(client).catch(() => undefined);
        onClients();
      }}
    />
  );
}
