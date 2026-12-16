import { newId, type Client } from './client';

/**
 * The kinds of section a brand book can hold. Every template draws every
 * kind in its own look, so a section added to a book takes on the template's
 * style, and switching templates keeps the book's sections.
 */
export type SectionType =
  | 'introduction'
  | 'logo'
  | 'colour'
  | 'typography'
  | 'applications'
  | 'assets';

export interface SectionLayout {
  id: string;
  name: string;
  /** One line on what the layout does, shown where it is picked. */
  hint: string;
}

export interface SectionKind {
  title: string;
  /** One line on what the section is for, shown in the section library. */
  blurb: string;
  /** The layouts a designer can pick from, first is the default. */
  layouts?: SectionLayout[];
  /** Only one of this kind makes sense in a book. */
  once?: boolean;
}

export const SECTION_KINDS: Record<SectionType, SectionKind> = {
  introduction: { title: 'Introduction', blurb: 'The opening: the name, the logo and a few facts, in the main colour.', once: true },
  logo: { title: 'Logo', blurb: 'The logo in full colour and one colour, its clear space and smallest size.' },
  colour: {
    title: 'Colour',
    blurb: 'Every colour with codes that copy on click, and how much of each to use.',
    layouts: [
      { id: 'mosaic', name: 'Mosaic', hint: 'The palette packed into one field, the main colour largest.' },
      { id: 'proportions', name: 'Proportions', hint: 'One band, each colour as wide as its share of a layout.' },
      { id: 'sheet', name: 'Sheet', hint: 'The main colour beside equal spec tiles.' },
    ],
  },
  typography: { title: 'Typography', blurb: 'The two fonts, large, and the type sizes to use.' },
  applications: { title: 'Applications', blurb: 'The brand at work: a business card and social posts.' },
  assets: { title: 'Assets', blurb: 'The files to download: the PDF, the logo, the colours and the brand data.', once: true },
};

/** One section in a client's book, as saved. */
export interface BookSection {
  /** Unique in the book. The first section of a kind uses the kind's name, so links stay readable. */
  key: string;
  type: SectionType;
  /** The designer's own title; the kind's title when not set. */
  title?: string;
  hidden?: boolean;
  /** One of the kind's layouts; the first when not set. */
  layout?: string;
  /** Words the designer has changed on the page, by slot name. */
  text?: Record<string, string>;
}

/** A section ready to draw: its title and layout worked out. */
export interface ResolvedSection extends BookSection {
  title: string;
  layout: string;
}

export function resolveSection(s: BookSection): ResolvedSection {
  const kind = SECTION_KINDS[s.type];
  return { ...s, title: s.title?.trim() || kind.title, layout: s.layout ?? kind.layouts?.[0]?.id ?? 'default' };
}

/** The client's book: their own list when they have changed it, otherwise the template's starting set. */
export function bookOf(client: Client, defaults: SectionType[]): BookSection[] {
  const known = (client.book ?? []).filter((s) => s.type in SECTION_KINDS);
  return known.length ? known : defaults.map((type) => ({ key: type, type }));
}

/** The sections a reader sees, in order. */
export function visibleSections(client: Client, defaults: SectionType[]): ResolvedSection[] {
  return bookOf(client, defaults).filter((s) => !s.hidden).map(resolveSection);
}

/** A new section of a kind, with a key no other section in the book has. */
export function newSection(type: SectionType, book: BookSection[]): BookSection {
  const taken = new Set(book.map((s) => s.key));
  return { key: taken.has(type) ? `${type}-${newId()}` : type, type };
}

export function updateSection(client: Client, defaults: SectionType[], key: string, change: Partial<BookSection>): Client {
  return { ...client, book: bookOf(client, defaults).map((s) => (s.key === key ? { ...s, ...change } : s)) };
}
