/*
 * The Figma download (Pro): a .zip of SVG files that open in Figma, made in the
 * browser. The logo in full colour, black, white and as an icon, the same
 * versions as Logo assets, with white details inside the logo still cut out of
 * the one-colour ones; and one sheet of the brand's colours, named, with their
 * hex codes. This code loads only when someone downloads.
 */
import { strToU8, zipSync } from 'fflate';
import { bookColours } from '../components/book';
import type { Client, Logo } from './client';
import { saveBlob, slug } from './files';
import { findSymbol, logoStencil } from './logo-versions';

const NS = 'xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const n = (v: number) => String(Math.round(v * 100) / 100);

/** The logo as uploaded, with a width and height so Figma places it at its own size. */
function fullColour(logo: Logo): string {
  const doc = new DOMParser().parseFromString(logo.svg, 'image/svg+xml');
  const root = doc.documentElement;
  if (!root.getAttribute('width')) root.setAttribute('width', n(logo.width));
  if (!root.getAttribute('height')) root.setAttribute('height', n(logo.height));
  if (!root.getAttribute('viewBox')) root.setAttribute('viewBox', `0 0 ${n(logo.width)} ${n(logo.height)}`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n${new XMLSerializer().serializeToString(root)}`;
}

/** The logo's shapes in one colour, white details cut out; drawn inside the current coordinates. */
function stencilBody(logo: Logo, colour: string, prefix: string): { body: string; box: { x: number; y: number; w: number; h: number } } | null {
  const st = logoStencil(logo);
  if (!st) return null;
  const defs = st.markup.replaceAll('__P__', prefix);
  const body = `<defs>${defs}</defs><rect x="${n(st.x)}" y="${n(st.y)}" width="${n(st.w)}" height="${n(st.h)}" fill="${colour}" mask="url(#${prefix}m)"/>`;
  return { body, box: st };
}

function oneColour(logo: Logo, colour: string): string | null {
  const s = stencilBody(logo, colour, 'bb-');
  if (!s) return null;
  const { box } = s;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg ${NS} width="${n(logo.width)}" height="${n(logo.height)}" viewBox="${n(box.x)} ${n(box.y)} ${n(box.w)} ${n(box.h)}">${s.body}</svg>`;
}

/** The icon as Logo assets shows it: the symbol in one colour on a rounded tile of the primary colour. */
function icon(client: Client): string {
  const c = bookColours(client);
  const symbol = findSymbol(client.logo) ?? client.logo;
  const S = 512;
  const inner = S * 0.6;
  const s = stencilBody(symbol, c.onPrimary, 'bb-icon-');
  let art: string;
  if (s) {
    const k = Math.min(inner / s.box.w, inner / s.box.h);
    const tx = (S - s.box.w * k) / 2 - s.box.x * k;
    const ty = (S - s.box.h * k) / 2 - s.box.y * k;
    art = `<g transform="translate(${n(tx)} ${n(ty)}) scale(${Math.round(k * 10000) / 10000})">${s.body}</g>`;
  } else {
    // The logo couldn't be read as shapes: place it as it is.
    const k = Math.min(inner / symbol.width, inner / symbol.height);
    const w = symbol.width * k;
    const h = symbol.height * k;
    const inside = fullColour(symbol).replace(/^<\?xml[^>]*>\s*/, '').replace(/^<svg\b/, `<svg x="${n((S - w) / 2)}" y="${n((S - h) / 2)}"`)
      .replace(/\swidth="[^"]*"/, ` width="${n(w)}"`).replace(/\sheight="[^"]*"/, ` height="${n(h)}"`);
    art = inside;
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg ${NS} width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">`
    + `<rect width="${S}" height="${S}" rx="${S * 0.1875}" fill="${c.primary}"/>${art}</svg>`;
}

/** One sheet: the brand colours, then the two text colours, each named with its hex code. */
function colourSheet(client: Client): string {
  const SW = 200;
  const GAP = 24;
  const PAD = 48;
  const LABEL = 56;
  const rows: { title: string; items: { name: string; hex: string }[] }[] = [
    { title: 'Brand colours', items: client.colours.map((k) => ({ name: k.name, hex: k.hex.toUpperCase() })) },
    { title: 'Text colours', items: [{ name: 'Light', hex: client.light.toUpperCase() }, { name: 'Dark', hex: client.dark.toUpperCase() }] },
  ];
  const cols = Math.max(...rows.map((r) => r.items.length));
  const width = PAD * 2 + cols * SW + (cols - 1) * GAP;
  const rowH = 28 + SW + LABEL;
  const height = PAD * 2 + 40 + rows.length * rowH + (rows.length - 1) * GAP;
  const font = `font-family="Inter, Helvetica, Arial, sans-serif"`;
  let y = PAD;
  let out = `<rect width="${width}" height="${height}" fill="#FFFFFF"/>`
    + `<text x="${PAD}" y="${y + 24}" ${font} font-size="24" font-weight="600" fill="#18181B">${esc(client.name)} colours</text>`;
  y += 40;
  for (const row of rows) {
    out += `<text x="${PAD}" y="${y + 16}" ${font} font-size="12" font-weight="500" letter-spacing="1" fill="#65656B">${esc(row.title.toUpperCase())}</text>`;
    y += 28;
    row.items.forEach((k, i) => {
      const x = PAD + i * (SW + GAP);
      out += `<rect x="${x}" y="${y}" width="${SW}" height="${SW}" rx="16" fill="${k.hex}" stroke="#E2E2DF" stroke-width="1"/>`
        + `<text x="${x}" y="${y + SW + 24}" ${font} font-size="16" font-weight="600" fill="#18181B">${esc(k.name)}</text>`
        + `<text x="${x}" y="${y + SW + 46}" ${font} font-size="14" fill="#65656B">${k.hex}</text>`;
    });
    y += SW + LABEL + GAP;
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg ${NS} width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${out}</svg>`;
}

const README = `These SVG files open in Figma.

Drag them onto a Figma canvas, or use File > Import.
Each one comes in as a frame you can ungroup, recolour and resize.

- logo-full-colour.svg: the logo as supplied
- logo-black.svg and logo-white.svg: one colour, with white details inside the logo cut out
- logo-icon.svg: the symbol on a tile of the main colour
- colours.svg: every brand colour and the two text colours, named, with hex codes

Made with Brand Book.
`;

/** The files, by name inside the zip. Exported for checking. */
export function figmaFiles(client: Client): Record<string, string> {
  const base = slug(client.name);
  const dir = `${base}-figma/`;
  const files: Record<string, string> = {};
  files[`${dir}${base}-logo-full-colour.svg`] = fullColour(client.logo);
  const black = oneColour(client.logo, '#000000');
  const white = oneColour(client.logo, '#FFFFFF');
  if (black) files[`${dir}${base}-logo-black.svg`] = black;
  if (white) files[`${dir}${base}-logo-white.svg`] = white;
  files[`${dir}${base}-logo-icon.svg`] = icon(client);
  files[`${dir}${base}-colours.svg`] = colourSheet(client);
  files[`${dir}Open in Figma.txt`] = README;
  return files;
}

export async function saveFigmaFiles(client: Client): Promise<void> {
  const files = figmaFiles(client);
  const zip = zipSync(Object.fromEntries(Object.entries(files).map(([k, v]) => [k, strToU8(v)])), { level: 6 });
  saveBlob(new Blob([zip as BlobPart], { type: 'application/zip' }), `${slug(client.name)}-figma.zip`);
}
