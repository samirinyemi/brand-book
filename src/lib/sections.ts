import { newId, type Client } from './client';
import { chapterIdOf } from './chapters';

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
  | 'assets'
  | 'statement'
  | 'principles'
  | 'voice'
  | 'misuse'
  | 'motion'
  | 'accessibility'
  | 'grid'
  | 'iconography'
  | 'pattern'
  | 'stationery'
  | 'digital'
  | 'gallery'
  | 'imagery'
  | 'family'
  | 'foundations'
  | 'datacolour'
  | 'social'
  | 'physical'
  | 'contacts'
  | 'email'
  | 'slides'
  | 'text';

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
  /** Where it sits in the section library. */
  group: 'Foundations' | 'Logo' | 'Words' | 'Applications' | 'Blank';
}

export const SECTION_KINDS: Record<SectionType, SectionKind> = {
  introduction: {
    title: 'Introduction', group: 'Foundations', once: true,
    layouts: [
      { id: 'cover', name: 'Cover', hint: 'The look’s own cover, in the main colour.' },
      { id: 'centred', name: 'Centred', hint: 'The logo and name centred on Light.' },
      { id: 'logo', name: 'Logo first', hint: 'The logo alone and large, on the main colour.' },
      { id: 'full', name: 'Full bleed', hint: 'A picture or film fills the screen, the name low on it, the facts beside.' },
      { id: 'centre', name: 'Centre stage', hint: 'The logo alone in the middle of the picture, the words small around it.' },
      { id: 'split', name: 'Split', hint: 'Half the main colour with the name, half your picture.' },
      { id: 'framed', name: 'Framed', hint: 'On Light, your picture in a frame, the name and line under it.' },
      { id: 'band', name: 'Band', hint: 'A band of the main colour across the picture, the logo and name in it.' },
      { id: 'giant', name: 'Giant name', hint: 'The name as large as the page allows, the colours in a strip.' },
      { id: 'bands', name: 'Colour bands', hint: 'The palette as tall bands, the main colour widest, the name on it.' },
      { id: 'crop', name: 'Logo crop', hint: 'The logo so large it runs off the page, the name over it.' },
      { id: 'corners', name: 'Four corners', hint: 'The logo in the middle and one fact in each corner.' },
      { id: 'contents', name: 'With contents', hint: 'The name beside a numbered list of every section.' },
      { id: 'collage', name: 'Collage', hint: 'Up to three of your pictures together under the name.' },
      { id: 'pattern', name: 'Logo pattern', hint: 'The logo repeated small over the main colour, the name on a card.' },
      { id: 'editorial', name: 'Editorial', hint: 'A large headline and a line, your picture running to the edge.' },
    ],
    blurb: 'The opening: the name, the logo and a few facts, over the main colour or your own picture or film.',
  },
  logo: {
    title: 'Logo', group: 'Logo',
    blurb: 'The logo in full colour and one colour, its clear space and smallest size.',
    layouts: [
      { id: 'showcase', name: 'Showcase', hint: 'The logo large, the one-colour versions beside it, then clear space.' },
      { id: 'grid', name: 'Grid', hint: 'Every version in an even grid, the same size.' },
      { id: 'stage', name: 'Stage', hint: 'The logo alone, full width, then the versions in a row.' },
      { id: 'backgrounds', name: 'On colours', hint: 'The logo on every colour in the palette.' },
      { id: 'tall', name: 'Three tiles', hint: 'Tall tiles: on Light, on Dark, and with its clear space marked.' },
      { id: 'notes', name: 'Side notes', hint: 'Each version large, with a short note beside it on when to use it.' },
      { id: 'wide', name: 'Full width', hint: 'The logo alone, as wide as the page.' },
      { id: 'photo', name: 'Colourways', hint: 'The logo in each colourway, and over one of your photographs.' },
      { id: 'guides', name: 'Clear space', hint: 'Clear space drawn like crop marks, from the logo out to the page.' },
      { id: 'ladder', name: 'Size ladder', hint: 'The logo at four sizes, down to the smallest allowed.' },
    ],
  },
  misuse: {
    title: 'Wrong ways', group: 'Logo',
    blurb: 'Six common mistakes with the logo, drawn with the client\'s own logo.',
    layouts: [
      { id: 'grid', name: 'Grid', hint: 'Six tiles, three across.' },
      { id: 'row', name: 'Row', hint: 'One row that runs off the edge and scrolls.' },
      { id: 'pairs', name: 'Do and don\'t', hint: 'The logo as it should be, beside each mistake.' },
      { id: 'large', name: 'Large', hint: 'One mistake at a time, big, with its number.' },
      { id: 'badges', name: 'Badges', hint: 'Wide tiles, each with a round cross in the corner.' },
      { id: 'lists', name: 'Two lists', hint: 'Please do and please don’t, as words only.' },
    ],
  },
  colour: {
    title: 'Colour', group: 'Foundations',
    blurb: 'Every colour with codes that copy on click, and how much of each to use.',
    layouts: [
      { id: 'mosaic', name: 'Mosaic', hint: 'The palette packed into one field, the main colour largest.' },
      { id: 'proportions', name: 'Proportions', hint: 'One band, each colour as wide as its share of a layout.' },
      { id: 'sheet', name: 'Sheet', hint: 'The main colour beside equal spec tiles.' },
      { id: 'stack', name: 'Stack', hint: 'One full-width band per colour, the main colour tallest.' },
      { id: 'swatches', name: 'Swatches', hint: 'Each colour as a card, like a paint chip.' },
      { id: 'tints', name: 'Tints and shades', hint: 'Each colour from lightest tint to deepest shade, nine steps.' },
      { id: 'circles', name: 'Circles', hint: 'Each colour as a circle, as large as its part in a layout.' },
      { id: 'pairs', name: 'Pairings', hint: 'Colours in pairs that read: words on a background, with contrast.' },
      { id: 'gradients', name: 'Gradients', hint: 'Blends made only from the brand colours, with CSS to copy.' },
      { id: 'columns', name: 'Columns', hint: 'Equal tall columns in one row, codes at the foot.' },
      { id: 'squares', name: 'Squares', hint: 'Squares with a small table of codes in the corner.' },
      { id: 'tiers', name: 'Main and supporting', hint: 'The main colours large, the supporting ones smaller under a rule.' },
      { id: 'hero', name: 'Lead colour', hint: 'The main colour across the page, Light and Dark under it, then the rest.' },
      { id: 'stripes', name: 'Stripes', hint: 'One band of stripes in proportion, then each colour’s tints.' },
      { id: 'roles', name: 'Roles', hint: 'A table: each colour, the job it does, and its name in code.' },
      { id: 'inuse', name: 'In use', hint: 'Three small posters showing the colours at work.' },
    ],
  },
  typography: {
    title: 'Typography', group: 'Foundations',
    blurb: 'The two fonts, large, and the type sizes to use.',
    layouts: [
      { id: 'specimen', name: 'Specimen', hint: 'Both fonts large, then the sizes.' },
      { id: 'scale', name: 'Scale', hint: 'The sizes first, each set in its real size.' },
      { id: 'inuse', name: 'In use', hint: 'The fonts setting a short page, then the fonts and sizes.' },
      { id: 'glyphs', name: 'Characters', hint: 'Every letter, number and mark in both fonts.' },
      { id: 'name', name: 'Font names', hint: 'Each font’s name set huge in itself, its details underneath.' },
      { id: 'pair', name: 'Two letters', hint: 'The full character set, and one pair of letters as large as the page.' },
      { id: 'rows', name: 'Alphabet rows', hint: 'The alphabet huge, one row a font, running off the edge.' },
      { id: 'hierarchy', name: 'Hierarchy', hint: 'A sample page on the main colour, each level named in the margin.' },
      { id: 'cards', name: 'Font cards', hint: 'A card for each font: its role, characters and a line set in it.' },
      { id: 'cropped', name: 'Cropped letters', hint: 'Huge letters from both fonts overlapping, cut off at the edges.' },
    ],
  },
  motion: {
    title: 'Motion', group: 'Foundations',
    blurb: 'The logo animated, and the curves and timings for anything that moves.',
    layouts: [
      { id: 'draw', name: 'Draw in', hint: 'The logo is drawn line by line, then filled.' },
      { id: 'rise', name: 'Rise', hint: 'The logo rises and settles into place.' },
      { id: 'build', name: 'Build', hint: 'The logo builds up piece by piece.' },
      { id: 'loops', name: 'Logo loops', hint: 'The logo animating again and again, on four brand colours.' },
      { id: 'curves', name: 'Curves first', hint: 'Each curve large, with what it is for and its code.' },
      { id: 'frames', name: 'Frames', hint: 'The logo animation as five stills, so it reads on paper too.' },
      { id: 'pairs', name: 'Do and don’t', hint: 'Right and wrong movement, side by side.' },
      { id: 'spec', name: 'Spec sheet', hint: 'Every curve and timing in a table, ready to copy.' },
      { id: 'films', name: 'Films first', hint: 'Your own motion files large, the curves under them.' },
    ],
  },
  applications: {
    title: 'Applications', group: 'Applications', blurb: 'The brand at work: a business card, social posts and your own mock-ups.',
    layouts: [
      { id: 'cards', name: 'Card first', hint: 'The business card, its notes, then the posts.' },
      { id: 'posts', name: 'Posts first', hint: 'The social posts large, then the card.' },
      { id: 'wall', name: 'Wall', hint: 'Every piece together on one surface, like a pinned-up wall.' },
      { id: 'catalogue', name: 'Catalogue', hint: 'Every piece on its own even tile, with your mock-ups after.' },
      { id: 'mosaic', name: 'Mosaic', hint: 'Uneven tiles: the card wide, the story tall, your mock-ups round them.' },
      { id: 'stage', name: 'On colour', hint: 'One piece at a time on a full field of a brand colour.' },
      { id: 'lineup', name: 'Line-up', hint: 'Every piece in one row, the same height, on a shelf.' },
      { id: 'specs', name: 'Spec sheet', hint: 'Each piece beside its size, colours, type and logo.' },
      { id: 'mockups', name: 'Mock-ups first', hint: 'Your own mock-ups large, the drawn pieces small under them.' },
    ],
  },
  accessibility: {
    title: 'Contrast', group: 'Foundations',
    blurb: 'Which colours can be read on which, with their contrast and grade.',
    layouts: [
      { id: 'matrix', name: 'Matrix', hint: 'Every colour on every other, in one table.' },
      { id: 'pairs', name: 'Safe pairs', hint: 'Only the pairs that read well, large, best first.' },
    ],
  },
  grid: {
    title: 'Grid and spacing', group: 'Foundations',
    blurb: 'The columns every layout sits on, with the margins and gutter. Change the count in Adjust.',
    layouts: [
      { id: 'columns', name: 'Columns', hint: 'The columns, margins and gutter, on their own.' },
      { id: 'modular', name: 'Modular', hint: 'Columns and rows: a grid of equal modules.' },
      { id: 'spacing', name: 'With spacing', hint: 'The columns, then the steps of space between things.' },
    ],
  },
  iconography: {
    title: 'Icons', group: 'Foundations',
    blurb: 'The icon style: line weight, colour and sizes, with a set drawn in it.',
    layouts: [
      { id: 'grid', name: 'Grid', hint: 'The icons in an even grid, one on the main colour.' },
      { id: 'colour', name: 'On colour', hint: 'The icons on a block of the main colour, then the sizes.' },
    ],
  },
  pattern: {
    title: 'Graphic elements', group: 'Foundations',
    blurb: 'A pattern, a close crop and colour bands, made from the logo and palette, plus your own.',
    layouts: [
      { id: 'tile', name: 'Pattern first', hint: 'The logo pattern large, the others below.' },
      { id: 'crop', name: 'Crop first', hint: 'The close crop large, the others below.' },
      { id: 'bands', name: 'Bands first', hint: 'The colour bands large, the others below.' },
      { id: 'swatches', name: 'Swatches', hint: 'The pattern on each brand colour, with the crop and bands, as even tiles.' },
      { id: 'scales', name: 'Three sizes', hint: 'The same pattern small, medium and large.' },
      { id: 'divider', name: 'Dividers', hint: 'The pattern as a band between blocks of text, and as edge strips.' },
      { id: 'inuse', name: 'In use', hint: 'The pattern on a phone, a box, a banner and a card.' },
      { id: 'full', name: 'Full bleed', hint: 'The pattern filling the width, the name on a card over it.' },
      { id: 'yours', name: 'Yours first', hint: 'Your own patterns large, the drawn ones under them.' },
    ],
  },
  stationery: {
    title: 'Stationery', group: 'Applications',
    blurb: 'A letterhead, an envelope and a compliments slip.',
    layouts: [
      { id: 'set', name: 'The set', hint: 'All three together on one surface.' },
      { id: 'letter', name: 'Letter', hint: 'The letterhead large, with notes.' },
    ],
  },
  digital: {
    title: 'Digital', group: 'Applications',
    blurb: 'The website, an email signature and the profile picture.',
    layouts: [
      { id: 'stack', name: 'Website first', hint: 'The website wide, then the signature and picture.' },
      { id: 'side', name: 'Side by side', hint: 'The website beside the signature and picture.' },
    ],
  },
  gallery: {
    title: 'Showcase', group: 'Applications',
    blurb: 'Your own work: mock-ups, website pages, versions and films, each with a link to where it lives.',
    layouts: [
      { id: 'grid', name: 'Grid', hint: 'Two across, the same size.' },
      { id: 'feature', name: 'Feature', hint: 'The first one wide, the rest three across.' },
      { id: 'stack', name: 'Stack', hint: 'One under the other, full width, at their own shape.' },
      { id: 'moodboard', name: 'Moodboard', hint: 'Packed in columns at their own shapes, like a pinned-up board.' },
      { id: 'row', name: 'Row', hint: 'One row that scrolls sideways.' },
      { id: 'circles', name: 'Cut-outs', hint: 'Round cut-outs in a row that runs off the edge.' },
      { id: 'wall', name: 'Wall', hint: 'Many pictures packed edge to edge, some larger.' },
      { id: 'hero', name: 'Hero and thumbnails', hint: 'One wide picture, small ones under it.' },
      { id: 'rows', name: 'In threes', hint: 'Sets of three tall pictures, each set with a label.' },
    ],
  },
  family: {
    title: 'Logo family', group: 'Logo',
    blurb: 'The logo where it lives: app icon, favicon, profile picture, and set beside the name as lockups.',
    layouts: [
      { id: 'all', name: 'Sizes, then lockups', hint: 'The small sizes first, then the lockups with the name.' },
      { id: 'lockups', name: 'Lockups first', hint: 'The logo with the name, across and stacked, then the sizes.' },
      { id: 'sizes', name: 'Sizes only', hint: 'Just the app icon, favicon and profile picture.' },
    ],
  },
  datacolour: {
    title: 'Colour for data', group: 'Foundations', once: true,
    blurb: 'Chart colours made from the palette: categories, low to high, and either side of a middle, each checked.',
    layouts: [
      { id: 'charts', name: 'With charts', hint: 'Sample bar, line and heat charts, then the palettes and checks.' },
      { id: 'palettes', name: 'Palettes only', hint: 'The three palettes with their codes, and the checks.' },
    ],
  },
  social: {
    title: 'Social templates', group: 'Applications',
    blurb: 'Ready-made posts in the brand: an announcement, a quote, a story and a carousel cover, with words you type.',
    layouts: [
      { id: 'grid', name: 'Grid', hint: 'All four side by side.' },
      { id: 'row', name: 'Row', hint: 'One row you scroll sideways.' },
      { id: 'feed', name: 'Profile grid', hint: 'Nine posts as the feed shows them, with three rules beside.' },
      { id: 'phones', name: 'In the app', hint: 'A profile, a story and a post, each inside a phone.' },
      { id: 'posters', name: 'Two posters', hint: 'The two tall posts, large.' },
      { id: 'stories', name: 'Stories', hint: 'Three full-screen stories side by side.' },
      { id: 'carousel', name: 'Carousel', hint: 'The cover and every slide after it, in a row you swipe.' },
      { id: 'split', name: 'Split posts', hint: 'Posts made of four cells: logo, a word and two colours.' },
    ],
  },
  physical: {
    title: 'Packaging and signage', group: 'Applications',
    blurb: 'The brand on boxes, signs and merchandise, drawn from the logo, plus your own mock-ups.',
    layouts: [
      { id: 'drawn', name: 'Drawn, then yours', hint: 'Packaging, a sign and merchandise drawn from the brand, then any mock-ups you add.' },
      { id: 'yours', name: 'Yours only', hint: 'Only the mock-ups you add (the drawn ones show until you add some).' },
    ],
  },
  email: {
    title: 'Email', group: 'Applications', once: true,
    blurb: 'An email signature to copy straight into Gmail, Outlook or Apple Mail, and a newsletter header.',
    layouts: [
      { id: 'both', name: 'Signature and header', hint: 'The signature beside the newsletter header.' },
      { id: 'signature', name: 'Signature only', hint: 'Just the email signature.' },
    ],
  },
  slides: {
    title: 'Slides', group: 'Applications', once: true,
    blurb: 'A four-slide deck in the brand, with your words, downloaded for PowerPoint, Keynote or Google Slides.',
    layouts: [
      { id: 'grid', name: 'Grid', hint: 'The four slides two by two.' },
      { id: 'stack', name: 'One under another', hint: 'Each slide full width, like a deck.' },
    ],
  },
  contacts: {
    title: 'People and history', group: 'Words', once: true,
    blurb: 'Who looks after the brand and how to reach them, and what changed in the guide and when.',
    layouts: [
      { id: 'all', name: 'People and changes', hint: 'Who to ask, then the list of changes.' },
      { id: 'people', name: 'People only', hint: 'Just who to ask.' },
    ],
  },
  foundations: {
    title: 'Brand foundations', group: 'Words', once: true,
    blurb: 'Mission, vision, values, audience, tagline and a boilerplate paragraph.',
    layouts: [
      { id: 'stack', name: 'Stacked', hint: 'The mission large, then the vision, the values and the rest.' },
      { id: 'colour', name: 'Mission on colour', hint: 'The mission on a block of the main colour.' },
      { id: 'list', name: 'List', hint: 'Each part in a row, its name on the left.' },
    ],
  },
  imagery: {
    title: 'Photography', group: 'Foundations',
    blurb: 'The kind of pictures the brand uses, with what to look for and what to avoid.',
    layouts: [
      { id: 'moodboard', name: 'Moodboard', hint: 'Photos packed in columns, then the rules.' },
      { id: 'feature', name: 'Feature', hint: 'One photo wide, the rest below, then the rules.' },
      { id: 'rules', name: 'Rules first', hint: 'What to look for and avoid, beside the photos.' },
      { id: 'circles', name: 'Cut-outs', hint: 'Round cut-outs in a row that runs off the edge, then the rules.' },
      { id: 'wall', name: 'Wall', hint: 'Many photos packed edge to edge, then the rules.' },
      { id: 'hero', name: 'Hero and thumbnails', hint: 'One wide photo, small ones under it, then the rules.' },
      { id: 'rows', name: 'In threes', hint: 'Sets of three tall photos, each set labelled, then the rules.' },
    ],
  },
  statement: {
    title: 'Statement', group: 'Words',
    blurb: 'One big sentence: the promise, the mission or a line to remember.',
    layouts: [
      { id: 'large', name: 'Large', hint: 'The sentence large, on the page.' },
      { id: 'colour', name: 'On colour', hint: 'The sentence on a full-width block of the main colour.' },
      { id: 'centred', name: 'Centred', hint: 'The sentence in the middle, with room around it.' },
      { id: 'card', name: 'Card', hint: 'The statement in capitals, centred on a soft card.' },
      { id: 'side', name: 'Side label', hint: 'A tinted band, the label left, the statement across the rest.' },
      { id: 'quote', name: 'Quote first', hint: 'A short quote, the statement, then a line that sums it up.' },
    ],
  },
  principles: {
    title: 'Principles', group: 'Words',
    blurb: 'Three ideas the brand lives by, each with a line on what it means.',
    layouts: [
      { id: 'columns', name: 'Columns', hint: 'Three columns side by side.' },
      { id: 'list', name: 'List', hint: 'Large numbered rows, one under the other.' },
      { id: 'numbers', name: 'Numbers', hint: 'Three tiles in the main colour, each with a large number.' },
      { id: 'pillars', name: 'Pillars', hint: 'Three centred cards, title in capitals, a dashed rule between.' },
      { id: 'grid', name: 'Two by two', hint: 'Four principles in a square, titles in the main colour.' },
    ],
  },
  voice: {
    title: 'Tone of voice', group: 'Words',
    blurb: 'How the brand sounds: what it is, what it is not, and an example.',
    layouts: [
      { id: 'pairs', name: 'Pairs', hint: 'We are, and we are not, side by side.' },
      { id: 'cards', name: 'Cards', hint: 'Each trait on its own card.' },
      { id: 'table', name: 'Table', hint: 'What we are, what we are not, and what we do about it.' },
      { id: 'examples', name: 'Examples', hint: 'Four lines we would really write, each with why it works.' },
      { id: 'spectrum', name: 'Spectrum', hint: 'A band of traits, each pointing to the one to avoid.' },
      { id: 'ledger', name: 'Do and don’t', hint: 'For a headline, an error and a button: what to write, and what not.' },
    ],
  },
  text: {
    title: 'New section', group: 'Blank',
    blurb: 'A title and your own words, for anything the other sections don\'t cover.',
    layouts: [
      { id: 'columns', name: 'Two columns', hint: 'A lead on the left, the words on the right.' },
      { id: 'wide', name: 'Wide', hint: 'One wide column of words.' },
      { id: 'quote', name: 'Pull quote', hint: 'A large quote, then the words in two columns.' },
    ],
  },
  assets: {
    title: 'Assets', group: 'Foundations', once: true,
    blurb: 'The files to download: the PDF, the logo, the colours and the brand data.',
  },
};

