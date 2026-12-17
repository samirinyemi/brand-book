import type { CSSProperties, ReactNode } from 'react';
import type { Client } from '../lib/client';
import { textOn } from '../lib/colour';
import { svgDataUrl } from '../lib/svg';
import type { ResolvedSection } from '../lib/sections';
import type { WebSectionProps, WebTokens } from '../templates/types';
import { bookColours } from './book';
import { MediaView } from './media';
import { coverSettings } from './section-controls';
import { Editable, FitLogo } from './web';

/*
 * Openings for the book. Each one is a way to arrange the same few things,
 * the logo, the name, a line and a few facts, over the main colour or over a
 * picture or film the designer uploads. They read the look's colours, fonts
 * and sizes, so a cover always matches the book it opens.
 */

const v = (name: string) => `var(--bb-${name})`;
const w = (name: string) => `var(--bw-${name})`;
const wText = (kind: keyof WebTokens['type']): CSSProperties => ({
  fontSize: w(`${kind}-size`), lineHeight: w(`${kind}-line`), letterSpacing: w(`${kind}-tracking`),
});
const wHead = (kind: keyof WebTokens['type']): CSSProperties => ({
  ...wText(kind), fontFamily: v('head'), fontWeight: v('head-weight') as unknown as number, margin: 0,
});
const wLabel: CSSProperties = {
  ...wText('label'), fontFamily: v('body'), fontWeight: v('body-strong') as unknown as number, textTransform: 'uppercase',
};
const two = (n: number) => String(n).padStart(2, '0');
const cell = (n: number, start?: number, style?: CSSProperties) => ({
  'data-span': '',
  style: { '--span': n, '--start': start ?? 'auto', ...style } as CSSProperties,
});
const monthYear = () => new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
const tall: CSSProperties = { minHeight: 'max(560px, var(--bw-cover-h, 100svh))', display: 'flex', flexDirection: 'column', paddingTop: w('pad'), paddingBottom: w('pad') };

/** The covers drawn here, in the order the layout picker shows them. */
export const SHARED_COVERS = ['full', 'centre', 'split', 'framed', 'band', 'giant', 'bands', 'crop', 'corners', 'contents', 'collage', 'pattern', 'editorial'] as const;
export const isSharedCover = (id: string | undefined) => (SHARED_COVERS as readonly string[]).includes(id ?? '');

/** The cover's own words, which the designer can type over. */
function title(section: ResolvedSection, client: Client) { return section.text?.['cover-title'] ?? client.name; }
const lineFallback = (client: Client) => `The ${client.name} logo, colours and type, and how to use them.`;

/** How much to shrink the name so a long one still fits. */
function nameScale(text: string) { const n = text.length; return n > 26 ? 0.5 : n > 18 ? 0.62 : n > 12 ? 0.78 : 1; }

/**
 * The colour, or the picture or film the designer chose, behind a cover,
 * with a shade over a picture so the words on it stay readable. Over a
 * picture, the look's "on the main colour" ink turns Light.
 */
export function CoverBackdrop({ client, section, base, ink, shade = 'bottom', style, inner, children }: {
  client: Client; section: ResolvedSection; base: string; ink: string; shade?: 'bottom' | 'even' | 'left';
  style?: CSSProperties; inner?: CSSProperties; children: ReactNode;
}) {
  const s = coverSettings(section.text);
  const item = s.media[0];
  if (!item) return <div style={{ background: base, color: ink, ...style, ...inner }}>{children}</div>;
  const dark = (pct: number) => `color-mix(in srgb, ${client.dark} ${Math.round(pct)}%, transparent)`;
  const k = s.scrim;
  const veil = shade === 'even' ? dark(k)
    : shade === 'left' ? `linear-gradient(to right, ${dark(k * 1.4)} 0%, ${dark(k)} 45%, ${dark(k * 0.3)} 100%)`
      : `linear-gradient(to top, ${dark(k * 1.5)} 0%, ${dark(k)} 45%, ${dark(k * 0.45)} 100%)`;
  return (
    <div style={{ position: 'relative', overflow: 'hidden', background: client.dark, color: client.light, '--bb-on-primary': client.light, ...style } as CSSProperties}>
      <div aria-hidden style={{ position: 'absolute', inset: 0 }}><MediaView item={item} style={{ objectPosition: `center ${s.focus}` }} /></div>
      <div aria-hidden style={{ position: 'absolute', inset: 0, background: veil }} />
      <div style={{ position: 'relative', ...inner }}>{children}</div>
    </div>
  );
}

