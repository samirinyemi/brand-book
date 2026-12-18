/*
 * Template 2: Index.
 * A Swiss-style manual: square corners, heavy rules, and a running index down
 * the left of every page with a big page number. Like template 1, it is a
 * design system (tokens) plus a list of pages, in one file. Every page reads the
 * book's CSS variables (set from these tokens, the client's colours and the
 * chosen pairing in components/book.tsx), never fixed values. Page numbers and
 * the index come from each page's place in the list.
 */
import type { CSSProperties, ReactNode } from 'react';
import { X } from 'lucide-react';
import { EMAIL, EmailMessage, LETTER, Letter } from '../components/applications';
import { bookColours, fitLogo, LogoMark } from '../components/book';
import { cmykLabel, contrast, rgbLabel, textOn } from '../lib/colour';
import type { PageDef, PageProps, Pairing, Template, TemplateTokens } from './types';

const tokens: TemplateTokens = {
  // A4 landscape at 96 pixels to the inch, so screen and PDF share one layout.
  page: { width: 1123, height: 794 },
  margin: 48,
  gutter: 16,
  space: { xs: 6, s: 12, m: 20, l: 32, xl: 56 },
  // Square corners everywhere: the manual is built from rules and blocks.
  radius: { s: 0, m: 0 },
  type: {
    specimen: { size: 200, line: 176, tracking: '-0.05em' },
    display: { size: 120, line: 104, tracking: '-0.05em' },
    title: { size: 34, line: 36, tracking: '-0.03em' },
    heading: { size: 20, line: 24, tracking: '-0.01em' },
    body: { size: 13, line: 19, tracking: '0' },
    small: { size: 11, line: 15, tracking: '0' },
    label: { size: 10, line: 12, tracking: '0.08em' },
  },
  measure: 300,
  logo: {
    cover: { width: 240, height: 110 },
    feature: { width: 420, height: 180 },
    construction: { width: 460, height: 200 },
    clearSpace: { width: 300, height: 170 },
    tile: { width: 150, height: 56 },
  },
  clearSpace: 0.5,
  minimum: { screenPx: 20, printMm: 8 },
  gridUnits: 10,
  misuse: { stretch: 1.8, rotate: 12, hue: 200, shadow: 18 },
  scale: [
    { name: 'Display', font: 'head', size: 96, line: 96, tracking: '-0.05em', use: 'Covers, billboards and big numbers' },
    { name: 'Headline', font: 'head', size: 64, line: 66, tracking: '-0.04em', use: 'Big headlines' },
    { name: 'Title', font: 'head', size: 40, line: 44, tracking: '-0.03em', use: 'Page and section titles' },
    { name: 'Lead', font: 'body', size: 22, line: 30, tracking: '-0.01em', use: 'Intros that lead into the text' },
    { name: 'Body', font: 'body', size: 15, line: 23, tracking: '0', use: 'Running text, from emails to the website' },
    { name: 'Small', font: 'body', size: 12, line: 17, tracking: '0', use: 'Captions, notes and small print' },
    { name: 'Label', font: 'body', size: 10, line: 14, tracking: '0.08em', use: 'Labels, tags and index lines' },
  ],
  proportions: { light: 50, primary: 30, secondary: 15, rest: 5 },
  card: { widthMm: 90, heightMm: 55, padding: 16, name: 15, detail: 8, logo: 34 },
  post: { square: 1080, storyWidth: 1080, storyHeight: 1920, padding: 72, headline: 150, body: 32, logo: 96 },
  tint: 5,
};

// The page's working area, worked out from the tokens, for pieces that need real sizes.
const innerWidth = tokens.page.width - 2 * tokens.margin;
const column = (innerWidth - 11 * tokens.gutter) / 12;
const span = (n: number) => n * column + (n - 1) * tokens.gutter;
/** Height of the content area beside the index column. */
const contentHeight = tokens.page.height - 2 * tokens.margin
  - (tokens.type.label.line + tokens.space.s + 2)
  - tokens.space.m;

