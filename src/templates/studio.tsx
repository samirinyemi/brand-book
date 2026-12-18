/*
 * Template 1: Studio.
 * A design system (tokens) plus a list of pages, in one file. Every page reads
 * the book's CSS variables (set from these tokens, the client's colours and the
 * chosen pairing in components/book.tsx), never fixed values. Page numbers come
 * from each page's place in the list.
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
import { CoverBackdrop, coverLogo, isSharedCover, SharedCover } from '../components/covers';
import { clearSpaceBox, colourShares, Editable, groupAssets, FitLogo, Mosaic, mosaicTiles, ScaleBox, useCopy, type TileSize } from '../components/web';
import type { BrandColour, Client } from '../lib/client';
import type { PageProps, Pairing, Template, TemplateTokens, WebAsset, WebSectionProps, WebTokens } from './types';

const tokens: TemplateTokens = {
  // A4 landscape at 96 pixels to the inch, so screen and PDF share one layout.
  page: { width: 1123, height: 794 },
  margin: 64,
  gutter: 24,
  space: { xs: 8, s: 16, m: 24, l: 40, xl: 64 },
  radius: { s: 8, m: 16 },
  type: {
    specimen: { size: 168, line: 168, tracking: '-0.03em' },
    display: { size: 112, line: 108, tracking: '-0.035em' },
    title: { size: 56, line: 58, tracking: '-0.025em' },
    heading: { size: 24, line: 30, tracking: '-0.01em' },
    body: { size: 15, line: 23, tracking: '0' },
    small: { size: 12, line: 17, tracking: '0' },
    label: { size: 11, line: 14, tracking: '0.12em' },
  },
  measure: 440,
  logo: {
    cover: { width: 220, height: 64 },
    feature: { width: 380, height: 190 },
    construction: { width: 500, height: 220 },
    clearSpace: { width: 300, height: 140 },
    tile: { width: 170, height: 60 },
  },
  clearSpace: 0.25,
  minimum: { screenPx: 24, printMm: 10 },
  gridUnits: 8,
  misuse: { stretch: 1.6, rotate: -16, hue: 150, shadow: 14 },
  scale: [
    { name: 'Display', font: 'head', size: 72, line: 76, tracking: '-0.03em', use: 'Covers, posters and big moments' },
    { name: 'Title', font: 'head', size: 48, line: 54, tracking: '-0.02em', use: 'Page and section titles' },
    { name: 'Heading', font: 'head', size: 32, line: 38, tracking: '-0.01em', use: 'Headings inside a page' },
    { name: 'Subheading', font: 'body', size: 22, line: 30, tracking: '0', use: 'Intros and short lead-ins' },
    { name: 'Body', font: 'body', size: 16, line: 26, tracking: '0', use: 'Running text, from emails to the website' },
    { name: 'Caption', font: 'body', size: 13, line: 20, tracking: '0', use: 'Captions, notes and small print' },
    { name: 'Label', font: 'body', size: 11, line: 16, tracking: '0.12em', use: 'Labels and tags' },
  ],
  proportions: { light: 60, primary: 25, secondary: 10, rest: 5 },
  card: { widthMm: 85, heightMm: 55, padding: 18, name: 14, detail: 8, logo: 30 },
  post: { square: 1080, storyWidth: 1080, storyHeight: 1920, padding: 88, headline: 124, body: 34, logo: 64 },
  tint: 7,
};

// The page's working area, worked out from the tokens, for pieces that need real sizes.
const innerWidth = tokens.page.width - 2 * tokens.margin;
const column = (innerWidth - 11 * tokens.gutter) / 12;
const span = (n: number) => n * column + (n - 1) * tokens.gutter;
const contentHeight = tokens.page.height - 2 * tokens.margin
  - (tokens.type.label.line + tokens.space.s + tokens.type.title.line)
  - 2 * tokens.space.l
  - (tokens.type.small.line + tokens.space.s + 1);

const pairings: Pairing[] = [
  {
    id: 'fraunces-instrument',
    heading: { family: "'Fraunces', Georgia, serif", weight: 400, name: 'Fraunces' },
    body: { family: "'Instrument Sans', system-ui, sans-serif", weight: 400, strongWeight: 500, name: 'Instrument Sans' },
  },
  {
    id: 'bricolage-inter',
    heading: { family: "'Bricolage Grotesque', system-ui, sans-serif", weight: 600, name: 'Bricolage Grotesque' },
    body: { family: "'Inter', system-ui, sans-serif", weight: 400, strongWeight: 500, name: 'Inter' },
  },
  {
    id: 'dmserif-dmsans',
    heading: { family: "'DM Serif Display', Georgia, serif", weight: 400, name: 'DM Serif Display' },
    body: { family: "'DM Sans', system-ui, sans-serif", weight: 400, strongWeight: 500, name: 'DM Sans' },
  },
  {
    id: 'instrument-serif-sans',
    heading: { family: "'Instrument Serif', Georgia, serif", weight: 400, name: 'Instrument Serif' },
    body: { family: "'Instrument Sans', system-ui, sans-serif", weight: 400, strongWeight: 500, name: 'Instrument Sans' },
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

/** The frame every inside page shares: number and title on top, a running footer. */
function Shell({ number, total, title, intro, client, section, children }: PageProps & {
  title: string; intro: ReactNode; children: ReactNode;
}) {
  return (
    <div style={{ position: 'absolute', inset: 0, padding: v('margin'), display: 'flex', flexDirection: 'column', gap: v('space-l') }}>
      <header style={{ display: 'grid', gridTemplateColumns: 'repeat(12, minmax(0, 1fr))', columnGap: v('gutter'), alignItems: 'end' }}>
        <div style={{ gridColumn: 'span 5', display: 'flex', flexDirection: 'column', gap: v('space-s') }}>
          <span style={{ ...label, color: v('muted') }}>{two(number)}{section ? <>&ensp;·&ensp;{section}</> : null}</span>
          <h2 style={head('title')}>{title}</h2>
        </div>
        <p style={{ gridColumn: '7 / span 5', margin: 0, color: v('muted'), maxWidth: v('measure') }}>{intro}</p>
      </header>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>{children}</div>
      <footer style={{ ...text('small'), display: 'flex', justifyContent: 'space-between', color: v('muted'), borderTop: `1px solid ${v('rule')}`, paddingTop: v('space-s') }}>
        <span>{client.name} · Brand guidelines</span>
        <span>{two(number)} / {two(total)}</span>
      </footer>
    </div>
  );
}

function monthYear(): string {
  return new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}

// ---------------------------------------------------------------------------
// Pages

