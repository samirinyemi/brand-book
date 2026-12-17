// Everyday files in the brand: an email signature, a newsletter header and a
// slide deck. The words come from the Email and Slides sections (what the
// designer typed there), with plain defaults. All made in the browser.
import type { Client } from './client';
import { textOn } from './colour';
import { logoSvg, rasterLogo, readableOn } from './logo-kit';
import type { Pairing } from '../templates/types';

type Text = Record<string, string> | undefined;
const pick = (t: Text, k: string, d: string) => (t?.[k]?.trim() ? t[k].trim() : d);
const domain = (client: Client) => `${client.name.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'brand'}.com`;

export function emailWords(client: Client, t: Text) {
  return {
    name: pick(t, 'sig-name', 'Your Name'),
    role: pick(t, 'sig-role', `Role, ${client.name}`),
    phone: pick(t, 'sig-phone', '+234 800 000 0000'),
    email: pick(t, 'sig-email', `hello@${domain(client)}`),
    site: pick(t, 'sig-site', domain(client)),
    headline: pick(t, 'news-head', `News from ${client.name}`),
    sub: pick(t, 'news-sub', 'What we have been making this month'),
  };
}

export function slideWords(client: Client, t: Text) {
  const year = new Date().getFullYear();
  return {
    title: pick(t, 's1-title', `${client.name} in ${year}`),
    sub: pick(t, 's1-sub', 'A short introduction'),
    num: pick(t, 's2-num', '01'),
    section: pick(t, 's2-title', 'Where we are going'),
    heading: pick(t, 's3-head', 'Three things to remember'),
    points: [
      pick(t, 's3-p1', 'Lead with the main colour; keep the rest for detail.'),
      pick(t, 's3-p2', 'One idea per slide, said in a few plain words.'),
      pick(t, 's3-p3', 'The logo sits in the corner, never stretched.'),
    ],
    close: pick(t, 's4-title', 'Thank you'),
    contact: pick(t, 's4-contact', `hello@${domain(client)}`),
  };
}

/** The colours every file uses: the main colour, a second, and what reads on each. */
export function officeColours(client: Client) {
  const primary = client.colours[0]?.hex ?? client.dark;
  const second = client.colours[1]?.hex ?? client.dark;
  return { primary, second, onPrimary: textOn(primary, client.light, client.dark), onSecond: textOn(second, client.light, client.dark), light: client.light, dark: client.dark };
}

async function toDataUrl(bytes: Uint8Array): Promise<string> {
  const blob = new Blob([bytes as BlobPart], { type: 'image/png' });
  return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsDataURL(blob); });
}

/** The logo as a PNG for email, `height` pixels tall at twice the size for sharp screens. */
export async function signatureLogo(client: Client, height = 48): Promise<{ data: Uint8Array; width: number; height: number }> {
  const ratio = client.logo.width / Math.max(1, client.logo.height);
  const w = Math.max(1, Math.round(height * ratio));
  const data = await rasterLogo(logoSvg(client, readableOn(client, client.light)), { width: w * 2 });
  return { data, width: w, height };
}

/** The signature as email-safe HTML: one table, inline styles, fonts with safe fallbacks. */
export function signatureHtml(client: Client, pairing: Pairing, words: ReturnType<typeof emailWords>, logo: { src: string; width: number; height: number }): string {
  const c = officeColours(client);
  const accent = textOn(client.light, c.primary, client.dark) === c.primary ? c.primary : client.dark;
  const font = `'${pairing.body.name}', Arial, Helvetica, sans-serif`;
  const head = `'${pairing.heading.name}', Arial, Helvetica, sans-serif`;
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const site = words.site.replace(/^https?:\/\//, '');
  return `<table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:${font};color:${client.dark};">
  <tr>
    <td style="padding:0 16px 0 0;vertical-align:middle;border-right:2px solid ${c.primary};">
      <img src="${logo.src}" width="${logo.width}" height="${logo.height}" alt="${esc(client.name)}" style="display:block;border:0;width:${logo.width}px;height:${logo.height}px;">
    </td>
    <td style="padding:0 0 0 16px;vertical-align:middle;">
      <div style="font-family:${head};font-size:16px;font-weight:${pairing.heading.weight};line-height:20px;color:${client.dark};">${esc(words.name)}</div>
      <div style="font-size:13px;line-height:18px;color:${client.dark};opacity:0.7;">${esc(words.role)}</div>
      <div style="font-size:13px;line-height:18px;padding-top:6px;">
        <a href="tel:${esc(words.phone.replace(/[^+\d]/g, ''))}" style="color:${client.dark};text-decoration:none;">${esc(words.phone)}</a>
        &nbsp;·&nbsp; <a href="mailto:${esc(words.email)}" style="color:${accent};text-decoration:none;">${esc(words.email)}</a>
        &nbsp;·&nbsp; <a href="https://${esc(site)}" style="color:${accent};text-decoration:none;">${esc(site)}</a>
      </div>
    </td>
  </tr>
</table>`;
}

/** Copies the signature as rich text, logo inside, ready to paste into a mail app's signature box. */
export async function copySignature(client: Client, pairing: Pairing, words: ReturnType<typeof emailWords>): Promise<boolean> {
  const logo = await signatureLogo(client);
  const html = signatureHtml(client, pairing, words, { src: await toDataUrl(logo.data), width: logo.width, height: logo.height });
  const plain = `${words.name}\n${words.role}\n${words.phone} · ${words.email} · ${words.site}`;
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([plain], { type: 'text/plain' }) })]);
    return true;
  } catch {
    return false;
  }
}

