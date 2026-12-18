/*
 * Template 2: Index.
 * A Swiss-style manual: square corners, heavy rules, and a running index down
 * the left of every page with a big page number. Like template 1, it is a
 * design system (tokens) plus a list of pages, in one file. Every page reads the
 * book's CSS variables (set from these tokens, the client's colours and the
 * chosen pairing in components/book.tsx), never fixed values. Page numbers and
 * the index come from each page's place in the list.
 */
import { ApplicationsMore, isMoreApps } from '../components/layouts-apps';
import type { CSSProperties, ReactNode } from 'react';
import { ArrowUpRight, Download, X } from 'lucide-react';
import { bookColours, colourUse, fitLogo, LogoMark } from '../components/book';
import { cmykLabel, contrast, hslLabel, rgbLabel, textOn } from '../lib/colour';
import { mediaSections } from '../components/media';
import { LogoMaker } from '../components/logo-maker';
import { systemSections } from "../components/system-sections";
import { brandSections } from '../components/brand-sections';
import { moreLayouts } from '../components/layouts';
import { moreSections } from '../components/more-sections';
import { AltIntro, ApplicationsWall, extraSections, TypeInUse } from '../components/web-sections';
import { CoverBackdrop, isSharedCover, SharedCover } from '../components/covers';
import { clearSpaceBox, colourShares, Editable, groupAssets, FitLogo, Mosaic, mosaicTiles, ScaleBox, useCopy, type TileSize } from '../components/web';
import type { Client } from '../lib/client';
import type { PageDef, PageProps, Pairing, Template, TemplateTokens, WebAsset, WebSectionProps, WebTokens } from './types';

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
  {
    // Clean and neutral: Geist for headings, Inter to read (both open licence).
    // In both templates, so it carries over when the template changes.
    id: 'geist-inter',
    heading: { family: "'Geist Sans', system-ui, sans-serif", weight: 600, name: 'Geist' },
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

/** The book's sections, each with the number of its first page, from the page list. */
function sections(contents?: { name: string; first: number }[]): { name: string; first: number }[] {
  if (contents?.length) return contents;
  const out: { name: string; first: number }[] = [];
  pageList.forEach((p, i) => {
    if (p.section && !out.some((s) => s.name === p.section)) out.push({ name: p.section, first: i + 1 });
  });
  return out;
}

/** The frame every inside page shares: a top bar, the index column on the left, the content on the right. */
function Shell({ number, total, title, intro, client, section, contents, children }: PageProps & {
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
            {sections(contents).map((s) => {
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

function Cover({ client, total, contents }: PageProps) {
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
          {sections(contents).map((s) => (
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
  const { c, first, second, parts, pairs, name } = colourUse(client, tokens.proportions);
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

/** The business card's two sides, at real size (96 pixels to the inch). The A4 page and the web book both use them. */
function cardSides(client: Client) {
  const k = tokens.card;
  const w = mmToPx(k.widthMm);
  const h = mmToPx(k.heightMm);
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
  // The back is tinted a touch towards Dark, so it stands apart from a page of the same light colour.
  const back = (
    <div style={{ width: w, height: h, background: `color-mix(in srgb, ${v('light')} 95%, ${v('dark')})`, color: v('dark'), padding: k.padding, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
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
  return { w, h, front, back };
}

function BusinessCardPage(props: PageProps) {
  const { client, pairing } = props;
  const k = tokens.card;
  const w = mmToPx(k.widthMm);
  const h = mmToPx(k.heightMm);
  const capH = tokens.type.label.line + tokens.space.xs;
  // Front above back, as large as the content height allows.
  const display = Math.min(span(5), ((contentHeight - 2 * capH - tokens.space.m) / 2) * (w / h));
  const { front, back } = cardSides(client);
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

/** The square post and the story, at real size. The A4 page and the web book both use them. */
function postFrames(client: Client) {
  const k = tokens.post;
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
  return { square, story };
}

function SocialPage(props: PageProps) {
  const { client, pairing } = props;
  const k = tokens.post;
  const capH = tokens.type.label.line + tokens.space.xs;
  const storyShare = k.storyWidth / k.storyHeight;
  // The square and the story side by side across the content width.
  const squareDisplay = Math.min((span(9) - tokens.gutter) / (1 + storyShare), contentHeight * 0.72 - capH);
  const storyDisplay = squareDisplay * storyShare;
  const { square, story } = postFrames(client);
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

// ---------------------------------------------------------------------------
// The web book: the same content as the pages above, as one scrolling web
// page in the manual's look: square blocks, heavy rules and a running index.
// Colours and fonts read the same variables (--bb-*); sizes read the web
// tokens (--bw-*), which follow the width of the book.

const webTokens: WebTokens = {
  maxWidth: 1240,
  pad: 'clamp(16px, 4.5cqi, 64px)',
  sectionGap: 'clamp(80px, 12cqi, 168px)',
  gutter: 'clamp(10px, 1.6cqi, 16px)',
  radius: '0px',
  type: {
    display: { size: 'clamp(64px, 18cqi, 240px)', line: '0.86', tracking: '-0.05em' },
    title: { size: 'clamp(48px, 10cqi, 132px)', line: '0.92', tracking: '-0.045em' },
    heading: { size: 'clamp(19px, 2.2cqi, 26px)', line: '1.15', tracking: '-0.01em' },
    lead: { size: 'clamp(16px, 1.8cqi, 21px)', line: '1.45', tracking: '-0.005em' },
    body: { size: '15px', line: '1.55', tracking: '0' },
    small: { size: '12px', line: '1.45', tracking: '0' },
    label: { size: '11px', line: '1.25', tracking: '0.08em' },
  },
};

const w = (name: string) => `var(--bw-${name})`;
const wText = (kind: keyof WebTokens['type']): CSSProperties => ({
  fontSize: w(`${kind}-size`),
  lineHeight: w(`${kind}-line`),
  letterSpacing: w(`${kind}-tracking`),
});
const wHead = (kind: keyof WebTokens['type']): CSSProperties => ({
  ...wText(kind),
  fontFamily: v('head'),
  fontWeight: v('head-weight') as unknown as number,
  margin: 0,
});
const wLabel: CSSProperties = {
  ...wText('label'),
  fontFamily: v('body'),
  fontWeight: v('body-strong') as unknown as number,
  textTransform: 'uppercase',
};
/** Props for a grid cell that spans n of 12 columns, from column start, once the book is wide enough. */
const cell = (n: number, start?: number, style?: CSSProperties) => ({
  'data-span': '',
  // Always set both, so a cell never takes its parent cell's start.
  style: { '--span': n, '--start': start ?? 'auto', ...style } as CSSProperties,
});

function WebFact({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-xs)', borderTop: heavy, paddingTop: 'var(--bb-space-xs)', minWidth: 0 }}>
      <span style={wLabel}>{title}</span>
      <span style={{ overflowWrap: 'anywhere' }}>{children}</span>
    </div>
  );
}

/**
 * Every section after the first: a heavy rule and running head, then the
 * index column on the left (big number, title, short line) and the content
 * on the right.
 */
function WebShell({ client, number, sections, section, intro, children }: WebSectionProps & {
  intro: string; children: ReactNode;
}) {
  const title = section.title;
  // The title is as big as the token allows, but never wider than its nine columns.
  const titleSize = `min(${w('title-size')}, ${(74 / (title.length * 0.6)).toFixed(2)}cqi)`;
  return (
    <div className="wb-wrap" style={{ paddingTop: w('section-gap') }}>
      <div style={{ ...wLabel, display: 'flex', justifyContent: 'space-between', gap: w('gutter'), borderTop: heavy, paddingTop: 'var(--bb-space-xs)' }}>
        <span>{client.name} — Brand guidelines</span>
        <span>{two(number)} / {two(sections.length)}</span>
      </div>
      <div className="wb-grid" style={{ marginTop: 'clamp(32px, 5cqi, 64px)', alignItems: 'end' }}>
        <span {...cell(3, undefined, { ...wHead('title'), fontSize: titleSize, color: v('primary-ink') })}>{two(number)}</span>
        <div {...cell(9, 4)}><Editable as="h2" section={section} field="title" fallback={title} style={{ ...wHead('title'), fontSize: titleSize }} /></div>
      </div>
      <div className="wb-grid" style={{ marginTop: 'clamp(20px, 3cqi, 36px)', borderTop: hair, paddingTop: 'var(--bb-space-s)' }}>
        <aside {...cell(3)}>
          <Editable as="p" section={section} field="intro" fallback={intro} multiline style={{ margin: 0, color: v('muted'), maxWidth: '28em' }} />
        </aside>
        <div {...cell(9, 4, { display: 'flex', flexDirection: 'column', gap: w('gutter') })}>{children}</div>
      </div>
    </div>
  );
}

function WebIntro({ client, section, sections, jump }: WebSectionProps) {
  const p = logoPanel(client);
  const n = client.name.length;
  const nameSize = n > 24 ? 0.42 : n > 14 ? 0.56 : n > 8 ? 0.76 : 1;
  return (
    <div className="wb-grid" style={{ gap: 0 }}>
      <div {...cell(8, undefined, { display: 'flex', flexDirection: 'column' })}>
       <CoverBackdrop client={client} section={section} base={v('primary')} ink={v('on-primary')} style={{ flex: 1 }} inner={{ padding: w('pad'), minHeight: 'max(560px, var(--bw-cover-h, 100svh))', display: 'flex', flexDirection: 'column', boxSizing: 'border-box' }}>
        <div style={{ ...wLabel, display: 'flex', justifyContent: 'space-between', paddingBottom: 'var(--bb-space-s)', borderBottom: '2px solid currentColor' }}>
          <span>Brand guidelines</span>
          <span>Version 1.0</span>
        </div>
        <div style={{ flex: 1, minHeight: 'clamp(48px, 10cqi, 140px)' }} />
        <Editable as="h1" section={section} field="cover-title" fallback={client.name} multiline style={{ ...wHead('display'), fontSize: `calc(${w('display-size')} * ${nameSize})`, overflowWrap: 'break-word' }} />
        <div style={{ ...wText('small'), marginTop: 'clamp(24px, 4cqi, 40px)', display: 'flex', justifyContent: 'space-between', gap: w('gutter') }}>
          <Editable as="span" section={section} field="cover-line" fallback="Logo, colour, type and use" />
          <span>{monthYear()}</span>
        </div>
       </CoverBackdrop>
      </div>
      <div {...cell(4, undefined, { background: p.onDark ? v('dark') : v('light'), color: p.onDark ? v('light') : v('dark'), padding: w('pad'), display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 'clamp(32px, 6cqi, 64px)', boxShadow: p.onDark ? 'none' : `inset 0 0 0 1px ${v('rule')}` })}>
        <div style={{ height: 'clamp(48px, 8cqi, 96px)', aspectRatio: `${client.logo.width} / ${client.logo.height}`, maxWidth: '100%' }}>
          <FitLogo logo={client.logo} style={{ objectPosition: 'left center' }} move="logo" />
        </div>
        <nav aria-label="Contents" style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ ...wLabel, paddingBottom: 'var(--bb-space-s)', borderBottom: '2px solid currentColor' }}>Contents · {sections.length} sections</span>
          {sections.map((sec, i) => (
            <button key={sec.id} onClick={() => jump(sec.id)} style={{
              all: 'unset', cursor: 'pointer', display: 'flex', justifyContent: 'space-between',
              padding: 'var(--bb-space-xs) 0', borderBottom: `1px solid ${p.onDark ? v('rule-on-dark') : v('rule')}`,
            }}>
              <span>{sec.title}</span>
              <span>{two(i + 1)}</span>
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}

function WebLogo(props: WebSectionProps) {
  const { client, section } = props;
  const c = bookColours(client);
  const p = logoPanel(client);
  const primaryName = client.colours[0]?.name ?? 'Primary';
  const versions = [
    { name: `On ${primaryName}`, bg: c.primary, ink: c.onPrimary, edge: false },
    { name: 'On Dark', bg: c.dark, ink: c.light, edge: false },
    { name: 'On Light', bg: c.light, ink: c.dark, edge: true },
  ];
  const cs = clearSpaceBox(client.logo, tokens.clearSpace);
  const xMark: CSSProperties = { ...wLabel, position: 'absolute', color: p.ink, lineHeight: 1, transform: 'translate(-50%, -50%)' };
  const min = tokens.minimum.screenPx;
  const tag = (pos: CSSProperties, ink: string, children: ReactNode, small = false) => (
    <span style={{ ...(small ? wText('small') : wLabel), position: 'absolute', color: ink, ...pos }}>{children}</span>
  );
  return (
    <WebShell {...props} intro={`The ${client.name} logo in full colour, and in one colour for when full colour won't print or read. Always use the supplied files.`}>
      {section.layout === 'grid' ? (
        <div className="wb-tiles" data-keep="" style={{ '--cols': 2 } as CSSProperties}>
          {[{ name: 'Full colour', bg: p.bg, ink: p.ink, edge: p.bg === c.light, full: true }, ...versions.map((ver) => ({ ...ver, full: false }))].map((ver, i) => (
            <div key={ver.name} style={{ ...panel, aspectRatio: '4 / 3', background: ver.bg, boxShadow: ver.edge ? `inset 0 0 0 1px ${v('rule')}` : 'none' }}>
              <div style={{ width: '52%', height: '34%' }}><FitLogo logo={client.logo} colour={ver.full ? undefined : ver.ink} /></div>
              {tag({ left: 'var(--bb-space-s)', top: 'var(--bb-space-s)' }, ver.ink, `${String.fromCharCode(65 + i)} · ${ver.name}`)}
            </div>
          ))}
        </div>
      ) : section.layout === 'stage' ? (
        <>
          <div style={{ ...panel, aspectRatio: '21 / 9', background: p.bg, borderTop: heavy }}>
            <div style={{ width: '44%', height: '40%' }}><FitLogo logo={client.logo} move="logo" /></div>
            {tag({ right: 'var(--bb-space-s)', bottom: 'var(--bb-space-s)' }, p.ink, client.logo.fileName, true)}
          </div>
          <div style={{ display: 'flex', borderTop: heavy, borderBottom: heavy }}>
            {versions.map((ver) => (
              <div key={ver.name} style={{ ...panel, flex: 1, aspectRatio: '3 / 2', background: ver.bg }}>
                <div style={{ width: '50%', height: '30%' }}><FitLogo logo={client.logo} colour={ver.ink} /></div>
                {tag({ left: 'var(--bb-space-s)', top: 'var(--bb-space-s)' }, ver.ink, ver.name)}
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
      <div style={{ ...panel, aspectRatio: '16 / 8', background: p.bg }}>
        <div style={{ width: '50%', height: '42%' }}><FitLogo logo={client.logo} move="logo" /></div>
        {tag({ left: 'var(--bb-space-s)', top: 'var(--bb-space-s)' }, p.ink, 'A · Full colour')}
        {tag({ right: 'var(--bb-space-s)', bottom: 'var(--bb-space-s)' }, p.ink, client.logo.fileName, true)}
      </div>
      <div className="wb-tiles" style={{ '--cols': 3 } as CSSProperties}>
        {versions.map((ver, i) => (
          <div key={ver.name} style={{ ...panel, aspectRatio: '4 / 3', background: ver.bg, boxShadow: ver.edge ? `inset 0 0 0 1px ${v('rule')}` : 'none' }}>
            <div style={{ width: '56%', height: '34%' }}><FitLogo logo={client.logo} colour={ver.ink} /></div>
            {tag({ left: 'var(--bb-space-s)', top: 'var(--bb-space-s)' }, ver.ink, `${String.fromCharCode(66 + i)} · ${ver.name}`)}
          </div>
        ))}
      </div>
        </>
      )}
      <div className="wb-grid" style={{ marginTop: 'clamp(24px, 4cqi, 48px)' }}>
        <div {...cell(7, undefined, { ...panel, aspectRatio: '4 / 3', background: p.bg, containerType: 'size' })}>
          <div style={{ width: cs.fit(60, 64) }}>
            <div style={{ position: 'relative', aspectRatio: cs.aspectRatio, padding: cs.padding, outline: `1px dashed ${p.ink}` }}>
              <div style={{ position: 'absolute', inset: `${cs.insetPctY}% ${cs.insetPct}%`, outline: `1px solid ${p.rule}` }} />
              <FitLogo logo={client.logo} style={{ position: 'relative' }} />
              <span style={{ ...xMark, left: '50%', top: `${cs.insetPctY / 2}%` }}>x</span>
              <span style={{ ...xMark, left: '50%', top: `${100 - cs.insetPctY / 2}%` }}>x</span>
              <span style={{ ...xMark, top: '50%', left: `${cs.insetPct / 2}%` }}>x</span>
              <span style={{ ...xMark, top: '50%', left: `${100 - cs.insetPct / 2}%` }}>x</span>
            </div>
          </div>
          {tag({ left: 'var(--bb-space-s)', top: 'var(--bb-space-s)' }, p.ink, 'E · Clear space')}
        </div>
        <div {...cell(5, 8, { display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 'var(--bb-space-m)' })}>
          <WebFact title="Clear space">Leave x on every side, where x is {shareWords(tokens.clearSpace)} of the logo's height. Nothing else goes inside it.</WebFact>
          <WebFact title="Smallest size">
            <span style={{ display: 'flex', alignItems: 'flex-end', gap: 'var(--bb-space-m)', padding: 'var(--bb-space-xs) 0' }}>
              {[1, 2].map((k) => <LogoMark key={k} logo={client.logo} height={min * k} />)}
            </span>
            {min} px on screen, {tokens.minimum.printMm} mm in print.
          </WebFact>
          <WebFact title="File">{client.logo.fileName} · SVG</WebFact>
        </div>
      </div>
    </WebShell>
  );
}

/** A sub-heading inside a section, under a heavy rule. */
function WebSub({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={{ marginTop: 'clamp(48px, 8cqi, 96px)', borderTop: heavy, paddingTop: 'var(--bb-space-xs)', display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-xs)' }}>
      <h3 style={{ ...wHead('heading'), fontSize: `calc(${w('heading-size')} * 1.5)` }}>{title}</h3>
      <p style={{ margin: 0, color: v('muted'), maxWidth: '36em' }}>{children}</p>
    </div>
  );
}

const copyButton: CSSProperties = {
  ...wText('small'), display: 'flex', flexDirection: 'column', background: 'none', border: 0, padding: 0,
  color: 'inherit', font: 'inherit', textAlign: 'left', cursor: 'copy', minWidth: 0,
};

function WebColour(props: WebSectionProps) {
  const { client, section } = props;
  const { copied, copy } = useCopy();
  const { c, first, second, parts, pairs, name } = colourUse(client, tokens.proportions);
  const bands = [
    ...client.colours.map((k, i) => ({ id: k.id, name: k.name, hex: k.hex, lead: i === 0, edge: false })),
    { id: 'light', name: 'Light', hex: client.light, lead: false, edge: true },
    { id: 'dark', name: 'Dark', hex: client.dark, lead: false, edge: false },
  ];
  const row: CSSProperties = { display: 'grid', gridTemplateColumns: '2fr 3fr 2fr 2fr', gap: w('gutter'), alignItems: 'center', borderTop: hair, padding: 'var(--bb-space-xs) 0' };
  const codesOf = (hex: string) => [['HEX', hex.toUpperCase()], ['RGB', rgbLabel(hex)], ['HSL', hslLabel(hex)], ['CMYK', cmykLabel(hex)]];
  const codeButton = (b: { id: string; name: string }, k: string, val: string, column = false) => {
    const key = `${b.id}-${k}`;
    return (
      <button key={k} className={`wb-copy${column ? ' wb-code' : ''}`} style={{ ...copyButton, ...(column ? { flexDirection: 'row', alignItems: 'baseline', gap: '0.8em', padding: '1px 0' } : {}) }} onClick={() => copy(val, key)} aria-label={`Copy ${b.name} ${k}, ${val}`}>
        <span className="wb-code-k" style={{ ...wLabel, opacity: 0.7, ...(column ? { width: '3.4em', flex: 'none' } : {}) }}>{k}</span>
        <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 }}>{copied === key ? 'Copied' : val}</span>
      </button>
    );
  };
  /** A mosaic tile: square, with the name under a rule and the codes stacked at the foot. */
  const block = (b: typeof bands[number], size: TileSize) => {
    const ink = textOn(b.hex, client.light, client.dark);
    return (
      <div key={b.id} style={{
        background: b.hex, color: ink, padding: 'clamp(12px, 1.8cqi, 22px)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
        gap: 'var(--bb-space-s)', minWidth: 0, overflow: 'hidden', boxShadow: b.edge ? `inset 0 0 0 1px ${v('rule')}` : 'none',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--bb-space-s)', borderTop: `2px solid ${ink}`, paddingTop: 'var(--bb-space-xs)' }}>
          <span style={{ ...wHead('heading'), fontSize: size === 'l' ? `calc(${w('heading-size')} * 2.2)` : size === 'm' ? `calc(${w('heading-size')} * 1.3)` : undefined, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.name}</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {codesOf(b.hex).slice(0, size === 'l' ? 4 : size === 'm' ? 3 : 2).map(([k, val]) => codeButton(b, k, val, true))}
        </div>
      </div>
    );
  };

  let palette: ReactNode;
  if (section.layout === 'proportions') {
    const shares = colourShares(client, tokens.proportions);
    palette = (
      <>
        <div style={{ display: 'flex', height: 'clamp(260px, 36cqi, 460px)', borderTop: heavy }}>
          {shares.map((k) => {
            const ink = textOn(k.hex, client.light, client.dark);
            return (
              <div key={k.id} style={{ flex: `${k.share} 1 0`, minWidth: 0, background: k.hex, color: ink, boxShadow: k.edge ? `inset 0 0 0 1px ${v('rule')}` : 'none', padding: 'var(--bb-space-s)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', overflow: 'hidden' }}>
                <span style={{ ...wLabel, whiteSpace: 'nowrap', ...(k.share < 10 ? { writingMode: 'vertical-rl', transform: 'rotate(180deg)', alignSelf: 'flex-start' } : { overflow: 'hidden', textOverflow: 'ellipsis' }) }}>{k.name}</span>
                <span style={{ ...wHead('heading'), fontSize: k.share >= 20 ? `calc(${w('heading-size')} * 2)` : undefined, whiteSpace: 'nowrap' }}>{k.share}%</span>
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', borderBottom: heavy }}>
          {shares.map((k) => (
            <div key={k.id} className="wb-coderow" style={{ gap: 'var(--bb-space-xs) clamp(12px, 2cqi, 28px)', borderTop: hair, padding: 'var(--bb-space-xs) 0' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.6em', minWidth: '9em' }}>
                <span style={{ width: 14, height: 14, background: k.hex, boxShadow: `inset 0 0 0 1px ${v('rule')}`, flex: 'none' }} />
                <span style={wHead('heading')}>{k.name}</span>
              </span>
              {codesOf(k.hex).map(([key, val]) => codeButton(k, key, val, true))}
            </div>
          ))}
        </div>
      </>
    );
  } else if (section.layout === 'sheet') {
    palette = (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-xs)' }}>
        {bands.map((b) => {
          const ink = textOn(b.hex, client.light, client.dark);
          return (
            <div key={b.id} style={{
              background: b.hex, color: ink, padding: 'clamp(14px, 2cqi, 24px)',
              minHeight: b.lead ? 'clamp(220px, 30cqi, 380px)' : 'clamp(88px, 10cqi, 120px)',
              display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: b.lead ? 'stretch' : 'center', gap: 'var(--bb-space-m)',
              boxShadow: b.edge ? `inset 0 0 0 1px ${v('rule')}` : 'none',
            }}>
              <span style={{ ...wHead('heading'), fontSize: b.lead ? `calc(${w('heading-size')} * 2.2)` : undefined, alignSelf: b.lead ? 'flex-start' : 'center' }}>{b.name}</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'clamp(16px, 3cqi, 40px)', alignSelf: b.lead ? 'flex-end' : 'center' }}>
                {codesOf(b.hex).map(([k, val]) => codeButton(b, k, val))}
              </div>
            </div>
          );
        })}
      </div>
    );
  } else {
    const tiles = mosaicTiles(bands.length);
    palette = (
      <Mosaic gap="var(--bb-space-xs)" row="clamp(64px, 8.4cqi, 112px)">
        {bands.map((b, i) => block(b, tiles[i].size))}
      </Mosaic>
    );
  }
  return (
    <WebShell {...props} intro={`Every colour comes from the logo. ${first.name} leads, and the rest support it. Click any code to copy it.`}>
      {palette}
      <span className="sr-only" aria-live="polite">{copied ? 'Copied' : ''}</span>

      <WebSub title="Colour in use">Half of a layout is Light. {first.name} carries the brand{second ? <>, {second.name} backs it up</> : null}, and the rest is kept for small details.</WebSub>
      {section.layout !== 'proportions' && <div style={{ display: 'flex', height: 'clamp(140px, 20cqi, 240px)' }}>
        {parts.map((part) => {
          const ink = textOn(part.hex, c.light, c.dark);
          return (
            <div key={part.name} style={{ flex: `${part.share} 1 0`, minWidth: 0, background: part.hex, color: ink, boxShadow: part.edge ? `inset 0 0 0 1px ${v('rule')}` : 'none', padding: 'var(--bb-space-s)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', overflow: 'hidden' }}>
              <span style={{ ...wLabel, whiteSpace: 'nowrap', ...(part.share < 10 ? { writingMode: 'vertical-rl', transform: 'rotate(180deg)', alignSelf: 'flex-start' } : { overflow: 'hidden', textOverflow: 'ellipsis' }) }}>{part.name}</span>
              <span style={{ ...wHead('heading'), whiteSpace: 'nowrap' }}>{part.share}%</span>
            </div>
          );
        })}
      </div>}
      <div style={{ display: 'flex', flexDirection: 'column', borderBottom: heavy, marginTop: 'var(--bb-space-m)' }}>
        <div style={{ ...row, ...wLabel, borderTop: heavy }}>
          <span>Sample</span><span>Text on background</span><span>Contrast</span><span>Use</span>
        </div>
        {pairs.map((pair) => {
          const ratio = contrast(pair.ink, pair.bg);
          return (
            <div key={`${pair.ink}${pair.bg}`} style={row}>
              <span style={{ background: pair.bg, color: pair.ink, boxShadow: pair.edge ? `inset 0 0 0 1px ${v('rule')}` : 'none', padding: 'var(--bb-space-xs) var(--bb-space-s)', ...wHead('heading') }}>Aa</span>
              <span>{name(pair.ink)} on {name(pair.bg)}</span>
              <span style={wHead('heading')}>{round1(ratio)}:1</span>
              <span style={wLabel}>{rating(ratio)}</span>
            </div>
          );
        })}
      </div>
    </WebShell>
  );
}

function WebType(props: WebSectionProps) {
  const { client, pairing, section } = props;
  const firstWord = client.name.split(' ')[0];
  const displaySample = client.name.length <= 7 ? client.name : firstWord.length <= 7 ? firstWord : 'Aa 123';
  const specimen = (role: string, family: string, weight: number, fontName: string, weights: string, use: string) => (
    <div className="wb-grid" style={{ borderTop: heavy, paddingTop: 'var(--bb-space-s)', alignItems: 'start' }}>
      <div {...cell(5, undefined, { fontFamily: family, fontWeight: weight, fontSize: 'clamp(96px, 14cqi, 210px)', lineHeight: 1, letterSpacing: '-0.04em', color: v('primary-ink'), whiteSpace: 'nowrap', overflow: 'hidden' })}>Ag</div>
      <div {...cell(7, 6, { display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-s)' })}>
        <span style={wLabel}>{role}</span>
        <span style={{ fontFamily: family, fontWeight: weight, fontSize: `calc(${w('heading-size')} * 1.8)`, lineHeight: 1.05, letterSpacing: '-0.02em' }}>{fontName}</span>
        <span style={{ ...wText('small'), color: v('muted') }}>{weights} · {use}</span>
        <span style={{ fontFamily: family, fontWeight: weight, maxWidth: '30em', overflowWrap: 'anywhere' }}>{ALPHABET}</span>
      </div>
    </div>
  );
  const specimens = (
    <>
      {specimen('Headings', v('head'), pairing.heading.weight, pairing.heading.name, `Weight ${pairing.heading.weight}`, 'titles, headlines and numbers')}
      <div style={{ height: 'var(--bb-space-l)' }} />
      {specimen('Body', v('body'), pairing.body.weight, pairing.body.name, `Weights ${pairing.body.weight} and ${pairing.body.strongWeight}`, 'text, captions and labels')}
    </>
  );
  const sizes = (
    <>
      <WebSub title="Type sizes">Seven sizes cover everything. Pick a size by the job it does, and keep to the list so every piece feels related.</WebSub>
      <div style={{ borderBottom: heavy }}>
        {tokens.scale.map((row, i) => {
          const isHead = row.font === 'head';
          const isLabel = row.name === 'Label';
          const size = row.size >= 32 ? `min(${row.size}px, ${(row.size / 8).toFixed(2)}cqi)` : `${row.size}px`;
          return (
            <div key={row.name} className="wb-grid" style={{ alignItems: 'baseline', borderTop: i === 0 ? heavy : hair, padding: 'var(--bb-space-xs) 0', rowGap: 4 }}>
              <span {...cell(1, undefined, { ...wHead('heading'), color: v('primary-ink') })}>{row.size}</span>
              <span {...cell(3, 2, { display: 'flex', flexDirection: 'column' })}>
                <span style={wLabel}>{row.name}</span>
                <span style={{ ...wText('small'), color: v('muted') }}>{isHead ? pairing.heading.name : pairing.body.name} · {row.size}/{row.line}</span>
              </span>
              <span {...cell(8, 5, {
                minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                fontFamily: isHead ? v('head') : v('body'),
                fontWeight: (isHead ? v('head-weight') : isLabel ? v('body-strong') : v('body-weight')) as unknown as number,
                fontSize: size, lineHeight: 1.1, letterSpacing: row.tracking,
                textTransform: isLabel ? 'uppercase' : 'none',
              })}>
                {i === 0 ? displaySample : row.use}
              </span>
            </div>
          );
        })}
      </div>
    </>
  );
  return (
    <WebShell {...props} intro={`${pairing.heading.name} gives ${client.name} its voice in headings and big numbers. ${pairing.body.name} keeps longer text easy to read.`}>
      {section.layout === 'scale' ? <>{sizes}<WebSub title="Typefaces">The two fonts behind every size above.</WebSub>{specimens}</> : section.layout === 'inuse' ? <><TypeInUse {...props} rule={`1px solid ${v('rule')}`} />{specimens}{sizes}</> : <>{specimens}{sizes}</>}
    </WebShell>
  );
}

function WebApplications(props: WebSectionProps) {
  const { client, pairing, section } = props;
  const k = tokens.card;
  const { w: cw, h: ch, front, back } = cardSides(client);
  const { square, story } = postFrames(client);
  const p = tokens.post;
  const caption = (text: string) => <span style={{ ...wLabel, display: 'block', marginTop: 'var(--bb-space-xs)' }}>{text}</span>;
  return (
    <WebShell {...props} intro={`The brand at work. Each piece uses only the logo, colours and type in this guide.`}>
      {isMoreApps(section.layout) ? (
        <ApplicationsMore client={client} section={section} layout={section.layout} card={{ w: cw, h: ch, front, back }} post={{ size: p.square, node: square }} story={{ w: p.storyWidth, h: p.storyHeight, node: story }}
          sizes={{ card: `${k.widthMm} × ${k.heightMm} mm`, post: `${p.square} × ${p.square} px`, story: `${p.storyWidth} × ${p.storyHeight} px` }} fonts={{ heading: pairing.heading.name, body: pairing.body.name }} radius="0px" />
      ) : section.layout === 'wall' ? (
        <ApplicationsWall card={{ w: cw, h: ch, front, back }} post={{ size: p.square, node: square }} story={{ w: p.storyWidth, h: p.storyHeight, node: story }} caption={caption} radius={'0px'} />
      ) : section.layout === 'posts' ? (
        <>
      <WebSub title="Social posts">A square post and a story. The logo sits under a heavy rule at the top, and the headline is set large in {pairing.heading.name}.</WebSub>
      <div style={{ display: 'flex', gap: w('gutter'), alignItems: 'flex-start', marginTop: 'var(--bb-space-m)' }}>
        <div style={{ flex: '1 1 0', minWidth: 0 }}><ScaleBox width={p.square} height={p.square} style={{ boxShadow: `inset 0 0 0 1px ${v('rule')}` }}>{square}</ScaleBox>{caption(`C · Post ${p.square} × ${p.square}`)}</div>
        <div style={{ flex: `${p.storyWidth / p.storyHeight} 1 0`, minWidth: 0 }}><ScaleBox width={p.storyWidth} height={p.storyHeight}>{story}</ScaleBox>{caption('D · Story 9:16')}</div>
      </div>
          <div style={{ height: 'clamp(24px, 4cqi, 48px)' }} />
      <div style={{ borderTop: heavy, paddingTop: 'var(--bb-space-xs)' }}>
        <h3 style={{ ...wHead('heading'), fontSize: `calc(${w('heading-size')} * 1.5)` }}>Business card</h3>
        <p style={{ margin: 'var(--bb-space-xs) 0 var(--bb-space-m)', color: v('muted'), maxWidth: '36em' }}>{k.widthMm} × {k.heightMm} mm, shown larger here. Dark on the front with a strip of {client.colours[0]?.name ?? 'Primary'}; the details sit on the back.</p>
      </div>
      <div className="wb-tiles" style={{ '--cols': 2 } as CSSProperties}>
        <div><ScaleBox width={cw} height={ch}>{front}</ScaleBox>{caption('A · Front')}</div>
        <div><ScaleBox width={cw} height={ch} style={{ boxShadow: `inset 0 0 0 1px ${v('rule')}` }}>{back}</ScaleBox>{caption('B · Back')}</div>
      </div>
      <div className="wb-tiles" style={{ '--cols': 3, marginTop: 'var(--bb-space-m)' } as CSSProperties}>
        <WebFact title="Size">{k.widthMm} × {k.heightMm} mm, with 3 mm extra on each side for trimming.</WebFact>
        <WebFact title="Type">{pairing.heading.name} for the name, {pairing.body.name} for everything else.</WebFact>
        <WebFact title="Logo">One colour in Light on the front; {client.logo.tone === 'light' ? 'Dark' : 'full colour'} on the back.</WebFact>
      </div>
        </>
      ) : (
        <>
      <div style={{ borderTop: heavy, paddingTop: 'var(--bb-space-xs)' }}>
        <h3 style={{ ...wHead('heading'), fontSize: `calc(${w('heading-size')} * 1.5)` }}>Business card</h3>
        <p style={{ margin: 'var(--bb-space-xs) 0 var(--bb-space-m)', color: v('muted'), maxWidth: '36em' }}>{k.widthMm} × {k.heightMm} mm, shown larger here. Dark on the front with a strip of {client.colours[0]?.name ?? 'Primary'}; the details sit on the back.</p>
      </div>
      <div className="wb-tiles" style={{ '--cols': 2 } as CSSProperties}>
        <div><ScaleBox width={cw} height={ch}>{front}</ScaleBox>{caption('A · Front')}</div>
        <div><ScaleBox width={cw} height={ch} style={{ boxShadow: `inset 0 0 0 1px ${v('rule')}` }}>{back}</ScaleBox>{caption('B · Back')}</div>
      </div>
      <div className="wb-tiles" style={{ '--cols': 3, marginTop: 'var(--bb-space-m)' } as CSSProperties}>
        <WebFact title="Size">{k.widthMm} × {k.heightMm} mm, with 3 mm extra on each side for trimming.</WebFact>
        <WebFact title="Type">{pairing.heading.name} for the name, {pairing.body.name} for everything else.</WebFact>
        <WebFact title="Logo">One colour in Light on the front; {client.logo.tone === 'light' ? 'Dark' : 'full colour'} on the back.</WebFact>
      </div>
      <WebSub title="Social posts">A square post and a story. The logo sits under a heavy rule at the top, and the headline is set large in {pairing.heading.name}.</WebSub>
      <div style={{ display: 'flex', gap: w('gutter'), alignItems: 'flex-start', marginTop: 'var(--bb-space-m)' }}>
        <div style={{ flex: '1 1 0', minWidth: 0 }}><ScaleBox width={p.square} height={p.square} style={{ boxShadow: `inset 0 0 0 1px ${v('rule')}` }}>{square}</ScaleBox>{caption(`C · Post ${p.square} × ${p.square}`)}</div>
        <div style={{ flex: `${p.storyWidth / p.storyHeight} 1 0`, minWidth: 0 }}><ScaleBox width={p.storyWidth} height={p.storyHeight}>{story}</ScaleBox>{caption('D · Story 9:16')}</div>
      </div>
        </>
      )}
    </WebShell>
  );
}

function WebAssets(props: WebSectionProps) {
  const { client, assets } = props;
  const { all, groups } = groupAssets(assets);
  const btn = (a: WebAsset) => (
    <button onClick={a.run} disabled={a.busy} aria-label={a.href ? `${a.name} on Google Fonts (opens a new tab)` : `Download ${a.name} (${a.format})`} style={{
      display: 'inline-flex', alignItems: 'center', gap: 8, height: 44, padding: '0 16px', borderRadius: 0,
      border: a.href ? heavy : 0, background: a.href ? 'transparent' : v('dark'), color: a.href ? v('dark') : v('light'),
      font: 'inherit', ...wLabel, cursor: a.busy ? 'default' : 'pointer', opacity: a.busy ? 0.6 : 1,
    }}>
      {a.href ? <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden /> : <Download size={16} strokeWidth={1.75} aria-hidden />}
      <span className="wb-wide-only">{a.busy ? 'Preparing' : a.href ? 'Get it' : 'Download'}</span>
    </button>
  );
  return (
    <div style={{ paddingBottom: 'clamp(96px, 14cqi, 200px)' }}>
      <WebShell {...props} intro={`Everything in this guide, ready to download. Files are made from the brand as it is now.`}>
        {all && (
          <button onClick={all.run} aria-label={`${all.name} (${all.format})`} style={{
            width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: w('gutter'), textAlign: 'left',
            padding: 'clamp(20px, 3cqi, 36px)', border: 0, borderRadius: 0, background: v('primary'), color: v('on-primary'), font: 'inherit', cursor: 'pointer',
          }}>
            <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <span style={wHead('heading')}>{all.name}</span>
              <span style={{ ...wText('small'), opacity: 0.8 }}>{all.detail}</span>
            </span>
            <span style={{ ...wLabel, display: 'inline-flex', alignItems: 'center', gap: 8, flex: 'none' }}><Download size={20} strokeWidth={1.75} aria-hidden />{all.format}</span>
          </button>
        )}
        <LogoMaker client={client} />
      {groups.map((g, gi) => (
          <section key={g.id} className="wb-assets-group" aria-label={g.title} style={{ marginTop: 'clamp(40px, 6cqi, 72px)', borderTop: heavy, paddingTop: 'var(--bb-space-s)' }}>
            <div>
              <span style={{ ...wLabel, color: v('primary-ink') }}>{String(gi + 1).padStart(2, '0')}</span>
              <h3 style={{ ...wHead('heading'), margin: '4px 0 0' }}>{g.title}</h3>
              <p style={{ ...wText('small'), color: v('muted'), margin: '6px 0 0', maxWidth: '32ch' }}>{g.note}</p>
            </div>
            <div>
              {g.items.map((a, i) => (
                <div key={a.id} className="wb-asset-row" style={{ borderTop: i === 0 ? 'none' : hair, padding: 'var(--bb-space-s) 0' }}>
                  <span style={{ ...wLabel, color: v('primary-ink'), minWidth: '4.5em' }}>{a.format}</span>
                  <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                    <span style={{ ...wText('body'), fontWeight: 'var(--bb-body-strong)' as unknown as number }}>{a.name}</span>
                    <span style={{ ...wText('small'), color: v('muted') }}>{a.detail}{a.meta ? ` · ${a.meta}` : ''}</span>
                  </span>
                  {btn(a)}
                </div>
              ))}
            </div>
          </section>
        ))}
        <div style={{ ...wLabel, display: 'flex', justifyContent: 'space-between', gap: w('gutter'), marginTop: 'clamp(48px, 8cqi, 96px)' }}>
          <span>{client.name} — Brand guidelines · Version 1.0</span>
          <span>{monthYear()}</span>
        </div>
      </WebShell>
    </div>
  );
}

/** Wraps an added section in Index's opening. */
function WebFrame({ intro, children, ...props }: WebSectionProps & { intro: string; children: ReactNode }) {
  return <WebShell {...props} intro={intro}>{children}</WebShell>;
}

/** The shared layouts for colour, logo and type, dressed as this look. */
const wrap = moreLayouts({ Frame: WebFrame, rule: hair, misuse: tokens.misuse });

export const indexManual: Template = {
  id: 'index',
  name: 'Index',
  tokens,
  pairings,
  pages: pageList,
  web: {
    tokens: webTokens,
    sections: {
      introduction: (p: WebSectionProps) => (isSharedCover(p.section.layout) ? <SharedCover {...p} /> : p.section.layout === 'centred' || p.section.layout === 'logo' ? <AltIntro {...p} /> : <WebIntro {...p} />),
      logo: wrap('logo', WebLogo),
      colour: wrap('colour', WebColour),
      typography: wrap('typography', WebType),
      applications: WebApplications,
      assets: WebAssets,
      ...extraSections({ Frame: WebFrame, rule: hair, misuse: tokens.misuse }),
      ...moreSections({ Frame: WebFrame, rule: hair, misuse: tokens.misuse }),
      ...mediaSections({ Frame: WebFrame, rule: hair, misuse: tokens.misuse }),
      ...brandSections({ Frame: WebFrame, rule: hair, misuse: tokens.misuse }),
      ...systemSections({ Frame: WebFrame, rule: hair, misuse: tokens.misuse }),
    },
    book: ['introduction', 'logo', 'misuse', 'colour', 'accessibility', 'typography', 'iconography', 'grid', 'pattern', 'motion', 'applications', 'stationery', 'digital', 'assets'],
  },
};

