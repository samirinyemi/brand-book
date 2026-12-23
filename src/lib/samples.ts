/**
 * Three made-up businesses for the landing page. Their brand books are drawn by
 * the real templates, the same way a designer's client is, so every page on the
 * landing page is a real Brand Book page, never a picture of one.
 * The names and logos are invented here; they are not real businesses.
 */
import { createClient, type Client } from './client';
import { getTemplate } from '../templates';

const BAKERY = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 446 160">
  <circle cx="80" cy="80" r="72" fill="#1F4D3A"/>
  <path d="M80 34c14 16 14 34 0 50c-14-16-14-34 0-50z" fill="#FFFFFF"/>
  <path d="M48 92h64v10H48zM56 110h48v10H56z" fill="#FFFFFF"/>
  <text x="192" y="76" font-family="Georgia, 'Times New Roman', serif" font-size="58" font-weight="700" fill="#1F4D3A">Marrow</text>
  <text x="192" y="138" font-family="Georgia, 'Times New Roman', serif" font-size="58" font-weight="700" fill="#E0A526">&amp; Finch</text>
</svg>`;

const COFFEE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 470 150">
  <rect x="6" y="6" width="138" height="138" rx="34" fill="#8C2F1B"/>
  <ellipse cx="75" cy="75" rx="30" ry="44" fill="#FFFFFF" transform="rotate(28 75 75)"/>
  <path d="M60 42c22 18 8 48 30 66" stroke="#8C2F1B" stroke-width="9" fill="none" stroke-linecap="round"/>
  <text x="172" y="72" font-family="'Helvetica Neue', Arial, sans-serif" font-size="56" font-weight="700" fill="#2B1B17">Kola</text>
  <text x="172" y="130" font-family="'Helvetica Neue', Arial, sans-serif" font-size="56" font-weight="400" fill="#D9822B">Coffee</text>
</svg>`;

const SWIM = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 478 150">
  <circle cx="75" cy="75" r="69" fill="#0E6E8C"/>
  <path d="M24 70c12-10 22-10 34 0s22 10 34 0s22-10 34 0" stroke="#FFFFFF" stroke-width="9" fill="none" stroke-linecap="round"/>
  <path d="M24 96c12-10 22-10 34 0s22 10 34 0s22-10 34 0" stroke="#FFFFFF" stroke-width="9" fill="none" stroke-linecap="round"/>
  <text x="176" y="74" font-family="'Helvetica Neue', Arial, sans-serif" font-size="58" font-weight="700" fill="#0E6E8C">Lagoon</text>
  <text x="178" y="128" font-family="'Helvetica Neue', Arial, sans-serif" font-size="40" font-weight="500" fill="#F07C5A">Swim Co.</text>
</svg>`;

function sample(name: string, svg: string, width: number, height: number, file: string, templateId: string): Client {
  const t = getTemplate(templateId);
  return createClient(name, { svg, width, height, fileName: file, tone: 'dark' }, t.id, t.pairings[0].id);
}

/** One made-up client for each template, made once. */
export const SAMPLES: Client[] = [
  sample('Marrow & Finch Bakery', BAKERY, 446, 160, 'marrow-and-finch.svg', 'marquee'),
  sample('Kola Coffee', COFFEE, 470, 150, 'kola-coffee.svg', 'studio'),
  sample('Lagoon Swim Co.', SWIM, 478, 150, 'lagoon-swim.svg', 'index'),
];

/** What the website prints its coloured fields with: the client's own mark, in their colours. */
export interface FieldLook {
  mark: 'bean' | 'wave' | 'leaf' | 'page';
  /** The client's first colour: the website's buttons, lines and tints. */
  brand: string;
  /** Behind the marks. A shade deeper than the brand where the book's cover is that same colour. */
  ground: string;
  ink: string;
  accent: string;
}

/** One for each client in SAMPLES, in the same order. */
export const FIELD_LOOKS: FieldLook[] = [
  { mark: 'leaf', brand: '#1F4D3A', ground: '#1F4D3A', ink: '#5C9079', accent: '#E0A526' },
  { mark: 'bean', brand: '#8C2F1B', ground: '#6B2010', ink: '#B4553A', accent: '#F0A95A' },
  { mark: 'wave', brand: '#0E6E8C', ground: '#0A5169', ink: '#3F92AB', accent: '#F7A58A' },
];

/** Brand Book's own: small pages, in the app's near-black and lime. */
export const OWN_LOOK: FieldLook = { mark: 'page', brand: '#18181B', ground: '#18181B', ink: '#4A4A50', accent: '#D4F25C' };
