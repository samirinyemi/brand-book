import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  Bell, Calendar, Camera, Heart, Home, Mail, MapPin, MessageCircle, Phone, Search, Settings, ShoppingBag, Star, User,
  type LucideIcon,
} from 'lucide-react';
import { contrast, textOn } from '../lib/colour';
import { readItems } from '../lib/media';
import type { SectionType } from '../lib/sections';
import { svgDataUrl } from '../lib/svg';
import type { WebSection, WebSectionProps, WebTokens } from '../templates/types';
import { bookColours } from './book';
import { Editable, FitLogo } from './web';
import { MediaGrid, MediaView } from './media';
import { patternSettings } from './section-controls';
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
  function Grid(props: WebSectionProps) {
    const { client, section } = props;
    const t = section.text ?? {};
    // The designer can change these with Adjust; they are what the drawing and the notes say.
    const cols = [4, 6, 8, 12].includes(Number(t['grid:cols'])) ? Number(t['grid:cols']) : 12;
    const margin = Math.min(12, Math.max(2, Number(t['grid:margin']) || 6));
    const gutter = Math.min(4, Math.max(0.5, Number(t['grid:gutter']) || 1.6));
    const rows = section.layout === 'modular' ? 6 : 0;
    const tint = `color-mix(in srgb, ${v('primary')} 16%, transparent)`;
    const line = `color-mix(in srgb, ${v('primary-ink')} 70%, transparent)`;
    const label: CSSProperties = { ...wLabel, color: v('primary-ink'), fontSize: 'clamp(9px, 1cqi, 12px)' };
    const px = (share: number) => Math.round((1440 * share) / 100);
    const grid = (
      <div style={{ position: 'relative', aspectRatio: '16 / 9', background: v('light'), borderRadius: w('radius'), boxShadow: `inset 0 0 0 1px ${v('rule')}`, overflow: 'hidden', containerType: 'inline-size' }}>
        {/* The columns (and rows), inside the margins. */}
        <div aria-hidden style={{ position: 'absolute', inset: `${margin * 1.6}cqi ${margin}cqi`, display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: rows ? `repeat(${rows}, 1fr)` : '1fr', gap: `${gutter}cqi` }}>
          {Array.from({ length: cols * (rows || 1) }, (_, i) => (
            <span key={i} style={{ background: tint, position: 'relative' }}>
              {i < cols && <span style={{ ...label, position: 'absolute', top: '-2.4cqi', left: 0, right: 0, textAlign: 'center' }}>{i + 1}</span>}
            </span>
          ))}
        </div>
        {/* The margin and gutter, marked. */}
        <span aria-hidden style={{ position: 'absolute', left: 0, width: `${margin}cqi`, bottom: '3.2cqi', borderTop: `1px solid ${line}` }} />
        <span aria-hidden style={{ ...label, position: 'absolute', left: 0, width: `${margin}cqi`, bottom: '0.8cqi', textAlign: 'center' }}>Margin</span>
      </div>
    );
    const notes = (
      <div className="wb-tiles" style={{ '--cols': 3, marginTop: 'clamp(24px, 3cqi, 40px)' } as CSSProperties}>
        <Note label={`${cols} columns`}>Equal columns. Text runs across about half of them; pictures take any whole number.</Note>
        <Note label={`Gutter · ${px(gutter)} px`}>The gap between columns, at a 1440 px wide page. Nothing sits in it.</Note>
        <Note label={`Margin · ${px(margin)} px`}>The clear space down each side of the page, at 1440 px wide. Nothing touches the edge.</Note>
      </div>
    );
    return (
      <Frame {...props} intro={`Every ${client.name} layout sits on ${cols} columns. Things that line up with them look like they belong together.`}>
        {grid}
        {notes}
        {section.layout === 'spacing' && (
          <div style={{ marginTop: 'clamp(28px, 4cqi, 48px)' }}>
            <span style={{ ...wLabel, color: v('muted'), display: 'block', marginBottom: 'var(--bb-space-xs)' }}>Spacing</span>
            {['xs', 's', 'm', 'l', 'xl'].map((step) => <Step key={step} name={step} />)}
            <p style={{ ...wText('small'), color: v('muted'), margin: 'var(--bb-space-s) 0 0' }}>Bars drawn at four times their size. Use only these steps for space between things.</p>
          </div>
        )}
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
    // The designer's settings from Adjust, or the starting ones.
    const p = patternSettings(section.text, client);
    const repeat = p.gap === 'tight' ? 'repeat' : p.gap === 'loose' ? 'space' : 'round';
    const spread = p.gap === 'loose' ? 1.6 : 1;
    const tile = panel(<div aria-hidden style={{ position: 'absolute', inset: '-30%', background: p.tileInk, opacity: p.strength / 100, transform: `rotate(${p.angle}deg)`, ...mask(`${p.size * spread}cqi auto`, { WebkitMaskRepeat: repeat, maskRepeat: repeat, WebkitMaskSize: `${p.size}cqi auto`, maskSize: `${p.size}cqi auto` }), ...(p.gap === 'loose' ? { WebkitMaskSize: `${p.size}cqi ${p.size}cqi`, maskSize: `${p.size}cqi ${p.size}cqi`, padding: 0 } : {}) }} />, p.tileBg);
    const cropInk = textOn(p.cropBg, client.light, client.dark);
    const crop = panel(<div aria-hidden style={{ position: 'absolute', right: `${-18 * (p.cropScale / 170)}%`, top: `${-30 * (p.cropScale / 170)}%`, width: `${90 * (p.cropScale / 170)}%`, height: `${170 * (p.cropScale / 170)}%`, opacity: 0.9 }}><FitLogo logo={client.logo} colour={cropInk} /></div>, p.cropBg);
    const shares = [v('primary'), v('secondary'), v('accent'), v('dark'), v('light')];
    const bands = panel(<div aria-hidden style={{ position: 'absolute', inset: '-60%', transform: `rotate(${p.bandsAngle}deg)`, display: 'flex' }}>
      {Array.from({ length: p.bandsCount }, (_, i) => <span key={i} style={{ flex: i % 5 === 0 ? 3 : 1, background: shares[i % shares.length] }} />)}
    </div>, v('light'), { boxShadow: `inset 0 0 0 1px ${v('rule')}` });
    const own = readItems(section.text?.['pattern:items']);
    const all = { tile: { art: tile, name: 'Logo pattern', note: 'The logo repeated small, faint and turned a little, on the main colour. For backgrounds, packaging and the backs of things.' },
      crop: { art: crop, name: 'Close crop', note: 'The logo so large it runs off the edge. It reads as the brand even when only part of it shows.' },
      bands: { art: bands, name: 'Colour bands', note: 'The palette as bold bands at an angle, the main colour widest. For covers, banners and dividers.' } };
    const c = bookColours(client);
    // The logo pattern on any colour, at any size.
    const pat = (bg: string, ink: string, o: { size?: number; style?: CSSProperties; children?: ReactNode } = {}) => {
      const size = o.size ?? p.size;
      return panel(<>
        <div aria-hidden style={{ position: 'absolute', inset: '-30%', background: ink, opacity: p.strength / 100, transform: `rotate(${p.angle}deg)`, ...mask(`${size}cqi auto`, { WebkitMaskRepeat: repeat, maskRepeat: repeat }), ...(p.gap === 'loose' ? { WebkitMaskSize: `${size}cqi ${size}cqi`, maskSize: `${size}cqi ${size}cqi` } : {}) }} />
        {o.children}
      </>, bg, o.style);
    };
    const inkOn = (bg: string) => textOn(bg, client.light, client.dark);
    const figure = (key: string, art: ReactNode, name: string, note?: string) => (
      <figure key={key} style={{ margin: 0, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-xs)' }}>
        {art}
        <figcaption>{note ? <Note label={name}>{note}</Note> : <span style={{ ...wText('small'), color: v('muted') }}>{name}</span>}</figcaption>
      </figure>
    );
    const intro = `Shapes made from the ${client.name} logo and colours, for when a page needs more than words and a logo.`;
    const ownGrid = own.length > 0 && (
      <div style={{ marginTop: 'clamp(28px, 4cqi, 48px)' }}>
        <span style={{ ...wLabel, color: v('muted'), display: 'block', marginBottom: 'var(--bb-space-s)' }}>More patterns</span>
        <MediaGrid items={own} layout="grid" empty={null} />
      </div>
    );

    if (section.layout === 'swatches') {
      const sq: CSSProperties = { aspectRatio: '1' };
      return (
        <Frame {...props} intro={intro}>
          <div className="wb-tiles" style={{ '--cols': 3, rowGap: 'clamp(20px, 3cqi, 32px)' } as CSSProperties}>
            {figure('p1', pat(p.tileBg, p.tileInk, { style: sq }), 'On the main colour')}
            {figure('p2', pat(c.dark, c.light, { style: sq }), 'On Dark')}
            {figure('p3', pat(c.light, c.primary, { style: { ...sq, boxShadow: `inset 0 0 0 1px ${v('rule')}` } }), 'On Light')}
            {figure('p4', pat(c.secondary, inkOn(c.secondary), { style: sq }), `On ${client.colours[1]?.name ?? 'the second colour'}`)}
            {figure('p5', panel(crop.props.children, p.cropBg, { aspectRatio: '1' }), 'Close crop')}
            {figure('p6', panel(bands.props.children, v('light'), { aspectRatio: '1', boxShadow: `inset 0 0 0 1px ${v('rule')}` }), 'Colour bands')}
          </div>
          {ownGrid}
        </Frame>
      );
    }

    if (section.layout === 'scales') {
      const sizes: [number, string, string][] = [[p.size * 0.55, 'Small', 'Packaging, wrapping and the backs of cards.'], [p.size, 'Medium', 'Banners, covers and web backgrounds.'], [p.size * 2, 'Large', 'Signs, walls and anything seen from afar.']];
      return (
        <Frame {...props} intro={`The same pattern at three sizes. Pick the size by how far away people will be.`}>
          <div className="wb-tiles" style={{ '--cols': 3, rowGap: 'clamp(20px, 3cqi, 32px)' } as CSSProperties}>
            {sizes.map(([size, name, note]) => figure(name, pat(p.tileBg, p.tileInk, { size, style: { aspectRatio: '3 / 4' } }), name, note))}
          </div>
          {ownGrid}
        </Frame>
      );
    }

    if (section.layout === 'divider') {
      const textBlock = (field: string, head: string, body: string) => (
        <div className="wb-grid" style={{ padding: 'clamp(24px, 4cqi, 48px) 0', rowGap: 'var(--bb-space-s)' }}>
          <div {...cell(5, 1)}><Editable as="h3" section={section} field={field} fallback={head} style={{ ...wHead('heading'), fontSize: `calc(${w('heading-size')} * 1.4)` }} /></div>
          <div {...cell(6, 7)}><Editable as="p" section={section} field={`${field}b`} fallback={body} multiline style={{ margin: 0, color: v('muted') }} /></div>
        </div>
      );
      return (
        <Frame {...props} intro={`The pattern as a pause between parts of a page, and as a strip along an edge.`}>
          {textBlock('div1', 'What we do', 'A short paragraph about the brand. The band below marks the end of one part and the start of the next.')}
          {pat(p.tileBg, p.tileInk, { style: { aspectRatio: 'auto', height: 'clamp(64px, 9cqi, 120px)' } })}
          {textBlock('div2', 'How we work', 'Use a divider between big changes of subject, never between every paragraph. Once or twice a page is plenty.')}
          <span style={{ ...wLabel, color: v('muted'), display: 'block', margin: 'clamp(24px, 4cqi, 48px) 0 var(--bb-space-s)' }}>Edge strips</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(10px, 1.6cqi, 18px)' }}>
            {pat(c.dark, c.light, { style: { aspectRatio: 'auto', height: 'clamp(28px, 4cqi, 48px)' } })}
            <div aria-hidden style={{ display: 'flex', height: 'clamp(28px, 4cqi, 48px)', borderRadius: w('radius'), overflow: 'hidden' }}>{Array.from({ length: p.bandsCount }, (_, i) => <span key={i} style={{ flex: i % 5 === 0 ? 3 : 1, background: shares[i % shares.length], transform: `skewX(${p.bandsAngle}deg)`, margin: '0 -2px' }} />)}</div>
            <div style={{ display: 'flex', height: 'clamp(12px, 1.6cqi, 18px)', borderRadius: w('radius'), overflow: 'hidden' }}>{client.colours.map((k, i) => <span key={k.id} style={{ flex: i === 0 ? 4 : 1, background: k.hex }} />)}</div>
          </div>
          {ownGrid}
        </Frame>
      );
    }

    if (section.layout === 'inuse') {
      const holder = (children: ReactNode, ratio: string) => (
        <div style={{ aspectRatio: '1', background: `color-mix(in srgb, ${v('dark')} 5%, ${v('light')})`, borderRadius: w('radius'), display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', containerType: 'size' }}>
          <div style={{ width: `min(70cqw, calc(70cqh * (${ratio})))`, boxShadow: '0 14px 30px rgba(0,0,0,0.14)', borderRadius: 6, overflow: 'hidden' }}>{children}</div>
        </div>
      );
      const logoBox = (bg: string, wPct: string) => <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div style={{ width: wPct, height: '30%', background: bg, borderRadius: 4, padding: '4%' }}><FitLogo logo={client.logo} colour={inkOn(bg)} /></div></div>;
      return (
        <Frame {...props} intro={`The pattern at work: behind a phone screen, round a box, across a banner and on the back of a card.`}>
          <div className="wb-tiles" style={{ '--cols': 4, rowGap: 'clamp(20px, 3cqi, 32px)' } as CSSProperties}>
            {figure('phone', holder(pat(c.dark, c.light, { style: { aspectRatio: '9 / 19', borderRadius: 0 } }), '9 / 19'), 'Phone wallpaper')}
            {figure('box', holder(pat(p.tileBg, p.tileInk, { style: { aspectRatio: '1', borderRadius: 0 }, children: logoBox(c.light, '46%') }), '1'), 'Box')}
            {figure('banner', holder(pat(c.secondary, inkOn(c.secondary), { style: { aspectRatio: '3 / 1', borderRadius: 0 }, children: logoBox(c.light, '30%') }), '3 / 1'), 'Web banner')}
            {figure('card', holder(pat(p.tileBg, p.tileInk, { style: { aspectRatio: '85 / 55', borderRadius: 0 } }), '85 / 55'), 'Card back')}
          </div>
          {ownGrid}
        </Frame>
      );
    }

    if (section.layout === 'full') {
      return (
        <Frame {...props} intro={intro}>
          {pat(p.tileBg, p.tileInk, { style: { aspectRatio: '16 / 9' }, children: (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ background: c.light, color: c.dark, borderRadius: w('radius'), padding: 'clamp(18px, 4cqi, 56px) clamp(24px, 6cqi, 88px)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--bb-space-s)', maxWidth: '70%' }}>
                <div style={{ width: 'clamp(80px, 14cqi, 200px)', height: 'clamp(40px, 6cqi, 90px)' }}><FitLogo logo={client.logo} /></div>
              </div>
            </div>
          ) })}
          <div className="wb-tiles" style={{ '--cols': 2, marginTop: 'clamp(20px, 3cqi, 32px)' } as CSSProperties}>
            {figure('crop', crop, all.crop.name, all.crop.note)}
            {figure('bands', bands, all.bands.name, all.bands.note)}
          </div>
          {ownGrid}
        </Frame>
      );
    }

    if (section.layout === 'yours') {
      return (
        <Frame {...props} intro={`The ${client.name} patterns: your own first, then the ones drawn from the logo and colours.`}>
          <MediaGrid items={own} layout="feature" empty={<>Patterns and textures you made for {client.name} go here. In Customise, use <strong>Your patterns</strong> in this section's bar to add them.</>} />
          <div className="wb-tiles" style={{ '--cols': 3, marginTop: 'clamp(28px, 4cqi, 48px)' } as CSSProperties}>
            {figure('tile', tile, all.tile.name)}
            {figure('crop', crop, all.crop.name)}
            {figure('bands', bands, all.bands.name)}
          </div>
        </Frame>
      );
    }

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
        {own.length > 0 && (
          <div style={{ marginTop: 'clamp(28px, 4cqi, 48px)' }}>
            <span style={{ ...wLabel, color: v('muted'), display: 'block', marginBottom: 'var(--bb-space-s)' }}>More patterns</span>
            <MediaGrid items={own} layout="grid" empty={null} />
          </div>
        )}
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
    // The designer's own screens: the first fills the browser in place of the drawn site, the rest follow it.
    const designs = readItems(section.text?.['site:items']);
    const ownSite = designs[0] && (
      <figure style={{ margin: 0 }}>
        <div style={{ borderRadius: w('radius'), overflow: 'hidden', boxShadow: `0 0 0 1px ${v('rule')}, 0 18px 40px rgba(0,0,0,0.10)`, background: c.light }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 14px', background: `color-mix(in srgb, ${c.dark} 7%, ${c.light})` }} aria-hidden>
            {[0, 1, 2].map((i) => <span key={i} style={{ width: 9, height: 9, borderRadius: 9, background: `color-mix(in srgb, ${c.dark} 22%, transparent)` }} />)}
          </div>
          <div style={{ aspectRatio: String(Math.max(0.5, Math.min(3, designs[0].ratio ?? 16 / 10))) }}><MediaView item={designs[0]} style={{ objectPosition: 'top' }} /></div>
        </div>
      </figure>
    );
    const more = designs.length > 1 && (
      <div style={{ marginTop: 'clamp(24px, 3cqi, 40px)' }}>
        <span style={{ ...wLabel, color: v('muted'), display: 'block', marginBottom: 'var(--bb-space-s)' }}>More screens</span>
        <MediaGrid items={designs.slice(1)} layout="row" empty={null} />
      </div>
    );
    const shownSite = ownSite || site;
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
            <div {...cell(8)}>{shownSite}</div>
            <div {...cell(4, 9, { display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-m)' })}>{signature}{avatar}</div>
          </div>
          {more}
        </Frame>
      );
    }
    return (
      <Frame {...props} intro={`${client.name} on screen: the website, the email signature and the picture on every account.`}>
        {shownSite}
        {more}
        <div className="wb-tiles" style={{ '--cols': 2, marginTop: 'clamp(24px, 3cqi, 40px)' } as CSSProperties}>{signature}{avatar}</div>
      </Frame>
    );
  }

  return { accessibility: Accessibility, grid: Grid, iconography: Iconography, pattern: Pattern, stationery: Stationery, digital: Digital };
}