/** A page with the signature on it and how to install it, plus the logo file beside it. */
export async function signatureFiles(client: Client, pairing: Pairing, words: ReturnType<typeof emailWords>, slug: string) {
  const logo = await signatureLogo(client);
  const sig = signatureHtml(client, pairing, words, { src: `${slug}-signature-logo.png`, width: logo.width, height: logo.height });
  const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${client.name} email signature</title></head>
<body style="font-family:Arial,sans-serif;max-width:640px;margin:48px auto;padding:0 24px;color:#18181B;">
<p style="font-size:13px;color:#666;">Select everything inside the box, copy it, and paste it into your email signature settings
(Gmail: Settings, See all settings, Signature. Outlook: Settings, Mail, Compose and reply. Apple Mail: Settings, Signatures).
Keep ${slug}-signature-logo.png next to this file; in Gmail, if the logo does not show, put it online and use Insert image with its link.</p>
<div style="border:1px dashed #ccc;padding:24px;margin-top:16px;">${sig}</div>
</body></html>`;
  return { html: page, logo: logo.data };
}

async function fontsReady(pairing: Pairing) {
  try {
    await Promise.all([
      document.fonts.load(`${pairing.heading.weight} 64px ${pairing.heading.family}`),
      document.fonts.load(`${pairing.body.weight} 24px ${pairing.body.family}`),
    ]);
  } catch { /* the drawing falls back to the next font */ }
}

/** A newsletter header, 600 × 200 at twice the size: the main colour, the logo and a headline. */
export async function newsletterHeader(client: Client, pairing: Pairing, words: ReturnType<typeof emailWords>): Promise<Uint8Array> {
  await fontsReady(pairing);
  const c = officeColours(client);
  const W = 1200, H = 400, pad = 72;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No canvas');
  ctx.fillStyle = c.primary; ctx.fillRect(0, 0, W, H);
  // The logo, one colour, top left.
  const lh = 64, lw = Math.min(360, lh * (client.logo.width / Math.max(1, client.logo.height)));
  const logoPng = await rasterLogo(logoSvg(client, readableOn(client, c.primary)), { width: Math.round(lw * 2), height: lh * 2 });
  const img = new Image();
  img.src = URL.createObjectURL(new Blob([logoPng as BlobPart], { type: 'image/png' }));
  await img.decode();
  ctx.drawImage(img, pad, pad, lw, lh);
  URL.revokeObjectURL(img.src);
  ctx.fillStyle = c.onPrimary;
  ctx.textBaseline = 'alphabetic';
  // The headline, shrunk to fit one line.
  let size = 72;
  const headFont = (s: number) => `${pairing.heading.weight} ${s}px ${pairing.heading.family}`;
  ctx.font = headFont(size);
  while (ctx.measureText(words.headline).width > W - pad * 2 && size > 28) { size -= 2; ctx.font = headFont(size); }
  ctx.fillText(words.headline, pad, H - pad - 44);
  ctx.globalAlpha = 0.85;
  ctx.font = `${pairing.body.weight} 28px ${pairing.body.family}`;
  ctx.fillText(words.sub, pad, H - pad);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'));
  if (!blob) throw new Error('Header failed');
  return new Uint8Array(await blob.arrayBuffer());
}

/** A four-slide deck as a PowerPoint file: opens in PowerPoint, Keynote and Google Slides. */
export async function slideDeck(client: Client, pairing: Pairing, words: ReturnType<typeof slideWords>): Promise<Uint8Array> {
  const { default: PptxGenJS } = await import('pptxgenjs');
  const c = officeColours(client);
  const hex = (h: string) => h.replace('#', '').toUpperCase();
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 13.33 × 7.5 inches
  pptx.title = `${client.name} slides`;
  pptx.company = client.name;
  const head = pairing.heading.name, body = pairing.body.name;
  const ratio = client.logo.width / Math.max(1, client.logo.height);
  const logoOn = async (bg: string) => {
    const data = await rasterLogo(logoSvg(client, readableOn(client, bg)), { width: 1200 });
    return toDataUrl(data);
  };
  // The logo fitted into a box `w` × `h` inches, at the top left by default.
  const logoBox = (w: number, h: number) => (ratio > w / h ? { w, h: w / ratio } : { w: h * ratio, h });

  // 1. Title, on the main colour.
  const s1 = pptx.addSlide();
  s1.background = { color: hex(c.primary) };
  s1.addImage({ data: await logoOn(c.primary), x: 0.7, y: 0.6, ...logoBox(2.4, 0.9) });
  s1.addText(words.title, { x: 0.7, y: 3.6, w: 11.9, h: 1.8, fontFace: head, fontSize: 60, bold: pairing.heading.weight >= 600, color: hex(c.onPrimary), valign: 'bottom', fit: 'shrink' });
  s1.addText(words.sub, { x: 0.7, y: 5.5, w: 11.9, h: 0.6, fontFace: body, fontSize: 22, color: hex(c.onPrimary) });
  s1.addText(new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }), { x: 0.7, y: 6.5, w: 6, h: 0.4, fontFace: body, fontSize: 12, color: hex(c.onPrimary) });

  // 2. Section divider, on Dark.
  const s2 = pptx.addSlide();
  s2.background = { color: hex(client.dark) };
  s2.addText(words.num, { x: 0.7, y: 0.7, w: 4, h: 1.2, fontFace: head, fontSize: 54, color: hex(c.primary === client.dark ? client.light : c.primary) });
  s2.addText(words.section, { x: 0.7, y: 4.2, w: 11.9, h: 2.0, fontFace: head, fontSize: 54, bold: pairing.heading.weight >= 600, color: hex(client.light), valign: 'bottom', fit: 'shrink' });

  // 3. Content, on Light.
  const s3 = pptx.addSlide();
  s3.background = { color: hex(client.light) };
  s3.addShape(pptx.ShapeType.rect, { x: 0.7, y: 0.7, w: 0.9, h: 0.12, fill: { color: hex(c.primary) }, line: { color: hex(c.primary) } });
  s3.addText(words.heading, { x: 0.7, y: 1.0, w: 11.9, h: 1.3, fontFace: head, fontSize: 40, bold: pairing.heading.weight >= 600, color: hex(client.dark), fit: 'shrink' });
  s3.addText(words.points.map((p) => ({ text: p, options: { bullet: { code: '2014' }, paraSpaceAfter: 14 } })), { x: 0.95, y: 2.6, w: 9, h: 3.6, fontFace: body, fontSize: 24, color: hex(client.dark), valign: 'top' });
  s3.addImage({ data: await logoOn(client.light), x: 11.6, y: 6.5, ...logoBox(1.1, 0.5) });

  // 4. Closing, on the second colour.
  const s4 = pptx.addSlide();
  s4.background = { color: hex(c.second) };
  s4.addText(words.close, { x: 0.7, y: 2.4, w: 11.9, h: 1.8, fontFace: head, fontSize: 72, bold: pairing.heading.weight >= 600, color: hex(c.onSecond), fit: 'shrink' });
  s4.addText(words.contact, { x: 0.7, y: 4.3, w: 11.9, h: 0.6, fontFace: body, fontSize: 22, color: hex(c.onSecond) });
  s4.addImage({ data: await logoOn(c.second), x: 0.7, y: 6.0, ...logoBox(1.8, 0.8) });

  const out = await pptx.write({ outputType: 'uint8array' });
  return out as Uint8Array;
}
