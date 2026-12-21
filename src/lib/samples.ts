/**
 * Three made-up businesses for the landing page. Their brand books are drawn by
 * the real templates, the same way a designer's client is, so every page on the
 * landing page is a real Brand Book page, never a picture of one.
 * The names and logos are invented here; they are not real businesses.
 */
import { createClient, type Client } from './client';
import { getTemplate } from '../templates';

const BAKERY = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 160">
  <circle cx="80" cy="80" r="72" fill="#1F4D3A"/>
  <path d="M80 34c14 16 14 34 0 50c-14-16-14-34 0-50z" fill="#FFFFFF"/>
  <path d="M48 92h64v10H48zM56 110h48v10H56z" fill="#FFFFFF"/>
  <text x="176" y="76" font-family="Georgia, 'Times New Roman', serif" font-size="58" font-weight="700" fill="#1F4D3A">Marrow</text>
  <text x="176" y="138" font-family="Georgia, 'Times New Roman', serif" font-size="58" font-weight="700" fill="#E0A526">&amp; Finch</text>
</svg>`;

const COFFEE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 470 150">
  <rect x="6" y="6" width="138" height="138" rx="34" fill="#8C2F1B"/>
  <ellipse cx="75" cy="75" rx="30" ry="44" fill="#FFFFFF" transform="rotate(28 75 75)"/>
  <path d="M60 42c22 18 8 48 30 66" stroke="#8C2F1B" stroke-width="9" fill="none" stroke-linecap="round"/>
  <text x="172" y="72" font-family="'Helvetica Neue', Arial, sans-serif" font-size="56" font-weight="700" fill="#2B1B17">Kola</text>
  <text x="172" y="130" font-family="'Helvetica Neue', Arial, sans-serif" font-size="56" font-weight="400" fill="#D9822B">Coffee</text>
</svg>`;

const SWIM = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 470 150">
  <circle cx="75" cy="75" r="69" fill="#0E6E8C"/>
  <path d="M24 70c12-10 22-10 34 0s22 10 34 0s22-10 34 0" stroke="#FFFFFF" stroke-width="9" fill="none" stroke-linecap="round"/>
  <path d="M24 96c12-10 22-10 34 0s22 10 34 0s22-10 34 0" stroke="#FFFFFF" stroke-width="9" fill="none" stroke-linecap="round"/>
  <text x="168" y="74" font-family="'Helvetica Neue', Arial, sans-serif" font-size="58" font-weight="700" fill="#0E6E8C">Lagoon</text>
  <text x="170" y="128" font-family="'Helvetica Neue', Arial, sans-serif" font-size="40" font-weight="500" fill="#F07C5A">Swim Co.</text>
</svg>`;

function sample(name: string, svg: string, width: number, height: number, file: string, templateId: string): Client {
  const t = getTemplate(templateId);
  return createClient(name, { svg, width, height, fileName: file, tone: 'dark' }, t.id, t.pairings[0].id);
}

/** One made-up client for each template, made once. */
export const SAMPLES: Client[] = [
  sample('Kola Coffee', COFFEE, 470, 150, 'kola-coffee.svg', 'studio'),
  sample('Lagoon Swim Co.', SWIM, 470, 150, 'lagoon-swim.svg', 'index'),
  sample('Marrow & Finch Bakery', BAKERY, 430, 160, 'marrow-and-finch.svg', 'marquee'),
];
