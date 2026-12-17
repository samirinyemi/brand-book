/*
 * Pictures and short films the designer adds to a book: their own mock-ups,
 * screens, photos and patterns. The files are too big for the client's saved
 * data, so they live in this browser's IndexedDB, and the book keeps only
 * their ids. A live link copies them to the server, so the client sees them.
 */
import { useEffect, useState } from 'react';

export type MediaKind = 'image' | 'video';

/** One thing in a gallery, as saved in the section's words. */
export interface MediaItem {
  id: string;
  /** The file's id in the store. Not set for a link on its own. */
  media?: string;
  kind?: MediaKind;
  /** Width over height, so the space is kept before the picture loads. */
  ratio?: number;
  title?: string;
  note?: string;
  /** Where the work lives: a Figma file, a website, a folder. http or https only. */
  link?: string;
}

export const MEDIA_TYPES = 'image/png,image/jpeg,image/webp,image/gif,image/avif,video/mp4,video/webm';
const IMAGE_MAX = 12 * 1024 * 1024;
const VIDEO_MAX = 20 * 1024 * 1024;
/** The longest side a picture is kept at: sharp on a large screen and in the PDF, small enough to share. */
const LONG_SIDE = 2400;

const DB = 'brandbook-media';
const STORE = 'files';

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const req = run(t.objectStore(STORE));
    t.oncomplete = () => { resolve(req.result); db.close(); };
    t.onerror = () => { reject(t.error); db.close(); };
  });
}

export const readMedia = (id: string) => tx<Blob | undefined>('readonly', (s) => s.get(id) as IDBRequest<Blob | undefined>);
const writeMedia = (id: string, blob: Blob) => tx('readwrite', (s) => s.put(blob, id));

export function newMediaId() {
  const b = crypto.getRandomValues(new Uint8Array(9));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_');
}

/** Only links a client can safely open. */
export function safeLink(raw: string | undefined): string | undefined {
  const s = raw?.trim();
  if (!s) return undefined;
  try {
    const u = new URL(/^[a-z]+:/i.test(s) ? s : `https://${s}`);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : undefined;
  } catch { return undefined; }
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => { const i = new Image(); i.onload = () => resolve(i); i.onerror = reject; i.src = url; });
}

/** Shrinks a large picture to LONG_SIDE and keeps it as WebP. GIFs keep their movement and stay as they are. */
async function prepareImage(file: File): Promise<{ blob: Blob; ratio: number }> {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const ratio = img.naturalWidth / Math.max(1, img.naturalHeight);
    const scale = Math.min(1, LONG_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    if (file.type === 'image/gif' || (scale === 1 && file.size < 1.5 * 1024 * 1024)) return { blob: file, ratio };
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/webp', 0.88));
    return { blob: blob ?? file, ratio };
  } finally { URL.revokeObjectURL(url); }
}

/** The first frame of a film, kept as a picture so the PDF and slow links have something to show. */
async function posterFor(file: File): Promise<{ blob: Blob | null; ratio: number }> {
  const url = URL.createObjectURL(file);
  try {
    const v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url;
    await new Promise((r, j) => { v.onloadeddata = r; v.onerror = j; setTimeout(r, 4000); });
    v.currentTime = Math.min(0.5, (v.duration || 1) / 3);
    await new Promise((r) => { v.onseeked = r; setTimeout(r, 1500); });
    const ratio = (v.videoWidth || 16) / Math.max(1, v.videoHeight || 9);
    const scale = Math.min(1, 1600 / Math.max(v.videoWidth || 1, v.videoHeight || 1));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round((v.videoWidth || 16) * scale));
    canvas.height = Math.max(1, Math.round((v.videoHeight || 9) * scale));
    canvas.getContext('2d')!.drawImage(v, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/webp', 0.85));
    return { blob, ratio };
  } catch { return { blob: null, ratio: 16 / 9 }; } finally { URL.revokeObjectURL(url); }
}

export type AddResult = { ok: true; item: MediaItem } | { ok: false; message: string };

/** Checks, shrinks and keeps one file. The message, when it fails, is shown to the designer as it is. */
export async function addMediaFile(file: File): Promise<AddResult> {
  const video = file.type.startsWith('video/');
  const image = file.type.startsWith('image/') && file.type !== 'image/svg+xml';
  const name = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
  if (!video && !image) return { ok: false, message: `${file.name} isn't a picture or a film. Use PNG, JPG, WebP, GIF, MP4 or WebM.` };
  if (image && file.size > IMAGE_MAX) return { ok: false, message: `${file.name} is over 12 MB. Export it smaller and try again.` };
  if (video && file.size > VIDEO_MAX) return { ok: false, message: `${file.name} is over 20 MB. Trim or compress the film and try again.` };
  const media = newMediaId();
  try {
    if (video) {
      const poster = await posterFor(file);
      await writeMedia(media, file);
      if (poster.blob) await writeMedia(`${media}.poster`, poster.blob);
      return { ok: true, item: { id: newMediaId(), media, kind: 'video', ratio: poster.ratio, title: name } };
    }
    const { blob, ratio } = await prepareImage(file);
    await writeMedia(media, blob);
    return { ok: true, item: { id: newMediaId(), media, kind: 'image', ratio, title: name } };
  } catch (err) {
    console.error(err);
    return { ok: false, message: `${file.name} couldn't be read. Try saving it again from the app you made it in.` };
  }
}

