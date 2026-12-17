import type { ReactElement } from 'react';
import type { Client } from '../lib/client';
import type { ResolvedSection, SectionType } from '../lib/sections';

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
  /** The PDF's parts in order, each with its first page, when the book's sections set them. */
  contents?: { name: string; first: number }[];
}

export interface PageDef {
  id: string;
  title: string;
  /** The part of the book it belongs to, shown above its title. */
  section?: string;
  Page: (props: PageProps) => ReactElement;
}

/**
 * The template's design system for the web book: sizes that grow and shrink
 * with the width of the book. Type sizes are CSS lengths, usually clamp() with
 * cqi units, so they follow the book's width rather than the window's.
 */
export interface WebTokens {
  /** The widest the content runs, in pixels. Full-bleed blocks ignore it. */
  maxWidth: number;
  /** Space at the left and right of the content. */
  pad: string;
  /** Space between sections. */
  sectionGap: string;
  gutter: string;
  radius: string;
  type: Record<'display' | 'title' | 'heading' | 'lead' | 'body' | 'small' | 'label', { size: string; line: string; tracking: string }>;
}

export interface WebSectionProps {
  client: Client;
  pairing: Pairing;
  /** Taken from the section's place in the list, starting at 1. */
  number: number;
  /** This section as the client's book has it: its title, layout and changed words. */
  section: ResolvedSection;
  /** Every section in the book, in order, for a contents list. */
  sections: { id: string; title: string }[];
  /** Scrolls the book to a section. */
  jump: (id: string) => void;
  /** The files the book offers to download, in order. */
  assets: WebAsset[];
}

/** One file in the book's Assets list. The screen makes them; templates only draw them. */
/** Where an asset sits in the Assets section. */
export type AssetGroup = 'logo' | 'type' | 'colour' | 'imagery' | 'templates' | 'guide';
export const ASSET_GROUPS: { id: AssetGroup; title: string; note: string }[] = [
  { id: 'logo', title: 'Logo files', note: 'The logo as supplied, in one colour for each background, and as a picture.' },
  { id: 'type', title: 'Typefaces', note: 'The two fonts, and where to get them.' },
  { id: 'colour', title: 'Colours', note: 'Every colour, for the web, for Adobe apps and for other tools.' },
  { id: 'templates', title: 'Templates', note: 'Everyday files in the brand: the email signature, a newsletter header and slides.' },
  { id: 'imagery', title: 'Imagery', note: 'The pictures and films in this guide, as they were uploaded.' },
  { id: 'guide', title: 'The guide', note: 'This guide, for print, for a website and for AI tools.' },
];

export interface WebAsset {
  id: string;
  name: string;
  detail: string;
  format: string;
  run: () => void;
  busy?: boolean;
  group?: AssetGroup;
  /** Opens a page instead of saving a file (a font's page on Google Fonts). */
  href?: string;
  /** Size and dimensions, when known. */
  meta?: string;
}

export type WebSection = (props: WebSectionProps) => ReactElement;

export interface Template {
  id: string;
  name: string;
  /** The print design system: the A4 pages that make the PDF. */
  tokens: TemplateTokens;
  pairings: Pairing[];
  /** The A4 pages of the PDF, in order. */
  pages: PageDef[];
  /** The book on screen: a web page made of sections, in order. */
  web: {
    tokens: WebTokens;
    /** How the template draws each kind of section. */
    sections: Record<SectionType, WebSection>;
    /** The sections a new book starts with, in order. */
    book: SectionType[];
  };
}
