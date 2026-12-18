/*
 * Template 3: Marquee.
 * A dark, loud book: every page is set on the brand's own Dark colour, the type
 * is tall, colour is shown in circles and rings, and section tabs run down the
 * right edge like a ring binder. Like templates 1 and 2, it is a design system
 * (tokens) plus a list of pages, in one file. Every page reads the book's CSS
 * variables (set from these tokens, the client's colours and the chosen pairing
 * in components/book.tsx), plus a few night colours worked out here from the
 * client's own Light and Dark. Page numbers and the tabs come from each page's
 * place in the list.
 */
import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { EMAIL, EmailMessage, LETTER, Letter, mmToPx, webName } from '../components/applications';
import { bookColours, fitLogo, LogoMark } from '../components/book';
import { cmykLabel, contrast, hexToRgb, rgbLabel, rgbToHex, textOn, type RGB } from '../lib/colour';
import type { Client } from '../lib/client';
import type { PageDef, PageProps, Pairing, Template, TemplateTokens } from './types';

const tokens: TemplateTokens = {
  // A4 landscape at 96 pixels to the inch, so screen and PDF share one layout.
  page: { width: 1123, height: 794 },
  margin: 44,
  gutter: 20,
  space: { xs: 6, s: 12, m: 20, l: 28, xl: 40 },
  // Labels and buttons are pills; panels are well rounded.
  radius: { s: 999, m: 24 },
  type: {
    specimen: { size: 240, line: 220, tracking: '-0.02em' },
    display: { size: 150, line: 136, tracking: '-0.02em' },
    title: { size: 64, line: 62, tracking: '-0.01em' },
    heading: { size: 22, line: 26, tracking: '0' },
    body: { size: 13, line: 19, tracking: '0' },
    small: { size: 11, line: 15, tracking: '0.01em' },
    label: { size: 10, line: 12, tracking: '0.14em' },
  },
  measure: 320,
  logo: {
    cover: { width: 250, height: 120 },
    feature: { width: 440, height: 200 },
    construction: { width: 400, height: 170 },
    clearSpace: { width: 280, height: 120 },
    tile: { width: 150, height: 56 },
  },
  clearSpace: 0.5,
  minimum: { screenPx: 22, printMm: 9 },
  gridUnits: 12,
  misuse: { stretch: 1.7, rotate: -10, hue: 110, shadow: 22 },
  scale: [
    { name: 'Display', font: 'head', size: 112, line: 104, tracking: '-0.02em', use: 'Covers, posters and the big moments' },
    { name: 'Headline', font: 'head', size: 72, line: 70, tracking: '-0.01em', use: 'Headlines on posts and banners' },
    { name: 'Title', font: 'head', size: 44, line: 46, tracking: '0', use: 'Page and section titles' },
    { name: 'Lead', font: 'body', size: 22, line: 30, tracking: '-0.005em', use: 'Intros that lead into the text' },
    { name: 'Body', font: 'body', size: 15, line: 23, tracking: '0', use: 'Running text, from emails to the website' },
    { name: 'Small', font: 'body', size: 12, line: 17, tracking: '0.01em', use: 'Captions, notes and small print' },
    { name: 'Label', font: 'body', size: 10, line: 14, tracking: '0.14em', use: 'Labels, tabs and buttons' },
  ],
  // Dark is the ground, so it takes whatever these leave: 45 per cent here.
  proportions: { light: 15, primary: 25, secondary: 10, rest: 5 },
  card: { widthMm: 85, heightMm: 55, padding: 18, name: 15, detail: 8, logo: 44 },
  post: { square: 1080, storyWidth: 1080, storyHeight: 1920, padding: 80, headline: 170, body: 34, logo: 150 },
  tint: 6,
};

