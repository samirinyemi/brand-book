import { LoaderCircle } from 'lucide-react';
import { useId, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';

type Mode = 'sign-up' | 'log-in';

/** Words for what Supabase answers, in the app's own voice (docs/04-flows-and-screens.md). */
function message(mode: Mode, raw: string): string {
  const m = raw.toLowerCase();
  if (m.includes('invalid login')) return 'That email and password don’t match.';
  if (m.includes('already registered') || m.includes('already been registered')) return 'That email already has an account. Log in instead.';
  if (m.includes('password should be') || m.includes('weak')) return 'Use a password of at least 6 characters.';
  if (m.includes('valid email') || m.includes('invalid email') || m.includes('unable to validate email')) return 'That email doesn’t look right. Check it and try again.';
  if (m.includes('not confirmed')) return 'This account can’t open yet. Try again in a few minutes.';
  if (m.includes('rate limit') || m.includes('too many')) return 'Too many tries. Wait a minute and try again.';
  if (m.includes('fetch') || m.includes('network')) return 'Brand Book can’t be reached. Check your connection and try again.';
  return mode === 'sign-up' ? 'The account wasn’t made. Try again.' : 'You weren’t signed in. Try again.';
}

export function AuthScreen({ db, start = 'sign-up' }: { db: SupabaseClient; start?: Mode }) {
  const [mode, setMode] = useState<Mode>(start);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [forgot, setForgot] = useState(false);
  const emailId = useId();
  const passwordId = useId();
  const errorId = useId();

  async function submit() {
    if (busy) return;
    setBusy(true);
    setError(null);
    const creds = { email: email.trim(), password };
    if (mode === 'sign-up') {
      const { data, error: e } = await db.auth.signUp(creds);
      if (e) { setError(message(mode, e.message)); setBusy(false); return; }
      // "Confirm email" is off, so a session comes straight back and Clients opens.
      if (!data.session) {
        const { error: e2 } = await db.auth.signInWithPassword(creds);
        if (e2) { setError(message('log-in', e2.message)); setBusy(false); return; }
      }
    } else {
      const { error: e } = await db.auth.signInWithPassword(creds);
      if (e) { setError(message(mode, e.message)); setBusy(false); return; }
    }
    // The app follows the new session from here; this screen goes away.
  }

  const ready = email.trim().includes('@') && password.length >= 6;

  return (
    <div className="nc">
      <form className="nc-card auth-card" onSubmit={(e) => { e.preventDefault(); submit(); }} aria-describedby={error ? errorId : undefined}>
        <div className="nc-head">
          <span className="t-label t-muted">Brand Book</span>
          <h1 className="t-title">{mode === 'sign-up' ? 'Make your account' : 'Log in'}</h1>
          <p className="t-small t-muted" style={{ margin: 0 }}>
            {mode === 'sign-up'
              ? 'Your clients are saved to it, so you can come back to any brand book from any computer.'
              : 'Your clients are where you left them.'}
          </p>
        </div>

        <div className="auth-tabs" role="tablist" aria-label="Sign up or log in">
          {(['sign-up', 'log-in'] as const).map((m) => (
            <button key={m} type="button" role="tab" aria-selected={mode === m}
              className={`auth-tab${mode === m ? ' is-on' : ''}`}
              onClick={() => { setMode(m); setError(null); setForgot(false); }}>
              {m === 'sign-up' ? 'Sign up' : 'Log in'}
            </button>
          ))}
        </div>

        <div className="field">
          <label htmlFor={emailId} className="t-body" style={{ fontWeight: 500 }}>Email</label>
          <input id={emailId} className="input" type="email" value={email} autoComplete="email" inputMode="email"
            placeholder="you@studio.com" onChange={(e) => setEmail(e.target.value)} required />
        </div>

        <div className="field">
          <label htmlFor={passwordId} className="t-body" style={{ fontWeight: 500 }}>Password</label>
          <input id={passwordId} className="input" type="password" value={password} minLength={6}
            autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'}
            placeholder={mode === 'sign-up' ? 'At least 6 characters' : ''}
            onChange={(e) => setPassword(e.target.value)} required />
          {mode === 'log-in' && (
            <button type="button" className="auth-forgot t-small" onClick={() => setForgot(true)}>Forgot password?</button>
          )}
          {forgot && mode === 'log-in' && <p className="t-small t-muted" style={{ margin: 0 }} role="status">Email help@brandbook to get back in.</p>}
        </div>

        {error && <p id={errorId} role="alert" className="t-small nc-error">{error}</p>}

        <button type="submit" className="btn btn-primary auth-submit" disabled={!ready || busy}>
          {busy
            ? <><LoaderCircle className="spin" size={18} strokeWidth={1.75} aria-hidden /> {mode === 'sign-up' ? 'Making your account…' : 'Signing you in…'}</>
            : mode === 'sign-up' ? 'Sign up' : 'Log in'}
        </button>
      </form>
    </div>
  );
}
