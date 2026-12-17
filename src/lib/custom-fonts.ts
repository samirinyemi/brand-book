/*
 * Fonts beyond the bundled pairings: any Google Fonts family, or a font file
 * the designer uploads. Either can replace the pairing's heading font, its
 * body font, or both. Google fonts load from Google when used; uploaded files
 * are kept with the client. The PDF waits for both before it starts.
 */
import { useEffect, useState } from 'react';
import type { Client } from './client';
import type { Pairing } from '../templates/types';

export type FontSlot = 'heading' | 'body';

export interface CustomFont {
  source: 'google' | 'upload';
  /** The CSS family name, and the name shown in the book. */
  family: string;
  /** Weights the font has. Uploaded files count as one weight that covers all. */
  weights: number[];
  /** Uploaded files only: the font as a data URL. */
  data?: string;
  fileName?: string;
}

export type FontCategory = 'Sans serif' | 'Serif' | 'Display' | 'Mono' | 'Script';

/** Popular Google Fonts families, to search without a key. Any other family name can be typed. */
const LIST: Record<FontCategory, string[]> = {
  'Sans serif': [
    'Inter', 'Inter Tight', 'Geist', 'Manrope', 'DM Sans', 'Plus Jakarta Sans', 'Outfit', 'Figtree', 'Onest', 'Albert Sans',
    'Urbanist', 'Lexend', 'Sora', 'Space Grotesk', 'Schibsted Grotesk', 'Hanken Grotesk', 'Familjen Grotesk', 'Host Grotesk',
    'Instrument Sans', 'Bricolage Grotesque', 'Funnel Sans', 'Funnel Display', 'Archivo', 'Archivo Narrow', 'Barlow',
    'Barlow Condensed', 'IBM Plex Sans', 'IBM Plex Sans Condensed', 'Public Sans', 'Red Hat Display', 'Red Hat Text',
    'Roboto', 'Roboto Flex', 'Open Sans', 'Lato', 'Montserrat', 'Poppins', 'Source Sans 3', 'Nunito', 'Nunito Sans', 'Raleway',
    'Work Sans', 'Rubik', 'Mulish', 'Karla', 'Cabin', 'Josefin Sans', 'Kanit', 'Heebo', 'Assistant', 'Hind', 'Titillium Web',
    'Fira Sans', 'PT Sans', 'Noto Sans', 'Ubuntu', 'Quicksand', 'Varela Round', 'Exo 2', 'Chivo', 'Overpass', 'Be Vietnam Pro',
    'Epilogue', 'Syne', 'Unbounded', 'Golos Text', 'Atkinson Hyperlegible', 'Afacad', 'Gantari', 'Wix Madefor Display',
    'Wix Madefor Text', 'Reddit Sans', 'Rethink Sans', 'Commissioner', 'Jost', 'Questrial', 'Encode Sans', 'Libre Franklin',
    'Asap', 'Saira', 'Signika', 'Tenor Sans', 'Sofia Sans', 'Radio Canada', 'Bai Jamjuree', 'Mona Sans', 'Hubot Sans',
  ],
  Serif: [
    'Playfair Display', 'Playfair', 'Fraunces', 'Instrument Serif', 'Newsreader', 'Source Serif 4', 'Lora', 'Merriweather',
    'Libre Baskerville', 'Cormorant Garamond', 'Cormorant', 'EB Garamond', 'Crimson Pro', 'Crimson Text', 'DM Serif Display',
    'DM Serif Text', 'PT Serif', 'Noto Serif', 'Bitter', 'Spectral', 'Libre Caslon Text', 'Libre Caslon Display', 'Young Serif',
    'Gloock', 'Bodoni Moda', 'Prata', 'Gelasio', 'Literata', 'Alegreya', 'Zilla Slab', 'Roboto Slab', 'Roboto Serif', 'Arvo',
    'Domine', 'Cardo', 'Old Standard TT', 'Unna', 'Marcellus', 'Cinzel', 'Italiana', 'Besley', 'Brygada 1918', 'Petrona',
    'Piazzolla', 'Castoro', 'Hedvig Letters Serif', 'Radley', 'Rozha One', 'Abhaya Libre', 'Instrument Serif',
  ],
  Display: [
    'Bebas Neue', 'Anton', 'Oswald', 'Archivo Black', 'Big Shoulders Display', 'League Spartan', 'League Gothic', 'Six Caps',
    'Dela Gothic One', 'Climate Crisis', 'Bowlby One', 'Paytone One', 'Shrikhand', 'Alfa Slab One', 'Abril Fatface', 'Righteous',
    'Fjalla One', 'Teko', 'Staatliches', 'Chakra Petch', 'Orbitron', 'Audiowide', 'Bungee', 'Darker Grotesque', 'Tilt Warp',
    'Bagel Fat One', 'Gasoek One', 'Krona One', 'Michroma', 'Poiret One', 'Fredoka', 'Baloo 2', 'Rubik Mono One', 'Monoton',
    'Lobster', 'Major Mono Display',
  ],
  Mono: [
    'JetBrains Mono', 'IBM Plex Mono', 'Space Mono', 'Geist Mono', 'Fira Code', 'Roboto Mono', 'DM Mono', 'Source Code Pro',
    'Inconsolata', 'Red Hat Mono', 'Martian Mono', 'Azeret Mono', 'Courier Prime', 'Ubuntu Mono', 'Spline Sans Mono', 'Chivo Mono',
  ],
  Script: [
    'Caveat', 'Dancing Script', 'Great Vibes', 'Sacramento', 'Pacifico', 'Permanent Marker', 'Kalam', 'Homemade Apple',
    'Mrs Saint Delafield', 'Allura', 'Satisfy', 'Yellowtail',
  ],
};

