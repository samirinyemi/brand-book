/**
 * Live share links: one brand per link, kept in a private Vercel Blob store.
 *
 *   POST                 a brand  → { id, key }      makes a link
 *   PUT    ?id=          a brand, header x-edit-key   updates it
 *   DELETE ?id=          header x-edit-key            takes it down
 *   GET    ?id=                                       the brand, for the reader
 *
 * There are no accounts yet, so the edit key is the only proof of who may
 * change a link: it is made here, given once to the designer's browser, and
 * only its hash is stored. Readers get the brand and nothing else.
 *
 * Off until a Blob store is connected to the Vercel project (BLOB_STORE_ID
 * or BLOB_READ_WRITE_TOKEN): until then every call answers 503 "off".
 */
import { del, get, put } from '@vercel/blob';
import { z } from 'zod';

declare const process: { env: Record<string, string | undefined> };

/** A brand is small; anything near Vercel's 4.5 MB body limit is not one. */
const MAX_BYTES = 900_000;

/** Only a loose check here: the reader's browser checks logo and colours again before drawing. */
const brandSchema = z.object({
  name: z.string().min(1).max(200),
  logo: z.object({ svg: z.string().min(1).max(MAX_BYTES) }).passthrough(),
  colours: z.array(z.object({ name: z.string().max(80), hex: z.string().max(9) }).passthrough()).min(1).max(12),
  light: z.string().max(9),
  dark: z.string().max(9),
}).passthrough();

const idSchema = z.string().regex(/^[A-Za-z0-9_-]{12}$/);

const on = () => Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);
const path = (id: string) => `live/${id}.json`;
async function hash(key: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Random letters safe in a link: n bytes as base64url. */
function random(n: number): string {
  const bytes = crypto.getRandomValues(new Uint8Array(n));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
const json = (body: unknown, status = 200, extra: Record<string, string> = {}) =>
  Response.json(body, { status, headers: { 'cache-control': 'no-store', ...extra } });

type Stored = { v: 1; keyHash: string; updated: string; brand: unknown };

async function read(id: string): Promise<Stored | null> {
  // Straight from storage, never the cache, so a reader sees the latest edit.
  const res = await get(path(id), { access: 'private', useCache: false });
  if (!res || res.statusCode !== 200) return null;
  return (await new Response(res.stream).json()) as Stored;
}

async function write(id: string, keyHash: string, brand: unknown) {
  const body: Stored = { v: 1, keyHash, updated: new Date().toISOString(), brand };
  await put(path(id), JSON.stringify(body), {
    access: 'private', contentType: 'application/json', allowOverwrite: true, addRandomSuffix: false,
  });
}

/** The brand from the request body, or a reason it was turned away. */
async function brandFrom(request: Request): Promise<{ brand: unknown } | { error: Response }> {
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BYTES) return { error: json({ error: 'too-big' }, 413) };
  const text = await request.text();
  if (text.length > MAX_BYTES) return { error: json({ error: 'too-big' }, 413) };
  let data: unknown;
  try { data = JSON.parse(text); } catch { return { error: json({ error: 'bad-request' }, 400) }; }
  const parsed = brandSchema.safeParse(data);
  return parsed.success ? { brand: parsed.data } : { error: json({ error: 'bad-request' }, 400) };
}

/** True when the request carries the key this link was made with. */
async function owns(stored: Stored, request: Request): Promise<boolean> {
  const key = request.headers.get('x-edit-key') ?? '';
  if (!key || key.length > 100) return false;
  const a = await hash(key);
  const b = String(stored.keyHash ?? '');
  // Compare every character, so the time taken says nothing about how close a guess was.
  let diff = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

function idFrom(request: Request): string | null {
  const id = new URL(request.url).searchParams.get('id') ?? '';
  return idSchema.safeParse(id).success ? id : null;
}

export async function GET(request: Request) {
  if (!on()) return json({ error: 'off' }, 503);
  const id = idFrom(request);
  if (!id) return json({ error: 'not-found' }, 404);
  try {
    const stored = await read(id);
    if (!stored) return json({ error: 'not-found' }, 404);
    return json({ brand: stored.brand, updated: stored.updated });
  } catch (err) {
    console.error('share read failed', err);
    return json({ error: 'failed' }, 502);
  }
}

export async function POST(request: Request) {
  if (!on()) return json({ error: 'off' }, 503);
  const got = await brandFrom(request);
  if ('error' in got) return got.error;
  const id = random(9);
  const key = random(24);
  try {
    await write(id, await hash(key), got.brand);
    return json({ id, key }, 201);
  } catch (err) {
    console.error('share create failed', err);
    return json({ error: 'failed' }, 502);
  }
}

export async function PUT(request: Request) {
  if (!on()) return json({ error: 'off' }, 503);
  const id = idFrom(request);
  if (!id) return json({ error: 'not-found' }, 404);
  const got = await brandFrom(request);
  if ('error' in got) return got.error;
  try {
    const stored = await read(id);
    if (!stored) return json({ error: 'not-found' }, 404);
    if (!(await owns(stored, request))) return json({ error: 'forbidden' }, 403);
    await write(id, stored.keyHash, got.brand);
    return json({ ok: true });
  } catch (err) {
    console.error('share update failed', err);
    return json({ error: 'failed' }, 502);
  }
}

export async function DELETE(request: Request) {
  if (!on()) return json({ error: 'off' }, 503);
  const id = idFrom(request);
  if (!id) return json({ error: 'not-found' }, 404);
  try {
    const stored = await read(id);
    if (!stored) return json({ ok: true });
    if (!(await owns(stored, request))) return json({ error: 'forbidden' }, 403);
    await del(path(id));
    return json({ ok: true });
  } catch (err) {
    console.error('share delete failed', err);
    return json({ error: 'failed' }, 502);
  }
}