function Cover({ client, total }: PageProps) {
  const nameSize = client.name.length > 22 ? 0.6 : client.name.length > 12 ? 0.8 : 1;
  return (
    <div style={{ position: 'absolute', inset: 0, background: v('primary'), color: v('on-primary'), padding: v('margin'), display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <LogoMark logo={client.logo} {...fitLogo(client.logo, tokens.logo.cover.width, tokens.logo.cover.height)} colour="var(--bb-on-primary)" />
        <span style={label}>Brand guidelines</span>
      </div>
      <div style={{ flex: 1 }} />
      <h1 style={{ ...head('display'), fontSize: `calc(${v('t-display-size')} * ${nameSize})`, lineHeight: `calc(${v('t-display-line')} * ${nameSize})`, overflowWrap: 'break-word' }}>
        {client.name}
      </h1>
      <div style={{ marginTop: v('space-xl'), paddingTop: v('space-s'), borderTop: '1px solid currentColor', display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', columnGap: v('gutter'), ...text('small') }}>
        <span>Logo, colour, type and use</span>
        <span>{total} pages</span>
        <span>Version 1.0</span>
        <span style={{ textAlign: 'right' }}>{monthYear()}</span>
      </div>
    </div>
  );
}

/** The panel a logo sits on: tinted, or dark when the logo itself is light. */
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

const panelBox: CSSProperties = {
  position: 'relative', borderRadius: v('radius-m'), overflow: 'hidden',
  display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: 0, minHeight: 0,
};

function LogoPage(props: PageProps) {
  const { client } = props;
  const c = bookColours(client);
  const p = logoPanel(client);
  const primaryName = client.colours[0]?.name ?? 'Primary';
  const versions = [
    { name: `One colour on ${primaryName}`, bg: c.primary, ink: c.onPrimary, edge: false },
    { name: 'One colour on Dark', bg: c.dark, ink: c.light, edge: false },
    { name: 'One colour on Light', bg: c.light, ink: c.dark, edge: true },
  ];
  return (
    <Shell {...props} title="Logo" intro={<>This is the {client.name} logo. Use the file as supplied, in full colour wherever you can. Where one colour is needed, use one of these.</>}>
      <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: 'repeat(12, minmax(0, 1fr))', columnGap: v('gutter') }}>
        <div style={{ ...panelBox, gridColumn: 'span 8', background: p.bg }}>
          <LogoMark logo={client.logo} {...fitLogo(client.logo, tokens.logo.feature.width, tokens.logo.feature.height)} />
          <span style={{ ...label, position: 'absolute', left: v('space-m'), top: v('space-m'), color: p.ink }}>Full colour</span>
          <span style={{ ...text('small'), position: 'absolute', left: v('space-m'), bottom: v('space-m'), color: p.ink }}>{client.logo.fileName}</span>
        </div>
        <div style={{ gridColumn: '9 / span 4', display: 'flex', flexDirection: 'column', gap: v('space-s') }}>
          {versions.map((ver) => (
            <div key={ver.name} style={{ ...panelBox, flex: 1, background: ver.bg, boxShadow: ver.edge ? `inset 0 0 0 1px ${v('rule')}` : 'none' }}>
              <LogoMark logo={client.logo} {...fitLogo(client.logo, tokens.logo.tile.width, tokens.logo.tile.height)} colour={ver.ink} />
              <span style={{ ...label, position: 'absolute', left: v('space-s'), top: v('space-s'), color: ver.ink }}>{ver.name}</span>
            </div>
          ))}
        </div>
      </div>
    </Shell>
  );
}

const round1 = (n: number) => String(Math.round(n * 10) / 10);

function ConstructionPage(props: PageProps) {
  const { client } = props;
  const p = logoPanel(client);
  const size = fitLogo(client.logo, tokens.logo.construction.width, tokens.logo.construction.height);
  const u = size.height / tokens.gridUnits;
  const wide = size.width / u;
  const W = span(8);
  const H = contentHeight;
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
    <Shell {...props} title="Construction" intro={<>The logo sits on a grid of x, where x is one {ordinal(tokens.gridUnits)} of its height. Use x to measure space around the logo and to line it up.</>}>
      <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: 'repeat(12, minmax(0, 1fr))', columnGap: v('gutter') }}>
        <div style={{ ...panelBox, gridColumn: 'span 8', background: p.bg }}>
          <svg aria-hidden="true" viewBox={`${-W / 2} ${-H / 2} ${W} ${H}`} preserveAspectRatio="xMidYMid slice"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <g stroke={p.rule} strokeWidth={1} shapeRendering="crispEdges">
              {xs.map((x) => <line key={`x${x}`} x1={x} x2={x} y1={-H / 2} y2={H / 2} />)}
              {ys.map((y) => <line key={`y${y}`} y1={y} y2={y} x1={-W / 2} x2={W / 2} />)}
            </g>
            <g stroke={p.strong} strokeWidth={1} fill="none" shapeRendering="crispEdges">
              <rect x={left} y={top} width={size.width} height={size.height} />
              <line x1={-W / 2} x2={W / 2} y1={0} y2={0} strokeDasharray="4 4" />
              <line y1={-H / 2} y2={H / 2} x1={0} x2={0} strokeDasharray="4 4" />
              <line x1={left} x2={-left} y1={top - gap} y2={top - gap} />
              <line x1={left} x2={left} y1={top - gap - u / 2} y2={top - gap + u / 2} />
              <line x1={-left} x2={-left} y1={top - gap - u / 2} y2={top - gap + u / 2} />
              <line y1={top} y2={-top} x1={left - gap} x2={left - gap} />
              <line y1={top} y2={top} x1={left - gap - u / 2} x2={left - gap + u / 2} />
              <line y1={-top} y2={-top} x1={left - gap - u / 2} x2={left - gap + u / 2} />
            </g>
          </svg>
          <LogoMark logo={client.logo} {...size} style={{ position: 'relative' }} />
          {tag(0, top - gap, <>{round1(wide)}x</>)}
          {tag(left - gap, 0, <>{tokens.gridUnits}x</>)}
        </div>
        <div style={{ gridColumn: '9 / span 4', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: v('space-l') }}>
          <Fact title="Proportions">
            {round1(wide)}x wide and {tokens.gridUnits}x tall: about {round1(size.width / size.height)} to 1. Always scale the logo as a whole.
          </Fact>
          <Fact title="The unit x">
            One {ordinal(tokens.gridUnits)} of the logo's height. With the logo {tokens.minimum.screenPx * 2} pixels tall, x is {round1((tokens.minimum.screenPx * 2) / tokens.gridUnits)} pixels.
          </Fact>
          <Fact title="Centre lines">
            The dashed lines cross at the logo's centre. Line it up with other things there or on its edges.
          </Fact>
        </div>
      </div>
    </Shell>
  );
}

function ordinal(n: number): string {
  return ({ 2: 'half', 3: 'third', 4: 'quarter', 5: 'fifth', 6: 'sixth', 8: 'eighth', 10: 'tenth', 12: 'twelfth' } as Record<number, string>)[n] ?? `1/${n}`;
}

function shareWords(share: number): string {
  return ({ 0.25: 'a quarter', 0.5: 'half', 0.2: 'a fifth', 0.125: 'an eighth' } as Record<number, string>)[share] ?? `${Math.round(share * 100)}%`;
}

function ClearSpacePage(props: PageProps) {
  const { client } = props;
  const p = logoPanel(client);
  const size = fitLogo(client.logo, tokens.logo.clearSpace.width, tokens.logo.clearSpace.height);
  const x = Math.round(size.height * tokens.clearSpace);
  const mark: CSSProperties = { ...label, position: 'absolute', color: p.ink, lineHeight: 1 };
  const min = tokens.minimum.screenPx;
  return (
    <Shell {...props} title="Clear space" intro={<>Give the logo room. Nothing goes inside its clear space, and it is never shown smaller than its smallest size.</>}>
      <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: 'repeat(12, minmax(0, 1fr))', columnGap: v('gutter') }}>
        <div style={{ ...panelBox, gridColumn: 'span 7', background: p.bg }}>
          <div style={{ position: 'relative', padding: x, outline: `1px dashed ${p.ink}` }}>
            <div style={{ position: 'absolute', inset: x, outline: `1px solid ${p.rule}` }} />
            <LogoMark logo={client.logo} {...size} style={{ position: 'relative' }} />
            <span style={{ ...mark, top: x / 2, left: '50%', transform: 'translate(-50%, -50%)' }}>x</span>
            <span style={{ ...mark, bottom: x / 2, left: '50%', transform: 'translate(-50%, 50%)' }}>x</span>
            <span style={{ ...mark, left: x / 2, top: '50%', transform: 'translate(-50%, -50%)' }}>x</span>
            <span style={{ ...mark, right: x / 2, top: '50%', transform: 'translate(50%, -50%)' }}>x</span>
          </div>
        </div>
        <div style={{ gridColumn: '8 / span 5', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: v('space-l') }}>
          <Fact title="Clear space">
            Leave x on every side, where x is {shareWords(tokens.clearSpace)} of the logo's height. Text, pictures and edges all stay outside it.
          </Fact>
          <div style={{ display: 'flex', flexDirection: 'column', gap: v('space-s'), borderTop: `1px solid ${v('rule')}`, paddingTop: v('space-s') }}>
            <span style={label}>Smallest size</span>
            <div style={{ ...panelBox, background: p.bg, justifyContent: 'flex-start', alignItems: 'flex-end', gap: v('space-l'), padding: v('space-m') }}>
              {[1, 2].map((k) => (
                <div key={k} style={{ display: 'flex', flexDirection: 'column', gap: v('space-xs') }}>
                  <LogoMark logo={client.logo} height={min * k} />
                  <span style={{ ...text('small'), color: p.ink }}>{k === 1 ? `${min} px · ${tokens.minimum.printMm} mm, the smallest` : `${min * k} px`}</span>
                </div>
              ))}
            </div>
            <span>{min} pixels tall on screen, {tokens.minimum.printMm} millimetres in print. Below that, the details are lost.</span>
          </div>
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
    {
      says: 'stretch or squash it', bg: p.bg,
      logo: <LogoMark logo={client.logo} {...narrow} style={{ transform: `scaleX(${m.stretch})` }} />,
    },
    {
      says: 'tilt or turn it', bg: p.bg,
      logo: <LogoMark logo={client.logo} {...base} style={{ transform: `rotate(${m.rotate}deg)` }} />,
    },
    {
      says: 'change its colours', bg: p.bg,
      logo: <LogoMark logo={client.logo} {...base} style={{ filter: `hue-rotate(${m.hue}deg)` }} />,
    },
    {
      says: 'add shadows or effects', bg: p.bg,
      logo: <LogoMark logo={client.logo} {...base} style={{ filter: `drop-shadow(0 ${m.shadow / 2}px ${m.shadow / 2}px ${c.dark})` }} />,
    },
    {
      says: 'put it where it gets lost', bg: p.onDark ? c.light : c.primary,
      logo: <LogoMark logo={client.logo} {...base} />,
    },
    {
      says: 'crowd it', bg: p.bg,
      logo: (
        <div style={{ position: 'relative' }}>
          <LogoMark logo={client.logo} {...base} />
          <span style={{ ...label, position: 'absolute', right: -tokens.space.m, top: -tokens.space.s, background: v('secondary'), color: v('on-secondary'), padding: `${tokens.space.xs / 2}px ${tokens.space.xs}px`, borderRadius: v('radius-s') }}>New</span>
        </div>
      ),
    },
  ];
  return (
    <Shell {...props} title="Wrong ways" intro={<>Keep the logo as it is. These are the six most common mistakes, and each one makes the brand look careless.</>}>
      <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gridTemplateRows: 'repeat(2, minmax(0, 1fr))', gap: `${v('space-m')} ${v('gutter')}` }}>
        {cases.map((k) => (
          <div key={k.says} style={{ display: 'flex', flexDirection: 'column', gap: v('space-xs'), minHeight: 0 }}>
            <div style={{ ...panelBox, flex: 1, background: k.bg }}>{k.logo}</div>
            <span style={{ ...text('small'), display: 'flex', alignItems: 'center', gap: v('space-xs') }}>
              <X size={tokens.type.small.line} strokeWidth={2} aria-hidden="true" />
              Don't {k.says}
            </span>
          </div>
        ))}
      </div>
    </Shell>
  );
}