export const FONT_CATEGORIES = Object.keys(LIST) as FontCategory[];
export const GOOGLE_FONTS: { family: string; category: FontCategory }[] = [];
{
  const seen = new Set<string>();
  for (const category of FONT_CATEGORIES) {
    for (const family of LIST[category]) {
      if (seen.has(family)) continue;
      seen.add(family);
      GOOGLE_FONTS.push({ family, category });
    }
  }
}

const css = (family: string) => `'${family.replace(/'/g, '')}'`;
const fallback = (f: CustomFont) => (GOOGLE_FONTS.find((g) => g.family === f.family)?.category === 'Serif' ? 'Georgia, serif' : 'system-ui, sans-serif');
const nearest = (weights: number[], want: number) => [...weights].sort((a, b) => Math.abs(a - want) - Math.abs(b - want) || b - a)[0] ?? 400;

/** The pairing the book uses: the template's, with the designer's own fonts in place where they chose them. */
export function resolvePairing(base: Pairing, fonts: Client['fonts']): Pairing {
  if (!fonts?.heading && !fonts?.body) return base;
  const heading = fonts.heading
    ? { family: `${css(fonts.heading.family)}, ${fallback(fonts.heading)}`, weight: fonts.heading.source === 'upload' ? 400 : nearest(fonts.heading.weights, base.heading.weight), name: fonts.heading.family }
    : base.heading;
  const body = fonts.body
    ? {
      family: `${css(fonts.body.family)}, ${fallback(fonts.body)}`,
      weight: fonts.body.source === 'upload' ? 400 : nearest(fonts.body.weights, 400),
      strongWeight: fonts.body.source === 'upload' ? 400 : nearest(fonts.body.weights.filter((w) => w > 400), base.body.strongWeight) ?? 400,
      name: fonts.body.family,
    }
    : base.body;
  return { id: `${base.id}+custom`, heading, body };
}

// --- Loading -------------------------------------------------------------------

const loaded = new Map<string, Promise<string>>();

function styleTag(id: string, text: string) {
  let el = document.querySelector<HTMLStyleElement>(`style[data-bb-font="${CSS.escape(id)}"]`);
  if (!el) {
    el = document.createElement('style');
    el.dataset.bbFont = id;
    document.head.appendChild(el);
  }
  el.textContent = text;
}

/**
 * Keeps the Latin sets only (with Latin Extended and the set Google files
 * Yoruba's dotted letters under), so the PDF embeds a few files, not dozens.
 */
