// The logo kit: from the one SVG logo the designer uploads, every file a client
// asks for. Colourways, backgrounds, PNG and JPG at any size, favicons and app
// icons, social pictures. All made in the browser, nothing leaves the computer.
import type { Client } from './client';
import { textOn } from './colour';
import { recolourSvg } from './asset-files';
import { svgDataUrl } from './svg';

export interface Colourway { id: string; name: string; hex?: string }
export interface Backdrop { id: string; name: string; hex?: string }

/** The colours a logo can be saved in: as supplied, then one colour each. */
export function colourways(client: Client): Colourway[] {
  const out: Colourway[] = [{ id: 'full', name: 'Full colour' }];
  const seen = new Set<string>();
  const add = (id: string, name: string, hex: string) => {
    if (seen.has(hex.toLowerCase())) return;
    seen.add(hex.toLowerCase());
    out.push({ id, name, hex });
  };
  add('dark', 'Dark', client.dark);
  add('light', 'Light', client.light);
  client.colours.forEach((c) => add(`c-${c.id}`, c.name, c.hex));
  return out;
}

/** What a logo can sit on: nothing, or one of the brand's colours. */
export function backdrops(client: Client): Backdrop[] {
  const out: Backdrop[] = [{ id: 'clear', name: 'Clear' }];
  const seen = new Set<string>();
  const add = (id: string, name: string, hex: string) => {
    if (seen.has(hex.toLowerCase())) return;
    seen.add(hex.toLowerCase());
    out.push({ id, name, hex });
  };
  add('light', 'Light', client.light);
  add('dark', 'Dark', client.dark);
  client.colours.forEach((c) => add(`c-${c.id}`, c.name, c.hex));
  return out;
}

/**
 * The colourway that reads on a backdrop: full colour on Light (unless the logo
 * is itself light), otherwise the readable one of Light or Dark.
 */
export function readableOn(client: Client, bg?: string): Colourway {
  const ways = colourways(client);
  if (!bg) return ways[0];
  if (bg.toLowerCase() === client.light.toLowerCase() && client.logo.tone !== 'light') return ways[0];
  const ink = textOn(bg, client.light, client.dark);
  return ways.find((w) => w.hex?.toLowerCase() === ink.toLowerCase()) ?? ways[0];
}

export function logoSvg(client: Client, way: Colourway): string {
  return way.hex ? recolourSvg(client.logo.svg, way.hex) : client.logo.svg;
}