/** Where a reader of a live link fetches pictures from, when they aren't in this browser. */
let liveSource: string | null = null;
export function setLiveMediaSource(id: string | null) { liveSource = id; }
const remoteUrl = (media: string) => (liveSource ? `/api/share?id=${encodeURIComponent(liveSource)}&media=${encodeURIComponent(media)}` : null);

const urls = new Map<string, string>();

/** A URL for a stored file: from this browser, or from the live link. Null while loading or when it can't be found. */
export function useMediaUrl(media: string | undefined): string | null {
  const [url, setUrl] = useState<string | null>(() => (media ? urls.get(media) ?? null : null));
  useEffect(() => {
    if (!media) { setUrl(null); return; }
    const known = urls.get(media);
    if (known) { setUrl(known); return; }
    let live = true;
    readMedia(media).then((blob) => {
      if (!live) return;
      if (blob) { const u = URL.createObjectURL(blob); urls.set(media, u); setUrl(u); } else setUrl(remoteUrl(media));
    }).catch(() => live && setUrl(remoteUrl(media)));
    return () => { live = false; };
  }, [media]);
  return url;
}

/** The items a section keeps under one field. */
export function readItems(raw: string | undefined): MediaItem[] {
  if (!raw) return [];
  try {
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list.filter((i) => i && typeof i.id === 'string').slice(0, 40) : [];
  } catch { return []; }
}

/** Every stored file a book uses, with its poster, to copy to a live link. */
export function mediaInBook(texts: (Record<string, string> | undefined)[]): string[] {
  const ids = new Set<string>();
  for (const t of texts) {
    if (!t) continue;
    for (const [k, v] of Object.entries(t)) {
      if (!k.endsWith('items')) continue;
      for (const i of readItems(v)) if (i.media) { ids.add(i.media); if (i.kind === 'video') ids.add(`${i.media}.poster`); }
    }
  }
  return [...ids];
}

/** Every piece the book holds, with the section it sits in, for the Assets list. */
export function itemsInBook(sections: { title?: string; type: string; hidden?: boolean; text?: Record<string, string> }[]): { item: MediaItem; where: string }[] {
  const out: { item: MediaItem; where: string }[] = [];
  for (const s of sections) {
    if (s.hidden || !s.text) continue;
    for (const [k, v] of Object.entries(s.text)) if (k.endsWith('items')) for (const item of readItems(v)) if (item.media) out.push({ item, where: s.title ?? s.type });
  }
  return out;
}

const EXT: Record<string, string> = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif', 'video/mp4': 'mp4', 'video/webm': 'webm' };
export const extOf = (type: string) => EXT[type] ?? 'bin';
export const fileNameOf = (item: MediaItem, type: string) =>
  `${(item.title || 'picture').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'picture'}.${extOf(type)}`;

/** Saves one stored file under its title. */
export async function saveMedia(item: MediaItem) {
  if (!item.media) return;
  const blob = await readMedia(item.media);
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = fileNameOf(item, blob.type);
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Everything that can be saved without drawing the PDF, in one ZIP: text files and the book's own pictures. */
export async function saveZip(fileName: string, texts: { name: string; text?: string; data?: Uint8Array }[], pieces: MediaItem[]) {
  const { zipSync, strToU8 } = await import('fflate');
  const files: Record<string, Uint8Array> = {};
  for (const t of texts) files[t.name] = t.data ?? strToU8(t.text ?? '');
  const used = new Set<string>();
  for (const p of pieces) {
    const blob = p.media ? await readMedia(p.media).catch(() => undefined) : undefined;
    if (!blob) continue;
    let name = `pictures/${fileNameOf(p, blob.type)}`;
    for (let n = 2; used.has(name); n++) name = name.replace(/(-\d+)?(\.\w+)$/, `-${n}$2`);
    used.add(name);
    files[name] = new Uint8Array(await blob.arrayBuffer());
  }
  const zip = zipSync(files, { level: 6 });
  const url = URL.createObjectURL(new Blob([zip as BlobPart], { type: 'application/zip' }));
  const a = document.createElement('a');
  a.href = url; a.download = fileName;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