// The page's working area, worked out from the tokens, for pieces that need real sizes.
/** The tabs down the right edge. */
const TAB = tokens.space.xl;
const innerWidth = tokens.page.width - 2 * tokens.margin - TAB;
const column = (innerWidth - 11 * tokens.gutter) / 12;
const span = (n: number) => n * column + (n - 1) * tokens.gutter;
/** Height of the content area under the title and above the page number. */
const contentHeight = tokens.page.height - 2 * tokens.margin
  - tokens.type.label.line - tokens.type.title.line - tokens.type.heading.line
  - 3 * tokens.space.m;

const pairings: Pairing[] = [
  {
    id: 'shoulders-public',
    heading: { family: "'Big Shoulders Display', system-ui, sans-serif", weight: 700, name: 'Big Shoulders Display' },
    body: { family: "'Public Sans', system-ui, sans-serif", weight: 400, strongWeight: 600, name: 'Public Sans' },
  },
  {
    id: 'bodoni-karla',
    heading: { family: "'Bodoni Moda', Georgia, serif", weight: 500, name: 'Bodoni Moda' },
    body: { family: "'Karla', system-ui, sans-serif", weight: 400, strongWeight: 600, name: 'Karla' },
  },
  {
    id: 'unbounded-work',
    heading: { family: "'Unbounded', system-ui, sans-serif", weight: 500, name: 'Unbounded' },
    body: { family: "'Work Sans', system-ui, sans-serif", weight: 400, strongWeight: 500, name: 'Work Sans' },
  },
  {
    id: 'cormorant-public',
    heading: { family: "'Cormorant Garamond', Georgia, serif", weight: 500, name: 'Cormorant Garamond' },
    body: { family: "'Public Sans', system-ui, sans-serif", weight: 400, strongWeight: 600, name: 'Public Sans' },
  },
];

// ---------------------------------------------------------------------------
// Shared pieces, all reading the book's variables.

const v = (name: string) => `var(--bb-${name})`;
const text = (kind: keyof TemplateTokens['type']): CSSProperties => ({
  fontSize: v(`t-${kind}-size`),
  lineHeight: v(`t-${kind}-line`),
  letterSpacing: v(`t-${kind}-tracking`),
});
const head = (kind: keyof TemplateTokens['type']): CSSProperties => ({
  ...text(kind),
  fontFamily: v('head'),
  fontWeight: v('head-weight') as unknown as number,
  margin: 0,
});
const label: CSSProperties = {
  ...text('label'),
  fontFamily: v('body'),
  fontWeight: v('body-strong') as unknown as number,
  textTransform: 'uppercase',
};
const two = (n: number) => String(n).padStart(2, '0');
const grid = (cols: number): CSSProperties => ({
  display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, columnGap: v('gutter'),
});
const hair = `1px solid ${v('n-rule')}`;
const round1 = (n: number) => String(Math.round(n * 10) / 10);

function mixHex(a: string, b: string, amountOfA: number): string {
  const x = hexToRgb(a);
  const y = hexToRgb(b);
  const t = amountOfA / 100;
  return rgbToHex([0, 1, 2].map((i) => x[i] * t + y[i] * (1 - t)) as RGB);
}

/**
 * The night colours: muted text, rules, the resting tabs and the accent, all
 * worked out from the client's own colours for a page set on Dark.
 */
function nightColours(client: Client) {
  const c = bookColours(client);
  let muted = mixHex(c.light, c.dark, 66);
  if (contrast(muted, c.dark) < 4.5) muted = c.light;
  // The first brand colour that reads as text on Dark, or Light when none does.
  const accent = [c.primary, c.secondary, c.accent].find((h) => contrast(h, c.dark) >= 4.5) ?? c.light;
  return {
    ...c, muted, accent,
    rule: mixHex(c.light, c.dark, 22),
    tab: mixHex(c.light, c.dark, 9),
    onAccent: textOn(accent, c.light, c.dark),
  };
}

