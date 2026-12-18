import type { ReactElement } from 'react';
import type { Client } from '../lib/client';

/** A heading font and a body font that work together. Every font here is bundled in src/fonts.ts. */
export interface Pairing {
  id: string;
  heading: { family: string; weight: number; name: string };
  body: { family: string; weight: number; strongWeight: number; name: string };
}

/** A template's design system: page size, spacing, corners and type, in page pixels. */
export interface TemplateTokens {
  page: { width: number; height: number };
  margin: number;
  gutter: number;
  space: { xs: number; s: number; m: number; l: number; xl: number };
  radius: { s: number; m: number };
  type: Record<'specimen' | 'display' | 'title' | 'heading' | 'body' | 'small' | 'label', { size: number; line: number; tracking: string }>;
  /** The longest comfortable line of body text. */
  measure: number;
  /** The largest box the logo is fitted into, by where it sits. */
  logo: Record<'cover' | 'feature' | 'construction' | 'clearSpace' | 'tile', { width: number; height: number }>;
  /** Clear space around the logo, as a share of its height. */
  clearSpace: number;
  /** The logo's smallest sizes. */
  minimum: { screenPx: number; printMm: number };
  /** The brand's own type sizes, shown on the type sizes page. */
  scale: { name: string; font: 'head' | 'body'; size: number; line: number; tracking: string; use: string }[];
  /** How much of a layout each colour should cover, in per cent. */
  proportions: { light: number; primary: number; secondary: number; rest: number };
  /** The grid the logo construction page draws: units in the logo's height. */
  gridUnits: number;
  /** How far the wrong-ways page bends the logo, to show what not to do. */
  misuse: { stretch: number; rotate: number; hue: number; shadow: number };
  /** A business card, in millimetres and in card pixels at 96 to the inch. */
  card: { widthMm: number; heightMm: number; padding: number; name: number; detail: number; logo: number };
  /** Social posts, in their own pixels. */
  post: { square: number; storyWidth: number; storyHeight: number; padding: number; headline: number; body: number; logo: number };
  /** How much of the primary colour tints a light panel, 0 to 100. */
  tint: number;
}

export interface PageProps {
  client: Client;
  pairing: Pairing;
  /** Taken from the page's place in the list, starting at 1. */
  number: number;
  total: number;
  /** The part of the book the page belongs to, from the page list. */
  section?: string;
  /** The whole book in order, added pages included, for contents and running indexes. */
  book: { title: string; section?: string }[];
}

export interface PageDef {
  id: string;
  title: string;
  /** The part of the book it belongs to, shown above its title. */
  section?: string;
  /** For a ready-made layout: one line on what it is for, shown in Add a page. */
  blurb?: string;
  Page: (props: PageProps) => ReactElement;
}

export interface Template {
  id: string;
  name: string;
  tokens: TemplateTokens;
  pairings: Pairing[];
  /** One line on the template's look, for Choose template. */
  description: string;
  pages: PageDef[];
  /** Ready-made pages a designer can add, each drawn in this template's look. */
  layouts: PageDef[];
}
