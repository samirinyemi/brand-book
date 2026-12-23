/*
 * The screens around Brand Book's emails: Forgot password, Check your email,
 * Choose a new password, and an old link. None of them ever says whether an
 * email has an account: when Supabase answers differently for one, the person
 * still sees the same words.
 */
import { LoaderCircle } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import type { AuthError, SupabaseClient, User } from '@supabase/supabase-js';
import { linkTarget, setRecovering, type LinkKind } from '../lib/auth-links';
import { LOG_IN_HREF, OLD_LINK_HREF } from '../lib/links';

/** Supabase sends one email to an address each minute. */
const WAIT = 60;

/**
 * Asks Supabase to send a link. Returns words only for problems that are the
 * same for everyone. Every other answer (asked again too soon, or the email
 * couldn't be sent) comes only for emails that have an account, so it is kept quiet.
 */
async function sendLink(db: SupabaseClient, kind: LinkKind, email: string): Promise<string | null> {
  const { error } = kind === 'reset'
    ? await db.auth.resetPasswordForEmail(email, { redirectTo: linkTarget('reset') })
    : await db.auth.resend({ type: 'signup', email, options: { emailRedirectTo: linkTarget('confirm') } });
  return error ? sameForEveryone(error) : null;
}

function sameForEveryone(error: AuthError): string | null {
  if (error.name === 'AuthRetryableFetchError' && !error.status) return 'Brand Book can’t be reached. Check your connection and try again.';
  if (error.code === 'over_request_rate_limit') return 'Too many tries. Wait a few minutes and try again.';
  if (error.code === 'validation_failed' || error.code === 'email_address_invalid') return 'That email doesn’t look right. Check it and try again.';
  return null;
}

function Card({ title, children, lead }: { title: string; lead: ReactNode; children: ReactNode }) {
  // The words change without a new page, so the keyboard and screen reader start again at the title.
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => head.current?.focus(), [title]);
  return (
    <div className="nc">
      <div className="nc-card auth-card">
        <div className="nc-head">
          <span className="t-label t-muted">Brand Book</span>
          <h1 className="t-title auth-title" ref={head} tabIndex={-1}>{title}</h1>
          <div className="t-body t-muted auth-lead">{lead}</div>
        </div>
        {children}
      </div>
    </div>
  );
}

function Busy({ children }: { children: ReactNode }) {
  return <><LoaderCircle className="spin" size={18} strokeWidth={1.75} aria-hidden /> {children}</>;
}

/** An email address, and a button that sends a link to it. */
function AskForLink({ db, kind, button, onSent }: {
  db: SupabaseClient; kind: LinkKind; button: string; onSent: (email: string) => void;
}) {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const id = useId();
  async function submit() {
    if (busy) return;
    setBusy(true);
    setError(null);
    const to = email.trim();
    const problem = await sendLink(db, kind, to);
    if (problem) { setError(problem); setBusy(false); return; }
    onSent(to);
  }
  return (
    <form className="auth-form" onSubmit={(e) => { e.preventDefault(); submit(); }}>
      <div className="field">
        <label htmlFor={id} className="t-body" style={{ fontWeight: 500 }}>Email</label>
        <input id={id} className="input" type="email" value={email} autoComplete="email" inputMode="email"
          placeholder="you@studio.com" aria-describedby={error ? `${id}-error` : undefined}
          onChange={(e) => setEmail(e.target.value)} required />
      </div>
      {error && <p id={`${id}-error`} role="alert" className="t-small nc-error">{error}</p>}
      <button type="submit" className="btn btn-primary auth-submit" disabled={!email.trim().includes('@') || busy}>
        {busy ? <Busy>Sending the link…</Busy> : button}
      </button>
    </form>
  );
}

/** "Check your email", with "Send it again". The same words for every email. */
export function CheckEmail({ db, kind, email, onOther, onLogIn }: {
  db: SupabaseClient; kind: LinkKind; email: string; onOther: () => void; onLogIn?: () => void;
}) {
  const [left, setLeft] = useState(WAIT);
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState<{ words: string; bad?: boolean } | null>(null);
  const waiting = left > 0;
  useEffect(() => {
    if (!waiting) return;
    const until = Date.now() + left * 1000;
    const t = setInterval(() => setLeft(Math.max(0, Math.ceil((until - Date.now()) / 1000))), 500);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waiting]);

  async function again() {
    if (busy || waiting) return;
    setBusy(true);
    setSaid(null);
    const problem = await sendLink(db, kind, email);
    setBusy(false);
    if (problem) { setSaid({ words: problem, bad: true }); return; }
    setSaid({ words: 'We asked for a new link. Use the newest email: older links stop working.' });
    setLeft(WAIT);
  }

  return (
    <Card title="Check your email" lead={kind === 'reset'
      ? <p>If <strong>{email}</strong> has an account, a link to choose a new password is on its way.</p>
      : <p>Open the link we send to <strong>{email}</strong>, and your clients open.</p>}>
      <p className="t-small t-muted auth-lead">
        It can take a minute. Nothing there? Look in your spam folder.
        {kind === 'confirm' && ' If you’ve used this email with Brand Book before, log in instead.'}
      </p>
      <div className="auth-form">
        <button type="button" className="btn btn-secondary auth-submit" aria-disabled={busy || waiting} onClick={again}>
          {busy ? <Busy>Sending it again…</Busy> : waiting ? `Send it again in ${left}s` : 'Send it again'}
        </button>
        <p role="status" className={`t-small auth-lead${said?.bad ? ' nc-error' : ' t-muted'}`}>{said?.words}</p>
        <div className="auth-ways">
          <button type="button" className="auth-link t-small" onClick={onOther}>Use a different email</button>
          <a className="auth-link t-small" href={LOG_IN_HREF} onClick={onLogIn}>Log in</a>
        </div>
      </div>
    </Card>
  );
}