function nightVars(client: Client): CSSProperties {
  const n = nightColours(client);
  return {
    '--bb-n-muted': n.muted, '--bb-n-accent': n.accent, '--bb-n-on-accent': n.onAccent,
    '--bb-n-rule': n.rule, '--bb-n-tab': n.tab,
  } as CSSProperties;
}

/** An outline for a block of colour that would melt into the Dark ground. */
function edgeOnDark(hex: string, client: Client): string {
  return contrast(hex, client.dark) < 1.5 ? `inset 0 0 0 1px ${v('n-rule')}` : 'none';
}

/** The book's sections, each with the number of its first page, from the book's order (added pages included). */
function sections(book: PageProps['book']): { name: string; first: number }[] {
  const out: { name: string; first: number }[] = [];
  book.forEach((p, i) => {
    if (p.section && !out.some((s) => s.name === p.section)) out.push({ name: p.section, first: i + 1 });
  });
  return out;
}

/**
 * Big type that shrinks to fit its box (it never grows), so long names and wide
 * fonts never spill. On one line unless `wrap`, when it fits the box's height too.
 */
function Fit({ as = 'div', kind, wrap = false, style, children }: {
  as?: 'div' | 'h1' | 'h2' | 'p' | 'span'; kind: keyof TemplateTokens['type']; wrap?: boolean;
  style?: CSSProperties; children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let live = true;
    const fit = () => {
      if (!live || !el.clientWidth) return;
      let k = 1;
      el.style.setProperty('--fit', '1');
      for (let i = 0; i < 12; i++) {
        const w = el.scrollWidth / el.clientWidth;
        const h = wrap && el.clientHeight ? el.scrollHeight / el.clientHeight : 1;
        if (w <= 1.002 && h <= 1.002) break;
        k = Math.max(0.2, (k / Math.max(w, Math.sqrt(h))) * 0.99);
        el.style.setProperty('--fit', k.toFixed(3));
      }
    };
    fit();
    document.fonts?.ready.then(fit, () => undefined);
    return () => { live = false; };
  });
  const Tag = as as 'div';
  return (
    <Tag ref={ref} style={{
      ...head(kind),
      fontSize: `calc(${v(`t-${kind}-size`)} * var(--fit, 1))`,
      lineHeight: `calc(${v(`t-${kind}-line`)} * var(--fit, 1))`,
      whiteSpace: wrap ? 'normal' : 'nowrap', overflowWrap: 'normal', minWidth: 0, display: 'block',
      ...style,
    }}>
      {children}
    </Tag>
  );
}

/** A pill label, outlined in the colour of its text. */
function Pill({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <span style={{ ...label, display: 'inline-flex', alignItems: 'center', borderRadius: v('radius-s'), padding: `${tokens.space.xs / 2}px ${tokens.space.s * 0.75}px`, boxShadow: 'inset 0 0 0 1px currentColor', whiteSpace: 'nowrap', ...style }}>
      {children}
    </span>
  );
}

const dot: CSSProperties = { width: tokens.space.xs, height: tokens.space.xs, borderRadius: '50%', background: v('n-accent'), flex: 'none' };

/** Every page's ground: the brand's Dark, with the night colours set. */
function Night({ client, children }: { client: Client; children: ReactNode }) {
  return (
    <div style={{ position: 'absolute', inset: 0, background: v('dark'), color: v('light'), ...nightVars(client) }}>
      {children}
    </div>
  );
}

/** The section tabs down the right edge. The current section's tab is in the main colour. */
function Tabs({ book, section }: { book: PageProps['book']; section?: string }) {
  return (
    <nav aria-label="Sections" style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: TAB, display: 'flex', flexDirection: 'column', gap: tokens.space.xs / 2 }}>
      {sections(book).map((s) => {
        const on = s.name === section;
        return (
          <div key={s.name} style={{
            flex: 1, minHeight: 0, background: on ? v('primary') : v('n-tab'), color: on ? v('on-primary') : v('n-muted'),
            borderRadius: `${tokens.radius.m / 2}px 0 0 ${tokens.radius.m / 2}px`,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: `${tokens.space.s}px 0`,
          }}>
            <span style={{ ...label, writingMode: 'vertical-rl', transform: 'rotate(180deg)', whiteSpace: 'nowrap' }}>{s.name}</span>
            <span style={{ ...label, letterSpacing: 0 }}>{two(s.first)}</span>
          </div>
        );
      })}
    </nav>
  );
}