function Fact({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: v('space-xs'), borderTop: `1px solid ${v('rule')}`, paddingTop: v('space-s') }}>
      <span style={label}>{title}</span>
      <span style={{ overflowWrap: 'anywhere' }}>{children}</span>
    </div>
  );
}

function Swatch({ name, hex, light, dark, big, edge }: {
  name: string; hex: string; light: string; dark: string; big?: boolean; edge?: boolean;
}) {
  return (
    <div style={{
      background: hex, color: textOn(hex, light, dark), borderRadius: v('radius-m'),
      padding: big ? v('space-m') : v('space-s'), display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
      boxShadow: edge ? `inset 0 0 0 1px ${v('rule')}` : 'none', minHeight: 0, minWidth: 0, flex: 1,
    }}>
      <span style={big ? head('title') : { ...head('heading') }}>{name}</span>
      <span style={{ ...text('small'), display: 'grid', gridTemplateColumns: 'auto 1fr', columnGap: v('space-s') }}>
        <span>HEX</span><span>{hex}</span>
        <span>RGB</span><span>{rgbLabel(hex)}</span>
        {big && <><span>CMYK</span><span>{cmykLabel(hex)}</span></>}
      </span>
    </div>
  );
}

function ColoursPage(props: PageProps) {
  const { client } = props;
  const [first, ...rest] = client.colours;
  const others: (BrandColour & { edge?: boolean })[] = [
    ...rest,
    { id: 'light', name: 'Light', hex: client.light, edge: true },
    { id: 'dark', name: 'Dark', hex: client.dark },
  ];
  // One row for up to three tiles, then two rows.
  const cols = others.length <= 3 ? others.length : Math.ceil(others.length / 2);
  return (
    <Shell {...props} title="Colour" intro={<>Every colour here comes from the logo. {first.name} leads; the others support it. Text on a colour is always the light or the dark one, whichever reads better.</>}>
      <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: 'repeat(12, minmax(0, 1fr))', columnGap: v('gutter') }}>
        <div style={{ gridColumn: 'span 5', display: 'flex' }}>
          <div style={{ flex: 1, display: 'flex' }}>
            <Swatch big name={first.name} hex={first.hex} light={client.light} dark={client.dark} />
          </div>
        </div>
        <div style={{ gridColumn: '6 / span 7', display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridAutoRows: 'minmax(0, 1fr)', gap: v('space-s') }}>
          {others.map((c) => (
            <Swatch key={c.id} name={c.name} hex={c.hex} light={client.light} dark={client.dark} edge={c.edge} />
          ))}
        </div>
      </div>
    </Shell>
  );
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789 &?!';

