// The small text files the book offers in its Assets list, made in the browser.
import type { Client } from './client';
import { hexToRgb } from './colour';
import type { Pairing } from '../templates/types';

export function slug(text: string, fallback = 'brand'): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || fallback;
}

function allColours(client: Client) {
  return [
    ...client.colours.map((c) => ({ name: c.name, hex: c.hex })),
    { name: 'Light', hex: client.light },
    { name: 'Dark', hex: client.dark },
  ];
}

/** The colours as CSS variables, ready to paste into a website. */
export function coloursCss(client: Client): string {
  const seen = new Set<string>();
  const lines = allColours(client).map(({ name, hex }) => {
    let key = slug(name, 'colour');
    for (let n = 2; seen.has(key); n++) key = `${slug(name, 'colour')}-${n}`;
    seen.add(key);
    return `  --${key}: ${hex.toLowerCase()};`;
  });
  return `/* ${client.name} colours, from Brand Book */\n:root {\n${lines.join('\n')}\n}\n`;
}

/** The brand as data: its name, colours and fonts, for tools and AI. */
export function brandJson(client: Client, pairing: Pairing): string {
  return JSON.stringify({
    name: client.name,
    colours: allColours(client).map(({ name, hex }) => ({ name, hex: hex.toUpperCase(), rgb: hexToRgb(hex) })),
    fonts: {
      heading: { family: pairing.heading.name, weight: pairing.heading.weight },
      body: { family: pairing.body.name, weights: [pairing.body.weight, pairing.body.strongWeight] },
    },
    logo: { file: client.logo.fileName, format: 'svg', width: Math.round(client.logo.width), height: Math.round(client.logo.height) },
    source: 'Brand Book',
  }, null, 2) + '\n';
}