/** The frame every inside page shares: the tabs, a running head, a big title, the content and the page number. */
function Shell({ number, total, title, intro, client, section, book, children }: PageProps & {
  title: string; intro: ReactNode; children: ReactNode;
}) {
  return (
    <Night client={client}>
      <Tabs book={book} section={section} />
      <div style={{ position: 'absolute', left: tokens.margin, top: tokens.margin, bottom: tokens.margin, right: TAB + tokens.margin, display: 'flex', flexDirection: 'column', gap: v('space-m') }}>
        <header style={{ ...label, display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: v('n-muted') }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: v('space-xs') }}><span style={dot} />{section ?? 'Brand guidelines'}</span>
          <span>{client.name}</span>
        </header>
        <div style={{ ...grid(12), alignItems: 'end', height: tokens.type.title.line }}>
          <Fit as="h2" kind="title" style={{ gridColumn: 'span 7' }}>{title}</Fit>
          <p style={{ ...text('small'), gridColumn: '8 / span 5', margin: 0, color: v('n-muted') }}>{intro}</p>
        </div>
        <div style={{ flex: 1, minHeight: 0, minWidth: 0, display: 'flex', flexDirection: 'column' }}>{children}</div>
        <footer style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', height: tokens.type.heading.line }}>
          <span style={{ display: 'flex', alignItems: 'baseline', gap: v('space-xs') }}>
            <span style={{ ...head('heading'), color: v('n-accent') }}>{two(number)}</span>
            <span style={{ ...label, color: v('n-muted') }}>of {two(total)}</span>
          </span>
          <span style={{ ...label, color: v('n-muted') }}>Brand guidelines · Version 1.0</span>
        </footer>
      </div>
    </Night>
  );
}

/** A short titled note: a hairline, a label in the accent, then the text. */
function Fact({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: v('space-xs'), borderTop: hair, paddingTop: v('space-s'), minWidth: 0 }}>
      <span style={{ ...label, color: v('n-accent') }}>{title}</span>
      <span style={{ overflowWrap: 'anywhere' }}>{children}</span>
    </div>
  );
}

/**
 * Where a full-colour logo sits: on a Light panel, or straight on the Dark
 * ground when the logo itself is light, so it never vanishes.
 */
function logoPanel(client: Client) {
  const onDark = client.logo.tone === 'light';
  return {
    onDark,
    bg: onDark ? v('n-tab') : v('light'),
    ink: onDark ? v('n-muted') : v('muted'),
    strong: onDark ? v('light') : v('dark'),
  };
}

const panel: CSSProperties = {
  position: 'relative', overflow: 'hidden', minWidth: 0, minHeight: 0, borderRadius: v('radius-m'),
  display: 'flex', alignItems: 'center', justifyContent: 'center',
};
/** A label pinned to a panel's top-left corner. */
const corner: CSSProperties = { position: 'absolute', left: tokens.space.m, top: tokens.space.m };

function monthYear(): string {
  return new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}

// ---------------------------------------------------------------------------
// Pages