/** The logo's colour on a cover: the given colour, or over a picture what the designer picked. */
export function coverLogo(client: Client, section: ResolvedSection, fallback: string | undefined): string | undefined {
  const s = coverSettings(section.text);
  if (!s.media.length) return fallback;
  return s.logo === 'full' ? undefined : s.logo === 'dark' ? client.dark : client.light;
}

/** A box showing a picture or film, or, without one, a colour block with the logo in it. */
function Picture({ client, item, colour, style, ...rest }: { client: Client; item?: ReturnType<typeof coverSettings>['media'][number]; colour: string; style?: CSSProperties; 'data-span'?: string }) {
  const box: CSSProperties = { position: 'relative', overflow: 'hidden', minWidth: 0, ...style };
  if (item) return <div {...rest} style={box}><div style={{ position: 'absolute', inset: 0 }}><MediaView item={item} /></div></div>;
  return (
    <div {...rest} style={{ ...box, background: colour, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: '42%', height: '30%' }}><FitLogo logo={client.logo} colour={textOn(colour, client.light, client.dark)} /></div>
    </div>
  );
}

function Logo({ client, section, colour, height, style }: { client: Client; section: ResolvedSection; colour: string | undefined; height: string; style?: CSSProperties }) {
  return (
    <div style={{ height, aspectRatio: `${client.logo.width} / ${client.logo.height}`, maxWidth: '60%', flex: 'none', ...style }}>
      <FitLogo logo={client.logo} colour={coverLogo(client, section, colour)} move="logo" />
    </div>
  );
}

function Kicker({ section, style }: { section: ResolvedSection; style?: CSSProperties }) {
  return <Editable as="span" section={section} field="cover-kicker" fallback="Brand guidelines" style={{ ...wLabel, ...style }} />;
}

function Name({ section, client, scale = 1, style }: { section: ResolvedSection; client: Client; scale?: number; style?: CSSProperties }) {
  const k = nameScale(title(section, client)) * scale;
  return <Editable as="h1" section={section} field="cover-title" fallback={client.name} multiline
    style={{ ...wHead('display'), fontSize: `calc(${w('display-size')} * ${k})`, overflowWrap: 'break-word', ...style }} />;
}

function Line({ section, client, style }: { section: ResolvedSection; client: Client; style?: CSSProperties }) {
  return <Editable as="p" section={section} field="cover-line" fallback={lineFallback(client)} multiline style={{ ...wText('lead'), margin: 0, maxWidth: '32em', ...style }} />;
}

function Facts({ sections, cols = 4, style }: { sections: WebSectionProps['sections']; cols?: number; style?: CSSProperties }) {
  const all = [['Sections', two(sections.length)], ['Version', '1.0'], ['Updated', monthYear()], ['Formats', 'Web and PDF']].slice(0, cols);
  return (
    <div className="wb-tiles" data-keep="" style={{ '--cols': cols, paddingTop: 'var(--bb-space-s)', borderTop: '1px solid currentColor', ...wText('small'), ...style } as CSSProperties}>
      {all.map(([k, val]) => <div key={k}><div style={{ opacity: 0.7 }}>{k}</div><div>{val}</div></div>)}
    </div>
  );
}

