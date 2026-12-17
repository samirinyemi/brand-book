/**
 * Share links without accounts: the whole brand is compressed into the part
 * of the link after "#share=". Browsers never send that part to a server, so
 * nothing is stored anywhere; whoever has the link sees the book, view only.
 *
 * Fonts uploaded as files are left out (they would make the link huge); the
 * book falls back to the look's own pairing for those. Google Fonts travel by
 * name and load as usual.
 */
import { mediaInBook, readMedia } from './media';
import type { Client } from './client';
import { isHex } from './colour';

const PREFIX = '#share=';
/** A live link: the brand is kept on our server under this id and follows the designer's edits. */
const LIVE = '#live=';

/** A logo from someone else's link: drop anything that could run code or reach outside. */
function cleanSvg(svg: string): string | null {
  const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
  const root = doc.documentElement;
  if (doc.querySelector('parsererror') || root.tagName.toLowerCase() !== 'svg') return null;
  root.querySelectorAll('script, foreignObject, iframe, a, image').forEach((n) => n.remove());
  [root, ...root.querySelectorAll('*')].forEach((el) => {
    for (const attr of [...el.attributes]) {
      const name = attr.name.toLowerCase();
      const value = attr.value.trim().toLowerCase();
      if (name.startsWith('on') || value.includes('javascript:')) el.removeAttribute(attr.name);
      else if ((name === 'href' || name === 'xlink:href') && !value.startsWith('#')) el.removeAttribute(attr.name);
    }
  });
  return new XMLSerializer().serializeToString(root);
}

function toBase64Url(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(text: string): Uint8Array {
  const b = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
  const out = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) out[i] = b.charCodeAt(i);
  return out;
}

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const res = new Response(new Blob([bytes as BlobPart]).stream().pipeThrough(stream));
  return new Uint8Array(await res.arrayBuffer());
}

/** What goes into a link: the client without uploaded font files. */
export function shareable(client: Client): { client: Client; droppedFonts: string[] } {
  const dropped: string[] = [];
  const fonts = { ...client.fonts };
  for (const slot of ['heading', 'body'] as const) {
    const f = fonts[slot];
    if (f?.source === 'upload') { dropped.push(f.family); delete fonts[slot]; }
  }
  // The live link's secret key stays in the designer's browser.
  const { live: _live, ...rest } = client;
  return { client: { ...rest, fonts: Object.keys(fonts).length ? fonts : undefined }, droppedFonts: dropped };
}

export async function shareLink(client: Client): Promise<{ url: string; droppedFonts: string[] }> {
  const { client: c, droppedFonts } = shareable(client);
  const packed = await pipe(new TextEncoder().encode(JSON.stringify({ v: 1, c })), new CompressionStream('deflate-raw'));
  const base = `${location.origin}${location.pathname}`;
  return { url: `${base}${PREFIX}${toBase64Url(packed)}`, droppedFonts };
}

export function hasShare(hash = location.hash): boolean {
  return hash.startsWith(PREFIX) || hash.startsWith(LIVE);
}

/** A brand from someone else's link, checked before it is drawn; null when it isn't a brand. */
function checked(c: Client | undefined): Client | null {
  if (!c || typeof c.name !== 'string' || !c.logo?.svg || !Array.isArray(c.colours)) return null;
  const svg = cleanSvg(c.logo.svg);
  if (!svg) return null;
  // Colours go into styles: only real colour codes get through.
  const colours = c.colours.filter((x) => x && typeof x.name === 'string' && isHex(x.hex));
  if (!colours.length || !isHex(c.light) || !isHex(c.dark)) return null;
  const { live: _live, ...rest } = c;
  return { ...rest, colours, logo: { ...c.logo, svg } };
}

// ---------------------------------------------------------------------------
// Live links

export type LiveResult = { ok: true } | { ok: false; reason: 'off' | 'offline' | 'too-big' | 'gone' | 'failed' };

const API = '/api/share';

function reasonFor(res: Response): LiveResult {
  if (res.ok && (res.headers.get('content-type') ?? '').includes('json')) return { ok: true };
  // A host with no share function answers 404 with the app's own page, or nothing at all.
  if (res.status === 503 || !(res.headers.get('content-type') ?? '').includes('json')) return { ok: false, reason: 'off' };
  if (res.status === 413) return { ok: false, reason: 'too-big' };
  if (res.status === 404 || res.status === 403) return { ok: false, reason: 'gone' };
  return { ok: false, reason: 'failed' };
}

