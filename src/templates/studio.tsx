/*
 * Template 1: Studio.
 * A design system (tokens) plus a list of pages, in one file. Every page reads
 * the book's CSS variables (set from these tokens, the client's colours and the
 * chosen pairing in components/book.tsx), never fixed values. Page numbers come
 * from each page's place in the list.
 */
import type { CSSProperties, ReactNode } from 'react';
import { X } from 'lucide-react';
import { EMAIL, EmailMessage, LETTER, Letter } from '../components/applications';
import { bookColours, fitLogo, LogoMark } from '../components/book';
import { cmykLabel, contrast, rgbLabel, textOn } from '../lib/colour';
import type { BrandColour } from '../lib/client';
import type { PageProps, Pairing, Template, TemplateTokens } from './types';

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

function BusinessCardPage(props: PageProps) {
  const { client, pairing } = props;
  const k = tokens.card;
  const w = mmToPx(k.widthMm);
  const h = mmToPx(k.heightMm);
  const display = span(6);
  const site = webName(client.name);
  const detail: CSSProperties = { fontSize: k.detail, lineHeight: `${k.detail * 1.5}px` };
  const front = (
    <div style={{ width: w, height: h, background: v('primary'), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <LogoMark logo={client.logo} {...fitLogo(client.logo, w * 0.6, k.logo)} colour="var(--bb-on-primary)" />
    </div>
  );
  const back = (
    <div style={{ width: w, height: h, background: v('light'), color: v('dark'), padding: k.padding, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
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

function SocialPage(props: PageProps) {
  const { client, pairing } = props;
  const k = tokens.post;
  const capH = tokens.type.label.line + tokens.space.xs;
  const squareDisplay = contentHeight - capH;
  const storyDisplay = squareDisplay * (k.storyWidth / k.storyHeight);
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
// Ready-made pages a designer can add (Add a page). Each sits in this look's frame
// and takes its number from where it is added.

function LetterheadPage(props: PageProps) {
  const { client, pairing } = props;
  const w = mmToPx(LETTER.widthMm);
  const h = mmToPx(LETTER.heightMm);
  const display = Math.min(span(5), contentHeight * (w / h));
  const primaryName = client.colours[0]?.name ?? 'Primary';
  return (
    <Shell {...props} title="Letterhead" intro={<>An A4 letter from {client.name}, shown smaller here. The logo, address and footer stay put; only the letter changes.</>}>
      <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: 'repeat(12, minmax(0, 1fr))', columnGap: v('gutter') }}>
        <div style={{ gridColumn: 'span 5', minHeight: 0 }}>
          <Scaled width={w} height={h} display={display} edge><Letter client={client} pairing={pairing} /></Scaled>
        </div>
        <div style={{ gridColumn: '7 / span 6', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', columnGap: v('gutter'), rowGap: v('space-l'), alignContent: 'end' }}>
          <Fact title="Size">A4, {LETTER.widthMm} × {LETTER.heightMm} mm, with {LETTER.marginMm} mm margins all round.</Fact>
          <Fact title="Logo">Top left, {LETTER.logoWidthMm} mm wide at most, {client.logo.tone === 'light' ? 'in Dark, as the logo itself is light' : 'in full colour'}.</Fact>
          <Fact title="Type">{pairing.heading.name} for the subject line, {pairing.body.name} at {LETTER.bodyPt} pt for the letter.</Fact>
          <Fact title="Colour">{primaryName} only in the footer rule and the website. Everything else is Dark on Light.</Fact>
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
    <Shell {...props} title="Email signature" intro={<>How every email from {client.name} signs off. Short, the same for everyone, with the logo doing the brand’s work.</>}>
      <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: 'repeat(12, minmax(0, 1fr))', columnGap: v('gutter') }}>
        <div style={{ gridColumn: 'span 6', minHeight: 0 }}>
          <Scaled width={EMAIL.width} height={EMAIL.height} display={display} edge><EmailMessage client={client} /></Scaled>
        </div>
        <div style={{ gridColumn: '8 / span 5', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', columnGap: v('gutter'), rowGap: v('space-l'), alignContent: 'end' }}>
          <Fact title="What goes in">Name, job title, the logo, one phone number, the email and the website. No quotes or banners.</Fact>
          <Fact title="Type">Email apps can’t load {pairing.body.name}, so the words are set in Arial. The logo carries the brand.</Fact>
          <Fact title="Logo">{EMAIL.logoWidth} px wide at most, saved as a PNG at twice that so it stays sharp.</Fact>
          <Fact title="Colour">One short rule and the website in {primaryName}; the rest in greys.</Fact>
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
    <Shell {...props} title="Logo on colour" intro={<>The logo on each brand colour. Where full colour won’t stand out, it goes one colour, in Light or Dark, whichever reads better. White details stay cut out.</>}>
      <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridAutoRows: 'minmax(0, 1fr)', gap: v('space-s') }}>
        {grounds.map((g) => {
          // Full colour only where it reads: on Light, when the logo isn't light itself.
          const full = g.name === 'Light' && client.logo.tone !== 'light';
          const ink = textOn(g.hex, client.light, client.dark);
          return (
            <div key={g.name} style={{ ...panelBox, background: g.hex, boxShadow: g.edge ? `inset 0 0 0 1px ${v('rule')}` : 'none' }}>
              <LogoMark logo={client.logo} {...fitLogo(client.logo, tokens.logo.tile.width, tokens.logo.tile.height)} colour={full ? undefined : ink} />
              <span style={{ ...label, position: 'absolute', left: v('space-s'), top: v('space-s'), color: ink }}>{g.name}</span>
              <span style={{ ...text('small'), position: 'absolute', left: v('space-s'), bottom: v('space-s'), color: ink }}>{full ? 'Full colour' : `Logo in ${ink === client.light ? 'Light' : 'Dark'}`}</span>
            </div>
          );
        })}
      </div>
    </Shell>
  );
}

export const studio: Template = {
  id: 'studio',
  name: 'Studio',
  description: 'Soft and roomy: rounded corners, a serif voice and calm space around the work.',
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
  layouts: [
    { id: 'letterhead', title: 'Letterhead', section: 'Applications', blurb: 'An A4 letter with the logo, address and footer in place.', Page: LetterheadPage },
    { id: 'email-signature', title: 'Email signature', section: 'Applications', blurb: 'How every email signs off, with the logo and contact details.', Page: EmailSignaturePage },
    { id: 'logo-on-colour', title: 'Logo on colour', section: 'Logo', blurb: 'The logo on each brand colour, in whichever version reads.', Page: LogoOnColourPage },
  ],
};