/** The client's colours, Light and Dark left out, the main one first. */
function palette(client: Client) {
  const list = client.colours.map((c) => c.hex);
  return list.length ? list : [client.dark];
}

export function SharedCover(props: WebSectionProps) {
  const { client, section, sections } = props;
  const s = coverSettings(section.text);
  const [m0, m1, m2] = s.media;
  const onPrimary = 'var(--bb-on-primary)';
  const layout = section.layout;
  const cols = palette(client);
  const c = bookColours(client);

  // A picture or film fills the screen; the name sits low, the facts beside it.
  if (layout === 'full') return (
    <CoverBackdrop client={client} section={section} base={v('primary')} ink={v('on-primary')}>
      <div className="wb-wrap" style={tall}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: w('gutter') }}>
          <Logo client={client} section={section} colour={onPrimary} height="clamp(36px, 5.6cqi, 68px)" />
          <Kicker section={section} />
        </div>
        <div style={{ flex: 1, minHeight: 'clamp(80px, 18cqi, 260px)' }} />
        <div className="wb-grid" style={{ alignItems: 'end', rowGap: 'var(--bb-space-m)' }}>
          <div {...cell(8)}><Name section={section} client={client} scale={1.15} /></div>
          <div {...cell(4, 9, { display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-m)' })}>
            <Line section={section} client={client} />
            <Facts sections={sections} cols={2} />
          </div>
        </div>
      </div>
    </CoverBackdrop>
  );

  // The logo alone in the middle of the picture, the words small around it.
  if (layout === 'centre') return (
    <CoverBackdrop client={client} section={section} base={v('primary')} ink={v('on-primary')} shade="even">
      <div className="wb-wrap" style={{ ...tall, alignItems: 'center', textAlign: 'center' }}>
        <Kicker section={section} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 'clamp(20px, 3.4cqi, 40px)', padding: 'clamp(40px, 7cqi, 100px) 0', width: '100%' }}>
          <div style={{ width: 'min(56%, 640px)', aspectRatio: `${client.logo.width} / ${client.logo.height}`, maxHeight: '38svh' }}>
            <FitLogo logo={client.logo} colour={coverLogo(client, section, onPrimary)} move="logo" />
          </div>
          <Line section={section} client={client} style={{ maxWidth: '26em' }} />
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 'clamp(16px, 4cqi, 56px)', ...wText('small') }}>
          <span>{title(section, client)}</span><span style={{ opacity: 0.7 }}>{two(sections.length)} sections</span><span style={{ opacity: 0.7 }}>{monthYear()}</span>
        </div>
      </div>
    </CoverBackdrop>
  );

  // Half the screen the main colour with the words, half the picture.
  if (layout === 'split') return (
    <div className="wb-cover-split" style={{ display: 'grid', minHeight: 'max(560px, var(--bw-cover-h, 100svh))' }}>
      <div style={{ background: v('primary'), color: v('on-primary'), display: 'flex', flexDirection: 'column', padding: w('pad'), gap: 'var(--bb-space-m)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: w('gutter') }}>
          <Logo client={client} section={{ ...section, text: { ...section.text, 'cover:media': '' } }} colour={onPrimary} height="clamp(36px, 5.6cqi, 68px)" />
          <Kicker section={section} />
        </div>
        <div style={{ flex: 1, minHeight: 'clamp(40px, 8cqi, 120px)' }} />
        <Name section={section} client={client} scale={0.82} />
        <Line section={section} client={client} />
        <Facts sections={sections} cols={2} style={{ marginTop: 'var(--bb-space-s)' }} />
      </div>
      {m0 ? <Picture client={client} item={m0} colour={c.secondary} style={{ minHeight: '46svh' }} /> : (
        <div style={{ position: 'relative', overflow: 'hidden', minHeight: '46svh', background: cols[1] ?? client.dark }}>
          <div aria-hidden style={{ position: 'absolute', right: '-22%', bottom: '-12%', width: '120%', height: '80%' }}>
            <FitLogo logo={client.logo} colour={textOn(cols[1] ?? client.dark, client.light, client.dark)} />
          </div>
        </div>
      )}
    </div>
  );

  // On Light, the picture set in a frame, the name and line under it.
  if (layout === 'framed') return (
    <div style={{ background: v('light'), color: v('dark') }}>
      <div className="wb-wrap" style={{ ...tall, gap: 'clamp(20px, 3.4cqi, 40px)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: w('gutter') }}>
          <Logo client={client} section={{ ...section, text: { ...section.text, 'cover:media': '' } }} colour={undefined} height="clamp(34px, 5cqi, 60px)" />
          <Kicker section={section} style={{ color: v('muted') }} />
        </div>
        <Picture client={client} item={m0} colour={c.primary} style={{ flex: 1, minHeight: 'clamp(200px, 28cqi, 440px)', borderRadius: w('radius') }} />
        <div className="wb-grid" style={{ alignItems: 'end', rowGap: 'var(--bb-space-s)' }}>
          <div {...cell(7)}><Name section={section} client={client} scale={0.8} /></div>
          <div {...cell(4, 9)}><Line section={section} client={client} style={{ color: v('muted') }} /></div>
        </div>
      </div>
    </div>
  );

  // A solid band of the main colour across the picture, the logo and name in it.
  if (layout === 'band') {
    const plain = { ...section, text: { ...section.text, 'cover:media': '' } };
    return (
      <CoverBackdrop client={client} section={section} base={v('dark')} ink={v('light')} shade="even" style={{ minHeight: 'max(560px, var(--bw-cover-h, 100svh))', display: 'flex', alignItems: 'center' }} inner={{ width: '100%' }}>
        <div style={{ width: '100%', padding: 'clamp(40px, 8cqi, 120px) 0' }}>
          <div style={{ background: c.primary, color: c.onPrimary, '--bb-on-primary': c.onPrimary } as CSSProperties}>
            <div className="wb-wrap" style={{ paddingTop: 'clamp(28px, 5cqi, 64px)', paddingBottom: 'clamp(28px, 5cqi, 64px)' }}>
              <div className="wb-grid" style={{ alignItems: 'center', rowGap: 'var(--bb-space-m)' }}>
                <div {...cell(4)}><Logo client={client} section={plain} colour="var(--bb-on-primary)" height="clamp(40px, 7cqi, 96px)" style={{ maxWidth: '100%' }} /></div>
                <div {...cell(8, 5, { display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-s)' })}>
                  <Kicker section={section} />
                  <Name section={section} client={client} scale={0.7} />
                  <Line section={section} client={client} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </CoverBackdrop>
    );
  }

  // The name set as large as the page allows, the colours in a strip below.
  if (layout === 'giant') {
    const text = title(section, client);
    const longest = Math.max(4, ...text.split(/\s+/).map((x) => x.length));
    return (
      <CoverBackdrop client={client} section={section} base={v('light')} ink={v('dark')}>
        <div className="wb-wrap" style={tall}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: w('gutter') }}>
            <Logo client={client} section={section} colour={undefined} height="clamp(32px, 4.6cqi, 56px)" />
            <Kicker section={section} style={{ opacity: 0.7 }} />
          </div>
          <div style={{ flex: 1, minHeight: 'clamp(40px, 8cqi, 120px)' }} />
          <Editable as="h1" section={section} field="cover-title" fallback={client.name} multiline
            style={{ ...wHead('display'), fontSize: `min(calc(${w('display-size')} * 3), calc(90cqi / ${(longest * 0.74).toFixed(2)}))`, lineHeight: 0.9, letterSpacing: '-0.03em', overflowWrap: 'break-word' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: w('gutter'), flexWrap: 'wrap', marginTop: 'clamp(20px, 3cqi, 36px)' }}>
            <Line section={section} client={client} style={{ maxWidth: '28em' }} />
            <span style={{ ...wText('small'), opacity: 0.7 }}>{monthYear()}</span>
          </div>
          <div aria-hidden style={{ display: 'flex', height: 'clamp(10px, 1.6cqi, 18px)', marginTop: 'var(--bb-space-m)', borderRadius: w('radius'), overflow: 'hidden' }}>
            {cols.map((hex, i) => <span key={i} style={{ flex: i === 0 ? 4 : 1, background: hex }} />)}
            <span style={{ flex: 1, background: client.dark }} />
          </div>
        </div>
      </CoverBackdrop>
    );
  }

  // The palette as tall bands, the main colour widest, the words on it.
  if (layout === 'bands') {
    const bands = [...cols, client.dark].filter((hex, i, a) => a.indexOf(hex) === i);
    const ink = textOn(bands[0], client.light, client.dark);
    return (
      <div className="wb-cover-bands" style={{ display: 'flex', minHeight: 'max(560px, var(--bw-cover-h, 100svh))' }}>
        <div style={{ flex: 5, background: bands[0], color: ink, display: 'flex', flexDirection: 'column', padding: w('pad'), gap: 'var(--bb-space-m)', minWidth: 0 }}>
          <Logo client={client} section={{ ...section, text: { ...section.text, 'cover:media': '' } }} colour={ink} height="clamp(36px, 5.6cqi, 68px)" />
          <div style={{ flex: 1, minHeight: 'clamp(40px, 10cqi, 160px)' }} />
          <Kicker section={section} />
          <Name section={section} client={client} scale={0.72} />
          <Line section={section} client={client} />
        </div>
        <div className="wb-cover-bands-rest" style={{ flex: Math.max(2, bands.length - 1) * 1.1, display: 'flex' }}>
          {bands.slice(1).map((hex, i) => (
            <div key={i} style={{ flex: 1, background: hex, color: textOn(hex, client.light, client.dark), display: 'flex', alignItems: 'flex-end', padding: 'var(--bb-space-s)', ...wText('label'), fontFamily: v('body') }}>
              <span style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)', opacity: 0.85 }}>{hex.toUpperCase()}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // The logo so large it runs off the page, the name over it.
  if (layout === 'crop') return (
    <CoverBackdrop client={client} section={section} base={v('primary')} ink={v('on-primary')} shade="left" style={{ minHeight: 'max(560px, var(--bw-cover-h, 100svh))' }}>
      <div aria-hidden style={{ position: 'absolute', right: '-38%', bottom: '-34%', width: '130%', height: '128%' }}>
        <FitLogo logo={client.logo} colour={s.media.length ? client.light : textOn(cols[0], client.light, client.dark)} style={{ opacity: s.media.length ? 0.28 : 0.2, objectPosition: 'right bottom' }} />
      </div>
      <div className="wb-wrap" style={{ ...tall, position: 'relative' }}>
        <Kicker section={section} />
        <div style={{ marginTop: 'clamp(24px, 4cqi, 48px)', maxWidth: '62%', minWidth: 'min(100%, 280px)' }}>
          <Name section={section} client={client} scale={0.9} />
        </div>
        <div style={{ flex: 1, minHeight: 'clamp(40px, 8cqi, 120px)' }} />
        <Line section={section} client={client} />
        <Facts sections={sections} cols={3} style={{ marginTop: 'var(--bb-space-m)', maxWidth: 640 }} />
      </div>
    </CoverBackdrop>
  );

  // The logo in the middle, one fact in each corner.
  if (layout === 'corners') {
    const corner = (pos: CSSProperties, node: ReactNode) => <div style={{ position: 'absolute', ...wText('small'), ...pos }}>{node}</div>;
    const edge = 'clamp(20px, 3.4cqi, 40px)';
    return (
      <CoverBackdrop client={client} section={section} base={v('light')} ink={v('dark')} shade="even" style={{ minHeight: 'max(560px, var(--bw-cover-h, 100svh))' }}>
        <div style={{ position: 'relative', minHeight: 'max(560px, var(--bw-cover-h, 100svh))', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 'clamp(20px, 3cqi, 36px)', padding: 'clamp(80px, 12cqi, 160px) 0', textAlign: 'center' }}>
          {corner({ left: edge, top: edge }, <strong style={{ fontWeight: v('body-strong') as unknown as number }}>{title(section, client)}</strong>)}
          {corner({ right: edge, top: edge }, <Kicker section={section} />)}
          {corner({ left: edge, bottom: edge }, <span style={{ opacity: 0.7 }}>Version 1.0 · {two(sections.length)} sections</span>)}
          {corner({ right: edge, bottom: edge }, <span style={{ opacity: 0.7 }}>{monthYear()}</span>)}
          <div style={{ width: 'min(44%, 520px)', aspectRatio: `${client.logo.width} / ${client.logo.height}`, maxHeight: '32svh' }}>
            <FitLogo logo={client.logo} colour={coverLogo(client, section, undefined)} move="logo" />
          </div>
          <Line section={section} client={client} style={{ maxWidth: '24em', opacity: 0.8, padding: '0 24px' }} />
        </div>
      </CoverBackdrop>
    );
  }

  // The name and line beside a numbered list of what is inside.
  if (layout === 'contents') return (
    <CoverBackdrop client={client} section={section} base={v('primary')} ink={v('on-primary')} shade="even">
      <div className="wb-wrap" style={tall}>
        <Logo client={client} section={section} colour={onPrimary} height="clamp(36px, 5.6cqi, 68px)" />
        <div style={{ flex: 1, minHeight: 'clamp(40px, 8cqi, 120px)' }} />
        <div className="wb-grid" style={{ alignItems: 'end', rowGap: 'clamp(32px, 5cqi, 64px)' }}>
          <div {...cell(5, undefined, { display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-m)' })}>
            <Kicker section={section} />
            <Name section={section} client={client} scale={0.72} />
            <Line section={section} client={client} />
          </div>
          <ol {...cell(6, 7, { listStyle: 'none', margin: 0, padding: 0, columns: sections.length > 9 ? 2 : 1, columnGap: w('gutter') })}>
            {sections.map((sec, i) => (
              <li key={sec.id} style={{ display: 'flex', gap: '1em', alignItems: 'baseline', padding: '0.55em 0', borderTop: '1px solid color-mix(in srgb, currentColor 35%, transparent)', breakInside: 'avoid', ...wText('body') }}>
                <span style={{ ...wText('small'), opacity: 0.7, fontVariantNumeric: 'tabular-nums' }}>{two(i + 1)}</span>
                <span style={{ minWidth: 0, overflowWrap: 'break-word' }}>{sec.title}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </CoverBackdrop>
  );

  // Up to three pictures together, under the name.
  if (layout === 'collage') {
    const plain = { ...section, text: { ...section.text, 'cover:media': '' } };
    return (
      <div style={{ background: v('light'), color: v('dark') }}>
        <div className="wb-wrap" style={{ ...tall, gap: 'clamp(20px, 3.4cqi, 40px)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: w('gutter') }}>
            <Logo client={client} section={plain} colour={undefined} height="clamp(34px, 5cqi, 60px)" />
            <Kicker section={section} style={{ color: v('muted') }} />
          </div>
          <div className="wb-grid" style={{ alignItems: 'end', rowGap: 'var(--bb-space-s)' }}>
            <div {...cell(7)}><Name section={section} client={client} scale={0.8} /></div>
            <div {...cell(4, 9)}><Line section={section} client={client} style={{ color: v('muted') }} /></div>
          </div>
          <div className="wb-grid" style={{ flex: 1, minHeight: 'clamp(280px, 40cqi, 560px)', gridAutoRows: '1fr' }}>
            <Picture client={client} item={m0} colour={c.primary} {...cell(7, undefined, { borderRadius: w('radius'), gridRow: 'span 2', minHeight: 220 })} />
            <Picture client={client} item={m1} colour={cols[1] ?? client.dark} {...cell(5, undefined, { borderRadius: w('radius'), minHeight: 160 })} />
            <Picture client={client} item={m2} colour={cols[2] ?? client.dark} {...cell(5, undefined, { borderRadius: w('radius'), minHeight: 160 })} />
          </div>
        </div>
      </div>
    );
  }

  // The logo repeated small over the main colour, the name on a plate.
  if (layout === 'pattern') {
    const url = svgDataUrl(client.logo.svg);
    const ink = s.media.length ? client.light : textOn(cols[0], client.light, client.dark);
    return (
      <CoverBackdrop client={client} section={section} base={v('primary')} ink={v('on-primary')} shade="even" style={{ minHeight: 'max(560px, var(--bw-cover-h, 100svh))', display: 'flex', alignItems: 'center', justifyContent: 'center' }} inner={{ width: '100%' }}>
        <div aria-hidden style={{ position: 'absolute', inset: '-30%', background: ink, opacity: 0.16, transform: 'rotate(-12deg)', WebkitMaskImage: `url("${url}")`, maskImage: `url("${url}")`, WebkitMaskSize: '9cqi auto', maskSize: '9cqi auto', WebkitMaskRepeat: 'round', maskRepeat: 'round' }} />
        <div style={{ position: 'relative', margin: 'clamp(40px, 8cqi, 120px) auto', width: 'min(88%, 640px)', background: v('light'), color: v('dark'), borderRadius: w('radius'), padding: 'clamp(28px, 5cqi, 64px)', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 'var(--bb-space-m)' }}>
          <Logo client={client} section={{ ...section, text: { ...section.text, 'cover:media': '' } }} colour={undefined} height="clamp(32px, 5cqi, 60px)" />
          <Kicker section={section} style={{ color: v('muted') }} />
          <Name section={section} client={client} scale={0.62} />
          <Line section={section} client={client} style={{ color: v('muted') }} />
        </div>
      </CoverBackdrop>
    );
  }

  // Editorial: a large headline, a standfirst, and the picture running to the edge.
  return (
    <div style={{ background: v('light'), color: v('dark'), overflow: 'hidden' }}>
      <div className="wb-wrap" style={{ ...tall, gap: 'clamp(24px, 4cqi, 48px)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: w('gutter') }}>
          <Logo client={client} section={{ ...section, text: { ...section.text, 'cover:media': '' } }} colour={undefined} height="clamp(32px, 4.6cqi, 56px)" />
          <span style={{ ...wText('small'), color: v('muted') }}>{monthYear()}</span>
        </div>
        <div className="wb-grid" style={{ rowGap: 'var(--bb-space-m)' }}>
          <div {...cell(12)}><Kicker section={section} style={{ color: v('primary-ink') }} /></div>
          <div {...cell(10)}><Name section={section} client={client} scale={1.05} /></div>
          <div {...cell(5)}><Line section={section} client={client} style={{ color: v('muted') }} /></div>
        </div>
        <div className="wb-grid" style={{ flex: 1, alignItems: 'stretch' }}>
          <div {...cell(3, undefined, { ...wText('small'), color: v('muted'), display: 'flex', flexDirection: 'column', gap: '0.4em', alignSelf: 'end' })}>
            <span>{two(sections.length)} sections</span><span>Version 1.0</span><span>Web and PDF</span>
          </div>
          <Picture client={client} item={m0} colour={c.primary} {...cell(9, 4, { minHeight: 'clamp(220px, 34cqi, 520px)', borderRadius: w('radius'), marginRight: `calc(-1 * ${w('pad')})` })} />
        </div>
      </div>
    </div>
  );
}
