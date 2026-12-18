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
    { name: 'Headline', font: 'head', size: 72, line: 70, tracking: '-0.01em', use: 'Headlines' },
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
function Fit({ as = 'div', kind, base, wrap = false, style, children }: {
  as?: 'div' | 'h1' | 'h2' | 'p' | 'span'; kind: keyof TemplateTokens['type'];
  /** A size of its own, in pixels, for type inside a post or card drawn at its real size. */
  base?: { size: number; line: number };
  wrap?: boolean; style?: CSSProperties; children: ReactNode;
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
      fontSize: `calc(${base ? `${base.size}px` : v(`t-${kind}-size`)} * var(--fit, 1))`,
      lineHeight: `calc(${base ? `${base.line}px` : v(`t-${kind}-line`)} * var(--fit, 1))`,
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

function ordinal(n: number): string {
  return ({ 2: 'half', 3: 'third', 4: 'quarter', 5: 'fifth', 6: 'sixth', 8: 'eighth', 10: 'tenth', 12: 'twelfth' } as Record<number, string>)[n] ?? `1/${n}`;
}

function ConstructionPage(props: PageProps) {
  const { client } = props;
  // The panel fills the content width and most of its height; the notes sit under it.
  const W = span(12);
  const H = Math.round(contentHeight * 0.76);
  // The smallest circle that holds the whole logo (for round profile pictures) must fit the panel too.
  const fitted = fitLogo(client.logo, tokens.logo.construction.width, tokens.logo.construction.height);
  const k = Math.min(1, (H / 2 - tokens.space.m) / (Math.hypot(fitted.width, fitted.height) / 2));
  const size = { width: fitted.width * k, height: fitted.height * k };
  const r = Math.hypot(size.width, size.height) / 2;
  const u = size.height / tokens.gridUnits;
  const wide = size.width / u;
  const left = -size.width / 2;
  const top = -size.height / 2;
  const xs: number[] = [];
  for (let x = left - Math.ceil(W / 2 / u) * u; x <= W / 2; x += u) xs.push(x);
  const ys: number[] = [];
  for (let y = top - Math.ceil(H / 2 / u) * u; y <= H / 2; y += u) ys.push(y);
  const gap = 2 * u;
  const tag = (x: number, y: number, children: ReactNode): ReactNode => (
    <span style={{ ...label, position: 'absolute', left: `calc(50% + ${x}px)`, top: `calc(50% + ${y}px)`, transform: 'translate(-50%, -50%)', color: v('n-on-accent'), background: v('n-accent'), borderRadius: v('radius-s'), padding: `${tokens.space.xs / 2}px ${tokens.space.xs}px`, letterSpacing: 0 }}>{children}</span>
  );
  return (
    <Shell {...props} title="Construction" intro={<>The logo sits on a grid of x, where x is one {ordinal(tokens.gridUnits)} of its height. Measure spacing and line things up in x.</>}>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: v('space-m') }}>
        <div style={{ ...panel, height: H, flex: 'none', background: v('n-tab') }}>
          <svg aria-hidden="true" viewBox={`${-W / 2} ${-H / 2} ${W} ${H}`} preserveAspectRatio="xMidYMid slice"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <g stroke={v('n-rule')} strokeWidth={1} shapeRendering="crispEdges">
              {xs.map((x) => <line key={`x${x}`} x1={x} x2={x} y1={-H / 2} y2={H / 2} />)}
              {ys.map((y) => <line key={`y${y}`} y1={y} y2={y} x1={-W / 2} x2={W / 2} />)}
            </g>
            <circle cx={0} cy={0} r={r} fill="none" stroke={v('n-accent')} strokeWidth={1.5} strokeDasharray="3 6" />
            <g stroke={v('n-accent')} strokeWidth={2} fill="none" shapeRendering="crispEdges">
              <rect x={left} y={top} width={size.width} height={size.height} />
              <line x1={left} x2={-left} y1={top - gap} y2={top - gap} />
              <line x1={left} x2={left} y1={top - gap - u / 2} y2={top - gap + u / 2} />
              <line x1={-left} x2={-left} y1={top - gap - u / 2} y2={top - gap + u / 2} />
              <line y1={top} y2={-top} x1={left - gap} x2={left - gap} />
              <line y1={top} y2={top} x1={left - gap - u / 2} x2={left - gap + u / 2} />
              <line y1={-top} y2={-top} x1={left - gap - u / 2} x2={left - gap + u / 2} />
            </g>
          </svg>
          <LogoMark logo={client.logo} {...size} colour="var(--bb-light)" style={{ position: 'relative' }} />
          {tag(0, top - gap, <>{round1(wide)}x</>)}
          {tag(left - gap, 0, <>{tokens.gridUnits}x</>)}
          <Pill style={{ ...corner, color: v('n-muted') }}>Grid of x</Pill>
        </div>
        <div style={grid(3)}>
          <Fact title="Proportions">{round1(wide)}x wide by {tokens.gridUnits}x tall, about {round1(size.width / size.height)} to 1. Scale the logo only as a whole.</Fact>
          <Fact title="The unit x">One {ordinal(tokens.gridUnits)} of the logo’s height. With the logo {tokens.minimum.screenPx * 4} pixels tall, x is {round1((tokens.minimum.screenPx * 4) / tokens.gridUnits)} pixels.</Fact>
          <Fact title="The circle">The dotted circle is the smallest that holds the whole logo. Use it to place the logo in round frames.</Fact>
        </div>
      </div>
    </Shell>
  );
}

