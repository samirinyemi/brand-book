import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  Bell, Calendar, Camera, Heart, Home, Mail, MapPin, MessageCircle, Phone, Search, Settings, ShoppingBag, Star, User,
  type LucideIcon,
} from 'lucide-react';
import type { Logo } from '../lib/client';
import { contrast } from '../lib/colour';
import type { SectionType } from '../lib/sections';
import { svgDataUrl } from '../lib/svg';
import type { WebSection, WebSectionProps, WebTokens } from '../templates/types';
import { bookColours } from './book';
import { Editable, FitLogo } from './web';
import type { Skin } from './web-sections';

/**
 * More sections any book can hold, so a guide can run to thirty pages and
 * more: contrast, grid and spacing, icons, graphic elements, stationery and
 * digital. Like the other added sections they are drawn once here and dressed
 * by each look's frame, rules, corners, colours, fonts and sizes, and they
 * read only the client's colours and the look's variables.
 */
export type MoreSectionType = Extract<SectionType, 'accessibility' | 'grid' | 'iconography' | 'pattern' | 'stationery' | 'digital'>;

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
const cell = (n: number, start?: number, style?: CSSProperties) => ({
  'data-span': '',
  style: { '--span': n, '--start': start ?? 'auto', ...style } as CSSProperties,
});
const webName = (name: string) => `${name.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'brand'}.com`;

/** A short note under a picture: a small label and a line of words. */
function Note({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-xs)', minWidth: 0 }}>
      <span style={{ ...wLabel, color: v('muted') }}>{label}</span>
      <p style={{ margin: 0, maxWidth: '32em' }}>{children}</p>
    </div>
  );
}

/** Grey bars that stand for lines of text in a mock-up. */
function Lines({ n, colour, widths = [100, 92, 96, 70], gap = '0.7em', height = '0.42em' }: { n: number; colour: string; widths?: number[]; gap?: string; height?: string }) {
  return (
    <span style={{ display: 'flex', flexDirection: 'column', gap }} aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} style={{ display: 'block', height, width: `${widths[i % widths.length]}%`, background: colour, borderRadius: 99 }} />
      ))}
    </span>
  );
}