function Cover({ client, total, book }: PageProps) {
  const disc = span(5);
  return (
    <Night client={client}>
      <Tabs book={book} />
      <div style={{ position: 'absolute', left: tokens.margin, top: tokens.margin, display: 'flex', flexDirection: 'column', gap: v('space-xs'), color: v('n-muted') }}>
        <span style={{ ...label, display: 'flex', alignItems: 'center', gap: v('space-xs'), color: v('light') }}><span style={dot} />Brand guidelines</span>
        <span style={label}>Version 1.0 · {monthYear()}</span>
      </div>
      <div style={{
        position: 'absolute', right: TAB + tokens.margin, top: tokens.margin, width: disc, height: disc, borderRadius: '50%',
        background: v('primary'), boxShadow: edgeOnDark(bookColours(client).primary, client),
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <LogoMark logo={client.logo} {...fitLogo(client.logo, Math.min(tokens.logo.cover.width, disc * 0.6), tokens.logo.cover.height)} colour="var(--bb-on-primary)" />
      </div>
      <div style={{ position: 'absolute', left: tokens.margin, right: TAB + tokens.margin, bottom: tokens.margin, display: 'flex', flexDirection: 'column', gap: v('space-m') }}>
        <Fit as="h1" kind="display" wrap style={{ height: tokens.page.height - 2 * tokens.margin - disc - tokens.space.l - tokens.type.small.line - tokens.space.m }}>
          {client.name}
        </Fit>
        <div style={{ ...text('small'), display: 'flex', justifyContent: 'space-between', borderTop: hair, paddingTop: v('space-s'), color: v('n-muted') }}>
          <span>Logo, colour, type and use</span>
          <span>{total} pages</span>
        </div>
      </div>
    </Night>
  );
}

function LogoPage(props: PageProps) {
  const { client } = props;
  const c = bookColours(client);
  const p = logoPanel(client);
  const primaryName = client.colours[0]?.name ?? 'Primary';
  const versions = [
    { name: `On ${primaryName}`, bg: c.primary, ink: c.onPrimary, edge: edgeOnDark(c.primary, client) },
    { name: 'On Light', bg: c.light, ink: c.dark, edge: 'none' },
    { name: 'On Dark', bg: v('n-tab'), ink: c.light, edge: 'none' },
  ];
  return (
    <Shell {...props} title="Logo" intro={<>The {client.name} logo in full colour, and in one colour for when full colour won’t print or read. Always use the supplied files.</>}>
      <div style={{ ...grid(12), flex: 1, minHeight: 0 }}>
        <div style={{ ...panel, gridColumn: 'span 8', background: p.bg, color: p.ink }}>
          <LogoMark logo={client.logo} {...fitLogo(client.logo, tokens.logo.feature.width, tokens.logo.feature.height)} />
          <Pill style={corner}>Full colour</Pill>
          <span style={{ ...text('small'), position: 'absolute', right: tokens.space.m, bottom: tokens.space.m }}>{client.logo.fileName}</span>
        </div>
        <div style={{ gridColumn: 'span 4', display: 'flex', flexDirection: 'column', gap: v('gutter'), minHeight: 0 }}>
          {versions.map((ver) => (
            <div key={ver.name} style={{ ...panel, flex: 1, background: ver.bg, color: ver.ink, boxShadow: ver.edge }}>
              <LogoMark logo={client.logo} {...fitLogo(client.logo, tokens.logo.tile.width, tokens.logo.tile.height)} colour={ver.ink} />
              <Pill style={corner}>{ver.name}</Pill>
            </div>
          ))}
        </div>
      </div>
    </Shell>
  );
}

const pageList: PageDef[] = [
  { id: 'cover', title: 'Cover', Page: Cover },
  { id: 'logo', title: 'Logo', section: 'Logo', Page: LogoPage },
];

export const marquee: Template = {
  id: 'marquee',
  name: 'Marquee',
  description: 'Dark and loud: tall type on the brand’s Dark, colour in circles, and tabs down the edge.',
  tokens,
  pairings,
  pages: pageList,
  layouts: [],
};

// Kept for the pages still to come.
void [X, EMAIL, EmailMessage, LETTER, Letter, mmToPx, webName, cmykLabel, rgbLabel, round1, Fact, Pill, logoPanel, panel, corner, contentHeight];
