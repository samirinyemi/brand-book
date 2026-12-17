/**
 * Share links without accounts: the whole brand is compressed into the part
 * of the link after "#share=". Browsers never send that part to a server, so
 * nothing is stored anywhere; whoever has the link sees the book, view only.
 *
 * Fonts uploaded as files are left out (they would make the link huge); the
 * book falls back to the look's own pairing for those. Google Fonts travel by
 * name and load as usual.
 */
import type { Client } from './client';
import { isHex } from './colour';

const PREFIX = '#share=';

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
  return { client: { ...client, fonts: Object.keys(fonts).length ? fonts : undefined }, droppedFonts: dropped };
}

export async function shareLink(client: Client): Promise<{ url: string; droppedFonts: string[] }> {
  const { client: c, droppedFonts } = shareable(client);
  const packed = await pipe(new TextEncoder().encode(JSON.stringify({ v: 1, c })), new CompressionStream('deflate-raw'));
  const base = `${location.origin}${location.pathname}`;
  return { url: `${base}${PREFIX}${toBase64Url(packed)}`, droppedFonts };
}

export function hasShare(hash = location.hash): boolean {
  return hash.startsWith(PREFIX);
}

/** The client inside a share link, or null when the link is broken. */
export async function readShare(hash = location.hash): Promise<Client | null> {
  if (!hasShare(hash)) return null;
  try {
    const raw = await pipe(fromBase64Url(hash.slice(PREFIX.length)), new DecompressionStream('deflate-raw'));
    const data = JSON.parse(new TextDecoder().decode(raw));
    const c = data?.c as Client | undefined;
    if (!c || typeof c.name !== 'string' || !c.logo?.svg || !Array.isArray(c.colours)) return null;
    const svg = cleanSvg(c.logo.svg);
    if (!svg) return null;
    // Colours go into styles: only real colour codes get through.
    const colours = c.colours.filter((x) => x && typeof x.name === 'string' && isHex(x.hex));
    if (!colours.length || !isHex(c.light) || !isHex(c.dark)) return null;
    return { ...c, colours, logo: { ...c.logo, svg } };
  } catch {
    return null;
  }
}