function shareWords(share: number): string {
  return ({ 0.25: 'a quarter', 0.5: 'half', 0.2: 'a fifth', 0.125: 'an eighth' } as Record<number, string>)[share] ?? `${Math.round(share * 100)}%`;
}

function ClearSpacePage(props: PageProps) {
  const { client } = props;
  const p = logoPanel(client);
  const size = fitLogo(client.logo, tokens.logo.clearSpace.width, tokens.logo.clearSpace.height);
  const x = Math.round(size.height * tokens.clearSpace);
  const mark: CSSProperties = { ...head('heading'), position: 'absolute', color: v('n-accent'), lineHeight: 1 };
  const min = tokens.minimum.screenPx;
  return (
    <Shell {...props} title="Clear space" intro={<>Give the logo room. Nothing goes inside its clear space, and it is never smaller than its smallest size.</>}>
      <div style={{ ...grid(12), flex: 1, minHeight: 0 }}>
        <div style={{ gridColumn: 'span 8', display: 'flex', flexDirection: 'column', gap: v('space-m'), minHeight: 0 }}>
          <div style={{ ...panel, flex: 1, background: v('n-tab') }}>
            <Pill style={{ ...corner, color: v('n-muted') }}>Clear space</Pill>
            <div style={{ position: 'relative', padding: x }}>
              {/* The clear space is a band of the accent around the logo, the logo's own box left plain. */}
              <div style={{ position: 'absolute', inset: 0, borderRadius: tokens.space.xs, background: v('n-accent'), opacity: 0.22 }} />
              <div style={{ position: 'absolute', inset: x, background: v('n-tab') }} />
              <div style={{ position: 'absolute', inset: 0, borderRadius: tokens.space.xs, boxShadow: `inset 0 0 0 1px ${v('n-accent')}` }} />
              <LogoMark logo={client.logo} {...size} colour="var(--bb-light)" style={{ position: 'relative' }} />
              <span style={{ ...mark, top: x / 2, left: '50%', transform: 'translate(-50%, -50%)' }}>x</span>
              <span style={{ ...mark, bottom: x / 2, left: '50%', transform: 'translate(-50%, 50%)' }}>x</span>
              <span style={{ ...mark, left: x / 2, top: '50%', transform: 'translate(-50%, -50%)' }}>x</span>
              <span style={{ ...mark, right: x / 2, top: '50%', transform: 'translate(50%, -50%)' }}>x</span>
            </div>
          </div>
          <Fact title="The rule">Leave x on every side, where x is {shareWords(tokens.clearSpace)} of the logo’s height. Text, pictures and the edge of the page all stay outside it.</Fact>
        </div>
        <div style={{ gridColumn: 'span 4', display: 'flex', flexDirection: 'column', gap: v('space-m'), minHeight: 0 }}>
          <div style={{ ...panel, flex: 1, background: p.bg, color: p.ink, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-end', gap: v('space-l'), padding: v('space-m') }}>
            <Pill style={corner}>Smallest size</Pill>
            {[3, 2, 1].map((k) => (
              <div key={k} style={{ display: 'flex', flexDirection: 'column', gap: v('space-xs') }}>
                <LogoMark logo={client.logo} height={min * k} />
                <span style={text('small')}>{min * k} px{k === 1 ? ' · the smallest' : ''}</span>
              </div>
            ))}
          </div>
          <Fact title="Smallest size">{min} pixels tall on screen, {tokens.minimum.printMm} millimetres in print. Any smaller and the details are lost.</Fact>
        </div>
      </div>
    </Shell>
  );
}

function MisusePage(props: PageProps) {
  const { client } = props;
  const p = logoPanel(client);
  const c = bookColours(client);
  const m = tokens.misuse;
  const tile = tokens.logo.tile;
  const base = fitLogo(client.logo, tile.width, tile.height);
  const narrow = fitLogo(client.logo, tile.width / m.stretch, tile.height);
  // Where it gets lost: a dark logo on the Dark ground, or a light one on Light.
  const lost = p.onDark ? { bg: c.light, edge: 'none' } : { bg: c.dark, edge: `inset 0 0 0 1px ${v('n-rule')}` };
  const cases: { says: string; bg: string; edge?: string; logo: ReactNode }[] = [
    { says: 'stretch or squash it', bg: p.bg, logo: <LogoMark logo={client.logo} {...narrow} style={{ transform: `scaleX(${m.stretch})` }} /> },
    { says: 'tilt or turn it', bg: p.bg, logo: <LogoMark logo={client.logo} {...base} style={{ transform: `rotate(${m.rotate}deg)` }} /> },
    { says: 'change its colours', bg: p.bg, logo: <LogoMark logo={client.logo} {...base} style={{ filter: `hue-rotate(${m.hue}deg)` }} /> },
    { says: 'add shadows or glows', bg: p.bg, logo: <LogoMark logo={client.logo} {...base} style={{ filter: `drop-shadow(0 0 ${m.shadow / 2}px ${c.primary}) drop-shadow(${m.shadow / 3}px ${m.shadow / 3}px ${m.shadow / 4}px ${c.dark})` }} /> },
    { says: 'put it where it gets lost', bg: lost.bg, edge: lost.edge, logo: <LogoMark logo={client.logo} {...base} /> },
    {
      says: 'trap it in a shape', bg: p.bg,
      logo: <div style={{ padding: tokens.space.m, borderRadius: '50%', background: c.secondary, display: 'flex' }}><LogoMark logo={client.logo} {...fitLogo(client.logo, tile.width * 0.7, tile.height * 0.7)} /></div>,
    },
  ];
  const badge = tokens.type.heading.line;
  return (
    <Shell {...props} title="Wrong ways" intro={<>Keep the logo as it is. These six mistakes are the most common, and each one makes the brand look careless.</>}>
      <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gridTemplateRows: 'repeat(2, minmax(0, 1fr))', gap: `${v('space-m')} ${v('gutter')}` }}>
        {cases.map((k, i) => (
          <div key={k.says} style={{ display: 'flex', flexDirection: 'column', gap: v('space-xs'), minHeight: 0 }}>
            <div style={{ ...panel, flex: 1, background: k.bg, boxShadow: k.edge ?? 'none' }}>
              {k.logo}
              <span style={{ position: 'absolute', left: tokens.space.s, top: tokens.space.s, width: badge, height: badge, borderRadius: '50%', background: v('n-accent'), color: v('n-on-accent'), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={badge * 0.6} strokeWidth={3} aria-hidden="true" />
              </span>
            </div>
            <span style={{ ...text('small'), display: 'flex', gap: v('space-xs') }}>
              <span style={{ color: v('n-accent') }}>{two(i + 1)}</span>
              Don’t {k.says}
            </span>
          </div>
        ))}
      </div>
    </Shell>
  );
}

function ColoursPage(props: PageProps) {
  const { client } = props;
  const [first] = client.colours;
  const all = [
    ...client.colours.map((k, i) => ({ id: k.id, name: k.name, hex: k.hex, role: i === 0 ? 'Leads the brand' : 'Supports the lead' })),
    { id: 'light', name: 'Light', hex: client.light, role: 'Text, and light panels' },
    { id: 'dark', name: 'Dark', hex: client.dark, role: 'The ground of every page' },
  ];
  const rowH = tokens.type.small.line + 2 * tokens.space.xs;
  const tableH = (all.length + 1) * rowH;
  // The lead colour is the big circle; the rest share the row beside it, by importance.
  const H = contentHeight - tableH - tokens.space.m;
  const lead = Math.min(H, span(5));
  const rest = all.length - 1;
  const small = Math.min(H * 0.6, (span(12) - lead - tokens.gutter - (rest - 1) * tokens.gutter) / rest);
  const row: CSSProperties = { ...grid(12), ...text('small'), alignItems: 'center', height: rowH, borderTop: hair };
  return (
    <Shell {...props} title="Colour" intro={<>Every colour here comes from the logo. {first.name} leads, and the rest support it. Text on a colour is always Light or Dark, whichever reads better.</>}>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: v('space-m') }}>
        <div style={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'flex-end', gap: v('gutter') }}>
          {all.map((k, i) => {
            const d = i === 0 ? lead : small;
            const ink = textOn(k.hex, client.light, client.dark);
            return (
              <div key={k.id} style={{
                width: d, height: d, flex: 'none', borderRadius: '50%', background: k.hex, color: ink, boxShadow: edgeOnDark(k.hex, client),
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: v('space-xs'), textAlign: 'center', padding: d * 0.12, overflow: 'hidden',
              }}>
                {i === 0
                  ? <Fit kind="title" style={{ width: '100%' }}>{k.name}</Fit>
                  : <Fit kind="label" style={{ ...label, width: '100%', fontSize: `calc(${v('t-label-size')} * var(--fit, 1))` }}>{k.name}</Fit>}
                {d >= 90 && <span style={{ ...text('small'), whiteSpace: 'nowrap' }}>{k.hex}</span>}
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', borderBottom: hair }}>
          <div style={{ ...row, ...label, color: v('n-muted') }}>
            <span style={{ gridColumn: 'span 3' }}>Colour</span>
            <span style={{ gridColumn: 'span 3' }}>Use</span>
            <span style={{ gridColumn: 'span 2' }}>HEX</span>
            <span style={{ gridColumn: 'span 2' }}>RGB</span>
            <span style={{ gridColumn: 'span 2' }}>CMYK</span>
          </div>
          {all.map((k) => (
            <div key={k.id} style={row}>
              <span style={{ gridColumn: 'span 3', display: 'flex', alignItems: 'center', gap: v('space-xs'), minWidth: 0 }}>
                <span style={{ ...dot, width: tokens.space.s, height: tokens.space.s, background: k.hex, boxShadow: `0 0 0 1px ${v('n-rule')}` }} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{k.name}</span>
              </span>
              <span style={{ gridColumn: 'span 3', color: v('n-muted') }}>{k.role}</span>
              <span style={{ gridColumn: 'span 2' }}>{k.hex}</span>
              <span style={{ gridColumn: 'span 2' }}>{rgbLabel(k.hex)}</span>
              <span style={{ gridColumn: 'span 2', whiteSpace: 'nowrap' }}>{cmykLabel(k.hex)}</span>
            </div>
          ))}
        </div>
      </div>
    </Shell>
  );
}

function rating(ratio: number): string {
  if (ratio >= 7) return 'AAA · any text';
  if (ratio >= 4.5) return 'AA · any text';
  if (ratio >= 3) return 'Large text only';
  return 'Not for text';
}

function ColourUsePage(props: PageProps) {
  const { client } = props;
  const c = bookColours(client);
  const pr = tokens.proportions;
  const [first, second, ...others] = client.colours;
  const name = (hex: string) => hex === c.light ? 'Light' : hex === c.dark ? 'Dark' : client.colours.find((k) => k.hex === hex)?.name ?? hex;
  // Dark is the ground, so it takes what the other shares leave.
  const parts = [
    { name: 'Dark', hex: c.dark, share: 100 - pr.light - pr.primary - pr.secondary - pr.rest },
    { name: first.name, hex: first.hex, share: pr.primary + (second ? 0 : pr.secondary) },
    ...(second ? [{ name: second.name, hex: second.hex, share: pr.secondary }] : []),
    { name: 'Light', hex: c.light, share: pr.light + (others.length ? 0 : pr.rest) },
    ...(others.length ? [{ name: 'The rest', hex: others[0].hex, share: pr.rest }] : []),
  ];
  const rowH = tokens.type.small.line + 2 * tokens.space.xs;
  const S = Math.min(span(5), contentHeight - parts.length * rowH - tokens.space.m);
  const stroke = S * 0.17;
  const r = S / 2 - stroke / 2 - 1;
  const C = 2 * Math.PI * r;
  const gapLen = tokens.space.xs / 2;
  let offset = 0;
  const pairs = [
    { ink: c.light, bg: c.dark },
    { ink: c.dark, bg: c.light },
    { ink: c.onPrimary, bg: c.primary },
    { ink: c.primary, bg: c.dark },
  ];
  const sample = { width: span(2), height: tokens.type.title.line + tokens.space.s };
  return (
    <Shell {...props} title="Colour in use" intro={<>Dark is the ground of almost half of every layout. {first.name} carries the brand{second ? <>, {second.name} backs it up</> : null}, and Light is kept for text and panels.</>}>
      <div style={{ ...grid(12), flex: 1, minHeight: 0 }}>
        <div style={{ gridColumn: 'span 5', display: 'flex', flexDirection: 'column', gap: v('space-m'), minHeight: 0 }}>
          <div style={{ position: 'relative', width: S, height: S, flex: 'none', alignSelf: 'center' }}>
            <svg aria-hidden="true" viewBox={`0 0 ${S} ${S}`} style={{ position: 'absolute', inset: 0, width: S, height: S }}>
              <g transform={`rotate(-90 ${S / 2} ${S / 2})`} fill="none">
                {parts.map((part) => {
                  const len = Math.max(0, (part.share / 100) * C - gapLen);
                  const el = <circle key={part.name} cx={S / 2} cy={S / 2} r={r} stroke={part.hex} strokeWidth={stroke} strokeDasharray={`${len} ${C}`} strokeDashoffset={-offset} />;
                  offset += (part.share / 100) * C;
                  return el;
                })}
              </g>
              {/* Outlines, so the Dark share still shows on the Dark ground. */}
              <g fill="none" stroke={v('n-rule')} strokeWidth={1}>
                <circle cx={S / 2} cy={S / 2} r={r + stroke / 2} />
                <circle cx={S / 2} cy={S / 2} r={r - stroke / 2} />
              </g>
            </svg>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: v('space-xs') }}>
              <span style={{ ...head('title') }}>{parts[0].share}%</span>
              <span style={{ ...label, color: v('n-muted') }}>Dark · the ground</span>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', borderBottom: hair }}>
            {parts.map((part) => (
              <div key={part.name} style={{ ...text('small'), display: 'flex', alignItems: 'center', gap: v('space-xs'), height: rowH, borderTop: hair }}>
                <span style={{ ...dot, width: tokens.space.s, height: tokens.space.s, background: part.hex, boxShadow: `0 0 0 1px ${v('n-rule')}` }} />
                <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{part.name}</span>
                <span>{part.share}%</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{ gridColumn: '7 / span 6', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 0 }}>
          <span style={{ ...label, color: v('n-muted') }}>Text on colour · contrast</span>
          {pairs.map((pair) => {
            const ratio = contrast(pair.ink, pair.bg);
            return (
              <div key={`${pair.ink}${pair.bg}`} style={{ display: 'flex', alignItems: 'center', gap: v('space-m'), borderTop: hair, paddingTop: v('space-s') }}>
                <span style={{ ...head('title'), ...sample, flex: 'none', borderRadius: v('radius-m'), background: pair.bg, color: pair.ink, boxShadow: edgeOnDark(pair.bg, client), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Aa</span>
                <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: v('space-xs'), minWidth: 0 }}>
                  <span>{name(pair.ink)} on {name(pair.bg)}</span>
                  <span style={{ ...label, color: ratio >= 4.5 ? v('n-accent') : v('n-muted') }}>{rating(ratio)}</span>
                </span>
                <span style={{ ...head('heading'), whiteSpace: 'nowrap' }}>{round1(ratio)}:1</span>
              </div>
            );
          })}
        </div>
      </div>
    </Shell>
  );
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789 &?!';

function TypePage(props: PageProps) {
  const { pairing, client } = props;
  const c = bookColours(client);
  const t = tokens.type;
  const details = 1 + tokens.space.s + t.heading.line + t.small.line + 3 * t.body.line + 2 * tokens.space.xs;
  const half = (role: string, family: string, weight: number, name: string, weights: string, use: string, bg: string, ink: string, edge: string) => (
    <div style={{ gridColumn: 'span 6', display: 'flex', flexDirection: 'column', gap: v('space-m'), minHeight: 0 }}>
      <div style={{ ...panel, flex: 1, background: bg, color: ink, boxShadow: edge }}>
        <Pill style={corner}>{role}</Pill>
        <Fit kind="specimen" style={{ fontFamily: family, fontWeight: weight, maxWidth: '86%' }}>Aa</Fit>
      </div>
      {/* The same height on both sides, so the two panels line up whatever the alphabet does. */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: v('space-xs'), borderTop: hair, paddingTop: v('space-s'), flex: 'none', height: details }}>
        <span style={{ ...text('heading'), fontFamily: family, fontWeight: weight }}>{name}</span>
        <span style={{ ...text('small'), color: v('n-muted') }}>{weights} · {use}</span>
        <span style={{ ...text('body'), fontFamily: family, fontWeight: weight, overflowWrap: 'anywhere' }}>{ALPHABET}</span>
      </div>
    </div>
  );
  return (
    <Shell {...props} title="Typography" intro={<>{pairing.heading.name} gives {client.name} its voice in headings and big numbers. {pairing.body.name} keeps longer text easy to read.</>}>
      <div style={{ ...grid(12), flex: 1, minHeight: 0 }}>
        {half('Headings', v('head'), pairing.heading.weight, pairing.heading.name, `Weight ${pairing.heading.weight}`, 'titles, headlines and numbers', c.primary, c.onPrimary, edgeOnDark(c.primary, client))}
        {half('Body', v('body'), pairing.body.weight, pairing.body.name, `Weights ${pairing.body.weight} and ${pairing.body.strongWeight}`, 'text, captions and labels', v('n-tab'), c.light, 'none')}
      </div>
    </Shell>
  );
}

function TypeSizesPage(props: PageProps) {
  const { client } = props;
  // The display sample must fit at its full size: the name if short, else its first word.
  const firstWord = client.name.split(' ')[0];
  const displaySample = client.name.length <= 7 ? client.name : firstWord.length <= 7 ? firstWord : 'Aa 123';
  return (
    <Shell {...props} title="Type sizes" intro={<>Seven sizes cover everything. Pick a size by the job it does, and keep to the list so every piece feels related.</>}>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderBottom: hair }}>
        {tokens.scale.map((row, i) => {
          const isHead = row.font === 'head';
          const isLabel = row.name === 'Label';
          return (
            <div key={row.name} style={{ ...grid(12), alignItems: 'baseline', borderTop: hair, paddingTop: v('space-xs') }}>
              <span style={{ ...head('heading'), gridColumn: 'span 1', color: v('n-accent') }}>{row.size}</span>
              <span style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                <span style={label}>{row.name}</span>
                <span style={{ ...text('small'), color: v('n-muted'), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{row.size}/{row.line} · {isHead ? 'Heading' : 'Body'} font</span>
              </span>
              <span style={{
                gridColumn: '4 / span 9', minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                fontFamily: isHead ? v('head') : v('body'),
                fontWeight: (isHead ? v('head-weight') : isLabel ? v('body-strong') : v('body-weight')) as unknown as number,
                fontSize: row.size, lineHeight: `${row.line}px`, letterSpacing: row.tracking,
                textTransform: isLabel ? 'uppercase' : 'none',
              }}>
                {i === 0 ? displaySample : row.use}
              </span>
            </div>
          );
        })}
      </div>
    </Shell>
  );
}

/** Shows something drawn at its own size, scaled to the width it is given on the page. */
function Scaled({ width, height, display, round = 0, edge = 'none', children }: {
  width: number; height: number; display: number; round?: number; edge?: string; children: ReactNode;
}) {
  const k = display / width;
  return (
    <div style={{ width: display, height: height * k, position: 'relative', overflow: 'hidden', flex: 'none', borderRadius: round * k, boxShadow: edge }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width, height, transform: `scale(${k})`, transformOrigin: '0 0' }}>{children}</div>
    </div>
  );
}

function BusinessCardPage(props: PageProps) {
  const { client, pairing } = props;
  const c = bookColours(client);
  const k = tokens.card;
  const w = mmToPx(k.widthMm);
  const h = mmToPx(k.heightMm);
  const capH = tokens.type.label.line + tokens.space.xs;
  const factsH = 1 + tokens.space.s + tokens.type.label.line + tokens.space.xs + 3 * tokens.type.body.line;
  // Front and back side by side, as large as the content area allows.
  const display = Math.min((span(12) - tokens.gutter) / 2, (contentHeight - capH - factsH - tokens.space.l) * (w / h));
  const round = k.padding * 0.6;
  const site = webName(client.name);
  const detail: CSSProperties = { fontSize: k.detail, lineHeight: `${k.detail * 1.5}px` };
  const front = (
    <div style={{ width: w, height: h, background: v('primary'), color: v('on-primary'), padding: k.padding, position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      {/* The circle sits in the top corner, clear of the logo and the web address. */}
      <div style={{ position: 'absolute', width: h, height: h, right: -h * 0.42, top: -h * 0.48, borderRadius: '50%', background: v('dark') }} />
      <LogoMark logo={client.logo} {...fitLogo(client.logo, w * 0.5, k.logo)} colour="var(--bb-on-primary)" style={{ position: 'relative' }} />
      <span style={{ ...detail, position: 'relative', letterSpacing: '0.14em', textTransform: 'uppercase' }}>{site}</span>
    </div>
  );
  const back = (
    <div style={{ width: w, height: h, background: v('light'), color: v('dark'), padding: k.padding, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: k.padding }}>
        <div>
          <div style={{ fontFamily: v('head'), fontWeight: v('head-weight') as unknown as number, fontSize: k.name, lineHeight: `${k.name * 1.15}px` }}>Name Surname</div>
          <div style={{ ...detail, color: v('muted') }}>Job title</div>
        </div>
        {/* A light logo would vanish on the light back, so it goes Dark there. */}
        <LogoMark logo={client.logo} {...fitLogo(client.logo, w * 0.25, k.logo * 0.5)} colour={client.logo.tone === 'light' ? 'var(--bb-dark)' : undefined} />
      </div>
      {/* One detail per line, so a long email or web address keeps the full width. */}
      <div style={{ ...detail, display: 'flex', flexDirection: 'column', borderTop: `1px solid ${v('rule')}`, paddingTop: k.detail, overflowWrap: 'anywhere' }}>
        <span>+234 800 000 0000</span>
        <span>hello@{site}</span>
        <span style={{ color: v('primary-ink') }}>{site}</span>
      </div>
    </div>
  );
  return (
    <Shell {...props} title="Business card" intro={<>The card at {k.widthMm} × {k.heightMm} mm, shown larger here. {client.colours[0]?.name ?? 'Primary'} on the front with a circle of Dark; the details sit on a Light back.</>}>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: v('space-l') }}>
        <div style={{ display: 'flex', gap: v('gutter') }}>
          {[{ name: 'Front', card: front, edge: edgeOnDark(c.primary, client) }, { name: 'Back', card: back, edge: 'none' }].map((side) => (
            <div key={side.name} style={{ display: 'flex', flexDirection: 'column', gap: v('space-xs') }}>
              <Scaled width={w} height={h} display={display} round={round} edge={side.edge}>{side.card}</Scaled>
              <span style={{ ...label, color: v('n-muted') }}>{side.name}</span>
            </div>
          ))}
        </div>
        <div style={grid(3)}>
          <Fact title="Size">{k.widthMm} × {k.heightMm} mm with rounded corners, and 3 mm extra on each side for trimming.</Fact>
          <Fact title="Type">{pairing.heading.name} for the name, {pairing.body.name} for everything else.</Fact>
          <Fact title="Logo">One colour on the front; {client.logo.tone === 'light' ? 'Dark' : 'full colour'} on the back.</Fact>
        </div>
      </div>
    </Shell>
  );
}

function SocialPage(props: PageProps) {
  const { client, pairing } = props;
  const c = bookColours(client);
  const k = tokens.post;
  const capH = tokens.type.label.line + tokens.space.xs;
  const storyShare = k.storyWidth / k.storyHeight;
  // The square and the story side by side on nine columns; the notes take the last three.
  const squareDisplay = Math.min((span(9) - tokens.gutter) / (1 + storyShare), contentHeight - capH);
  const storyDisplay = squareDisplay * storyShare;
  const site = webName(client.name);
  const headline = { size: k.headline, line: k.headline * 0.95 };
  const disc = k.square * 0.5;
  // The headline and the web address stay clear of the circle in the bottom corner.
  const discTop = k.square - disc * 0.88;
  const pillH = k.body * 0.8 * 1.25 + k.body * 0.6;
  const headlineH = discTop - k.padding / 2 - (k.padding + pillH + k.padding / 2);
  const siteW = k.square - disc * 0.88 - k.padding * 1.5;
  const square = (
    <div style={{ width: k.square, height: k.square, background: v('dark'), color: v('light'), padding: k.padding, position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: k.padding / 2 }}>
      <span style={{ alignSelf: 'flex-start', fontSize: k.body * 0.8, letterSpacing: '0.14em', textTransform: 'uppercase', borderRadius: 999, padding: `${k.body * 0.3}px ${k.body * 0.7}px`, boxShadow: `inset 0 0 0 2px ${v('n-accent')}`, color: v('n-accent') }}>New</span>
      <Fit as="p" kind="display" base={headline} wrap style={{ height: headlineH, flex: 'none' }}>Say hello to {client.name}.</Fit>
      <Fit kind="small" base={{ size: k.body, line: k.body * 1.3 }} style={{ position: 'absolute', left: k.padding, bottom: k.padding, width: siteW, fontFamily: v('body'), fontWeight: v('body-weight') as unknown as number, letterSpacing: 0, color: v('n-muted') }}>{site}</Fit>
      <div style={{ position: 'absolute', width: disc, height: disc, right: -disc * 0.12, bottom: -disc * 0.12, borderRadius: '50%', background: v('primary'), boxShadow: edgeOnDark(c.primary, client), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <LogoMark logo={client.logo} {...fitLogo(client.logo, disc * 0.56, k.logo)} colour="var(--bb-on-primary)" />
      </div>
    </div>
  );
  const story = (
    <div style={{ width: k.storyWidth, height: k.storyHeight, background: v('primary'), color: v('on-primary'), padding: k.padding, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: k.padding }}>
      <LogoMark logo={client.logo} {...fitLogo(client.logo, k.storyWidth / 2, k.logo)} colour="var(--bb-on-primary)" />
      <Fit as="p" kind="display" base={{ size: headline.size * 1.15, line: headline.line * 1.15 }} wrap style={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center' }}>Something new is on the way.</Fit>
      <span style={{ alignSelf: 'stretch', borderRadius: 999, background: v('dark'), color: v('light'), fontSize: k.body, lineHeight: 1, padding: `${k.body}px ${k.body * 1.4}px`, display: 'flex', justifyContent: 'space-between' }}>
        <span>Find out more</span><span>→</span>
      </span>
    </div>
  );
  return (
    <Shell {...props} title="Social posts" intro={<>A square post and a story. The headline is set large in {pairing.heading.name}, and the logo sits in a circle of {client.colours[0]?.name ?? 'Primary'}.</>}>
      <div style={{ ...grid(12), flex: 1, minHeight: 0 }}>
        <div style={{ gridColumn: 'span 9', display: 'flex', gap: v('gutter'), alignItems: 'flex-start' }}>
          {[{ name: `Post · ${k.square} × ${k.square}`, el: square, w: k.square, h: k.square, d: squareDisplay, edge: `inset 0 0 0 1px ${v('n-rule')}` },
            { name: `Story · ${k.storyWidth} × ${k.storyHeight}`, el: story, w: k.storyWidth, h: k.storyHeight, d: storyDisplay, edge: edgeOnDark(c.primary, client) }].map((post) => (
            <div key={post.name} style={{ display: 'flex', flexDirection: 'column', gap: v('space-xs') }}>
              <Scaled width={post.w} height={post.h} display={post.d} round={k.padding / 2} edge={post.edge}>{post.el}</Scaled>
              <span style={{ ...label, color: v('n-muted'), whiteSpace: 'nowrap' }}>{post.name}</span>
            </div>
          ))}
        </div>
        <div style={{ gridColumn: 'span 3', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: v('space-l') }}>
          <Fact title="Headline">Short and large, three lines at most, in {pairing.heading.name}.</Fact>
          <Fact title="Logo">In a circle of {client.colours[0]?.name ?? 'Primary'}, or at the top of a story in one colour.</Fact>
          <Fact title="Colour">Dark or {client.colours[0]?.name ?? 'Primary'} behind. Buttons are pills in Dark.</Fact>
        </div>
      </div>
    </Shell>
  );
}

// ---------------------------------------------------------------------------
// Ready-made pages a designer can add (Add a page). Each sits in the Marquee
// frame and takes its number, and its tab, from where it is added.

function LetterheadPage(props: PageProps) {
  const { client, pairing } = props;
  const w = mmToPx(LETTER.widthMm);
  const h = mmToPx(LETTER.heightMm);
  const display = Math.min(span(5), contentHeight * (w / h));
  const primaryName = client.colours[0]?.name ?? 'Primary';
  return (
    <Shell {...props} title="Letterhead" intro={<>An A4 letter from {client.name}, shown smaller here. The logo, address and footer are fixed; only the letter changes.</>}>
      <div style={{ ...grid(12), flex: 1, minHeight: 0 }}>
        <div style={{ gridColumn: 'span 5', minHeight: 0, display: 'flex', justifyContent: 'center' }}>
          <Scaled width={w} height={h} display={display} round={tokens.space.s / (display / w)}><Letter client={client} pairing={pairing} /></Scaled>
        </div>
        <div style={{ gridColumn: '7 / span 6', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', columnGap: v('gutter'), rowGap: v('space-l'), alignContent: 'end' }}>
          <Fact title="Size">A4, {LETTER.widthMm} × {LETTER.heightMm} mm, with {LETTER.marginMm} mm margins all round.</Fact>
          <Fact title="Logo">Top left, {LETTER.logoWidthMm} mm wide at most, {client.logo.tone === 'light' ? 'in Dark, as the logo itself is light' : 'in full colour'}.</Fact>
          <Fact title="Type">{pairing.heading.name} for the subject line; {pairing.body.name} at {LETTER.bodyPt} pt for the letter.</Fact>
          <Fact title="Colour">{primaryName} for the footer rule and the website only. Letters are printed on Light, never on Dark.</Fact>
        </div>
      </div>
    </Shell>
  );
}

function EmailSignaturePage(props: PageProps) {
  const { client, pairing } = props;
  const display = Math.min(span(8), (contentHeight - tokens.type.label.line - tokens.space.xs) * (EMAIL.width / EMAIL.height));
  const primaryName = client.colours[0]?.name ?? 'Primary';
  return (
    <Shell {...props} title="Email signature" intro={<>How every email from {client.name} signs off: short, the same for everyone, with the logo doing the brand’s work.</>}>
      <div style={{ ...grid(12), flex: 1, minHeight: 0 }}>
        <div style={{ gridColumn: 'span 8', minHeight: 0, display: 'flex', flexDirection: 'column', gap: v('space-xs') }}>
          <Scaled width={EMAIL.width} height={EMAIL.height} display={display} round={tokens.space.s / (display / EMAIL.width)}><EmailMessage client={client} /></Scaled>
          <span style={{ ...label, color: v('n-muted') }}>Shown at {EMAIL.width} px, the width email apps use</span>
        </div>
        <div style={{ gridColumn: '9 / span 4', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: v('space-l') }}>
          <Fact title="Contents">Name, job title, logo, one phone number, the email and the website. Nothing else.</Fact>
          <Fact title="Type">Email apps can’t load {pairing.body.name}, so the words are set in Arial.</Fact>
          <Fact title="Logo">{EMAIL.logoWidth} px wide at most, saved at twice that size so it stays sharp.</Fact>
          <Fact title="Colour">One short rule and the website in {primaryName}; the rest in greys.</Fact>
        </div>
      </div>
    </Shell>
  );
}

function LogoOnColourPage(props: PageProps) {
  const { client } = props;
  const grounds = [
    { name: 'Light', hex: client.light },
    ...client.colours.map((k) => ({ name: k.name, hex: k.hex })),
    { name: 'Dark', hex: client.dark },
  ];
  // The grounds as circles, in one row when they fit, else two.
  const rows = grounds.length <= 4 ? 1 : 2;
  const cols = Math.ceil(grounds.length / rows);
  const capH = tokens.type.label.line + tokens.type.small.line + tokens.space.xs * 2;
  const d = Math.min((span(12) - (cols - 1) * tokens.gutter) / cols, (contentHeight - (rows - 1) * tokens.space.m) / rows - capH);
  return (
    <Shell {...props} title="Logo on colour" intro={<>The logo on each brand colour. Where full colour won’t stand out, it goes one colour, Light or Dark, whichever reads better. White details stay cut out.</>}>
      <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridAutoRows: 'minmax(0, 1fr)', columnGap: v('gutter'), rowGap: v('space-m'), alignItems: 'center', justifyItems: 'center' }}>
        {grounds.map((g) => {
          const full = g.name === 'Light' && client.logo.tone !== 'light';
          const ink = textOn(g.hex, client.light, client.dark);
          return (
            <div key={g.name} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: v('space-xs') }}>
              <div style={{ width: d, height: d, borderRadius: '50%', background: g.hex, boxShadow: edgeOnDark(g.hex, client), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <LogoMark logo={client.logo} {...fitLogo(client.logo, d * 0.62, d * 0.4)} colour={full ? undefined : ink} />
              </div>
              <span style={label}>{g.name}</span>
              <span style={{ ...text('small'), color: v('n-muted') }}>{full ? 'Full colour' : `Logo in ${ink === client.light ? 'Light' : 'Dark'}`}</span>
            </div>
          );
        })}
      </div>
    </Shell>
  );
}

const pageList: PageDef[] = [
  { id: 'cover', title: 'Cover', Page: Cover },
  { id: 'logo', title: 'Logo', section: 'Logo', Page: LogoPage },
  { id: 'construction', title: 'Construction', section: 'Logo', Page: ConstructionPage },
  { id: 'clear-space', title: 'Clear space', section: 'Logo', Page: ClearSpacePage },
  { id: 'misuse', title: 'Wrong ways', section: 'Logo', Page: MisusePage },
  { id: 'colours', title: 'Colour', section: 'Colour', Page: ColoursPage },
  { id: 'colour-use', title: 'Colour in use', section: 'Colour', Page: ColourUsePage },
  { id: 'typography', title: 'Typography', section: 'Type', Page: TypePage },
  { id: 'type-sizes', title: 'Type sizes', section: 'Type', Page: TypeSizesPage },
  { id: 'business-card', title: 'Business card', section: 'Applications', Page: BusinessCardPage },
  { id: 'social', title: 'Social posts', section: 'Applications', Page: SocialPage },
];

export const marquee: Template = {
  id: 'marquee',
  name: 'Marquee',
  description: 'Dark and loud: tall type on the brand’s Dark, colour in circles, and tabs down the edge.',
  tokens,
  pairings,
  pages: pageList,
  layouts: [
    { id: 'letterhead', title: 'Letterhead', section: 'Applications', blurb: 'An A4 letter with the logo, address and footer in place.', Page: LetterheadPage },
    { id: 'email-signature', title: 'Email signature', section: 'Applications', blurb: 'How every email signs off, with the logo and contact details.', Page: EmailSignaturePage },
    { id: 'logo-on-colour', title: 'Logo on colour', section: 'Logo', blurb: 'The logo on each brand colour, in whichever version reads.', Page: LogoOnColourPage },
  ],
};