function TypePage(props: PageProps) {
  const { pairing, client } = props;
  const card = (role: string, family: string, weight: number, name: string, use: string) => (
    <div style={{ gridColumn: 'span 6', display: 'flex', flexDirection: 'column', gap: v('space-s'), borderTop: `1px solid ${v('dark')}`, paddingTop: v('space-s'), minWidth: 0 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <span style={label}>{role}</span>
        <span style={{ ...text('small'), color: v('muted') }}>{use}</span>
      </div>
      <div style={{ ...text('specimen'), fontFamily: family, fontWeight: weight, color: v('primary-ink') }}>Aa</div>
      <div style={{ ...text('heading'), fontFamily: family, fontWeight: weight }}>{name}</div>
      <div style={{ fontFamily: family, fontWeight: weight, ...text('body'), color: v('muted'), maxWidth: v('measure') }}>{ALPHABET}</div>
    </div>
  );
  return (
    <Shell {...props} title="Typography" intro={<>Two fonts do all the work. {pairing.heading.name} gives {client.name} its voice in headings; {pairing.body.name} keeps longer text easy to read.</>}>
      <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: 'repeat(12, minmax(0, 1fr))', columnGap: v('gutter'), alignContent: 'start' }}>
        {card('Headings', v('head'), pairing.heading.weight, pairing.heading.name, `Weight ${pairing.heading.weight}`)}
        {card('Body', v('body'), pairing.body.weight, pairing.body.name, `Weights ${pairing.body.weight} and ${pairing.body.strongWeight}`)}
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
  const { first, second, parts, pairs, name } = colourUse(client, tokens.proportions);
  return (
    <Shell {...props} title="Colour in use" intro={<>Most of a layout is Light. {first.name} carries the brand{second ? <>, {second.name} supports it</> : null}, and the rest is for small details.</>}>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: v('space-l') }}>
        <div style={{ display: 'flex', gap: v('space-xs'), flex: 1, minHeight: 0 }}>
          {parts.map((part) => (
            <div key={part.name} style={{ flex: `${part.share} 1 0`, minWidth: 0, display: 'flex', flexDirection: 'column', gap: v('space-xs') }}>
              <div style={{ flex: 1, background: part.hex, borderRadius: v('radius-m'), boxShadow: part.edge ? `inset 0 0 0 1px ${v('rule')}` : 'none' }} />
              <span style={{ ...head('heading') }}>{part.share}%</span>
              <span style={{ ...text('small'), color: v('muted'), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{part.name}</span>
            </div>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', columnGap: v('gutter') }}>
          {pairs.map((pair) => {
            const ratio = contrast(pair.ink, pair.bg);
            return (
              <div key={`${pair.ink}${pair.bg}`} style={{ background: pair.bg, color: pair.ink, borderRadius: v('radius-m'), padding: v('space-s'), display: 'flex', flexDirection: 'column', gap: v('space-xs'), boxShadow: pair.edge ? `inset 0 0 0 1px ${v('rule')}` : 'none' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={head('title')}>Aa</span>
                  <span style={head('heading')}>{round1(ratio)}:1</span>
                </div>
                <span style={text('small')}>{name(pair.ink)} on {name(pair.bg)}</span>
                <span style={label}>{rating(ratio)}</span>
              </div>
            );
          })}
        </div>
      </div>
    </Shell>
  );
}

function TypeSizesPage(props: PageProps) {
  const { client, pairing } = props;
  return (
    <Shell {...props} title="Type sizes" intro={<>Seven sizes cover everything. Pick a size by the job it does, and keep to the list so every page feels related.</>}>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        {tokens.scale.map((row, i) => {
          const isHead = row.font === 'head';
          const isLabel = row.name === 'Label';
          return (
            <div key={row.name} style={{ display: 'grid', gridTemplateColumns: 'repeat(12, minmax(0, 1fr))', columnGap: v('gutter'), alignItems: 'baseline', borderTop: `1px solid ${v('rule')}`, paddingTop: v('space-xs') }}>
              <span style={{ ...label, gridColumn: 'span 2' }}>{row.name}</span>
              <span style={{ ...text('small'), gridColumn: 'span 2', color: v('muted') }}>
                {isHead ? pairing.heading.name : pairing.body.name} · {row.size}/{row.line}
              </span>
              <span style={{
                gridColumn: 'span 8', minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                fontFamily: isHead ? v('head') : v('body'),
                fontWeight: (isHead ? v('head-weight') : isLabel ? v('body-strong') : v('body-weight')) as unknown as number,
                fontSize: row.size, lineHeight: `${row.line}px`, letterSpacing: row.tracking,
                textTransform: isLabel ? 'uppercase' : 'none',
              }}>
                {i === 0 ? client.name : row.use}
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
    <div style={{ width: display, height: height * k, position: 'relative', overflow: 'hidden', borderRadius: v('radius-s'), boxShadow: edge ? `inset 0 0 0 1px ${v('rule')}` : 'none', flex: 'none' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width, height, transform: `scale(${k})`, transformOrigin: '0 0' }}>{children}</div>
      {edge && <div style={{ position: 'absolute', inset: 0, borderRadius: v('radius-s'), boxShadow: `inset 0 0 0 1px ${v('rule')}`, pointerEvents: 'none' }} />}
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
  const front = (
    <div style={{ width: w, height: h, background: v('primary'), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <LogoMark logo={client.logo} {...fitLogo(client.logo, w * 0.6, k.logo)} colour="var(--bb-on-primary)" />
    </div>
  );
  // The back is tinted a touch towards Dark, so it stands apart from a page of the same light colour.
  const back = (
    <div style={{ width: w, height: h, background: `color-mix(in srgb, ${v('light')} 95%, ${v('dark')})`, color: v('dark'), padding: k.padding, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      {/* A light logo would vanish on the light back, so it goes one colour there. */}
      <LogoMark logo={client.logo} {...fitLogo(client.logo, w * 0.4, k.logo * 0.6)} colour={client.logo.tone === 'light' ? 'var(--bb-dark)' : undefined} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: k.padding }}>
        <div>
          <div style={{ fontFamily: v('head'), fontWeight: v('head-weight') as unknown as number, fontSize: k.name, lineHeight: `${k.name * 1.2}px` }}>Name Surname</div>
          <div style={{ ...detail, color: v('muted') }}>Job title</div>
        </div>
        <div style={{ ...detail, textAlign: 'right' }}>
          <div>+234 800 000 0000</div>
          <div>hello@{site}</div>
          <div style={{ color: v('primary-ink') }}>{site}</div>
        </div>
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
  const display = span(6);
  const { front, back } = cardSides(client);
  return (
    <Shell {...props} title="Business card" intro={<>The card at {k.widthMm} × {k.heightMm} mm, shown larger here. {client.colours[0]?.name ?? 'Primary'} on the front; the details sit on the back.</>}>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: v('space-m') }}>
        <div style={{ display: 'flex', gap: v('gutter') }}>
          {[{ name: 'Front', card: front, edge: false }, { name: 'Back', card: back, edge: true }].map((side) => (
            <div key={side.name} style={{ display: 'flex', flexDirection: 'column', gap: v('space-xs') }}>
              <Scaled width={w} height={h} display={display} edge={side.edge}>{side.card}</Scaled>
              <span style={{ ...label, color: v('muted') }}>{side.name}</span>
            </div>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', columnGap: v('gutter') }}>
          <Fact title="Size">{k.widthMm} × {k.heightMm} mm, with 3 mm extra on each side for trimming.</Fact>
          <Fact title="Type">{pairing.heading.name} for the name, {pairing.body.name} for everything else.</Fact>
          <Fact title="Logo">One colour on the front, {client.logo.tone === 'light' ? 'Dark' : 'full colour'} on the back, both with clear space.</Fact>
        </div>
      </div>
    </Shell>
  );
}

/** The square post and the story, at real size. The A4 page and the web book both use them. */
function postFrames(client: Client) {
  const k = tokens.post;
  const site = webName(client.name);
  const headline: CSSProperties = { fontFamily: v('head'), fontWeight: v('head-weight') as unknown as number, fontSize: k.headline, lineHeight: 1.02, letterSpacing: '-0.02em', margin: 0 };
  const square = (
    <div style={{ width: k.square, height: k.square, background: v('primary'), color: v('on-primary'), padding: k.padding, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <LogoMark logo={client.logo} {...fitLogo(client.logo, k.square / 2, k.logo)} colour="var(--bb-on-primary)" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: k.padding / 2 }}>
        <p style={headline}>Say hello to {client.name}.</p>
        <span style={{ fontSize: k.body, lineHeight: 1.4 }}>{site}</span>
      </div>
    </div>
  );
  const story = (
    <div style={{ width: k.storyWidth, height: k.storyHeight, background: v('dark'), color: v('light'), padding: k.padding, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <LogoMark logo={client.logo} {...fitLogo(client.logo, k.storyWidth / 2, k.logo)} colour="var(--bb-light)" />
      <p style={{ ...headline, fontSize: k.headline * 1.2 }}>Something new is on the way.</p>
      <span style={{ alignSelf: 'flex-start', background: v('primary'), color: v('on-primary'), fontSize: k.body, lineHeight: 1, padding: `${k.body * 0.8}px ${k.body * 1.4}px`, borderRadius: k.body * 2 }}>Find out more</span>
    </div>
  );
  return { square, story };
}

function SocialPage(props: PageProps) {
  const { client, pairing } = props;
  const k = tokens.post;
  const capH = tokens.type.label.line + tokens.space.xs;
  const squareDisplay = contentHeight - capH;
  const storyDisplay = squareDisplay * (k.storyWidth / k.storyHeight);
  const { square, story } = postFrames(client);
  return (
    <Shell {...props} title="Social posts" intro={<>A square post and a story. The logo sits in a top corner, and the headline is set large in {pairing.heading.name}.</>}>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: v('gutter') }}>
        {[{ name: `Post · ${k.square} × ${k.square}`, el: square, w: k.square, h: k.square, d: squareDisplay },
          { name: `Story · ${k.storyWidth} × ${k.storyHeight}`, el: story, w: k.storyWidth, h: k.storyHeight, d: storyDisplay }].map((post) => (
          <div key={post.name} style={{ display: 'flex', flexDirection: 'column', gap: v('space-xs') }}>
            <Scaled width={post.w} height={post.h} display={post.d}>{post.el}</Scaled>
            <span style={{ ...label, color: v('muted'), whiteSpace: 'nowrap' }}>{post.name}</span>
          </div>
        ))}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: v('space-l'), paddingBottom: capH }}>
          <Fact title="Logo">One colour, top left, with clear space from the edges.</Fact>
          <Fact title="Headline">Short, three lines at most, in {pairing.heading.name}.</Fact>
          <Fact title="Colour">{client.colours[0]?.name ?? 'Primary'} or Dark behind; text in Light or Dark, whichever reads better.</Fact>
        </div>
      </div>
    </Shell>
  );
}

// ---------------------------------------------------------------------------
// The web book: the same content as the pages above, as one scrolling web
// page. Colours and fonts read the same variables (--bb-*); sizes read the
// web tokens (--bw-*), which follow the width of the book.

const webTokens: WebTokens = {
  maxWidth: 1120,
  pad: 'clamp(20px, 6cqi, 80px)',
  sectionGap: 'clamp(96px, 14cqi, 200px)',
  gutter: 'clamp(12px, 2cqi, 24px)',
  radius: '20px',
  type: {
    display: { size: 'clamp(64px, 16cqi, 220px)', line: '0.92', tracking: '-0.04em' },
    title: { size: 'clamp(52px, 10.5cqi, 140px)', line: '0.98', tracking: '-0.035em' },
    heading: { size: 'clamp(22px, 2.6cqi, 34px)', line: '1.2', tracking: '-0.01em' },
    lead: { size: 'clamp(18px, 2cqi, 24px)', line: '1.5', tracking: '0' },
    body: { size: '16px', line: '1.65', tracking: '0' },
    small: { size: '13px', line: '1.45', tracking: '0' },
    label: { size: '11px', line: '1.3', tracking: '0.12em' },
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
const tile: CSSProperties = {
  position: 'relative', borderRadius: w('radius'), overflow: 'hidden', minWidth: 0,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
};
/** Props for a grid cell that spans n of 12 columns, from column start, once the book is wide enough. */
const cell = (n: number, start?: number, style?: CSSProperties) => ({
  'data-span': '',
  // Always set both, so a cell never takes its parent cell's start.
  style: { '--span': n, '--start': start ?? 'auto', ...style } as CSSProperties,
});

/** The opening of every section after the first: a thin rule, the number, a big title and a short line. */
function WebOpener({ client, number, sections, section, intro }: WebSectionProps & { intro: string }) {
  const title = section.title;
  return (
    <>
      <div style={{ ...wText('small'), display: 'flex', justifyContent: 'space-between', gap: w('gutter'), color: v('muted'), borderTop: `1px solid ${v('rule')}`, paddingTop: 'var(--bb-space-s)' }}>
        <span>{client.name} · {title}</span>
        <span>{two(number)} / {two(sections.length)}</span>
      </div>
      <span style={{ ...wLabel, color: v('muted'), display: 'block', margin: 'clamp(40px, 7cqi, 88px) 0 var(--bb-space-s)' }}>{two(number)}</span>
      <Editable as="h2" section={section} field="title" fallback={title} style={{ ...wHead('title'), fontSize: `min(${w('title-size')}, ${(92 / (title.length * 0.56)).toFixed(2)}cqi)` }} />
      <div className="wb-grid" style={{ marginTop: 'clamp(16px, 2.4cqi, 28px)' }}>
        <div {...cell(7)}><Editable as="p" section={section} field="intro" fallback={intro} multiline style={{ ...wText('lead'), margin: 0, color: v('muted') }} /></div>
      </div>
    </>
  );
}

function WebIntro({ client, section, sections }: WebSectionProps) {
  const n = client.name.length;
  const nameSize = n > 22 ? 0.55 : n > 12 ? 0.75 : 1;
  const logoH = 'clamp(36px, 6cqi, 64px)';
  return (
    <>
      <CoverBackdrop client={client} section={section} base={v('primary')} ink={v('on-primary')}>
        <div className="wb-wrap" style={{ minHeight: 'max(560px, var(--bw-cover-h, 100svh))', display: 'flex', flexDirection: 'column', paddingTop: w('pad'), paddingBottom: w('pad') }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: w('gutter') }}>
            <div style={{ height: logoH, aspectRatio: `${client.logo.width} / ${client.logo.height}`, maxWidth: '50%' }}>
              <FitLogo logo={client.logo} colour={coverLogo(client, section, 'var(--bb-on-primary)')} move="logo" />
            </div>
            <span style={wLabel}>Brand guidelines</span>
          </div>
          <div style={{ flex: 1, minHeight: 'clamp(48px, 10cqi, 140px)' }} />
          <Editable as="h1" section={section} field="cover-title" fallback={client.name} multiline style={{ ...wHead('display'), fontSize: `calc(${w('display-size')} * ${nameSize})`, overflowWrap: 'break-word' }} />
          <Editable as="p" section={section} field="cover-line" fallback={`The ${client.name} logo, colours and type, and how to use them.`} multiline style={{ ...wText('lead'), margin: 'clamp(16px, 2.4cqi, 28px) 0 0', maxWidth: '34em' }} />
          <div className="wb-tiles" data-keep="" style={{ '--cols': 4, marginTop: 'clamp(32px, 6cqi, 72px)', paddingTop: 'var(--bb-space-s)', borderTop: '1px solid currentColor', ...wText('small') } as CSSProperties}>
            {[['Sections', two(sections.length)], ['Version', '1.0'], ['Updated', monthYear()], ['Formats', 'Web and PDF']].map(([k, val]) => (
              <div key={k}><div style={{ opacity: 0.75 }}>{k}</div><div>{val}</div></div>
            ))}
          </div>
        </div>
      </CoverBackdrop>
      <div className="wb-wrap" style={{ paddingTop: w('section-gap') }}>
        <div className="wb-grid">
          <div {...cell(5)}>
            <span style={{ ...wLabel, color: v('muted'), display: 'block', marginBottom: 'var(--bb-space-s)' }}>About this guide</span>
            <h2 style={wHead('heading')}>One place for how {client.name} looks.</h2>
          </div>
          <div {...cell(6, 7, { display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-s)' })}>
            <p style={{ ...wText('lead'), margin: 0 }}>Start with the logo, then the colours and type. Each section shows what to use, with the files and codes you need.</p>
            <p style={{ margin: 0, color: v('muted') }}>The PDF version has the same content, for print and for sending on.</p>
          </div>
        </div>
      </div>
    </>
  );
}

function WebLogo(props: WebSectionProps) {
  const { client, section } = props;
  const c = bookColours(client);
  const p = logoPanel(client);
  const primaryName = client.colours[0]?.name ?? 'Primary';
  const versions = [
    { name: `One colour on ${primaryName}`, bg: c.primary, ink: c.onPrimary, edge: false },
    { name: 'One colour on Dark', bg: c.dark, ink: c.light, edge: false },
    { name: 'One colour on Light', bg: c.light, ink: c.dark, edge: true },
  ];
  const cs = clearSpaceBox(client.logo, tokens.clearSpace);
  const xMark: CSSProperties = { ...wLabel, position: 'absolute', color: p.ink, lineHeight: 1, transform: 'translate(-50%, -50%)' };
  const min = tokens.minimum.screenPx;
  const corner = (pos: CSSProperties, ink: string, children: ReactNode, small = false) => (
    <span style={{ ...(small ? wText('small') : wLabel), position: 'absolute', color: ink, ...pos }}>{children}</span>
  );
  return (
    <div className="wb-wrap" style={{ paddingTop: w('section-gap') }}>
      <WebOpener {...props} intro={`This is the ${client.name} logo. Use the file as supplied, in full colour wherever you can. Where one colour is needed, use one of these.`} />
      {section.layout === 'grid' ? (
        <div className="wb-tiles" data-keep="" style={{ '--cols': 2, marginTop: 'clamp(28px, 5cqi, 56px)' } as CSSProperties}>
          <div style={{ ...tile, aspectRatio: '4 / 3', background: p.bg, boxShadow: p.bg === c.light ? `inset 0 0 0 1px ${v('rule')}` : 'none' }}>
            <div style={{ width: '52%', height: '34%' }}><FitLogo logo={client.logo} /></div>
            {corner({ left: 'var(--bb-space-s)', top: 'var(--bb-space-s)' }, p.ink, 'Full colour')}
          </div>
          {versions.map((ver) => (
            <div key={ver.name} style={{ ...tile, aspectRatio: '4 / 3', background: ver.bg, boxShadow: ver.edge ? `inset 0 0 0 1px ${v('rule')}` : 'none' }}>
              <div style={{ width: '52%', height: '34%' }}><FitLogo logo={client.logo} colour={ver.ink} /></div>
              {corner({ left: 'var(--bb-space-s)', top: 'var(--bb-space-s)' }, ver.ink, ver.name)}
            </div>
          ))}
        </div>
      ) : section.layout === 'stage' ? (
        <>
          <div style={{ ...tile, marginTop: 'clamp(28px, 5cqi, 56px)', aspectRatio: '21 / 9', background: p.bg }}>
            <div style={{ width: '46%', height: '40%' }}><FitLogo logo={client.logo} move="logo" /></div>
            {corner({ left: 'var(--bb-space-m)', bottom: 'var(--bb-space-m)' }, p.ink, client.logo.fileName, true)}
          </div>
          <div className="wb-tiles" style={{ '--cols': 3, marginTop: w('gutter') } as CSSProperties}>
            {versions.map((ver) => (
              <div key={ver.name} style={{ ...tile, aspectRatio: '3 / 2', background: ver.bg, boxShadow: ver.edge ? `inset 0 0 0 1px ${v('rule')}` : 'none' }}>
                <div style={{ width: '50%', height: '30%' }}><FitLogo logo={client.logo} colour={ver.ink} /></div>
                {corner({ left: 'var(--bb-space-s)', top: 'var(--bb-space-s)' }, ver.ink, ver.name)}
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="wb-grid" style={{ marginTop: 'clamp(28px, 5cqi, 56px)' }}>
          <div {...cell(8, undefined, { ...tile, aspectRatio: '16 / 10', background: p.bg })}>
            <div style={{ width: '56%', height: '44%' }}><FitLogo logo={client.logo} move="logo" /></div>
            {corner({ left: 'var(--bb-space-m)', top: 'var(--bb-space-m)' }, p.ink, 'Full colour')}
            {corner({ left: 'var(--bb-space-m)', bottom: 'var(--bb-space-m)' }, p.ink, client.logo.fileName, true)}
          </div>
          <div {...cell(4, undefined, { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: w('gutter') })}>
            {versions.map((ver) => (
              <div key={ver.name} style={{ ...tile, minHeight: 120, background: ver.bg, boxShadow: ver.edge ? `inset 0 0 0 1px ${v('rule')}` : 'none' }}>
                <div style={{ width: '50%', height: '34%' }}><FitLogo logo={client.logo} colour={ver.ink} /></div>
                {corner({ left: 'var(--bb-space-s)', top: 'var(--bb-space-s)' }, ver.ink, ver.name)}
              </div>
            ))}
          </div>
        </div>

      )}

      <div className="wb-grid" style={{ marginTop: 'clamp(56px, 9cqi, 112px)' }}>
        <div {...cell(7, undefined, { ...tile, aspectRatio: '4 / 3', background: p.bg, containerType: 'size' })}>
          <div style={{ width: cs.fit(62, 64) }}>
            <div style={{ position: 'relative', aspectRatio: cs.aspectRatio, padding: cs.padding, outline: `1px dashed ${p.ink}` }}>
              <div style={{ position: 'absolute', inset: `${cs.insetPctY}% ${cs.insetPct}%`, outline: `1px solid ${p.rule}` }} />
              <FitLogo logo={client.logo} style={{ position: 'relative' }} />
              <span style={{ ...xMark, left: '50%', top: `${cs.insetPctY / 2}%` }}>x</span>
              <span style={{ ...xMark, left: '50%', top: `${100 - cs.insetPctY / 2}%` }}>x</span>
              <span style={{ ...xMark, top: '50%', left: `${cs.insetPct / 2}%` }}>x</span>
              <span style={{ ...xMark, top: '50%', left: `${100 - cs.insetPct / 2}%` }}>x</span>
            </div>
          </div>
          {corner({ left: 'var(--bb-space-m)', top: 'var(--bb-space-m)' }, p.ink, 'Clear space')}
        </div>
        <div {...cell(5, 8, { display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 'clamp(24px, 4cqi, 40px)' })}>
          <div>
            <h3 style={{ ...wHead('heading'), marginBottom: 'var(--bb-space-xs)' }}>Clear space</h3>
            <p style={{ margin: 0, color: v('muted') }}>Leave x on every side, where x is {shareWords(tokens.clearSpace)} of the logo's height. Text, pictures and edges all stay outside it.</p>
          </div>
          <div>
            <h3 style={{ ...wHead('heading'), marginBottom: 'var(--bb-space-s)' }}>Smallest size</h3>
            <div style={{ ...tile, justifyContent: 'flex-start', alignItems: 'flex-end', gap: 'var(--bb-space-l)', padding: 'var(--bb-space-m)', background: p.bg, marginBottom: 'var(--bb-space-s)' }}>
              {[1, 2].map((k) => (
                <div key={k} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-xs)' }}>
                  <LogoMark logo={client.logo} height={min * k} />
                  <span style={{ ...wText('small'), color: p.ink }}>{min * k} px</span>
                </div>
              ))}
            </div>
            <p style={{ margin: 0, color: v('muted') }}>{min} pixels tall on screen, {tokens.minimum.printMm} millimetres in print. Below that, the details are lost.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/** A short title and a line of text, for notes beside a picture. */
function WebNote({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-xs)', borderTop: `1px solid ${v('rule')}`, paddingTop: 'var(--bb-space-s)', minWidth: 0 }}>
      <span style={{ ...wLabel, color: v('muted') }}>{title}</span>
      <span style={{ overflowWrap: 'anywhere' }}>{children}</span>
    </div>
  );
}

/** A sub-heading inside a section, with its short line. */
function WebSub({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="wb-grid" style={{ marginTop: 'clamp(72px, 11cqi, 144px)', marginBottom: 'clamp(24px, 4cqi, 48px)', alignItems: 'end' }}>
      <h3 {...cell(5, undefined, { ...wHead('heading'), fontSize: `calc(${w('heading-size')} * 1.5)` })}>{title}</h3>
      <p {...cell(6, 7, { ...wText('lead'), margin: 0, color: v('muted') })}>{children}</p>
    </div>
  );
}

const copyButton: CSSProperties = {
  ...wText('small'), display: 'flex', gap: '0.8em', maxWidth: '100%', background: 'none', border: 0, padding: '2px 0',
  color: 'inherit', font: 'inherit', textAlign: 'left', cursor: 'copy', borderRadius: 4,
};

function WebColour(props: WebSectionProps) {
  const { client, section } = props;
  const { copied, copy } = useCopy();
  const { first, second, parts, pairs, name } = colourUse(client, tokens.proportions);
  const all = [
    ...client.colours.map((k, i) => ({ id: k.id, name: k.name, hex: k.hex, lead: i === 0, edge: false })),
    { id: 'light', name: 'Light', hex: client.light, lead: false, edge: true },
    { id: 'dark', name: 'Dark', hex: client.dark, lead: false, edge: false },
  ];
  const [lead, ...rest] = all;
  const codesOf = (hex: string) => [['HEX', hex.toUpperCase()], ['RGB', rgbLabel(hex)], ['HSL', hslLabel(hex)], ['CMYK', cmykLabel(hex)]];
  const codeList = (c: { id: string; name: string; hex: string }, count: number) => (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {codesOf(c.hex).slice(0, count).map(([k, val]) => {
        const key = `${c.id}-${k}`;
        return (
          <button key={k} className="wb-copy wb-code" style={copyButton} onClick={() => copy(val, key)} aria-label={`Copy ${c.name} ${k}, ${val}`}>
            <span className="wb-code-k" style={{ opacity: 0.7, width: '3.6em', flex: 'none' }}>{k}</span>
            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 }}>{copied === key ? 'Copied' : val}</span>
          </button>
        );
      })}
    </div>
  );
  /** One colour as a tile. Bigger tiles show more codes; in the mosaic the tile fills its place. */
  const swatch = (c: typeof lead, size: TileSize, fill = false) => (
    <div key={c.id} style={{
      ...tile, flexDirection: 'column', alignItems: 'stretch', justifyContent: 'space-between', gap: 'var(--bb-space-m)',
      background: c.hex, color: textOn(c.hex, client.light, client.dark), padding: 'clamp(14px, 2.2cqi, 28px)',
      minHeight: fill ? 0 : size === 'l' ? 'clamp(320px, 46cqi, 600px)' : 'clamp(170px, 21cqi, 260px)',
      boxShadow: c.edge ? `inset 0 0 0 1px ${v('rule')}` : 'none',
    }}>
      <span style={{ ...wHead('heading'), fontSize: size === 'l' ? `calc(${w('heading-size')} * 1.8)` : size === 'm' ? `calc(${w('heading-size')} * 1.25)` : undefined }}>{c.name}</span>
      {codeList(c, size === 'l' ? 4 : size === 'm' ? 3 : 2)}
    </div>
  );
  const intro = `Every colour comes from the logo. ${first.name} leads; the others support it. Click any code to copy it.`;
  const contrastTiles = (
    <div className="wb-tiles" style={{ '--cols': 4, marginTop: 'clamp(32px, 5cqi, 56px)' } as CSSProperties}>
      {pairs.map((pair) => {
        const ratio = contrast(pair.ink, pair.bg);
        return (
          <div key={`${pair.ink}${pair.bg}`} style={{ background: pair.bg, color: pair.ink, borderRadius: w('radius'), padding: 'clamp(16px, 2cqi, 24px)', display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-s)', boxShadow: pair.edge ? `inset 0 0 0 1px ${v('rule')}` : 'none' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 'var(--bb-space-s)' }}>
              <span style={{ ...wHead('heading'), fontSize: `calc(${w('heading-size')} * 1.6)` }}>Aa</span>
              <span style={wHead('heading')}>{round1(ratio)}:1</span>
            </div>
            <span style={wText('small')}>{name(pair.ink)} on {name(pair.bg)}</span>
            <span style={wLabel}>{rating(ratio)}</span>
          </div>
        );
      })}
    </div>
  );
  const useLine = <>Most of a layout is Light. {first.name} carries the brand{second ? <>, {second.name} supports it</> : null}, and the rest is for small details.</>;
  const shareBar = (
    <div style={{ display: 'flex', gap: 'var(--bb-space-xs)' }}>
      {parts.map((part) => (
        <div key={part.name} style={{ flex: `${part.share} 1 0`, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-xs)' }}>
          <div style={{ height: 'clamp(120px, 18cqi, 220px)', background: part.hex, borderRadius: w('radius'), boxShadow: part.edge ? `inset 0 0 0 1px ${v('rule')}` : 'none' }} />
          <span style={wHead('heading')}>{part.share}%</span>
          <span style={{ ...wText('small'), color: v('muted'), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{part.name}</span>
        </div>
      ))}
    </div>
  );

  let palette: ReactNode;
  if (section.layout === 'proportions') {
    // One band: each colour as wide as its share of a layout.
    const shares = colourShares(client, tokens.proportions);
    palette = (
      <>
        <div style={{ display: 'flex', height: 'clamp(280px, 40cqi, 520px)', borderRadius: w('radius'), overflow: 'hidden', boxShadow: `inset 0 0 0 1px ${v('rule')}` }}>
          {shares.map((k) => (
            <div key={k.id} style={{ flex: `${k.share} 1 0`, minWidth: 0, background: k.hex, color: textOn(k.hex, client.light, client.dark), padding: 'clamp(12px, 2cqi, 24px)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', overflow: 'hidden' }}>
              <span style={{ ...wHead('heading'), whiteSpace: 'nowrap' }}>{k.share}%</span>
              {k.share >= 12 && <span style={{ ...wText('small'), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{k.name}</span>}
            </div>
          ))}
        </div>
        <div className="wb-tiles" style={{ '--cols': Math.min(shares.length, 4), marginTop: 'var(--bb-space-m)', rowGap: 'var(--bb-space-l)' } as CSSProperties}>
          {shares.map((k) => (
            <div key={k.id} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-xs)', borderTop: `1px solid ${v('rule')}`, paddingTop: 'var(--bb-space-s)', minWidth: 0 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.6em' }}>
                <span style={{ width: 14, height: 14, borderRadius: 7, background: k.hex, boxShadow: `inset 0 0 0 1px ${v('rule')}`, flex: 'none' }} />
                <span style={wHead('heading')}>{k.name}</span>
              </span>
              {codeList(k, 3)}
            </div>
          ))}
        </div>
      </>
    );
  } else if (section.layout === 'sheet') {
    palette = (
      <div className="wb-grid">
        <div {...cell(6, undefined, { display: 'flex' })}><div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>{swatch(lead, 'l')}</div></div>
        <div {...cell(6, 7, { alignContent: 'stretch', '--cols': 2 } as CSSProperties)} className="wb-tiles">
          {rest.map((c) => swatch(c, 's'))}
        </div>
      </div>
    );
  } else {
    // The mosaic: every colour on one field, the main colour largest.
    palette = (
      <Mosaic gap={w('gutter')} row="clamp(76px, 10cqi, 128px)">
        {all.map((c, i) => swatch(c, mosaicTiles(all.length)[i].size, true))}
      </Mosaic>
    );
  }

  return (
    <div className="wb-wrap" style={{ paddingTop: w('section-gap') }}>
      <WebOpener {...props} intro={intro} />
      <div style={{ marginTop: 'clamp(28px, 5cqi, 56px)' }}>{palette}</div>
      <span className="sr-only" aria-live="polite">{copied ? 'Copied' : ''}</span>
      <WebSub title="Colour in use">{useLine}</WebSub>
      {section.layout !== 'proportions' && shareBar}
      {contrastTiles}
    </div>
  );
}

function WebType(props: WebSectionProps) {
  const { client, pairing, section } = props;
  const specimen = (role: string, family: string, weight: number, fontName: string, weights: string) => (
    <div {...cell(6, undefined, { display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-s)', borderTop: `1px solid ${v('dark')}`, paddingTop: 'var(--bb-space-s)' })}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--bb-space-s)' }}>
        <span style={wLabel}>{role}</span>
        <span style={{ ...wText('small'), color: v('muted') }}>{weights}</span>
      </div>
      <div style={{ fontFamily: family, fontWeight: weight, fontSize: 'clamp(120px, 22cqi, 280px)', lineHeight: 1, letterSpacing: '-0.03em', color: v('primary-ink') }}>Aa</div>
      <div style={{ ...wText('heading'), fontFamily: family, fontWeight: weight }}>{fontName}</div>
      <p style={{ fontFamily: family, fontWeight: weight, margin: 0, color: v('muted'), maxWidth: '30em', overflowWrap: 'anywhere' }}>{ALPHABET}</p>
    </div>
  );
  const specimens = (
      <div className="wb-grid" style={{ marginTop: 'clamp(28px, 5cqi, 56px)', rowGap: 'clamp(40px, 6cqi, 64px)' }}>
        {specimen('Headings', v('head'), pairing.heading.weight, pairing.heading.name, `Weight ${pairing.heading.weight}`)}
        {specimen('Body', v('body'), pairing.body.weight, pairing.body.name, `Weights ${pairing.body.weight} and ${pairing.body.strongWeight}`)}
      </div>
  );
  const sizes = (
    <>
      <WebSub title="Type sizes">Seven sizes cover everything. Pick a size by the job it does, and keep to the list so every piece feels related.</WebSub>
      <div>
        {tokens.scale.map((row, i) => {
          const isHead = row.font === 'head';
          const isLabel = row.name === 'Label';
          // Big sizes shrink with a narrow book, so the sample still shows.
          const size = row.size >= 32 ? `min(${row.size}px, ${(row.size / 8).toFixed(2)}cqi)` : `${row.size}px`;
          return (
            <div key={row.name} className="wb-grid" style={{ alignItems: 'baseline', borderTop: `1px solid ${v('rule')}`, padding: 'var(--bb-space-s) 0', rowGap: 4 }}>
              <span {...cell(3, undefined, { display: 'flex', flexDirection: 'column' })}>
                <span style={wLabel}>{row.name}</span>
                <span style={{ ...wText('small'), color: v('muted') }}>{isHead ? pairing.heading.name : pairing.body.name} · {row.size}/{row.line}</span>
              </span>
              <span {...cell(9, 4, {
                minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                fontFamily: isHead ? v('head') : v('body'),
                fontWeight: (isHead ? v('head-weight') : isLabel ? v('body-strong') : v('body-weight')) as unknown as number,
                fontSize: size, lineHeight: 1.15, letterSpacing: row.tracking,
                textTransform: isLabel ? 'uppercase' : 'none',
              })}>
                {i === 0 ? client.name : row.use}
              </span>
            </div>
          );
        })}
      </div>
    </>
  );
  return (
    <div className="wb-wrap" style={{ paddingTop: w('section-gap') }}>
      <WebOpener {...props} intro={`Two fonts do all the work. ${pairing.heading.name} gives ${client.name} its voice in headings; ${pairing.body.name} keeps longer text easy to read.`} />
      {section.layout === 'scale' ? <>{sizes}<WebSub title="Typefaces">The two fonts behind every size above.</WebSub>{specimens}</> : section.layout === 'inuse' ? <><TypeInUse {...props} rule={`1px solid ${v('rule')}`} />{specimens}{sizes}</> : <>{specimens}{sizes}</>}
    </div>
  );
}

function WebApplications(props: WebSectionProps) {
  const { client, pairing, section } = props;
  const k = tokens.card;
  const { w: cw, h: ch, front, back } = cardSides(client);
  const { square, story } = postFrames(client);
  const p = tokens.post;
  const caption = (text: string) => <span style={{ ...wLabel, color: v('muted'), display: 'block', marginTop: 'var(--bb-space-xs)' }}>{text}</span>;
  return (
    <div className="wb-wrap" style={{ paddingTop: w('section-gap') }}>
      <WebOpener {...props} intro={`The brand at work. Each piece uses only the logo, colours and type above.`} />
      {isMoreApps(section.layout) ? (
        <ApplicationsMore client={client} section={section} layout={section.layout} card={{ w: cw, h: ch, front, back }} post={{ size: p.square, node: square }} story={{ w: p.storyWidth, h: p.storyHeight, node: story }}
          sizes={{ card: `${k.widthMm} × ${k.heightMm} mm`, post: `${p.square} × ${p.square} px`, story: `${p.storyWidth} × ${p.storyHeight} px` }} fonts={{ heading: pairing.heading.name, body: pairing.body.name }} radius={w('radius')} />
      ) : section.layout === 'wall' ? (
        <ApplicationsWall card={{ w: cw, h: ch, front, back }} post={{ size: p.square, node: square }} story={{ w: p.storyWidth, h: p.storyHeight, node: story }} caption={caption} radius={w('radius')} />
      ) : section.layout === 'posts' ? (
        <>
      <WebSub title="Social posts">A square post and a story. The logo sits in a top corner, and the headline is set large in {pairing.heading.name}.</WebSub>
      <div style={{ display: 'flex', gap: w('gutter'), alignItems: 'flex-start' }}>
        <div style={{ flex: '1 1 0', minWidth: 0 }}><ScaleBox width={p.square} height={p.square} style={{ borderRadius: w('radius') }}>{square}</ScaleBox>{caption(`Post · ${p.square} × ${p.square}`)}</div>
        <div style={{ flex: `${p.storyWidth / p.storyHeight} 1 0`, minWidth: 0 }}><ScaleBox width={p.storyWidth} height={p.storyHeight} style={{ borderRadius: w('radius') }}>{story}</ScaleBox>{caption('Story · 9:16')}</div>
      </div>
          <div style={{ height: 'clamp(24px, 4cqi, 48px)' }} />
      <WebSub title="Business card">{k.widthMm} × {k.heightMm} mm, shown larger here. {client.colours[0]?.name ?? 'Primary'} on the front; the details sit on the back.</WebSub>
      <div className="wb-tiles" style={{ '--cols': 2 } as CSSProperties}>
        <div><ScaleBox width={cw} height={ch} style={{ borderRadius: w('radius') }}>{front}</ScaleBox>{caption('Front')}</div>
        <div><ScaleBox width={cw} height={ch} style={{ borderRadius: w('radius'), boxShadow: `inset 0 0 0 1px ${v('rule')}` }}>{back}</ScaleBox>{caption('Back')}</div>
      </div>
      <div className="wb-tiles" style={{ '--cols': 3, marginTop: 'clamp(24px, 4cqi, 40px)' } as CSSProperties}>
        <WebNote title="Size">{k.widthMm} × {k.heightMm} mm, with 3 mm extra on each side for trimming.</WebNote>
        <WebNote title="Type">{pairing.heading.name} for the name, {pairing.body.name} for everything else.</WebNote>
        <WebNote title="Logo">One colour on the front, {client.logo.tone === 'light' ? 'Dark' : 'full colour'} on the back.</WebNote>
      </div>
        </>
      ) : (
        <>
      <WebSub title="Business card">{k.widthMm} × {k.heightMm} mm, shown larger here. {client.colours[0]?.name ?? 'Primary'} on the front; the details sit on the back.</WebSub>
      <div className="wb-tiles" style={{ '--cols': 2 } as CSSProperties}>
        <div><ScaleBox width={cw} height={ch} style={{ borderRadius: w('radius') }}>{front}</ScaleBox>{caption('Front')}</div>
        <div><ScaleBox width={cw} height={ch} style={{ borderRadius: w('radius'), boxShadow: `inset 0 0 0 1px ${v('rule')}` }}>{back}</ScaleBox>{caption('Back')}</div>
      </div>
      <div className="wb-tiles" style={{ '--cols': 3, marginTop: 'clamp(24px, 4cqi, 40px)' } as CSSProperties}>
        <WebNote title="Size">{k.widthMm} × {k.heightMm} mm, with 3 mm extra on each side for trimming.</WebNote>
        <WebNote title="Type">{pairing.heading.name} for the name, {pairing.body.name} for everything else.</WebNote>
        <WebNote title="Logo">One colour on the front, {client.logo.tone === 'light' ? 'Dark' : 'full colour'} on the back.</WebNote>
      </div>
      <WebSub title="Social posts">A square post and a story. The logo sits in a top corner, and the headline is set large in {pairing.heading.name}.</WebSub>
      <div style={{ display: 'flex', gap: w('gutter'), alignItems: 'flex-start' }}>
        <div style={{ flex: '1 1 0', minWidth: 0 }}><ScaleBox width={p.square} height={p.square} style={{ borderRadius: w('radius') }}>{square}</ScaleBox>{caption(`Post · ${p.square} × ${p.square}`)}</div>
        <div style={{ flex: `${p.storyWidth / p.storyHeight} 1 0`, minWidth: 0 }}><ScaleBox width={p.storyWidth} height={p.storyHeight} style={{ borderRadius: w('radius') }}>{story}</ScaleBox>{caption('Story · 9:16')}</div>
      </div>
        </>
      )}
    </div>
  );
}

function WebAssets(props: WebSectionProps) {
  const { client, assets } = props;
  const { all, groups } = groupAssets(assets);
  const btn = (a: WebAsset, solid = true) => (
    <button onClick={a.run} disabled={a.busy} aria-label={a.href ? `${a.name} on Google Fonts (opens a new tab)` : `Download ${a.name} (${a.format})`} style={{
      flex: 'none', display: 'inline-flex', alignItems: 'center', gap: 8, height: 44, padding: '0 18px', borderRadius: 999,
      border: solid ? 0 : `1px solid ${v('rule')}`, background: solid ? v('dark') : 'transparent', color: solid ? v('light') : v('dark'),
      font: 'inherit', ...wText('small'), cursor: a.busy ? 'default' : 'pointer', opacity: a.busy ? 0.6 : 1,
    }}>
      {a.href ? <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden /> : <Download size={16} strokeWidth={1.75} aria-hidden />}
      <span className="wb-wide-only">{a.busy ? 'Preparing…' : a.href ? 'Get it' : 'Download'}</span>
    </button>
  );
  return (
    <div className="wb-wrap" style={{ paddingTop: w('section-gap'), paddingBottom: 'clamp(96px, 14cqi, 200px)' }}>
      <WebOpener {...props} intro={`Everything in this guide, ready to download. Files are made from the brand as it is now.`} />
      {all && (
        <div style={{ marginTop: 'clamp(28px, 5cqi, 56px)', display: 'flex', alignItems: 'center', gap: 'clamp(12px, 2.4cqi, 28px)', padding: 'clamp(20px, 3cqi, 36px)', background: v('primary'), color: v('on-primary'), borderRadius: w('radius') }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={wHead('heading')}>{all.name}</div>
            <div style={{ ...wText('small'), opacity: 0.8 }}>{all.detail}</div>
          </div>
          <button onClick={all.run} aria-label={`${all.name} (${all.format})`} style={{ flex: 'none', display: 'inline-flex', alignItems: 'center', gap: 8, height: 48, padding: '0 22px', borderRadius: 999, border: 0, background: v('on-primary'), color: v('primary'), font: 'inherit', ...wText('small'), cursor: 'pointer' }}>
            <Download size={16} strokeWidth={1.75} aria-hidden /><span className="wb-wide-only">Download {all.format}</span>
          </button>
        </div>
      )}
      <LogoMaker client={client} />
      {groups.map((g) => (
        <section key={g.id} className="wb-assets-group" aria-label={g.title} style={{ marginTop: 'clamp(40px, 6cqi, 80px)', paddingTop: 'var(--bb-space-s)', borderTop: `1px solid ${v('rule')}` }}>
          <div>
            <h3 style={{ ...wHead('heading'), margin: 0 }}>{g.title}</h3>
            <p style={{ ...wText('small'), color: v('muted'), margin: '6px 0 0', maxWidth: '32ch' }}>{g.note}</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-xs)' }}>
            {g.items.map((a) => (
              <div key={a.id} className="wb-asset-row" style={{ padding: 'clamp(14px, 2cqi, 20px)', background: v('tint'), borderRadius: w('radius') }}>
                <span style={{ ...wLabel, width: '4.2em', height: '4.2em', borderRadius: 12, background: v('primary'), color: v('on-primary'), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{a.format}</span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ ...wText('body'), fontWeight: 'var(--bb-body-strong)' as unknown as number }}>{a.name}</div>
                  <div style={{ ...wText('small'), color: v('muted') }}>{a.detail}{a.meta ? ` · ${a.meta}` : ''}</div>
                </div>
                {btn(a, !a.href)}
              </div>
            ))}
          </div>
        </section>
      ))}
      <div style={{ ...wText('small'), color: v('muted'), display: 'flex', justifyContent: 'space-between', gap: w('gutter'), borderTop: `1px solid ${v('rule')}`, paddingTop: 'var(--bb-space-s)', marginTop: 'clamp(64px, 10cqi, 120px)' }}>
        <span>{client.name} brand guidelines · Version 1.0</span>
        <span>{monthYear()}</span>
      </div>
    </div>
  );
}

/** Wraps an added section in Studio's opening. */
function WebFrame({ intro, children, ...props }: WebSectionProps & { intro: string; children: ReactNode }) {
  return (
    <div className="wb-wrap" style={{ paddingTop: w('section-gap') }}>
      <WebOpener {...props} intro={intro} />
      <div style={{ marginTop: 'clamp(28px, 5cqi, 56px)' }}>{children}</div>
    </div>
  );
}

/** The shared layouts for colour, logo and type, dressed as this look. */
const wrap = moreLayouts({ Frame: WebFrame, rule: `1px solid ${v('rule')}`, misuse: tokens.misuse });

export const studio: Template = {
  id: 'studio',
  name: 'Studio',
  tokens,
  pairings,
  pages: [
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
  ],
  web: {
    tokens: webTokens,
    sections: {
      introduction: (p: WebSectionProps) => (isSharedCover(p.section.layout) ? <SharedCover {...p} /> : p.section.layout === 'centred' || p.section.layout === 'logo' ? <AltIntro {...p} /> : <WebIntro {...p} />),
      logo: wrap('logo', WebLogo),
      colour: wrap('colour', WebColour),
      typography: wrap('typography', WebType),
      applications: WebApplications,
      assets: WebAssets,
      ...extraSections({ Frame: WebFrame, rule: `1px solid ${v('rule')}`, misuse: tokens.misuse }),
      ...moreSections({ Frame: WebFrame, rule: `1px solid ${v('rule')}`, misuse: tokens.misuse }),
      ...mediaSections({ Frame: WebFrame, rule: `1px solid ${v('rule')}`, misuse: tokens.misuse }),
      ...brandSections({ Frame: WebFrame, rule: `1px solid ${v('rule')}`, misuse: tokens.misuse }),
      ...systemSections({ Frame: WebFrame, rule: `1px solid ${v('rule')}`, misuse: tokens.misuse }),
    },
    book: ['introduction', 'logo', 'misuse', 'colour', 'accessibility', 'typography', 'iconography', 'grid', 'pattern', 'motion', 'applications', 'stationery', 'digital', 'assets'],
  },
};