export function ForgotPasswordScreen({ db }: { db: SupabaseClient }) {
  const [sent, setSent] = useState<string | null>(null);
  if (sent) return <CheckEmail db={db} kind="reset" email={sent} onOther={() => setSent(null)} />;
  return (
    <Card title="Forgot your password?" lead={<p>Type your email and we’ll send a link to choose a new one.</p>}>
      <AskForLink db={db} kind="reset" button="Send the link" onSent={setSent} />
      <a className="auth-link t-small" href={LOG_IN_HREF}>Back to Log in</a>
    </Card>
  );
}

/** A link that is old or was already used. It offers a new one. */
export function OldLinkScreen({ db, kind, onContinue }: {
  db: SupabaseClient; kind: LinkKind;
  /** Someone already signed in can simply carry on. */
  onContinue?: () => void;
}) {
  const [sent, setSent] = useState<string | null>(null);
  if (sent) return <CheckEmail key={sent} db={db} kind={kind} email={sent} onOther={() => setSent(null)} />;
  return (
    <Card title="This link is old or already used" lead={kind === 'reset'
      ? <p>Each link works once, and only for a short time. Type your email and we’ll send a new one.</p>
      : <p>If you’ve opened it before, your account is ready: log in. If not, type your email and we’ll send a new one.</p>}>
      <AskForLink db={db} kind={kind} button="Send a new link" onSent={setSent} />
      {onContinue
        ? <button type="button" className="auth-link t-small" onClick={onContinue}>You’re signed in. Carry on</button>
        : <a className="auth-link t-small" href={LOG_IN_HREF}>Log in</a>}
    </Card>
  );
}

export function NewPasswordScreen({ db, user, onSaved }: { db: SupabaseClient; user: User; onSaved: () => void }) {
  const [password, setPassword] = useState('');
  const [shown, setShown] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const id = useId();

  async function save() {
    if (busy) return;
    setBusy(true);
    setError(null);
    const { error: e } = await db.auth.updateUser({ password });
    if (!e) {
      // Whoever was signed in elsewhere with the old password has to log in again.
      await db.auth.signOut({ scope: 'others' }).catch(() => undefined);
      onSaved();
      return;
    }
    setBusy(false);
    if (e.code === 'same_password') setError('That’s the password you had. Choose a different one.');
    else if (e.code === 'weak_password') setError('That password is too easy to guess. Try a longer one.');
    else if (e.name === 'AuthRetryableFetchError') setError('Brand Book can’t be reached. Check your connection and try again.');
    else if (e.name === 'AuthSessionMissingError' || e.status === 401 || e.status === 403 || e.code === 'reauthentication_needed') {
      // The link let them in too long ago: they need a new one.
      window.location.hash = `${OLD_LINK_HREF}reset`;
      setRecovering(null);
      await db.auth.signOut({ scope: 'local' }).catch(() => undefined);
    } else setError('The password wasn’t saved. Try again.');
  }

  return (
    <Card title="Choose a new password" lead={<p>For <strong>{user.email}</strong>. You’ll use it the next time you log in.</p>}>
      <form className="auth-form" onSubmit={(e) => { e.preventDefault(); save(); }}>
        {/* So a password manager saves the new password for the right account. */}
        <input type="email" name="username" autoComplete="username" value={user.email ?? ''} readOnly hidden />
        <div className="field">
          <label htmlFor={id} className="t-body" style={{ fontWeight: 500 }}>New password</label>
          <div className="auth-secret">
            <input id={id} className="input" type={shown ? 'text' : 'password'} value={password} minLength={6}
              autoComplete="new-password" placeholder="At least 6 characters" aria-describedby={error ? `${id}-error` : undefined}
              onChange={(e) => setPassword(e.target.value)} required />
            <button type="button" className="auth-show t-small" aria-pressed={shown} aria-label="Show the password" onClick={() => setShown(!shown)}>
              {shown ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>
        {error && <p id={`${id}-error`} role="alert" className="t-small nc-error">{error}</p>}
        <button type="submit" className="btn btn-primary auth-submit" disabled={password.length < 6 || busy}>
          {busy ? <Busy>Saving…</Busy> : 'Save and open my clients'}
        </button>
      </form>
      <button type="button" className="auth-link t-small" onClick={() => db.auth.signOut({ scope: 'local' })}>Not now, log out</button>
    </Card>
  );
}