export function moreSections(skin: Skin): Record<MoreSectionType, WebSection> {
  const { Frame, rule } = skin;

  // --- Contrast ---------------------------------------------------------------

  function Accessibility(props: WebSectionProps) {
    const { client, section } = props;
    const all = [
      { name: 'Light', hex: client.light },
      ...client.colours.map((c) => ({ name: c.name, hex: c.hex })),
      { name: 'Dark', hex: client.dark },
    ].filter((k, i, a) => a.findIndex((x) => x.hex.toLowerCase() === k.hex.toLowerCase()) === i);
    const grade = (r: number) => (r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'Large' : '');
    const key = (
      <div className="wb-tiles" style={{ '--cols': 3, marginTop: 'clamp(28px, 4cqi, 48px)' } as CSSProperties}>
        <Note label="AAA · 7 to 1 or more">Any text, at any size. The best choice for long reading.</Note>
        <Note label="AA · 4.5 to 1 or more">Any text at body size and up. The least for running text.</Note>
        <Note label="Large · 3 to 1 or more">Headings of 24 px and up, and icons. Never for body text.</Note>
      </div>
    );

    if (section.layout === 'pairs') {
      const pairs = all.flatMap((bg) => all.filter((fg) => fg !== bg).map((fg) => ({ bg, fg, r: contrast(bg.hex, fg.hex) })))
        .filter((p) => p.r >= 3)
        .sort((a, b) => b.r - a.r)
        .slice(0, 8);
      return (
        <Frame {...props} intro={`The pairs of ${client.name} colours that are safe to read, best first. Text on a colour that is not here is too faint.`}>
          <div className="wb-tiles" style={{ '--cols': 4 } as CSSProperties}>
            {pairs.map((p) => (
              <div key={p.bg.hex + p.fg.hex} style={{ background: p.bg.hex, color: p.fg.hex, borderRadius: w('radius'), padding: 'clamp(16px, 2.4cqi, 28px)', minHeight: 'clamp(150px, 17cqi, 220px)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: `inset 0 0 0 1px ${v('rule')}`, minWidth: 0 }}>
                <span style={{ ...wHead('title'), fontSize: 'clamp(36px, 5cqi, 64px)', lineHeight: 1 }}>Aa</span>
                <span style={{ ...wLabel, display: 'flex', justifyContent: 'space-between', gap: '1em' }}>
                  <span>{p.fg.name} on {p.bg.name}</span>
                  <span>{grade(p.r)} · {p.r.toFixed(1)}</span>
                </span>
              </div>
            ))}
          </div>
          {key}
        </Frame>
      );
    }

    const cols = all.length + 1;
    return (
      <Frame {...props} intro={`Every ${client.name} colour as text on every other, with how easy it is to read. Use only the marked pairs for words.`}>
        <div style={{ overflowX: 'auto', scrollbarWidth: 'none' }}>
          <div role="table" aria-label="Colour contrast" style={{ display: 'grid', gridTemplateColumns: `minmax(90px, 1fr) repeat(${cols - 1}, minmax(70px, 1fr))`, gap: 4, minWidth: cols * 84 }}>
            <span role="columnheader" style={{ ...wLabel, color: v('muted'), alignSelf: 'end', paddingBottom: 6 }}>Text on ↓</span>
            {all.map((fg) => <span role="columnheader" key={fg.hex} style={{ ...wLabel, color: v('muted'), alignSelf: 'end', paddingBottom: 6 }}>{fg.name}</span>)}
            {all.map((bg) => (
              <div role="row" key={bg.hex} style={{ display: 'contents' }}>
                <span role="rowheader" style={{ ...wLabel, alignSelf: 'center' }}>{bg.name}</span>
                {all.map((fg) => {
                  const same = fg === bg;
                  const r = contrast(bg.hex, fg.hex);
                  const g = grade(r);
                  return (
                    <span role="cell" key={fg.hex} title={same ? undefined : `${fg.name} on ${bg.name}: ${r.toFixed(2)} to 1`} style={{
                      background: bg.hex, color: fg.hex, height: 'clamp(56px, 6.4cqi, 84px)', gap: 4, borderRadius: `calc(${w('radius')} / 2)`,
                      display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '8px 10px',
                      boxShadow: `inset 0 0 0 1px ${v('rule')}`, opacity: same ? 0.35 : 1,
                    }}>
                      {!same && <>
                        <span style={{ ...wHead('heading'), fontSize: 'clamp(16px, 2cqi, 26px)', lineHeight: 1, opacity: g ? 1 : 0.4 }}>Aa</span>
                        <span style={{ ...wLabel, fontSize: 10, opacity: g ? 1 : 0.55 }}>{g || 'No'} · {r.toFixed(1)}</span>
                      </>}
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        {key}
      </Frame>
    );
  }

  // --- Grid and spacing -------------------------------------------------------

  /** One step of the spacing scale: a bar as long as the step, and its size in pixels, measured. */
  function Step({ name }: { name: string }) {
    const bar = useRef<HTMLSpanElement>(null);
    const [px, setPx] = useState<number | null>(null);
    useLayoutEffect(() => { if (bar.current) setPx(Math.round(bar.current.getBoundingClientRect().width / 4)); }, []);
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--bb-space-s)', borderTop: rule, padding: 'var(--bb-space-xs) 0' }}>
        <span style={{ ...wLabel, width: '3em', color: v('muted') }}>{name}</span>
        <span ref={bar} style={{ height: 12, width: `calc(var(--bb-space-${name}) * 4)`, maxWidth: '60%', background: v('primary'), borderRadius: 2 }} />
        <span style={{ ...wText('small'), color: v('muted') }}>{px != null ? `${px} px` : ''}</span>
      </div>
    );
  }

  /** A page drawn on the 12 columns: blocks placed by start and span. */
  function GridPage({ blocks, logo, cols = true, ratio = '16 / 10' }: { blocks: { start: number; span: number; rows: string; kind: 'head' | 'image' | 'text' | 'logo' }[]; logo: Logo; cols?: boolean; ratio?: string }) {
    const c = { primary: v('primary'), tint: `color-mix(in srgb, ${v('primary')} 14%, transparent)`, line: `color-mix(in srgb, ${v('dark')} 22%, transparent)` };
    return (
      <div style={{ position: 'relative', aspectRatio: ratio, background: v('light'), borderRadius: w('radius'), boxShadow: `inset 0 0 0 1px ${v('rule')}`, padding: '5%', overflow: 'hidden' }}>
        {cols && (
          <div aria-hidden style={{ position: 'absolute', inset: '5%', display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '1.6%' }}>
            {Array.from({ length: 12 }, (_, i) => <span key={i} style={{ background: c.tint }} />)}
          </div>
        )}
        <div style={{ position: 'relative', height: '100%', display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gridTemplateRows: 'repeat(6, 1fr)', gap: '1.6%' }}>
          {blocks.map((b, i) => (
            <span key={i} style={{ gridColumn: `${b.start} / span ${b.span}`, gridRow: b.rows, minWidth: 0, minHeight: 0, display: 'flex', flexDirection: 'column', justifyContent: b.kind === 'head' ? 'flex-end' : 'flex-start',
              background: b.kind === 'image' ? v('secondary') : 'transparent', borderRadius: b.kind === 'image' ? `calc(${w('radius')} / 2)` : 0 }}>
              {b.kind === 'head' && <Lines n={2} colour={v('dark')} widths={[100, 64]} height="0.9em" gap="0.45em" />}
              {b.kind === 'text' && <Lines n={5} colour={c.line} />}
              {b.kind === 'logo' && <span style={{ width: '100%', height: '100%', maxHeight: 40 }}><FitLogo logo={logo} /></span>}
            </span>
          ))}
        </div>
      </div>
    );
  }

  function Grid(props: WebSectionProps) {
    const { client, section } = props;
    const steps = ['xs', 's', 'm', 'l', 'xl'];
    const layouts = [
      { name: 'Half and half', blocks: [{ start: 1, span: 2, rows: '1 / 2', kind: 'logo' as const }, { start: 1, span: 6, rows: '3 / 5', kind: 'head' as const }, { start: 1, span: 5, rows: '5 / 7', kind: 'text' as const }, { start: 7, span: 6, rows: '1 / 7', kind: 'image' as const }] },
      { name: 'Wide image', blocks: [{ start: 1, span: 12, rows: '1 / 4', kind: 'image' as const }, { start: 1, span: 5, rows: '4 / 6', kind: 'head' as const }, { start: 7, span: 6, rows: '5 / 7', kind: 'text' as const }] },
      { name: 'Three up', blocks: [{ start: 1, span: 7, rows: '1 / 3', kind: 'head' as const }, { start: 1, span: 4, rows: '3 / 6', kind: 'image' as const }, { start: 5, span: 4, rows: '3 / 6', kind: 'image' as const }, { start: 9, span: 4, rows: '3 / 6', kind: 'image' as const }] },
    ];
    if (section.layout === 'layouts') {
      return (
        <Frame {...props} intro={`Three ways to lay out a ${client.name} page on the 12 columns. Start from one of these, and line everything up on the columns.`}>
          <div className="wb-tiles" style={{ '--cols': 3, rowGap: 'clamp(24px, 3cqi, 40px)' } as CSSProperties}>
            {layouts.map((l) => (
              <figure key={l.name} style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-xs)' }}>
                <GridPage blocks={l.blocks} logo={client.logo} ratio="4 / 5" />
                <figcaption style={{ ...wText('small'), color: v('muted') }}>{l.name}</figcaption>
              </figure>
            ))}
          </div>
        </Frame>
      );
    }
    return (
      <Frame {...props} intro={`Every ${client.name} layout sits on 12 columns, with space taken from one short scale. Things that line up look like they belong together.`}>
        <div className="wb-grid" style={{ rowGap: 'clamp(28px, 4cqi, 48px)' }}>
          <div {...cell(8)}><GridPage blocks={layouts[0].blocks} logo={client.logo} /></div>
          <div {...cell(4, 9, { display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-m)' })}>
            <Note label="Columns">Twelve equal columns with a gutter between them. Text runs across six to eight; pictures take any whole number.</Note>
            <Note label="Margins">Keep a clear margin round the page, at least as wide as one column.</Note>
          </div>
          <div {...cell(12)}>
            <span style={{ ...wLabel, color: v('muted'), display: 'block', marginBottom: 'var(--bb-space-xs)' }}>Spacing</span>
            {steps.map((s) => <Step key={s} name={s} />)}
            <p style={{ ...wText('small'), color: v('muted'), margin: 'var(--bb-space-s) 0 0' }}>Bars drawn at four times their size. Use only these steps for space between things.</p>
          </div>
        </div>
      </Frame>
    );
  }

  // --- Icons ------------------------------------------------------------------

  const ICONS: [LucideIcon, string][] = [
    [Home, 'Home'], [Search, 'Search'], [ShoppingBag, 'Bag'], [Heart, 'Like'], [User, 'Account'], [Mail, 'Email'], [Phone, 'Call'],
    [MapPin, 'Place'], [Calendar, 'Date'], [Camera, 'Photo'], [Star, 'Rating'], [Bell, 'Alerts'], [MessageCircle, 'Chat'], [Settings, 'Settings'],
  ];

  function Iconography(props: WebSectionProps) {
    const { client, section } = props;
    const stroke = 1.75;
    const rules = (
      <div className="wb-tiles" style={{ '--cols': 3, marginTop: 'clamp(28px, 4cqi, 48px)' } as CSSProperties}>
        <Note label="Line">Outline icons, drawn on a 24 px square with a {stroke} px line and round ends. Never filled, never mixed with another set.</Note>
        <Note label="Colour">Dark on light, light on the main colour. One colour at a time, so icons never compete with words.</Note>
        <Note label="Size">16, 20, 24 or 32 px, beside text of a matching size. Keep the same line weight at every size.</Note>
      </div>
    );
    if (section.layout === 'colour') {
      return (
        <Frame {...props} intro={`The icons ${client.name} uses: simple, open line drawings that sit beside words without shouting.`}>
          <div style={{ background: v('primary'), color: v('on-primary'), borderRadius: w('radius'), padding: 'clamp(28px, 5cqi, 64px)', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(72px, 1fr))', gap: 'clamp(20px, 3cqi, 40px)' }}>
            {ICONS.map(([Icon, name]) => (
              <span key={name} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                <Icon size={40} strokeWidth={stroke} aria-hidden />
                <span style={{ ...wText('small'), opacity: 0.8 }}>{name}</span>
              </span>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 'clamp(20px, 4cqi, 48px)', marginTop: 'clamp(24px, 3cqi, 40px)', flexWrap: 'wrap' }}>
            {[16, 20, 24, 32, 48].map((s) => (
              <span key={s} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, color: v('dark') }}>
                <Heart size={s} strokeWidth={stroke * (24 / s) > 2.5 ? 2.5 : stroke * (24 / s)} aria-hidden />
                <span style={{ ...wLabel, color: v('muted') }}>{s}</span>
              </span>
            ))}
          </div>
          {rules}
        </Frame>
      );
    }
    return (
      <Frame {...props} intro={`The icons ${client.name} uses: simple, open line drawings that sit beside words without shouting.`}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 'clamp(5px, 1cqi, 12px)' }}>
          {ICONS.map(([Icon, name], i) => {
            const on = i === 0;
            return (
              <span key={name} title={name} style={{ aspectRatio: '1', borderRadius: `calc(${w('radius')} / 2)`, display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: on ? v('primary') : 'transparent', color: on ? v('on-primary') : v('dark'), boxShadow: on ? 'none' : `inset 0 0 0 1px ${v('rule')}` }}>
                <Icon size={28} strokeWidth={stroke} aria-label={name} style={{ width: '38%', height: '38%' }} />
              </span>
            );
          })}
        </div>
        {rules}
      </Frame>
    );
  }

  // --- Graphic elements -------------------------------------------------------

  function Pattern(props: WebSectionProps) {
    const { client, section } = props;
    const url = svgDataUrl(client.logo.svg);
    const mask = (size: string, extra?: CSSProperties): CSSProperties => ({
      WebkitMaskImage: `url("${url}")`, maskImage: `url("${url}")`,
      WebkitMaskSize: size, maskSize: size, WebkitMaskRepeat: 'repeat', maskRepeat: 'repeat',
      WebkitMaskPosition: 'center', maskPosition: 'center', ...extra,
    });
    const panel = (children: ReactNode, bg: string, style?: CSSProperties) => (
      <div style={{ position: 'relative', overflow: 'hidden', background: bg, borderRadius: w('radius'), aspectRatio: '16 / 7', ...style }}>{children}</div>
    );
    const tile = panel(<div aria-hidden style={{ position: 'absolute', inset: '-10%', background: v('on-primary'), opacity: 0.16, transform: 'rotate(-12deg)', ...mask('clamp(56px, 9cqi, 120px) auto', { WebkitMaskRepeat: 'space', maskRepeat: 'space' }) }} />, v('primary'));
    const crop = panel(<div aria-hidden style={{ position: 'absolute', right: '-18%', top: '-30%', width: '90%', height: '170%', opacity: 0.9 }}><FitLogo logo={client.logo} colour={v('on-secondary')} /></div>, v('secondary'));
    const shares = [v('primary'), v('secondary'), v('accent'), v('dark'), v('light')];
    const bands = panel(<div aria-hidden style={{ position: 'absolute', inset: '-40%', transform: 'rotate(-24deg)', display: 'flex' }}>
      {Array.from({ length: 14 }, (_, i) => <span key={i} style={{ flex: i % 5 === 0 ? 3 : 1, background: shares[i % shares.length] }} />)}
    </div>, v('light'), { boxShadow: `inset 0 0 0 1px ${v('rule')}` });
    const all = { tile: { art: tile, name: 'Logo pattern', note: 'The logo repeated small, faint and turned a little, on the main colour. For backgrounds, packaging and the backs of things.' },
      crop: { art: crop, name: 'Close crop', note: 'The logo so large it runs off the edge. It reads as the brand even when only part of it shows.' },
      bands: { art: bands, name: 'Colour bands', note: 'The palette as bold bands at an angle, the main colour widest. For covers, banners and dividers.' } };
    const first = (section.layout as keyof typeof all) in all ? (section.layout as keyof typeof all) : 'tile';
    const rest = (Object.keys(all) as (keyof typeof all)[]).filter((k) => k !== first);
    return (
      <Frame {...props} intro={`Shapes made from the ${client.name} logo and colours, for when a page needs more than words and a logo.`}>
        <figure style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-s)' }}>
          {all[first].art}
          <figcaption><Note label={all[first].name}>{all[first].note}</Note></figcaption>
        </figure>
        <div className="wb-tiles" style={{ '--cols': 2, marginTop: 'clamp(24px, 3cqi, 40px)' } as CSSProperties}>
          {rest.map((k) => (
            <figure key={k} style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-s)' }}>
              {all[k].art}
              <figcaption><Note label={all[k].name}>{all[k].note}</Note></figcaption>
            </figure>
          ))}
        </div>
      </Frame>
    );
  }

  // --- Stationery -------------------------------------------------------------

  function Stationery(props: WebSectionProps) {
    const { client, section } = props;
    const c = bookColours(client);
    const onDark = client.logo.tone === 'light';
    const address = <Editable section={section} field="address" fallback={`12 Market Street, Lagos · hello@${webName(client.name)}`} />;
    const letter = (
      <div style={{ aspectRatio: '210 / 297', background: '#ffffff', color: c.dark, borderRadius: 4, boxShadow: '0 1px 2px rgba(0,0,0,0.08), 0 12px 32px rgba(0,0,0,0.10)', display: 'flex', flexDirection: 'column', overflow: 'hidden', containerType: 'inline-size' }}>
        <div style={{ padding: '9% 9% 0', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <span style={{ width: '30%', height: '7cqi', background: onDark ? c.dark : 'transparent', padding: onDark ? '1.5cqi' : 0, borderRadius: 2 }}><FitLogo logo={client.logo} style={{ objectPosition: 'left center' }} /></span>
          <span style={{ fontSize: '2.2cqi', textAlign: 'right', lineHeight: 1.5, color: c.muted, fontFamily: v('body') }}>{client.name}<br />{webName(client.name)}</span>
        </div>
        <div style={{ padding: '12% 9% 0', flex: 1, display: 'flex', flexDirection: 'column', gap: '6cqi' }}>
          <Lines n={3} colour={`color-mix(in srgb, ${c.dark} 30%, transparent)`} widths={[34, 28, 22]} gap="1.6cqi" height="1.3cqi" />
          <span style={{ fontFamily: v('head'), fontWeight: v('head-weight') as unknown as number, fontSize: '4.4cqi', lineHeight: 1.15 }}>Dear Ada,</span>
          <Lines n={9} colour={`color-mix(in srgb, ${c.dark} 18%, transparent)`} gap="2cqi" height="1.1cqi" />
        </div>
        <div style={{ background: c.primary, color: c.onPrimary, padding: '3.2cqi 9%', fontSize: '2cqi', fontFamily: v('body') }}>{address}</div>
      </div>
    );
    const envelope = (
      <div style={{ aspectRatio: '220 / 110', background: '#ffffff', borderRadius: 4, boxShadow: '0 1px 2px rgba(0,0,0,0.08), 0 12px 32px rgba(0,0,0,0.10)', position: 'relative', overflow: 'hidden', containerType: 'inline-size' }}>
        <span style={{ position: 'absolute', left: '6%', top: '12%', width: '18%', height: '8cqi', background: onDark ? c.dark : 'transparent', padding: onDark ? '2cqi' : 0, borderRadius: 2 }}><FitLogo logo={client.logo} style={{ objectPosition: 'left center' }} /></span>
        <span style={{ position: 'absolute', left: '46%', top: '52%', width: '38%' }}><Lines n={3} colour={`color-mix(in srgb, ${c.dark} 28%, transparent)`} widths={[80, 100, 60]} gap="2.4cqi" height="1.6cqi" /></span>
        <span style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '6%', background: c.primary }} />
      </div>
    );
    const slip = (
      <div style={{ aspectRatio: '210 / 99', background: c.primary, color: c.onPrimary, borderRadius: 4, boxShadow: '0 12px 32px rgba(0,0,0,0.10)', padding: '6%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', containerType: 'inline-size' }}>
        <span style={{ width: '26%', height: '9cqi' }}><FitLogo logo={client.logo} colour={c.onPrimary} style={{ WebkitMaskPosition: 'left center', maskPosition: 'left center' }} /></span>
        <span style={{ fontFamily: v('head'), fontWeight: v('head-weight') as unknown as number, fontSize: '5cqi' }}>With compliments</span>
      </div>
    );
    const surface: CSSProperties = { background: `color-mix(in srgb, ${c.dark} 6%, ${c.light})`, borderRadius: w('radius'), padding: 'clamp(24px, 5cqi, 72px)' };
    if (section.layout === 'letter') {
      return (
        <Frame {...props} intro={`The ${client.name} letterhead, with its envelope and compliments slip. Print on plain white, uncoated paper.`}>
          <div className="wb-grid" style={{ ...surface, alignItems: 'center', rowGap: 'clamp(24px, 4cqi, 48px)' }}>
            <div {...cell(6, 2)}>{letter}</div>
            <div {...cell(4, 8, { display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-m)' })}>
              <Note label="Letterhead · A4">The logo top left, the name and website top right, the address on a band of the main colour.</Note>
              <Note label="Type">Headings in {props.pairing.heading.name}, letters in {props.pairing.body.name} at 10 to 11 pt.</Note>
              <Note label="Address"><span>Click the address on the page to change it.</span></Note>
            </div>
          </div>
        </Frame>
      );
    }
    return (
      <Frame {...props} intro={`The ${client.name} letterhead, with its envelope and compliments slip. Print on plain white, uncoated paper.`}>
        <div className="wb-grid" style={{ ...surface, alignItems: 'start', rowGap: 'clamp(24px, 4cqi, 48px)' }}>
          <div {...cell(5)}>{letter}</div>
          <div {...cell(7, 6, { display: 'flex', flexDirection: 'column', gap: 'clamp(24px, 4cqi, 48px)' })}>
            {envelope}
            <div style={{ width: '72%' }}>{slip}</div>
          </div>
        </div>
        <div className="wb-tiles" style={{ '--cols': 3, marginTop: 'clamp(24px, 3cqi, 40px)' } as CSSProperties}>
          <Note label="Letterhead · A4">The logo top left, the address on a band of the main colour.</Note>
          <Note label="Envelope · DL">The logo top left, a thin band of the main colour along the bottom.</Note>
          <Note label="Compliments slip · ⅓ A4">On the main colour, for notes sent with things.</Note>
        </div>
      </Frame>
    );
  }

  // --- Digital ----------------------------------------------------------------

  function Digital(props: WebSectionProps) {
    const { client, section } = props;
    const c = bookColours(client);
    const onDark = client.logo.tone === 'light';
    const head: CSSProperties = { fontFamily: v('head'), fontWeight: v('head-weight') as unknown as number, margin: 0 };
    const headline = <Editable section={section} field="headline" fallback={`Good things, made well, by ${client.name}.`} />;
    const site = (
      <div style={{ borderRadius: w('radius'), overflow: 'hidden', boxShadow: `0 0 0 1px ${v('rule')}, 0 18px 40px rgba(0,0,0,0.10)`, background: c.light, containerType: 'inline-size' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '1.4cqi 2cqi', background: `color-mix(in srgb, ${c.dark} 7%, ${c.light})` }} aria-hidden>
          {[0, 1, 2].map((i) => <span key={i} style={{ width: 9, height: 9, borderRadius: 9, background: `color-mix(in srgb, ${c.dark} 22%, transparent)` }} />)}
          <span style={{ marginLeft: '2cqi', flex: 1, maxWidth: '40%', height: '2.2cqi', minHeight: 14, borderRadius: 99, background: c.light, fontSize: '1.3cqi', display: 'flex', alignItems: 'center', paddingLeft: '1.4cqi', color: c.muted }}>{webName(client.name)}</span>
        </div>
        <div style={{ background: onDark ? c.dark : c.light, color: onDark ? c.light : c.dark, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '2.4cqi 4cqi' }}>
          <span style={{ width: '14cqi', height: '4cqi' }}><FitLogo logo={client.logo} style={{ objectPosition: 'left center' }} /></span>
          <span style={{ display: 'flex', gap: '3cqi', fontSize: '1.5cqi', fontFamily: v('body') }}>
            <span>Shop</span><span>About</span><span>Journal</span><span>Contact</span>
          </span>
        </div>
        <div style={{ background: c.primary, color: c.onPrimary, padding: '5cqi 4cqi', display: 'grid', gridTemplateColumns: '7fr 5fr', gap: '4cqi', alignItems: 'end' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2.6cqi' }}>
            <p style={{ ...head, fontSize: '5.4cqi', lineHeight: 1.04 }}>{headline}</p>
            <span style={{ alignSelf: 'flex-start', background: c.onPrimary, color: c.primary, borderRadius: 999, padding: '1.2cqi 2.6cqi', fontSize: '1.5cqi', fontFamily: v('body'), fontWeight: v('body-strong') as unknown as number }}>Shop now</span>
          </div>
          <span style={{ aspectRatio: '4 / 3', borderRadius: `calc(${w('radius')} / 2)`, background: c.secondary }} />
        </div>
      </div>
    );
    const signature = (
      <div style={{ borderRadius: w('radius'), background: '#ffffff', color: c.dark, boxShadow: `0 0 0 1px ${v('rule')}`, padding: 'clamp(18px, 2.6cqi, 28px)', display: 'flex', flexDirection: 'column', gap: 12, fontFamily: v('body') }}>
        <span style={{ ...wLabel, color: v('muted') }}>Email signature</span>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center', borderTop: `2px solid ${c.primary}`, paddingTop: 12 }}>
          <span style={{ width: 52, height: 52, flex: 'none', borderRadius: 8, background: onDark ? c.dark : `color-mix(in srgb, ${c.primary} 10%, white)`, padding: 8 }}><FitLogo logo={client.logo} /></span>
          <span style={{ display: 'flex', flexDirection: 'column', fontSize: 13, lineHeight: 1.45, minWidth: 0 }}>
            <strong style={{ fontFamily: v('head'), fontWeight: v('head-weight') as unknown as number, fontSize: 15 }}>Name Surname</strong>
            <span style={{ color: c.muted }}>Role · {client.name}</span>
            <span style={{ color: c.primaryInk }}>{webName(client.name)}</span>
          </span>
        </div>
      </div>
    );
    const avatar = (
      <div style={{ borderRadius: w('radius'), boxShadow: `0 0 0 1px ${v('rule')}`, padding: 'clamp(18px, 2.6cqi, 28px)', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <span style={{ ...wLabel, color: v('muted') }}>Profile picture</span>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          {[72, 48, 32].map((s) => (
            <span key={s} style={{ width: s, height: s, borderRadius: s, background: onDark ? c.dark : c.primary, padding: s * 0.2, flex: 'none' }}>
              <FitLogo logo={client.logo} colour={onDark ? undefined : c.onPrimary} />
            </span>
          ))}
        </div>
        <span style={{ ...wText('small'), color: v('muted') }}>The logo in a circle of the main colour, for every social account.</span>
      </div>
    );
    if (section.layout === 'side') {
      return (
        <Frame {...props} intro={`${client.name} on screen: the website, the email signature and the picture on every account.`}>
          <div className="wb-grid" style={{ rowGap: 'clamp(24px, 3cqi, 40px)' }}>
            <div {...cell(8)}>{site}</div>
            <div {...cell(4, 9, { display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-m)' })}>{signature}{avatar}</div>
          </div>
        </Frame>
      );
    }
    return (
      <Frame {...props} intro={`${client.name} on screen: the website, the email signature and the picture on every account.`}>
        {site}
        <div className="wb-tiles" style={{ '--cols': 2, marginTop: 'clamp(24px, 3cqi, 40px)' } as CSSProperties}>{signature}{avatar}</div>
      </Frame>
    );
  }

  return { accessibility: Accessibility, grid: Grid, iconography: Iconography, pattern: Pattern, stationery: Stationery, digital: Digital };
}
