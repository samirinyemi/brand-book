import { coloursFromSvg, hexToRgb, luminance } from './colour';
import type { BookSection } from './sections';
import type { CustomFont } from './custom-fonts';

function saturation(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((n) => n / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return max === 0 ? 0 : (max - min) / max;
}

export interface BrandColour {
  id: string;
  name: string;
  hex: string;
}

export interface Logo {
  svg: string;
  width: number;
  height: number;
  fileName: string;
  /** "light" logos need a dark background to be seen. */
  tone?: 'light' | 'dark';
}

export interface Client {
  id: string;
  name: string;
  logo: Logo;
  /** The brand colours, most important first. One to five. */
  colours: BrandColour[];
  /** Text on a colour switches to one of these, whichever reads better. */
  light: string;
  dark: string;
  /** False when the logo gave us no colours and we put in a starting set. */
  coloursFound: boolean;
  templateId: string;
  pairingId: string;
  /** The designer's own heading or body font, from Google Fonts or a file, in place of the pairing's. */
  fonts?: { heading?: CustomFont; body?: CustomFont };
  /** The book's sections, once the designer has changed them; the template's starting set until then. */
  book?: BookSection[];
  /** A banner in the brand's colours at the start of each chapter of the book on screen. */
  /** A banner at the start of each chapter. On unless switched off. */
  chapterOpeners?: boolean;
  /**
   * A live share link, once made: its id, and the secret key that lets this
   * browser update it. The key never leaves this browser except to update the link.
   */
  live?: { id: string; key: string };
}

export const MAX_COLOURS = 5;
const NAMES = ['Primary', 'Secondary', 'Accent', 'Support', 'Extra'];
const FALLBACK = ['#1F3D2B', '#B84A33', '#E9C46A'];

export function colourName(index: number): string {
  return NAMES[index] ?? `Colour ${index + 1}`;
}

export function newId(): string {
  return Math.random().toString(36).slice(2, 10);
}

export function createClient(name: string, logo: Logo, templateId: string, pairingId: string): Client {
  const found = coloursFromSvg(logo.svg, 7);
  // Very light and very dark colours are kept as the light and dark text colours.
  const lightest = found.filter((h) => luminance(h) > 0.85).sort((a, b) => luminance(b) - luminance(a))[0];
  const darkest = found.filter((h) => luminance(h) < 0.02).sort((a, b) => luminance(a) - luminance(b))[0];
  // Colourful ones lead; greys and black follow, in the order the logo uses them.
  const brand = found
    .filter((h) => h !== lightest && h !== '#FFFFFF')
    .map((hex, order) => ({ hex, order, grey: saturation(hex) < 0.15 }))
    .sort((a, b) => Number(a.grey) - Number(b.grey) || a.order - b.order)
    .map((c) => c.hex)
    .slice(0, MAX_COLOURS);
  const coloursFound = brand.length > 0;
  const hexes = coloursFound ? brand : FALLBACK;
  return {
    id: newId(),
    name: name.trim(),
    logo,
    colours: hexes.map((hex, i) => ({ id: newId(), name: colourName(i), hex })),
    light: lightest && lightest !== '#FFFFFF' ? lightest : '#FFFFFF',
    dark: darkest ?? '#18181B',
    coloursFound,
    templateId,
    pairingId,
  };
}

const KEY = 'brandbook.client.v1';

/** Stage 1 keeps one client in this browser. Saved accounts come in stage 2. */
export function loadClient(): Client | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Client) : null;
  } catch {
    return null;
  }
}

export function storeClient(client: Client | null): void {
  try {
    if (client) localStorage.setItem(KEY, JSON.stringify(client));
    else localStorage.removeItem(KEY);
  } catch {
    // Full or blocked storage: the book still works for this visit.
  }
}