export function liveUrl(id: string): string {
  return `${location.origin}${location.pathname}${LIVE}${id}`;
}

/** Makes a live link for this brand. The id and key come back to be kept with the client. */
export async function makeLive(client: Client): Promise<{ ok: true; live: { id: string; key: string } } | Exclude<LiveResult, { ok: true }>> {
  try {
    const res = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(shareable(client).client) });
    const r = reasonFor(res);
    if (!r.ok) return r;
    const data = await res.json();
    if (typeof data?.id !== 'string' || typeof data?.key !== 'string') return { ok: false, reason: 'failed' };
    return { ok: true, live: { id: data.id, key: data.key } };
  } catch {
    return { ok: false, reason: 'offline' };
  }
}

/**
 * Copies the book's own pictures to its live link, each once. A film too big
 * to send stays here; the reader sees its first frame.
 */
async function pushMedia(client: Client) {
  if (!client.live) return;
  const { id, key } = client.live;
  const memo = `brandbook.live.sent.${id}`;
  const sent = new Set<string>(JSON.parse(localStorage.getItem(memo) ?? '[]'));
  for (const media of mediaInBook((client.book ?? []).map((s) => s.text))) {
    if (sent.has(media)) continue;
    const blob = await readMedia(media).catch(() => undefined);
    if (!blob || blob.size > 4_000_000) continue;
    const res = await fetch(`${API}?id=${encodeURIComponent(id)}&media=${encodeURIComponent(media)}`, {
      method: 'PUT', headers: { 'content-type': blob.type || 'image/webp', 'x-edit-key': key }, body: blob,
    }).catch(() => null);
    if (!res?.ok) return;
    sent.add(media);
    localStorage.setItem(memo, JSON.stringify([...sent]));
  }
}

/** Sends the brand as it is now to its live link. */
export async function pushLive(client: Client): Promise<LiveResult> {
  if (!client.live) return { ok: false, reason: 'gone' };
  try {
    const res = await fetch(`${API}?id=${encodeURIComponent(client.live.id)}`, {
      method: 'PUT', headers: { 'content-type': 'application/json', 'x-edit-key': client.live.key }, body: JSON.stringify(shareable(client).client),
    });
    const r = reasonFor(res);
    if (r.ok) await pushMedia(client);
    return r;
  } catch {
    return { ok: false, reason: 'offline' };
  }
}

/** Takes the live link down: whoever has it sees "this link has been taken down". */
export async function stopLive(client: Client): Promise<LiveResult> {
  if (!client.live) return { ok: true };
  try {
    const res = await fetch(`${API}?id=${encodeURIComponent(client.live.id)}`, { method: 'DELETE', headers: { 'x-edit-key': client.live.key } });
    return reasonFor(res);
  } catch {
    return { ok: false, reason: 'offline' };
  }
}

/** The brand behind a live link, as it is now. */
async function readLive(hash: string): Promise<Client | null> {
  const id = hash.slice(LIVE.length);
  if (!/^[A-Za-z0-9_-]{12}$/.test(id)) return null;
  try {
    const res = await fetch(`${API}?id=${id}`, { cache: 'no-store' });
    if (!res.ok || !(res.headers.get('content-type') ?? '').includes('json')) return null;
    return checked((await res.json())?.brand as Client | undefined);
  } catch {
    return null;
  }
}

export function isLive(hash = location.hash): boolean {
  return hash.startsWith(LIVE);
}

/** The client inside a share link, or null when the link is broken. */
export async function readShare(hash = location.hash): Promise<Client | null> {
  if (hash.startsWith(LIVE)) return readLive(hash);
  if (!hash.startsWith(PREFIX)) return null;
  try {
    const raw = await pipe(fromBase64Url(hash.slice(PREFIX.length)), new DecompressionStream('deflate-raw'));
    const data = JSON.parse(new TextDecoder().decode(raw));
    return checked(data?.c as Client | undefined);
  } catch {
    return null;
  }
}