/** The logo as an SVG on a backdrop, with room round it, for tools that want one file. */
export function logoSvgOn(client: Client, way: Colourway, bg: string, pad = 0.18): string {
  const inner = logoSvg(client, way);
  const doc = new DOMParser().parseFromString(inner, 'image/svg+xml');
  const root = doc.documentElement;
  const vb = (root.getAttribute('viewBox') ?? `0 0 ${parseFloat(root.getAttribute('width') ?? '100')} ${parseFloat(root.getAttribute('height') ?? '100')}`).split(/[\s,]+/).map(Number);
  const [x, y, w, h] = vb;
  const p = Math.max(w, h) * pad;
  const W = w + p * 2, H = h + p * 2;
  root.setAttribute('x', String(p)); root.setAttribute('y', String(p));
  root.setAttribute('width', String(w)); root.setAttribute('height', String(h));
  root.setAttribute('viewBox', `${x} ${y} ${w} ${h}`);
  const body = new XMLSerializer().serializeToString(root);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="100%" height="100%" fill="${bg}"/>${body}</svg>`;
}

async function image(svg: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.decoding = 'async';
  img.src = svgDataUrl(svg);
  await img.decode();
  return img;
}

export interface RasterOptions {
  /** Width in pixels of the whole picture. */
  width: number;
  /** A fixed height (a square icon, a 1200 × 630 card); otherwise the logo's own shape plus padding. */
  height?: number;
  bg?: string;
  /** Room round the logo, as a share of the picture's shorter side (or of the logo's longer side without a fixed height). */
  pad?: number;
  type?: 'image/png' | 'image/jpeg';
}

/** The logo drawn to a picture: any size, on a colour or clear, with room round it. */
export async function rasterLogo(svg: string, o: RasterOptions): Promise<Uint8Array> {
  const img = await image(svg);
  const nw = img.naturalWidth || 1000, nh = img.naturalHeight || 1000;
  const ratio = nh / nw;
  const pad = o.pad ?? 0;
  let W = o.width, H: number, lw: number, lh: number;
  if (o.height) {
    H = o.height;
    const room = Math.min(W, H) * pad;
    const s = Math.min((W - room * 2) / nw, (H - room * 2) / nh);
    lw = nw * s; lh = nh * s;
  } else {
    // The logo's own shape: padding added round it, the whole picture `width` wide.
    const p = pad * Math.max(1, ratio);
    lw = W / (1 + p * 2);
    lh = lw * ratio;
    H = Math.round(lh + lw * p * 2);
  }
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(W)); canvas.height = Math.max(1, Math.round(H));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No canvas');
  const type = o.type ?? 'image/png';
  const bg = o.bg ?? (type === 'image/jpeg' ? '#FFFFFF' : undefined);
  if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, (canvas.width - lw) / 2, (canvas.height - lh) / 2, lw, lh);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, type, 0.92));
  if (!blob) throw new Error('Picture failed');
  return new Uint8Array(await blob.arrayBuffer());
}

/** A Windows/browser .ico holding PNGs at each size. */
export function icoFile(pngs: { size: number; data: Uint8Array }[]): Uint8Array {
  const head = 6 + 16 * pngs.length;
  const total = head + pngs.reduce((n, p) => n + p.data.length, 0);
  const out = new Uint8Array(total);
  const dv = new DataView(out.buffer);
  dv.setUint16(0, 0, true); dv.setUint16(2, 1, true); dv.setUint16(4, pngs.length, true);
  let at = head;
  pngs.forEach((p, i) => {
    const e = 6 + i * 16;
    dv.setUint8(e, p.size >= 256 ? 0 : p.size); dv.setUint8(e + 1, p.size >= 256 ? 0 : p.size);
    dv.setUint8(e + 2, 0); dv.setUint8(e + 3, 0);
    dv.setUint16(e + 4, 1, true); dv.setUint16(e + 6, 32, true);
    dv.setUint32(e + 8, p.data.length, true); dv.setUint32(e + 12, at, true);
    out.set(p.data, at); at += p.data.length;
  });
  return out;
}

export const PNG_SIZES = [256, 512, 1024, 2000, 4000];

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'brand';

/** The background for icons and social pictures: the main colour, or Dark when the main colour is too pale. */
function iconBg(client: Client): string {
  return client.colours[0]?.hex ?? client.dark;
}

export interface KitFile { name: string; data?: Uint8Array; text?: string }

/**
 * Every logo file, in folders, for "Download the logo kit":
 * svg/ (each colourway, and on each backdrop), png/ (each colourway at three sizes,
 * and on each backdrop), jpg/ (on each backdrop), icons/ (favicons, app icons,
 * a web manifest), social/ (profile pictures and a link preview).
 */
export async function logoKit(client: Client, onStep?: (done: number, total: number) => void): Promise<KitFile[]> {
  const name = slug(client.name);
  const ways = colourways(client);
  const bgs = backdrops(client).filter((b) => b.hex);
  const jobs: (() => Promise<KitFile>)[] = [];
  const text = (n: string, t: string) => jobs.push(async () => ({ name: n, text: t }));
  const pic = (n: string, svg: string, o: RasterOptions) => jobs.push(async () => ({ name: n, data: await rasterLogo(svg, o) }));

  for (const w of ways) text(`svg/${name}-logo-${slug(w.name)}.svg`, logoSvg(client, w));
  for (const b of bgs) text(`svg/on-colour/${name}-logo-on-${slug(b.name)}.svg`, logoSvgOn(client, readableOn(client, b.hex), b.hex!));
  for (const w of ways) for (const size of [512, 1024, 2000]) pic(`png/${slug(w.name)}/${name}-logo-${slug(w.name)}-${size}.png`, logoSvg(client, w), { width: size });
  pic(`png/full-colour/${name}-logo-full-colour-4000.png`, logoSvg(client, ways[0]), { width: 4000 });
  for (const b of bgs) {
    const svg = logoSvg(client, readableOn(client, b.hex));
    pic(`png/on-colour/${name}-logo-on-${slug(b.name)}-2000.png`, svg, { width: 2000, bg: b.hex, pad: 0.18 });
    pic(`jpg/${name}-logo-on-${slug(b.name)}-2000.jpg`, svg, { width: 2000, bg: b.hex, pad: 0.18, type: 'image/jpeg' });
  }

  // Icons: the logo square on the main colour.
  const bg = iconBg(client);
  const iconSvg = logoSvg(client, readableOn(client, bg));
  const sq = (size: number, pad = 0.18) => rasterLogo(iconSvg, { width: size, height: size, bg, pad });
  jobs.push(async () => {
    const parts = await Promise.all([16, 32, 48].map(async (s) => ({ size: s, data: await sq(s, 0.1) })));
    return { name: 'icons/favicon.ico', data: icoFile(parts) };
  });
  for (const s of [16, 32]) pic(`icons/favicon-${s}.png`, iconSvg, { width: s, height: s, bg, pad: 0.1 });
  pic('icons/apple-touch-icon.png', iconSvg, { width: 180, height: 180, bg, pad: 0.2 });
  for (const s of [192, 512]) pic(`icons/icon-${s}.png`, iconSvg, { width: s, height: s, bg, pad: 0.2 });
  pic('icons/icon-1024-app-store.png', iconSvg, { width: 1024, height: 1024, bg, pad: 0.22, type: 'image/png' });
  text('icons/favicon.svg', logoSvgOn(client, readableOn(client, bg), bg, 0.12));
  text('icons/site.webmanifest', JSON.stringify({
    name: client.name, short_name: client.name.slice(0, 12), theme_color: bg, background_color: client.light, display: 'standalone',
    icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }],
  }, null, 2));
  text('icons/README.txt', [
    `${client.name}: icons for websites and apps`,
    '',
    'Put these in your website\'s root folder and add to the <head>:',
    '<link rel="icon" href="/favicon.ico" sizes="any">',
    '<link rel="icon" href="/favicon.svg" type="image/svg+xml">',
    '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
    '<link rel="manifest" href="/site.webmanifest">',
    '',
    'icon-1024-app-store.png is for the App Store and Google Play listing.',
  ].join('\n'));

  // Social.
  pic(`social/${name}-profile-400.png`, iconSvg, { width: 400, height: 400, bg, pad: 0.22 });
  pic(`social/${name}-profile-1080.png`, iconSvg, { width: 1080, height: 1080, bg, pad: 0.22 });
  pic(`social/${name}-link-preview-1200x630.png`, iconSvg, { width: 1200, height: 630, bg, pad: 0.3 });
  pic(`social/${name}-cover-1500x500.png`, iconSvg, { width: 1500, height: 500, bg, pad: 0.3 });

  const out: KitFile[] = [];
  for (let i = 0; i < jobs.length; i++) { out.push(await jobs[i]()); onStep?.(i + 1, jobs.length); }
  return out;
}

/** One file, as chosen in the logo picker. */
export async function oneLogo(client: Client, o: { way: Colourway; bg?: string; format: 'svg' | 'png' | 'jpg'; width: number; pad: number }): Promise<{ fileName: string; data: Uint8Array | string; type: string }> {
  const name = slug(client.name);
  const base = `${name}-logo-${slug(o.way.name)}${o.bg ? `-on-${o.bg.replace('#', '').toLowerCase()}` : ''}`;
  if (o.format === 'svg') {
    return { fileName: `${base}.svg`, data: o.bg ? logoSvgOn(client, o.way, o.bg, o.pad) : logoSvg(client, o.way), type: 'image/svg+xml' };
  }
  const jpg = o.format === 'jpg';
  const data = await rasterLogo(logoSvg(client, o.way), { width: o.width, bg: o.bg ?? (jpg ? client.light : undefined), pad: o.bg || jpg ? o.pad : 0, type: jpg ? 'image/jpeg' : 'image/png' });
  return { fileName: `${base}-${o.width}.${jpg ? 'jpg' : 'png'}`, data, type: jpg ? 'image/jpeg' : 'image/png' };
}