/** The order kinds appear in the section library. */
export const LIBRARY: SectionType[] = ['foundations', 'statement', 'principles', 'voice', 'text', 'logo', 'family', 'misuse', 'colour', 'accessibility', 'datacolour', 'typography', 'grid', 'iconography', 'pattern', 'motion', 'applications', 'stationery', 'digital', 'email', 'slides', 'social', 'physical', 'gallery', 'imagery', 'contacts', 'introduction', 'assets'];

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

export function setSectionText(client: Client, defaults: SectionType[], key: string, field: string, value: string): Client {
  if (field === 'title') return updateSection(client, defaults, key, { title: value.trim() || undefined });
  const book = bookOf(client, defaults);
  const s = book.find((k) => k.key === key);
  return updateSection(client, defaults, key, { text: { ...s?.text, [field]: value } });
}

/** Adds a section of a kind at a place in the book (by its index in the whole book, hidden ones included). */
export function addSection(client: Client, defaults: SectionType[], type: SectionType, at?: number): { client: Client; key: string } {
  const book = bookOf(client, defaults);
  const s = newSection(type, book);
  // By default a new section goes at the end of its own chapter, so chapters stay together;
  // with no chapter of its kind yet, before Assets, which closes the book.
  const chapter = chapterIdOf(type);
  let last = -1;
  if (chapter) book.forEach((b, j) => { if (chapterIdOf(b.type) === chapter) last = j; });
  const end = last >= 0 ? last + 1 : book.length && book[book.length - 1].type === 'assets' ? book.length - 1 : book.length;
  const i = Math.max(0, Math.min(at ?? end, book.length));
  return { client: { ...client, book: [...book.slice(0, i), s, ...book.slice(i)] }, key: s.key };
}