function keepLatin(text: string): string {
  const blocks = text.split(/(?=\/\*\s*[\w-]+\s*\*\/)/);
  if (blocks.length < 2) return text;
  const kept = blocks.filter((b) => /^\/\*\s*(latin|latin-ext|vietnamese)\s*\*\//.test(b.trim()));
  return kept.length ? kept.join('') : text;
}

const googleUrl = (family: string, spec = '') =>
  `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family).replace(/%20/g, '+')}${spec}&display=swap`;

/**
 * Loads a Google Fonts family and returns the weights it has. The CSS is put
 * into the page as text, so the PDF maker can read it and embed the files.
 */
export function loadGoogleFont(family: string): Promise<number[]> {
  const key = `google:${family}`;
  if (!loaded.has(key)) {
    loaded.set(key, (async () => {
      // Google answers an unknown family without the header the browser needs, so the
      // browser reports a failed fetch. Either way, that spelling isn't on Google Fonts.
      let reached = false;
      for (const spec of [':wght@400;500;600;700', ':wght@400;600', ':wght@400;700', '']) {
        try {
          const res = await fetch(googleUrl(family, spec));
          reached = true;
          if (res.ok) {
            const text = keepLatin(await res.text());
            styleTag(key, text);
            return text;
          }
        } catch { /* try the next set of weights */ }
      }
      const online = reached || navigator.onLine;
      throw new Error(online
        ? `Google Fonts has no font called “${family}”. Check the spelling, with capitals as on fonts.google.com.`
        : 'Google Fonts didn’t answer. Check your connection and try again.');
    })());
    loaded.get(key)!.catch(() => loaded.delete(key));
  }
  return loaded.get(key)!.then((text) => {
    const weights = [...new Set([...text.matchAll(/font-weight:\s*(\d+)/g)].map((m) => Number(m[1])))].sort((a, b) => a - b);
    return weights.length ? weights : [400];
  });
}

/**
 * A preview of a family's name in its own face, for the picker. It loads only
 * the letters of the name, under a separate family name, so it never stands in
 * for the full font on the page.
 */
export function previewFamily(family: string): string {
  const alias = `bb-preview-${family}`;
  const key = `preview:${family}`;
  if (!loaded.has(key)) {
    const p = fetch(`${googleUrl(family)}&text=${encodeURIComponent(family)}`)
      .then((r) => (r.ok ? r.text() : ''))
      .then((text) => { styleTag(key, text.replace(/font-family:\s*'[^']*'/g, `font-family: ${css(alias)}`)); return text; });
    p.catch(() => loaded.delete(key));
    loaded.set(key, p);
  }
  return `${css(alias)}, system-ui, sans-serif`;
}

function loadUpload(font: CustomFont) {
  if (!font.data) return;
  styleTag(`upload:${font.family}`, `@font-face { font-family: ${css(font.family)}; src: url(${font.data}); font-weight: 100 900; font-style: normal; font-display: block; }`);
}

/** Loads the client's own fonts, if any, and waits until they can be drawn. */
export async function ensureClientFonts(client: Client): Promise<void> {
  const fonts = [client.fonts?.heading, client.fonts?.body].filter(Boolean) as CustomFont[];
  await Promise.all(fonts.map(async (f) => {
    if (f.source === 'google') await loadGoogleFont(f.family).catch(() => undefined);
    else loadUpload(f);
    await Promise.all(f.weights.map((w) => document.fonts.load(`${f.source === 'upload' ? 400 : w} 24px ${css(f.family)}`)));
  }));
}

/** Keeps the client's own fonts loaded while the book is open. True once they are ready. */
export function useClientFonts(client: Client): boolean {
  const key = JSON.stringify([client.fonts?.heading?.family, client.fonts?.body?.family, client.fonts?.heading?.source, client.fonts?.body?.source]);
  const [ready, setReady] = useState(true);
  useEffect(() => {
    let live = true;
    setReady(false);
    ensureClientFonts(client).finally(() => { if (live) setReady(true); });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return ready;
}

// --- Uploads -------------------------------------------------------------------

/** Font files the browser can draw. Kept with the client, so they stay small. */
export const FONT_FILE_TYPES = '.woff2,.woff,.ttf,.otf';
const MAX_BYTES = 1024 * 1024;

export async function readFontFile(file: File): Promise<{ ok: true; font: CustomFont } | { ok: false; message: string }> {
  const ext = file.name.toLowerCase().split('.').pop() ?? '';
  if (!['woff2', 'woff', 'ttf', 'otf'].includes(ext)) {
    return { ok: false, message: 'We need a font file: WOFF2, WOFF, TTF or OTF.' };
  }
  if (file.size > MAX_BYTES) {
    return { ok: false, message: 'That font is over 1 MB. A WOFF2 file of the same font is usually much smaller.' };
  }
  const buffer = await file.arrayBuffer();
  // Name it from the file: "Switzer-Semibold.woff2" becomes "Switzer Semibold".
  const family = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/\s+/g, ' ').trim() || 'Custom font';
  try {
    const face = new FontFace(`bb-check-${Date.now()}`, buffer);
    await face.load();
  } catch {
    return { ok: false, message: 'That file didn’t open as a font. Try exporting it again as WOFF2.' };
  }
  const mime = { woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', otf: 'font/otf' }[ext];
  const data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).replace(/^data:[^;]*;/, `data:${mime};`));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
  return { ok: true, font: { source: 'upload', family, weights: [400], data, fileName: file.name } };
}
