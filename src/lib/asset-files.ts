// The files the Assets section offers beyond plain text: one-colour logos, a PNG
// of the logo, and the colours as an Adobe swatch file. All made in the browser.
import type { Client } from './client';
import { hexToRgb } from './colour';
import { svgDataUrl } from './svg';

/** The logo in one colour: every fill and stroke that isn't "none" becomes hex. */
export function recolourSvg(svg: string, hex: string): string {
  const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
  const root = doc.documentElement;
  if (doc.querySelector('parsererror') || root.tagName.toLowerCase() !== 'svg') return svg;
  const paint = (v: string | null) => v != null && v.trim() !== '' && v.trim() !== 'none' && !v.trim().startsWith('url(');
  root.querySelectorAll('style').forEach((st) => {
    st.textContent = (st.textContent ?? '').replace(/(fill|stroke)\s*:\s*(?!none)[^;}"]+/g, `$1:${hex}`);
  });
  for (const el of [root, ...root.querySelectorAll('*')]) {
    for (const a of ['fill', 'stroke', 'stop-color']) if (paint(el.getAttribute(a))) el.setAttribute(a, hex);
    const style = el.getAttribute('style');
    if (style) el.setAttribute('style', style.replace(/(fill|stroke|stop-color)\s*:\s*(?!none)[^;]+/g, `$1:${hex}`));
  }
  // Shapes with no fill of their own draw black: give the whole logo the colour.
  if (!root.getAttribute('fill')) root.setAttribute('fill', hex);
  return new XMLSerializer().serializeToString(root);
}

/** The logo drawn as a PNG, `width` pixels wide, on a clear background. */
export async function logoPng(svg: string, width = 2000): Promise<Uint8Array> {
  const img = new Image();
  img.decoding = 'async';
  img.src = svgDataUrl(svg);
  await img.decode();
  const ratio = img.naturalWidth && img.naturalHeight ? img.naturalHeight / img.naturalWidth : 1;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = Math.max(1, Math.round(width * ratio));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No canvas');
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'));
  if (!blob) throw new Error('PNG failed');
  return new Uint8Array(await blob.arrayBuffer());
}

/** The colours as an Adobe Swatch Exchange file (.ase), for Illustrator, Photoshop and InDesign. */
export function aseSwatches(client: Client): Uint8Array {
  const colours = [
    ...client.colours.map((c) => ({ name: c.name, hex: c.hex })),
    { name: 'Light', hex: client.light },
    { name: 'Dark', hex: client.dark },
  ];
  const blocks = colours.map(({ name, hex }) => {
    const label = `${client.name} ${name}`;
    const len = label.length + 1;
    const size = 2 + len * 2 + 4 + 12 + 2;
    const b = new DataView(new ArrayBuffer(6 + size));
    let o = 0;
    b.setUint16(o, 0x0001); o += 2;
    b.setUint32(o, size); o += 4;
    b.setUint16(o, len); o += 2;
    for (let i = 0; i < label.length; i++) { b.setUint16(o, label.charCodeAt(i)); o += 2; }
    b.setUint16(o, 0); o += 2;
    for (const ch of 'RGB ') { b.setUint8(o, ch.charCodeAt(0)); o += 1; }
    for (const n of hexToRgb(hex)) { b.setFloat32(o, n / 255); o += 4; }
    b.setUint16(o, 2);
    return new Uint8Array(b.buffer);
  });
  const head = new DataView(new ArrayBuffer(12));
  'ASEF'.split('').forEach((c, i) => head.setUint8(i, c.charCodeAt(0)));
  head.setUint16(4, 1); head.setUint16(6, 0); head.setUint32(8, blocks.length);
  const total = 12 + blocks.reduce((n, x) => n + x.length, 0);
  const out = new Uint8Array(total);
  out.set(new Uint8Array(head.buffer), 0);
  let at = 12;
  for (const x of blocks) { out.set(x, at); at += x.length; }
  return out;
}

/** Saves bytes or text as a file. */
export function saveFile(fileName: string, data: Uint8Array | string, type: string) {
  const url = URL.createObjectURL(new Blob([data as BlobPart], { type }));
  const a = document.createElement('a');
  a.href = url; a.download = fileName;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** A file's size in plain words. */
export function sizeLabel(bytes: number): string {
  if (bytes < 1000) return `${bytes} B`;
  if (bytes < 1_000_000) return `${Math.round(bytes / 1000)} KB`;
  return `${(bytes / 1_000_000).toFixed(1)} MB`;
}