const pairings: Pairing[] = [
  {
    id: 'space-grotesk-plex',
    heading: { family: "'Space Grotesk', system-ui, sans-serif", weight: 600, name: 'Space Grotesk' },
    body: { family: "'IBM Plex Sans', system-ui, sans-serif", weight: 400, strongWeight: 500, name: 'IBM Plex Sans' },
  },
  {
    id: 'syne-manrope',
    heading: { family: "'Syne', system-ui, sans-serif", weight: 700, name: 'Syne' },
    body: { family: "'Manrope', system-ui, sans-serif", weight: 400, strongWeight: 600, name: 'Manrope' },
  },
  {
    id: 'archivo-inter',
    heading: { family: "'Archivo', system-ui, sans-serif", weight: 800, name: 'Archivo' },
    body: { family: "'Inter', system-ui, sans-serif", weight: 400, strongWeight: 500, name: 'Inter' },
  },
  {
    // The same pairing as in Studio, so it carries over when the template changes.
    id: 'bricolage-inter',
    heading: { family: "'Bricolage Grotesque', system-ui, sans-serif", weight: 600, name: 'Bricolage Grotesque' },
    body: { family: "'Inter', system-ui, sans-serif", weight: 400, strongWeight: 500, name: 'Inter' },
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
/** The heavy rule the manual is built from. */
const heavy = `2px solid ${v('dark')}`;
const hair = `1px solid ${v('rule')}`;

/** The book's sections, each with the number of its first page, from the book's order (added pages included). */
function sections(book: PageProps['book']): { name: string; first: number }[] {
  const out: { name: string; first: number }[] = [];
  book.forEach((p, i) => {
    if (p.section && !out.some((s) => s.name === p.section)) out.push({ name: p.section, first: i + 1 });
  });
  return out;
}

/** The frame every inside page shares: a top bar, the index column on the left, the content on the right. */
function Shell({ number, total, title, intro, client, section, book, children }: PageProps & {
  title: string; intro: ReactNode; children: ReactNode;
}) {
  // A long single word shrinks to fit the index column rather than break.
  const longest = Math.max(...title.split(' ').map((w) => w.length));
  const fit = longest >= 11 ? 0.82 : 1;
  return (
    <div style={{ position: 'absolute', inset: 0, padding: v('margin'), display: 'flex', flexDirection: 'column', gap: v('space-m') }}>
      <header style={{ ...label, display: 'flex', justifyContent: 'space-between', paddingBottom: v('space-s'), borderBottom: heavy }}>
        <span>{client.name}</span>
        <span>Brand guidelines</span>
        <span>{two(number)} / {two(total)}</span>
      </header>
      <div style={{ ...grid(12), flex: 1, minHeight: 0 }}>
        <aside style={{ gridColumn: 'span 3', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 0, paddingRight: v('space-s') }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: v('space-s') }}>
            <span style={{ ...head('display'), color: v('primary-ink') }}>{two(number)}</span>
            <h2 lang="en" style={{ ...head('title'), fontSize: `calc(${v('t-title-size')} * ${fit})`, lineHeight: `calc(${v('t-title-line')} * ${fit})`, hyphens: 'auto', overflowWrap: 'break-word' }}>{title}</h2>
            <p style={{ margin: 0, color: v('muted'), maxWidth: v('measure') }}>{intro}</p>
          </div>
          <nav style={{ display: 'flex', flexDirection: 'column' }}>
            {sections(book).map((s) => {
              const on = s.name === section;
              return (
                <div key={s.name} style={{ ...label, display: 'flex', alignItems: 'center', gap: v('space-xs'), borderTop: on ? heavy : hair, padding: `${tokens.space.xs}px 0`, color: on ? v('dark') : v('muted') }}>
                  <span style={{ width: tokens.space.xs, height: tokens.space.xs, background: on ? v('primary') : 'transparent', flex: 'none' }} />
                  <span style={{ flex: 1 }}>{s.name}</span>
                  <span>{two(s.first)}</span>
                </div>
              );
            })}
          </nav>
        </aside>
        <div style={{ gridColumn: '4 / span 9', display: 'flex', flexDirection: 'column', minHeight: 0, minWidth: 0 }}>{children}</div>
      </div>
    </div>
  );
}

/** A short titled note: a heavy rule, a label, then the text. */
function Fact({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: v('space-xs'), borderTop: heavy, paddingTop: v('space-xs'), minWidth: 0 }}>
      <span style={label}>{title}</span>
      <span style={{ overflowWrap: 'anywhere' }}>{children}</span>
    </div>
  );
}

/** The ground a full-colour logo sits on: a faint tint, or Dark when the logo itself is light. */
function logoPanel(client: PageProps['client']) {
  const onDark = client.logo.tone === 'light';
  return {
    onDark,
    bg: onDark ? v('dark') : v('tint'),
    ink: onDark ? v('light') : v('muted'),
    rule: onDark ? v('rule-on-dark') : v('rule'),
    strong: onDark ? v('light') : v('primary-ink'),
  };
}

const panel: CSSProperties = {
  position: 'relative', overflow: 'hidden', minWidth: 0, minHeight: 0,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
};

function monthYear(): string {
  return new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}

// ---------------------------------------------------------------------------
// Pages

