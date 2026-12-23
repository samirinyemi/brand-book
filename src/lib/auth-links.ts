/*
 * The links in Brand Book's emails, and how the app reads them when someone
 * arrives through one. Supabase makes each link, checks it, and sends the
 * person to the address asked for here: always the site they started from.
 */
import { OLD_LINK_HREF } from './links.js';

/** reset: choose a new password. confirm: check a new person's email. */
export type LinkKind = 'reset' | 'confirm';

/** Where a link comes back to: this site, with a note of what the link was for. */
export function linkTarget(kind: LinkKind, origin: string = window.location.origin): string {
  return `${origin}/?link=${kind}`;
}

export interface Arrival {
  /** The address to show instead, or null when nobody came through a link. */
  address: string | null;
  /** Whose password is being changed: the account's id, or null. */
  recovering: string | null;
}

/** What an opened address says: a good link, an old or used one, or neither. */
export function readArrival(href: string): Arrival {
  const url = new URL(href);
  const link = url.searchParams.get('link');
  const said = new URLSearchParams(url.hash.replace(/^#/, ''));
  const failed = said.has('error') || said.has('error_code') || url.searchParams.has('error_code');
  const token = said.get('access_token');
  if (!link && !failed && !token) return { address: null, recovering: null };

  for (const key of ['link', 'error', 'error_code', 'error_description', 'sb']) url.searchParams.delete(key);
  if (failed) {
    // Its own address, so a refresh still says the link is old. A new password
    // works for any account, so that is what an unmarked link offers.
    url.hash = OLD_LINK_HREF + (link === 'confirm' ? 'confirm' : 'reset');
    return { address: url.href, recovering: null };
  }
  // The rest of a good link stays in the address: Supabase reads it next.
  const reset = said.get('type') === 'recovery' || link === 'reset';
  return { address: url.href, recovering: token && reset ? whose(token) : null };
}

/** The account a sign-in token is for. Only used to pick a screen: the server checks the token itself. */
function whose(token: string): string | null {
  try {
    const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const id = JSON.parse(atob(part)).sub;
    return typeof id === 'string' && id ? id : null;
  } catch {
    return null;
  }
}

/*
 * Someone who came to change their password sees "Choose a new password" until
 * they save one, log in with a password, or log out. It is kept in the browser
 * so a refresh, or another tab, can't skip it.
 */
const RECOVERING = 'brandbook.recovering';

export function recoveringId(): string | null {
  try { return localStorage.getItem(RECOVERING); } catch { return null; }
}

export function setRecovering(id: string | null) {
  try {
    if (id) localStorage.setItem(RECOVERING, id);
    else localStorage.removeItem(RECOVERING);
  } catch { /* A browser that keeps nothing: the password screen just won't survive a refresh. */ }
}

/** Read the address once, before Supabase does. */
export function arrive() {
  const { address, recovering } = readArrival(window.location.href);
  if (recovering) setRecovering(recovering);
  if (address) window.history.replaceState(null, '', address);
}

/*
 * The email waiting to be checked after Sign up. Kept for this tab only, so
 * going to the email app and back doesn't lose "Check your email".
 */
const WAITING = 'brandbook.waiting';

export function waitingEmail(): string | null {
  try { return sessionStorage.getItem(WAITING); } catch { return null; }
}

export function setWaitingEmail(email: string | null) {
  try {
    if (email) sessionStorage.setItem(WAITING, email);
    else sessionStorage.removeItem(WAITING);
  } catch { /* Nothing to keep it in. */ }
}