export function moveSection(client: Client, defaults: SectionType[], key: string, by: -1 | 1): Client {
  const book = [...bookOf(client, defaults)];
  const i = book.findIndex((s) => s.key === key);
  const j = i + by;
  if (i < 0 || j < 0 || j >= book.length) return client;
  [book[i], book[j]] = [book[j], book[i]];
  return { ...client, book };
}

export function removeSection(client: Client, defaults: SectionType[], key: string): Client {
  const book = bookOf(client, defaults).filter((s) => s.key !== key);
  return book.length ? { ...client, book } : client;
}

/** A kind can be added unless it is one-only and already in the book. */
export function canAdd(client: Client, defaults: SectionType[], type: SectionType) {
  return !SECTION_KINDS[type].once || !bookOf(client, defaults).some((s) => s.type === type);
}

/**
 * A fresh set of layouts for the whole book: every section with a choice
 * gets a different one from what it has now, and neighbours avoid sharing
 * the same layout name, so the book keeps changing pace as you scroll.
 */
export function shuffleLayouts(client: Client, defaults: SectionType[], random: () => number = Math.random): Client {
  const book = bookOf(client, defaults);
  let previous = '';
  const next = book.map((s) => {
    const layouts = SECTION_KINDS[s.type].layouts;
    if (!layouts || layouts.length < 2) return s;
    const now = s.layout ?? layouts[0].id;
    const options = layouts.filter((l) => l.id !== now && l.id !== previous);
    const pick = (options.length ? options : layouts.filter((l) => l.id !== now))[Math.floor(random() * Math.max(1, options.length || layouts.length - 1))] ?? layouts[0];
    previous = pick.id;
    return { ...s, layout: pick.id };
  });
  return { ...client, book: next };
}