function Cover({ client, total, book }: PageProps) {
  const p = logoPanel(client);
  const n = client.name.length;
  const nameSize = n > 24 ? 0.36 : n > 14 ? 0.5 : n > 8 ? 0.7 : 1;
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex' }}>
      <div style={{ flex: `0 0 ${tokens.margin + span(8) + tokens.gutter / 2}px`, background: v('primary'), color: v('on-primary'), padding: v('margin'), display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <div style={{ ...label, display: 'flex', justifyContent: 'space-between', paddingBottom: v('space-s'), borderBottom: '2px solid currentColor' }}>
          <span>Brand guidelines</span>
          <span>Version 1.0</span>
        </div>
        <div style={{ flex: 1 }} />
        <h1 style={{ ...head('display'), fontSize: `calc(${v('t-display-size')} * ${nameSize})`, lineHeight: `calc(${v('t-display-line')} * ${nameSize})`, overflowWrap: 'break-word' }}>
          {client.name}
        </h1>
        <div style={{ ...text('small'), marginTop: v('space-l'), display: 'flex', justifyContent: 'space-between' }}>
          <span>Logo, colour, type and use</span>
          <span>{monthYear()}</span>
        </div>
      </div>
      <div style={{ flex: 1, minWidth: 0, background: p.onDark ? v('dark') : v('light'), color: p.onDark ? v('light') : v('dark'), padding: v('margin'), display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <LogoMark logo={client.logo} {...fitLogo(client.logo, Math.min(tokens.logo.cover.width, span(4) - tokens.gutter), tokens.logo.cover.height)} />
        <nav style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ ...label, paddingBottom: v('space-s'), borderBottom: '2px solid currentColor' }}>Contents · {total} pages</span>
          {sections(book).map((s) => (
            <div key={s.name} style={{ display: 'flex', justifyContent: 'space-between', padding: `${tokens.space.xs}px 0`, borderBottom: `1px solid ${p.onDark ? v('rule-on-dark') : v('rule')}` }}>
              <span>{s.name}</span>
              <span>{two(s.first)}</span>
            </div>
          ))}
        </nav>
      </div>
    </div>
  );
}

function LogoPage(props: PageProps) {
  const { client } = props;
  const c = bookColours(client);
  const p = logoPanel(client);
  const primaryName = client.colours[0]?.name ?? 'Primary';
  const versions = [
    { name: `On ${primaryName}`, bg: c.primary, ink: c.onPrimary, edge: false },
    { name: 'On Dark', bg: c.dark, ink: c.light, edge: false },
    { name: 'On Light', bg: c.light, ink: c.dark, edge: true },
  ];
  return (
    <Shell {...props} title="Logo" intro={<>The {client.name} logo in full colour, and in one colour for when full colour won't print or read. Always use the supplied files.</>}>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: v('space-s') }}>
        <div style={{ ...panel, flex: 3, background: p.bg }}>
          <LogoMark logo={client.logo} {...fitLogo(client.logo, tokens.logo.feature.width, tokens.logo.feature.height)} />
          <span style={{ ...label, position: 'absolute', left: v('space-s'), top: v('space-s'), color: p.ink }}>A · Full colour</span>
          <span style={{ ...text('small'), position: 'absolute', right: v('space-s'), bottom: v('space-s'), color: p.ink }}>{client.logo.fileName}</span>
        </div>
        <div style={{ ...grid(3), flex: 2, minHeight: 0 }}>
          {versions.map((ver, i) => (
            <div key={ver.name} style={{ ...panel, background: ver.bg, boxShadow: ver.edge ? `inset 0 0 0 1px ${v('rule')}` : 'none' }}>
              <LogoMark logo={client.logo} {...fitLogo(client.logo, tokens.logo.tile.width, tokens.logo.tile.height)} colour={ver.ink} />
              <span style={{ ...label, position: 'absolute', left: v('space-s'), top: v('space-s'), color: ver.ink }}>{String.fromCharCode(66 + i)} · {ver.name}</span>
            </div>
          ))}
        </div>
      </div>
    </Shell>
  );
}

const round1 = (n: number) => String(Math.round(n * 10) / 10);

function ordinal(n: number): string {
  return ({ 2: 'half', 3: 'third', 4: 'quarter', 5: 'fifth', 6: 'sixth', 8: 'eighth', 10: 'tenth', 12: 'twelfth' } as Record<number, string>)[n] ?? `1/${n}`;
}

function ConstructionPage(props: PageProps) {
  const { client } = props;
  const p = logoPanel(client);
  const size = fitLogo(client.logo, tokens.logo.construction.width, tokens.logo.construction.height);
  const u = size.height / tokens.gridUnits;
  const wide = size.width / u;
  // The panel fills the content width and most of its height; the notes sit under it.
  const W = span(9);
  const H = contentHeight * 0.72;
  const left = -size.width / 2;
  const top = -size.height / 2;
  const xs: number[] = [];
  for (let x = left - Math.ceil(W / 2 / u) * u; x <= W / 2; x += u) xs.push(x);
  const ys: number[] = [];
  for (let y = top - Math.ceil(H / 2 / u) * u; y <= H / 2; y += u) ys.push(y);
  const gap = 2 * u;
  const tag = (x: number, y: number, children: ReactNode): ReactNode => (
    <span style={{ ...label, position: 'absolute', left: `calc(50% + ${x}px)`, top: `calc(50% + ${y}px)`, transform: 'translate(-50%, -50%)', color: p.strong, background: p.bg, padding: `0 ${tokens.space.xs / 2}px` }}>{children}</span>
  );
  return (
    <Shell {...props} title="Construction" intro={<>The logo sits on a grid of x, where x is one {ordinal(tokens.gridUnits)} of its height. Measure spacing and line things up in x.</>}>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: v('space-m') }}>
        <div style={{ ...panel, height: H, flex: 'none', background: p.bg }}>
          <svg aria-hidden="true" viewBox={`${-W / 2} ${-H / 2} ${W} ${H}`} preserveAspectRatio="xMidYMid slice"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <g stroke={p.rule} strokeWidth={1} shapeRendering="crispEdges">
              {xs.map((x) => <line key={`x${x}`} x1={x} x2={x} y1={-H / 2} y2={H / 2} />)}
              {ys.map((y) => <line key={`y${y}`} y1={y} y2={y} x1={-W / 2} x2={W / 2} />)}
            </g>
            <g stroke={p.strong} strokeWidth={2} fill="none" shapeRendering="crispEdges">
              <rect x={left} y={top} width={size.width} height={size.height} />
              <line x1={left} x2={-left} y1={top - gap} y2={top - gap} />
              <line x1={left} x2={left} y1={top - gap - u / 2} y2={top - gap + u / 2} />
              <line x1={-left} x2={-left} y1={top - gap - u / 2} y2={top - gap + u / 2} />
              <line y1={top} y2={-top} x1={left - gap} x2={left - gap} />
              <line y1={top} y2={top} x1={left - gap - u / 2} x2={left - gap + u / 2} />
              <line y1={-top} y2={-top} x1={left - gap - u / 2} x2={left - gap + u / 2} />
            </g>
            <g stroke={p.strong} strokeWidth={1} shapeRendering="crispEdges" strokeDasharray="2 4">
              <line x1={-W / 2} x2={W / 2} y1={0} y2={0} />
              <line y1={-H / 2} y2={H / 2} x1={0} x2={0} />
            </g>
          </svg>
          <LogoMark logo={client.logo} {...size} style={{ position: 'relative' }} />
          {tag(0, top - gap, <>{round1(wide)}x</>)}
          {tag(left - gap, 0, <>{tokens.gridUnits}x</>)}
        </div>
        <div style={grid(3)}>
          <Fact title="Proportions">{round1(wide)}x wide by {tokens.gridUnits}x tall, about {round1(size.width / size.height)} to 1. Scale the logo only as a whole.</Fact>
          <Fact title="The unit x">One {ordinal(tokens.gridUnits)} of the logo's height. With the logo {tokens.minimum.screenPx * 3} pixels tall, x is {round1((tokens.minimum.screenPx * 3) / tokens.gridUnits)} pixels.</Fact>
          <Fact title="Centre lines">The dotted lines cross at the logo's centre. Line other things up there or on its edges.</Fact>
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
  const mark: CSSProperties = { ...label, position: 'absolute', color: p.strong, lineHeight: 1 };
  const min = tokens.minimum.screenPx;
  return (
    <Shell {...props} title="Clear space" intro={<>Give the logo room. Nothing goes inside its clear space, and it is never smaller than its smallest size.</>}>
      <div style={{ ...grid(9), flex: 1, minHeight: 0 }}>
        <div style={{ gridColumn: 'span 6', display: 'flex', flexDirection: 'column', gap: v('space-m'), minHeight: 0 }}>
          <div style={{ ...panel, flex: 1, background: p.bg }}>
            <span style={{ ...label, position: 'absolute', left: v('space-s'), top: v('space-s'), color: p.ink }}>Clear space</span>
            <div style={{ position: 'relative', padding: x, boxShadow: `inset 0 0 0 2px ${p.strong}` }}>
              <div style={{ position: 'absolute', inset: x, boxShadow: `inset 0 0 0 1px ${p.rule}` }} />
              <LogoMark logo={client.logo} {...size} style={{ position: 'relative' }} />
              <span style={{ ...mark, top: x / 2, left: '50%', transform: 'translate(-50%, -50%)' }}>x</span>
              <span style={{ ...mark, bottom: x / 2, left: '50%', transform: 'translate(-50%, 50%)' }}>x</span>
              <span style={{ ...mark, left: x / 2, top: '50%', transform: 'translate(-50%, -50%)' }}>x</span>
              <span style={{ ...mark, right: x / 2, top: '50%', transform: 'translate(50%, -50%)' }}>x</span>
            </div>
          </div>
          <Fact title="The rule">Leave x on every side, where x is {shareWords(tokens.clearSpace)} of the logo's height. Text, pictures and the edge of the page all stay outside it.</Fact>
        </div>
        <div style={{ gridColumn: 'span 3', display: 'flex', flexDirection: 'column', gap: v('space-m'), minHeight: 0 }}>
          <div style={{ ...panel, flex: 1, background: p.bg, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-end', gap: v('space-l'), padding: v('space-m') }}>
            <span style={{ ...label, position: 'absolute', left: v('space-s'), top: v('space-s'), color: p.ink }}>Smallest size</span>
            {[2, 1].map((k) => (
              <div key={k} style={{ display: 'flex', flexDirection: 'column', gap: v('space-xs') }}>
                <LogoMark logo={client.logo} height={min * k} />
                <span style={{ ...text('small'), color: p.ink }}>{min * k} px{k === 1 ? ' · the smallest' : ''}</span>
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
  const cases: { says: string; bg: string; logo: ReactNode }[] = [
    { says: 'stretch or squash it', bg: p.bg, logo: <LogoMark logo={client.logo} {...narrow} style={{ transform: `scaleX(${m.stretch})` }} /> },
    { says: 'tilt or turn it', bg: p.bg, logo: <LogoMark logo={client.logo} {...base} style={{ transform: `rotate(${m.rotate}deg)` }} /> },
    { says: 'change its colours', bg: p.bg, logo: <LogoMark logo={client.logo} {...base} style={{ filter: `hue-rotate(${m.hue}deg)` }} /> },
    { says: 'add shadows or effects', bg: p.bg, logo: <LogoMark logo={client.logo} {...base} style={{ filter: `drop-shadow(${m.shadow / 3}px ${m.shadow / 3}px ${m.shadow / 3}px ${c.dark})` }} /> },
    { says: 'put it where it gets lost', bg: p.onDark ? c.light : c.primary, logo: <LogoMark logo={client.logo} {...base} /> },
    {
      says: 'box it in', bg: p.bg,
      logo: <div style={{ padding: tokens.space.xs, boxShadow: `inset 0 0 0 2px ${v('dark')}` }}><LogoMark logo={client.logo} {...base} /></div>,
    },
  ];
  return (
    <Shell {...props} title="Wrong ways" intro={<>Keep the logo as it is. These six mistakes are the most common, and each one makes the brand look careless.</>}>
      <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gridTemplateRows: 'repeat(2, minmax(0, 1fr))', gap: `${v('space-m')} ${v('gutter')}` }}>
        {cases.map((k, i) => (
          <div key={k.says} style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <div style={{ ...panel, flex: 1, background: k.bg }}>
              {k.logo}
              <span style={{ ...label, position: 'absolute', left: v('space-s'), top: v('space-s'), color: k.bg === c.primary ? c.onPrimary : p.ink }}>{two(i + 1)}</span>
            </div>
            <span style={{ ...text('small'), display: 'flex', alignItems: 'center', gap: v('space-xs'), borderTop: heavy, paddingTop: v('space-xs') }}>
              <X size={tokens.type.small.line} strokeWidth={2.5} aria-hidden="true" />
              Don't {k.says}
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
  const bands: { id: string; name: string; hex: string; lead?: boolean; edge?: boolean }[] = [
    ...client.colours.map((c, i) => ({ ...c, lead: i === 0 })),
    { id: 'light', name: 'Light', hex: client.light, edge: true },
    { id: 'dark', name: 'Dark', hex: client.dark },
  ];
  return (
    <Shell {...props} title="Colour" intro={<>Every colour here comes from the logo. {first.name} leads, and the rest support it. Text on a colour is always Light or Dark, whichever reads better.</>}>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: v('space-xs') }}>
        {bands.map((b) => {
          const ink = textOn(b.hex, client.light, client.dark);
          return (
            <div key={b.id} style={{
              ...grid(9), flex: b.lead ? 3 : 1, minHeight: 0, background: b.hex, color: ink,
              padding: `${tokens.space.s}px ${tokens.space.m}px`, alignItems: b.lead ? 'stretch' : 'center',
              boxShadow: b.edge ? `inset 0 0 0 1px ${v('rule')}` : 'none',
            }}>
              <span style={{ ...head(b.lead ? 'title' : 'heading'), gridColumn: 'span 4', alignSelf: b.lead ? 'start' : 'center', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{b.name}</span>
              {[['HEX', b.hex], ['RGB', rgbLabel(b.hex)], ['CMYK', cmykLabel(b.hex)]].map(([k, val], i) => (
                <span key={k} style={{ ...text('small'), gridColumn: i === 0 ? 'span 1' : 'span 2', alignSelf: b.lead ? 'end' : 'center', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                  <span style={{ ...label, opacity: 0.7 }}>{k}</span>
                  <span style={{ whiteSpace: 'nowrap' }}>{val}</span>
                </span>
              ))}
            </div>
          );
        })}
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
  const parts = [
    { name: 'Light', hex: c.light, share: pr.light, edge: true },
    { name: first.name, hex: first.hex, share: pr.primary + (second ? 0 : pr.secondary) },
    ...(second ? [{ name: second.name, hex: second.hex, share: pr.secondary }] : []),
    { name: others.length ? 'The rest' : 'Dark', hex: others[0]?.hex ?? c.dark, share: pr.rest },
  ];
  const pairs = [
    { ink: c.dark, bg: c.light, edge: true },
    { ink: c.onPrimary, bg: c.primary },
    second ? { ink: c.onSecondary, bg: c.secondary } : { ink: c.light, bg: c.dark },
    { ink: c.primary, bg: c.light, edge: true },
  ];
  const row: CSSProperties = { ...grid(9), alignItems: 'center', borderTop: hair, padding: `${tokens.space.xs}px 0` };
  return (
    <Shell {...props} title="Colour in use" intro={<>Half of a layout is Light. {first.name} carries the brand{second ? <>, {second.name} backs it up</> : null}, and the rest is kept for small details.</>}>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: v('space-l') }}>
        <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
          {parts.map((part) => {
            const ink = textOn(part.hex, c.light, c.dark);
            return (
              <div key={part.name} style={{ flex: `${part.share} 1 0`, minWidth: 0, background: part.hex, color: ink, boxShadow: part.edge ? `inset 0 0 0 1px ${v('rule')}` : 'none', padding: v('space-s'), display: 'flex', flexDirection: 'column', justifyContent: 'space-between', overflow: 'hidden' }}>
                {/* A narrow block turns its label on its side, so the name still fits. */}
                <span style={{ ...label, whiteSpace: 'nowrap', ...(part.share < 10 ? { writingMode: 'vertical-rl', transform: 'rotate(180deg)', alignSelf: 'flex-start' } : { overflow: 'hidden', textOverflow: 'ellipsis' }) }}>{part.name}</span>
                <span style={{ ...head(part.share >= 15 ? 'title' : 'heading'), whiteSpace: 'nowrap' }}>{part.share}%</span>
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', borderBottom: heavy }}>
          <div style={{ ...row, ...label, borderTop: heavy }}>
            <span style={{ gridColumn: 'span 2' }}>Sample</span>
            <span style={{ gridColumn: 'span 3' }}>Text on background</span>
            <span style={{ gridColumn: 'span 2' }}>Contrast</span>
            <span style={{ gridColumn: 'span 2' }}>Use</span>
          </div>
          {pairs.map((pair) => {
            const ratio = contrast(pair.ink, pair.bg);
            return (
              <div key={`${pair.ink}${pair.bg}`} style={row}>
                <span style={{ gridColumn: 'span 2', background: pair.bg, color: pair.ink, boxShadow: pair.edge ? `inset 0 0 0 1px ${v('rule')}` : 'none', padding: `0 ${tokens.space.s}px`, ...head('heading'), lineHeight: `${tokens.type.heading.line + tokens.space.s}px` }}>Aa</span>
                <span style={{ gridColumn: 'span 3' }}>{name(pair.ink)} on {name(pair.bg)}</span>
                <span style={{ gridColumn: 'span 2', ...head('heading') }}>{round1(ratio)}:1</span>
                <span style={{ gridColumn: 'span 2', ...label }}>{rating(ratio)}</span>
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
  const row = (role: string, family: string, weight: number, name: string, weights: string, use: string) => (
    <div style={{ ...grid(9), flex: 1, minHeight: 0, borderTop: heavy, paddingTop: v('space-s') }}>
      <div style={{ ...text('specimen'), gridColumn: 'span 4', fontFamily: family, fontWeight: weight, color: v('primary-ink'), whiteSpace: 'nowrap', overflow: 'hidden' }}>Ag</div>
      <div style={{ gridColumn: 'span 5', display: 'flex', flexDirection: 'column', gap: v('space-s'), minWidth: 0 }}>
        <span style={label}>{role}</span>
        <span style={{ ...text('title'), fontFamily: family, fontWeight: weight }}>{name}</span>
        <span style={{ ...text('small'), color: v('muted') }}>{weights} · {use}</span>
        <span style={{ fontFamily: family, fontWeight: weight, ...text('body'), maxWidth: v('measure') }}>{ALPHABET}</span>
      </div>
    </div>
  );
  return (
    <Shell {...props} title="Typography" intro={<>{pairing.heading.name} gives {client.name} its voice in headings and big numbers. {pairing.body.name} keeps longer text easy to read.</>}>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: v('space-m') }}>
        {row('Headings', v('head'), pairing.heading.weight, pairing.heading.name, `Weight ${pairing.heading.weight}`, 'titles, headlines and numbers')}
        {row('Body', v('body'), pairing.body.weight, pairing.body.name, `Weights ${pairing.body.weight} and ${pairing.body.strongWeight}`, 'text, captions and labels')}
      </div>
    </Shell>
  );
}

function TypeSizesPage(props: PageProps) {
  const { client, pairing } = props;
  // The display sample must fit at its full size: the name if short, else its first word.
  const firstWord = client.name.split(' ')[0];
  const displaySample = client.name.length <= 7 ? client.name : firstWord.length <= 7 ? firstWord : 'Aa 123';
  return (
    <Shell {...props} title="Type sizes" intro={<>Seven sizes cover everything. Pick a size by the job it does, and keep to the list so every piece feels related.</>}>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderBottom: heavy }}>
        {tokens.scale.map((row, i) => {
          const isHead = row.font === 'head';
          const isLabel = row.name === 'Label';
          return (
            <div key={row.name} style={{ ...grid(9), alignItems: 'baseline', borderTop: i === 0 ? heavy : hair, paddingTop: v('space-xs') }}>
              <span style={{ ...head('heading'), gridColumn: 'span 1', color: v('primary-ink') }}>{row.size}</span>
              <span style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column' }}>
                <span style={label}>{row.name}</span>
                <span style={{ ...text('small'), color: v('muted') }}>{isHead ? pairing.heading.name : pairing.body.name} · {row.size}/{row.line}</span>
              </span>
              <span style={{
                gridColumn: 'span 6', minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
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
function Scaled({ width, height, display, edge, children }: {
  width: number; height: number; display: number; edge?: boolean; children: ReactNode;
}) {
  const k = display / width;
  return (
    <div style={{ width: display, height: height * k, position: 'relative', overflow: 'hidden', flex: 'none' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width, height, transform: `scale(${k})`, transformOrigin: '0 0' }}>{children}</div>
      {edge && <div style={{ position: 'absolute', inset: 0, boxShadow: `inset 0 0 0 1px ${v('rule')}`, pointerEvents: 'none' }} />}
    </div>
  );
}

const mmToPx = (mm: number) => (mm * 96) / 25.4;
const webName = (name: string) => `${name.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'brand'}.com`;

function BusinessCardPage(props: PageProps) {
  const { client, pairing } = props;
  const k = tokens.card;
  const w = mmToPx(k.widthMm);
  const h = mmToPx(k.heightMm);
  const capH = tokens.type.label.line + tokens.space.xs;
  // Front above back, as large as the content height allows.
  const display = Math.min(span(5), ((contentHeight - 2 * capH - tokens.space.m) / 2) * (w / h));
  const site = webName(client.name);
  const detail: CSSProperties = { fontSize: k.detail, lineHeight: `${k.detail * 1.5}px` };
  const stripe = k.padding / 2;
  const front = (
    <div style={{ width: w, height: h, background: v('dark'), color: v('light'), padding: k.padding, paddingLeft: k.padding + stripe, position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: stripe, background: v('primary') }} />
      <LogoMark logo={client.logo} {...fitLogo(client.logo, w * 0.5, k.logo)} colour="var(--bb-light)" />
      <span style={{ ...detail, letterSpacing: '0.08em', textTransform: 'uppercase' }}>{site}</span>
    </div>
  );
  const back = (
    <div style={{ width: w, height: h, background: v('light'), color: v('dark'), padding: k.padding, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: k.padding }}>
        <div>
          <div style={{ fontFamily: v('head'), fontWeight: v('head-weight') as unknown as number, fontSize: k.name, lineHeight: `${k.name * 1.15}px`, letterSpacing: '-0.01em' }}>Name Surname</div>
          <div style={{ ...detail, color: v('muted') }}>Job title</div>
        </div>
        {/* A light logo would vanish on the light back, so it goes Dark there. */}
        <LogoMark logo={client.logo} {...fitLogo(client.logo, w * 0.25, k.logo * 0.5)} colour={client.logo.tone === 'light' ? 'var(--bb-dark)' : undefined} />
      </div>
      <div style={{ ...detail, display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: k.padding, borderTop: `1px solid ${v('dark')}`, paddingTop: k.detail }}>
        <span>+234 800 000 0000</span>
        <span>hello@{site}</span>
        <span style={{ color: v('primary-ink') }}>{site}</span>
      </div>
    </div>
  );
  return (
    <Shell {...props} title="Business card" intro={<>The card at {k.widthMm} × {k.heightMm} mm, shown larger here. Dark on the front with a strip of {client.colours[0]?.name ?? 'Primary'}; the details sit on the back.</>}>
      <div style={{ ...grid(9), flex: 1, minHeight: 0 }}>
        <div style={{ gridColumn: 'span 5', display: 'flex', flexDirection: 'column', gap: v('space-m') }}>
          {[{ name: 'Front', card: front, edge: false }, { name: 'Back', card: back, edge: true }].map((side) => (
            <div key={side.name} style={{ display: 'flex', flexDirection: 'column', gap: v('space-xs') }}>
              <Scaled width={w} height={h} display={display} edge={side.edge}>{side.card}</Scaled>
              <span style={{ ...label, color: v('muted') }}>{side.name}</span>
            </div>
          ))}
        </div>
        <div style={{ gridColumn: '7 / span 3', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: v('space-l') }}>
          <Fact title="Size">{k.widthMm} × {k.heightMm} mm, with 3 mm extra on each side for trimming.</Fact>
          <Fact title="Type">{pairing.heading.name} for the name, {pairing.body.name} for everything else.</Fact>
          <Fact title="Logo">One colour in Light on the front; {client.logo.tone === 'light' ? 'Dark' : 'full colour'} on the back.</Fact>
        </div>
      </div>
    </Shell>
  );
}

function SocialPage(props: PageProps) {
  const { client, pairing } = props;
  const k = tokens.post;
  const capH = tokens.type.label.line + tokens.space.xs;
  const storyShare = k.storyWidth / k.storyHeight;
  // The square and the story side by side across the content width.
  const squareDisplay = Math.min((span(9) - tokens.gutter) / (1 + storyShare), contentHeight * 0.72 - capH);
  const storyDisplay = squareDisplay * storyShare;
  const site = webName(client.name);
  const n = client.name.length;
  const fit = n > 20 ? 0.55 : n > 12 ? 0.75 : 1;
  const headline: CSSProperties = { fontFamily: v('head'), fontWeight: v('head-weight') as unknown as number, fontSize: k.headline * fit, lineHeight: 0.95, letterSpacing: '-0.04em', margin: 0, overflowWrap: 'break-word' };
  const square = (
    <div style={{ width: k.square, height: k.square, background: v('light'), color: v('dark'), display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: 1, padding: k.padding, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderTop: `${k.body / 4}px solid ${v('dark')}`, paddingTop: k.padding / 3 }}>
          <LogoMark logo={client.logo} {...fitLogo(client.logo, k.square / 2.5, k.logo)} colour={client.logo.tone === 'light' ? 'var(--bb-dark)' : undefined} />
          <span style={{ fontSize: k.body, letterSpacing: '0.08em', textTransform: 'uppercase' }}>New</span>
        </div>
        <p style={headline}>Say hello to {client.name}.</p>
      </div>
      <div style={{ background: v('primary'), color: v('on-primary'), padding: `${k.padding / 2}px ${k.padding}px`, fontSize: k.body, display: 'flex', justifyContent: 'space-between' }}>
        <span>{site}</span>
        <span>→</span>
      </div>
    </div>
  );
  const story = (
    <div style={{ width: k.storyWidth, height: k.storyHeight, background: v('primary'), color: v('on-primary'), padding: k.padding, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <div style={{ borderTop: `${k.body / 4}px solid currentColor`, paddingTop: k.padding / 3 }}>
        <LogoMark logo={client.logo} {...fitLogo(client.logo, k.storyWidth / 2.5, k.logo)} colour="var(--bb-on-primary)" />
      </div>
      <p style={{ ...headline, fontSize: k.headline * 1.15 }}>Something new is on the way.</p>
      <span style={{ alignSelf: 'stretch', background: v('dark'), color: v('light'), fontSize: k.body, lineHeight: 1, padding: `${k.body}px ${k.body * 1.2}px`, display: 'flex', justifyContent: 'space-between' }}>
        <span>Find out more</span><span>→</span>
      </span>
    </div>
  );
  return (
    <Shell {...props} title="Social posts" intro={<>A square post and a story. The logo sits under a heavy rule at the top, and the headline is set large in {pairing.heading.name}.</>}>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: v('space-m') }}>
        <div style={{ display: 'flex', gap: v('gutter') }}>
          {[{ name: `Post · ${k.square} × ${k.square}`, el: square, w: k.square, h: k.square, d: squareDisplay, edge: true },
            { name: `Story · ${k.storyWidth} × ${k.storyHeight}`, el: story, w: k.storyWidth, h: k.storyHeight, d: storyDisplay, edge: false }].map((post) => (
            <div key={post.name} style={{ display: 'flex', flexDirection: 'column', gap: v('space-xs') }}>
              <Scaled width={post.w} height={post.h} display={post.d} edge={post.edge}>{post.el}</Scaled>
              <span style={{ ...label, color: v('muted'), whiteSpace: 'nowrap' }}>{post.name}</span>
            </div>
          ))}
        </div>
        <div style={grid(3)}>
          <Fact title="Logo">Top left, under a heavy rule, with clear space from the edges.</Fact>
          <Fact title="Headline">Short and large, three lines at most, in {pairing.heading.name}.</Fact>
          <Fact title="Colour">Light or {client.colours[0]?.name ?? 'Primary'} behind, with a block of the other to finish.</Fact>
        </div>
      </div>
    </Shell>
  );
}

// ---------------------------------------------------------------------------
// Ready-made pages a designer can add (Add a page). Each sits in the index frame
// and takes its number, and its place in the index, from where it is added.

function LetterheadPage(props: PageProps) {
  const { client, pairing } = props;
  const w = mmToPx(LETTER.widthMm);
  const h = mmToPx(LETTER.heightMm);
  const display = Math.min(span(4), contentHeight * (w / h));
  const primaryName = client.colours[0]?.name ?? 'Primary';
  return (
    <Shell {...props} title="Letterhead" intro={<>An A4 letter from {client.name}, shown smaller here. The logo, address and footer are fixed; only the letter changes.</>}>
      <div style={{ ...grid(9), flex: 1, minHeight: 0 }}>
        <div style={{ gridColumn: 'span 4', minHeight: 0 }}>
          <Scaled width={w} height={h} display={display} edge><Letter client={client} pairing={pairing} /></Scaled>
        </div>
        <div style={{ gridColumn: '6 / span 4', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: v('space-l') }}>
          <Fact title="A · Size">A4, {LETTER.widthMm} × {LETTER.heightMm} mm, with {LETTER.marginMm} mm margins all round.</Fact>
          <Fact title="B · Logo">Top left, {LETTER.logoWidthMm} mm wide at most, {client.logo.tone === 'light' ? 'in Dark, as the logo itself is light' : 'in full colour'}.</Fact>
          <Fact title="C · Type">{pairing.heading.name} for the subject line; {pairing.body.name} at {LETTER.bodyPt} pt for the letter.</Fact>
          <Fact title="D · Colour">{primaryName} for the footer rule and the website only. Everything else is Dark on Light.</Fact>
        </div>
      </div>
    </Shell>
  );
}

function EmailSignaturePage(props: PageProps) {
  const { client, pairing } = props;
  const display = span(6);
  const primaryName = client.colours[0]?.name ?? 'Primary';
  return (
    <Shell {...props} title="Email signature" intro={<>How every email from {client.name} signs off: short, the same for everyone, with the logo doing the brand’s work.</>}>
      <div style={{ ...grid(9), flex: 1, minHeight: 0 }}>
        <div style={{ gridColumn: 'span 6', minHeight: 0, display: 'flex', flexDirection: 'column', gap: v('space-xs') }}>
          <Scaled width={EMAIL.width} height={EMAIL.height} display={display} edge><EmailMessage client={client} /></Scaled>
          <span style={{ ...label, color: v('muted') }}>Shown at {EMAIL.width} px, the width email apps use</span>
        </div>
        <div style={{ gridColumn: '7 / span 3', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: v('space-l') }}>
          <Fact title="A · Contents">Name, job title, logo, one phone number, the email and the website. Nothing else.</Fact>
          <Fact title="B · Type">Email apps can’t load {pairing.body.name}, so the words are set in Arial.</Fact>
          <Fact title="C · Logo">{EMAIL.logoWidth} px wide at most, saved at twice that size so it stays sharp.</Fact>
          <Fact title="D · Colour">One short rule and the website in {primaryName}; the rest in greys.</Fact>
        </div>
      </div>
    </Shell>
  );
}

function LogoOnColourPage(props: PageProps) {
  const { client } = props;
  const grounds = [
    { name: 'Light', hex: client.light, edge: true },
    ...client.colours.map((c) => ({ name: c.name, hex: c.hex, edge: false })),
    { name: 'Dark', hex: client.dark, edge: false },
  ];
  const cols = grounds.length <= 4 ? grounds.length : Math.ceil(grounds.length / 2);
  return (
    <Shell {...props} title="Logo on colour" intro={<>The logo on each brand colour. Where full colour won’t stand out, it goes one colour, Light or Dark, whichever reads better. White details stay cut out.</>}>
      <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridAutoRows: 'minmax(0, 1fr)', gap: v('gutter') }}>
        {grounds.map((g, i) => {
          const full = g.name === 'Light' && client.logo.tone !== 'light';
          const ink = textOn(g.hex, client.light, client.dark);
          return (
            <div key={g.name} style={{ ...panel, background: g.hex, borderTop: heavy, boxShadow: g.edge ? `inset 0 0 0 1px ${v('rule')}` : 'none' }}>
              <LogoMark logo={client.logo} {...fitLogo(client.logo, tokens.logo.tile.width, tokens.logo.tile.height)} colour={full ? undefined : ink} />
              <span style={{ ...label, position: 'absolute', left: v('space-s'), top: v('space-s'), color: ink }}>{String.fromCharCode(65 + i)} · {g.name}</span>
              <span style={{ ...text('small'), position: 'absolute', left: v('space-s'), bottom: v('space-s'), color: ink }}>{full ? 'Full colour' : `Logo in ${ink === client.light ? 'Light' : 'Dark'}`}</span>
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

export const indexManual: Template = {
  id: 'index',
  name: 'Index',
  description: 'A Swiss-style manual: square corners, heavy rules and a running index on every page.',
  tokens,
  pairings,
  pages: pageList,
  layouts: [
    { id: 'letterhead', title: 'Letterhead', section: 'Applications', blurb: 'An A4 letter with the logo, address and footer in place.', Page: LetterheadPage },
    { id: 'email-signature', title: 'Email signature', section: 'Applications', blurb: 'How every email signs off, with the logo and contact details.', Page: EmailSignaturePage },
    { id: 'logo-on-colour', title: 'Logo on colour', section: 'Logo', blurb: 'The logo on each brand colour, in whichever version reads.', Page: LogoOnColourPage },
  ],
};

