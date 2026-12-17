import type { CSSProperties, ReactNode } from 'react';
import { contrast, hexToRgb, rgbToHex, textOn } from '../lib/colour';
import { readItems } from '../lib/media';
import type { WebSection, WebSectionProps, WebTokens } from '../templates/types';
import { MediaGrid } from './media';
import { Editable, FitLogo, useCopy } from './web';
import type { Skin } from './web-sections';

/*
 * The parts of a full brand system a logo-and-colours book still lacked
 * (from the plan's "What a full brand system still lacks"): colour for data,
 * social templates, packaging and signage, and the people and history behind
 * the brand. Drawn once here and dressed by each look's frame, rules and type.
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
const radius = 'var(--bw-radius, 0px)';

function mix(a: string, b: string, t: number): string {
  const x = hexToRgb(a), y = hexToRgb(b);
  return rgbToHex(x.map((n, i) => n + (y[i] - n) * t) as [number, number, number]);
}

/** Colours for charts, made from the brand's own: distinct, and each visible on Light. */
export function chartPalettes(client: { colours: { hex: string }[]; light: string; dark: string }) {
  const base = client.colours.map((c) => c.hex).filter((h) => contrast(h, client.light) >= 1.6);
  const seeds = base.length ? base : [client.dark];
  const cat: string[] = [];
  const far = (h: string) => cat.every((c) => { const a = hexToRgb(c), b = hexToRgb(h); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 48; });
  const tryAdd = (h: string) => { if (cat.length < 8 && far(h) && contrast(h, client.light) >= 1.6) cat.push(h); };
  seeds.forEach(tryAdd);
  for (const t of [0.4, 0.65]) seeds.forEach((s) => tryAdd(mix(s, client.dark, t)));
  for (const t of [0.35, 0.55]) seeds.forEach((s) => tryAdd(mix(s, client.light, t)));
  tryAdd(mix(client.dark, client.light, 0.45));
  const main = seeds[0];
  const sequential = [0.88, 0.72, 0.55, 0.36, 0.18].map((t) => mix(main, client.light, t)).concat([main, mix(main, client.dark, 0.3), mix(main, client.dark, 0.55)]);
  const other = seeds[1] ?? mix(client.dark, client.light, 0.25);
  const diverging = [mix(other, client.dark, 0.3), other, mix(other, client.light, 0.45), mix(other, client.light, 0.8), mix(client.dark, client.light, 0.92), mix(main, client.light, 0.8), mix(main, client.light, 0.45), main, mix(main, client.dark, 0.3)];
  return { categorical: cat, sequential, diverging };
}

function Strip({ colours, label, copy, copied, tall }: { colours: string[]; label: string; copy: (t: string, k: string) => void; copied: string | null; tall?: boolean }) {
  return (
    <div>
      <span style={{ ...wLabel, color: v('muted') }}>{label}</span>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${colours.length}, minmax(0, 1fr))`, marginTop: 'var(--bb-space-xs)', borderRadius: radius, overflow: 'hidden', boxShadow: `inset 0 0 0 1px ${v('rule')}` }}>
        {colours.map((h, i) => (
          <button key={i} onClick={() => copy(h, `${label}${i}`)} className="wb-copy" aria-label={`Copy ${h}`} style={{ background: h, color: textOn(h, '#FFFFFF', '#111111'), border: 0, minHeight: tall ? 'clamp(72px, 9cqi, 120px)' : 'clamp(48px, 6cqi, 80px)', padding: 6, display: 'flex', alignItems: 'flex-end', font: 'inherit', cursor: 'copy', minWidth: 0 }}>
            <span className="wb-wide-only" style={{ ...wText('label'), whiteSpace: 'nowrap', overflow: 'hidden' }}>{copied === `${label}${i}` ? 'Copied' : h}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Bars({ colours, ink }: { colours: string[]; ink: string }) {
  const vals = [62, 88, 45, 74, 36, 54, 80, 28].slice(0, Math.max(4, colours.length));
  const W = 320, H = 180, bw = W / vals.length;
  return (
    <svg viewBox={`0 0 ${W} ${H + 20}`} style={{ width: '100%', display: 'block' }} role="img" aria-label="Sample bar chart in the chart colours">
      {[0, 0.5, 1].map((t) => <line key={t} x1="0" x2={W} y1={H - t * H * 0.95} y2={H - t * H * 0.95} stroke={ink} strokeOpacity="0.15" />)}
      {vals.map((n, i) => <rect key={i} x={i * bw + bw * 0.18} y={H - (n / 100) * H * 0.95} width={bw * 0.64} height={(n / 100) * H * 0.95} fill={colours[i % colours.length]} rx="2" />)}
      <line x1="0" x2={W} y1={H} y2={H} stroke={ink} strokeOpacity="0.6" />
    </svg>
  );
}

function Lines({ colours, ink }: { colours: string[]; ink: string }) {
  const W = 320, H = 180;
  const series = [[30, 42, 38, 55, 61, 58, 72], [20, 26, 35, 31, 44, 50, 49], [12, 18, 15, 24, 22, 33, 40]];
  return (
    <svg viewBox={`0 0 ${W} ${H + 20}`} style={{ width: '100%', display: 'block' }} role="img" aria-label="Sample line chart in the chart colours">
      {[0, 0.5, 1].map((t) => <line key={t} x1="0" x2={W} y1={H - t * H * 0.95} y2={H - t * H * 0.95} stroke={ink} strokeOpacity="0.15" />)}
      {series.map((s, k) => (
        <polyline key={k} fill="none" stroke={colours[k % colours.length]} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round"
          points={s.map((n, i) => `${(i / (s.length - 1)) * W},${H - (n / 80) * H * 0.95}`).join(' ')} />
      ))}
      <line x1="0" x2={W} y1={H} y2={H} stroke={ink} strokeOpacity="0.6" />
    </svg>
  );
}

function Heat({ colours }: { colours: string[] }) {
  const cells = Array.from({ length: 7 * 4 }, (_, i) => colours[(i * 5 + (i % 7) * 3) % colours.length]);
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 3 }} role="img" aria-label="Sample heat map in the sequential colours">
      {cells.map((c, i) => <div key={i} style={{ aspectRatio: '1', background: c, borderRadius: 2 }} />)}
    </div>
  );
}

export function systemSections(skin: Skin): Record<'datacolour' | 'social' | 'physical' | 'contacts', WebSection> {
  const { Frame } = skin;

  function DataColour(props: WebSectionProps) {
    const { client, section } = props;
    const { categorical, sequential, diverging } = chartPalettes(client);
    const { copy, copied } = useCopy();
    const ink = client.dark;
    const palettes = (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(20px, 3cqi, 32px)' }}>
        <Strip colours={categorical} label={`Categories · ${categorical.length} colours, in this order`} copy={copy} copied={copied} tall />
        <Strip colours={sequential} label="Sequential · low to high" copy={copy} copied={copied} />
        <Strip colours={diverging} label="Diverging · below and above the middle" copy={copy} copied={copied} />
      </div>
    );
    const checks = (
      <div className="wb-tiles" style={{ '--cols': 4, rowGap: 12 } as CSSProperties}>
        {categorical.map((h, i) => {
          const r = contrast(h, client.light);
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
              <span aria-hidden style={{ width: 20, height: 20, borderRadius: '50%', background: h, flex: 'none' }} />
              <span style={{ ...wText('small'), minWidth: 0 }}>{h} <span style={{ color: v('muted') }}>· {r.toFixed(1)}:1 {r >= 3 ? 'for lines and labels' : 'for fills only'}</span></span>
            </div>
          );
        })}
      </div>
    );
    const intro = `Chart colours made only from the ${client.name} palette: distinct from each other, in a fixed order, and checked against the page. Click a colour to copy it.`;
    if (section.layout === 'palettes') {
      return <Frame {...props} intro={intro}>{palettes}<div style={{ marginTop: 'clamp(24px, 4cqi, 48px)' }}>{checks}</div></Frame>;
    }
    const card = (title: string, body: ReactNode) => (
      <figure style={{ margin: 0, minWidth: 0, padding: 'clamp(16px, 2.4cqi, 28px)', borderRadius: radius, boxShadow: `inset 0 0 0 1px ${v('rule')}`, background: v('light') }}>
        <figcaption style={{ ...wLabel, color: v('muted'), marginBottom: 'var(--bb-space-s)' }}>{title}</figcaption>
        {body}
      </figure>
    );
    return (
      <Frame {...props} intro={intro}>
        <div className="wb-tiles" style={{ '--cols': 3, rowGap: 'clamp(16px, 2.4cqi, 28px)' } as CSSProperties}>
          {card('Bars · categories', <Bars colours={categorical} ink={ink} />)}
          {card('Lines · the first three', <Lines colours={categorical} ink={ink} />)}
          {card('Heat map · sequential', <Heat colours={sequential} />)}
        </div>
        <div style={{ marginTop: 'clamp(28px, 4cqi, 56px)' }}>{palettes}</div>
        <div style={{ marginTop: 'clamp(24px, 4cqi, 48px)' }}>{checks}</div>
      </Frame>
    );
  }

  /** Ready-made social posts in the brand: the designer types the words. */
  function Social(props: WebSectionProps) {
    const { client, section } = props;
    const primary = client.colours[0]?.hex ?? client.dark;
    const second = client.colours[1]?.hex ?? client.dark;
    const on = (bg: string) => textOn(bg, client.light, client.dark);
    const logoOn = (bg: string) => (bg.toLowerCase() === client.light.toLowerCase() && client.logo.tone !== 'light' ? undefined : on(bg));
    const tile = (key: string, label: string, ratio: string, bg: string, body: ReactNode) => (
      <figure key={key} style={{ margin: 0, minWidth: 0 }}>
        <div style={{ aspectRatio: ratio, background: bg, color: on(bg), borderRadius: radius, boxShadow: `inset 0 0 0 1px ${v('rule')}`, containerType: 'inline-size', position: 'relative', overflow: 'hidden' }}>
          {/* Sized from the post itself (its own width), so the post reads the same at any size. */}
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', padding: '8cqi' }}>{body}</div>
        </div>
        <figcaption style={{ ...wLabel, color: v('muted'), marginTop: 'var(--bb-space-xs)' }}>{label}</figcaption>
      </figure>
    );
    const head = (field: string, fallback: string, size: string) => (
      <Editable as="p" section={section} field={field} fallback={fallback} multiline style={{ fontFamily: v('head'), fontWeight: v('head-weight') as unknown as number, fontSize: size, lineHeight: 1.02, letterSpacing: '-0.02em', margin: 0 }} />
    );
    const small = (field: string, fallback: string) => <Editable as="p" section={section} field={field} fallback={fallback} style={{ fontSize: '4.2cqi', margin: 0, opacity: 0.85 }} />;
    const logo = (bg: string, h = '14cqi') => <div style={{ height: h, width: '44cqi' }}><FitLogo logo={client.logo} colour={logoOn(bg)} style={{ objectPosition: 'left center' }} /></div>;
    const tiles = [
      tile('announce', 'Announcement · 1080 × 1350', '4 / 5', primary, <>
        {logo(primary)}
        <div style={{ marginTop: 'auto' }}>{head('announce', 'Something new is here.', '13cqi')}</div>
        <div style={{ marginTop: '5cqi' }}>{small('announce-sub', `Find out more at ${client.name.toLowerCase().replace(/\s+/g, '')}.com`)}</div>
      </>),
      tile('quote', 'Quote · 1080 × 1080', '1', client.light, <>
        <span aria-hidden style={{ fontFamily: v('head'), fontSize: '30cqi', lineHeight: 0.8, color: primary }}>“</span>
        {head('quote', 'They made it feel simple from the very first day.', '9cqi')}
        <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '4cqi' }}>
          {small('quote-by', 'A happy customer')}{logo(client.light, '11cqi')}
        </div>
      </>),
      tile('story', 'Story · 1080 × 1920', '9 / 16', client.dark, <>
        {logo(client.dark, '13cqi')}
        <div style={{ marginTop: 'auto' }}>{head('story', 'Swipe up to see what we made.', '14cqi')}</div>
        <div style={{ marginTop: '6cqi', alignSelf: 'flex-start', background: primary, color: on(primary), borderRadius: 999, padding: '3cqi 6cqi', fontSize: '4.6cqi' }}>
          <Editable as="span" section={section} field="story-cta" fallback="See more" />
        </div>
      </>),
      tile('carousel', 'Carousel cover · 1080 × 1350', '4 / 5', second, <>
        <span style={{ fontSize: '4.2cqi', opacity: 0.8 }}>01 / 05</span>
        <div style={{ marginTop: 'auto' }}>{head('carousel', 'Five things we learned this year', '12cqi')}</div>
        <div style={{ marginTop: '5cqi', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>{logo(second, '11cqi')}<span style={{ fontSize: '5cqi' }}>→</span></div>
      </>),
    ];
    const intro = `Ready-made posts in the ${client.name} brand. Click any words to change them; the type, colours and logo stay right.`;
    if (section.layout === 'row') {
      return <Frame {...props} intro={intro}><div className="wb-scroll-row" style={{ alignItems: 'flex-start' }}>{tiles.map((t, i) => <div key={i} style={{ flex: '0 0 clamp(220px, 28cqi, 340px)' }}>{t}</div>)}</div></Frame>;
    }
    return <Frame {...props} intro={intro}><div className="wb-tiles" style={{ '--cols': 4, alignItems: 'start', rowGap: 'clamp(20px, 3cqi, 32px)' } as CSSProperties}>{tiles}</div></Frame>;
  }

  /** Packaging, signage and merchandise: drawn from the brand until the designer adds real mock-ups. */
  function Physical(props: WebSectionProps) {
    const { client, section } = props;
    const items = readItems(section.text?.items);
    const primary = client.colours[0]?.hex ?? client.dark;
    const on = (bg: string) => textOn(bg, client.light, client.dark);
    const frame = (label: string, note: string, body: ReactNode) => (
      <figure style={{ margin: 0, minWidth: 0 }}>
        <div style={{ aspectRatio: '4 / 5', borderRadius: radius, background: `color-mix(in srgb, ${v('dark')} 5%, ${v('light')})`, boxShadow: `inset 0 0 0 1px ${v('rule')}`, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', containerType: 'inline-size' }}>{body}</div>
        <figcaption style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 'var(--bb-space-xs)' }}>
          <span style={{ ...wHead('heading') }}>{label}</span>
          <Editable as="span" section={section} field={`${label.toLowerCase()}-note`} fallback={note} style={{ ...wText('small'), color: v('muted') }} />
        </figcaption>
      </figure>
    );
    const drawn = (
      <div className="wb-tiles" style={{ '--cols': 3, rowGap: 'clamp(20px, 3cqi, 32px)' } as CSSProperties}>
        {frame('Packaging', 'The main colour on the box, the logo one colour, centred on the front.', (
          <div style={{ width: '56cqi', height: '66cqi', background: primary, borderRadius: 4, boxShadow: '18cqi 14cqi 0 -12cqi rgba(0,0,0,0.12), inset -10cqi 0 0 rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '12cqi' }}>
            <FitLogo logo={client.logo} colour={on(primary)} />
          </div>
        ))}
        {frame('Signage', 'Light logo on Dark, lit from behind, with clear space all round.', (
          <div style={{ width: '78cqi', height: '40cqi', background: client.dark, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '8cqi 14cqi', boxShadow: `0 0 0 2cqi color-mix(in srgb, ${client.dark} 80%, #FFFFFF)` }}>
            <FitLogo logo={client.logo} colour={client.light} />
          </div>
        ))}
        {frame('Merchandise', 'A round sticker and a tote: one colour, never stretched.', (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6cqi' }}>
            <div style={{ width: '30cqi', aspectRatio: '1', borderRadius: '50%', background: client.light, boxShadow: `0 0 0 1px ${v('rule')}`, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '7cqi' }}>
              <FitLogo logo={client.logo} colour={client.logo.tone === 'light' ? primary : undefined} />
            </div>
            <div style={{ width: '38cqi', height: '46cqi', background: primary, borderRadius: '2cqi 2cqi 4cqi 4cqi', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '9cqi' }}>
              <span aria-hidden style={{ position: 'absolute', top: '-12cqi', width: '18cqi', height: '16cqi', border: `1.6cqi solid ${primary}`, borderBottom: 0, borderRadius: '10cqi 10cqi 0 0' }} />
              <FitLogo logo={client.logo} colour={on(primary)} />
            </div>
          </div>
        ))}
      </div>
    );
    const intro = `${client.name} off the screen: on boxes, signs and things people carry. Add your own mock-ups in Customise.`;
    return (
      <Frame {...props} intro={intro}>
        {section.layout === 'yours' && items.length ? null : drawn}
        {items.length > 0 && <div style={{ marginTop: section.layout === 'yours' ? 0 : 'clamp(28px, 4cqi, 56px)' }}><MediaGrid items={items} layout="grid" empty={null} /></div>}
      </Frame>
    );
  }

  /** Who looks after the brand, and what changed when. */
  function Contacts(props: WebSectionProps) {
    const { client, section } = props;
    const people = [
      ['p1', 'Your name', 'Brand designer', 'hello@studio.com'],
      ['p2', 'Client contact', `Marketing, ${client.name}`, `marketing@${client.name.toLowerCase().replace(/[^a-z0-9]+/g, '')}.com`],
      ['p3', 'For press', 'Communications', 'press@company.com'],
    ].map(([k, n, r, e]) => (
      <div key={k} style={{ display: 'flex', flexDirection: 'column', gap: 4, paddingTop: 'var(--bb-space-s)', borderTop: skin.rule, minWidth: 0 }}>
        <Editable as="h3" section={section} field={`${k}name`} fallback={n} style={{ ...wHead('heading') }} />
        <Editable as="span" section={section} field={`${k}role`} fallback={r} style={{ ...wText('small'), color: v('muted') }} />
        <Editable as="span" section={section} field={`${k}email`} fallback={e} style={{ ...wText('small'), color: v('primary-ink'), overflowWrap: 'anywhere' }} />
      </div>
    ));
    const today = new Date();
    const fmt = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    const log = [
      ['c1', '1.0', fmt(today), 'First edition of the brand guide.'],
      ['c2', '0.9', fmt(new Date(today.getTime() - 14 * 864e5)), 'Colours and type agreed with the client.'],
      ['c3', '0.5', fmt(new Date(today.getTime() - 35 * 864e5)), 'Logo chosen from three routes.'],
    ].map(([k, ver, date, note]) => (
      <div key={k} style={{ borderTop: skin.rule, padding: 'var(--bb-space-s) 0', display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 'var(--bb-space-m)', rowGap: 4 }}>
        <span style={{ flex: '0 0 4em' }}><Editable as="span" section={section} field={`${k}ver`} fallback={ver} style={{ ...wHead('heading') }} /></span>
        <span style={{ flex: '0 0 11em' }}><Editable as="span" section={section} field={`${k}date`} fallback={date} style={{ ...wText('small'), color: v('muted') }} /></span>
        <span style={{ flex: '1 1 16em', minWidth: 0 }}><Editable as="span" section={section} field={`${k}note`} fallback={note} style={{ ...wText('body') }} /></span>
      </div>
    ));
    const ask = <Editable as="p" section={section} field="ask" fallback={`Not sure whether something is on brand? Ask before it goes out; it is quicker than fixing it after.`} multiline style={{ ...wText('lead'), margin: 0, maxWidth: '34em' }} />;
    const intro = `Who looks after the ${client.name} brand, how to reach them, and what has changed in this guide.`;
    return (
      <Frame {...props} intro={intro}>
        {ask}
        <div className="wb-tiles" style={{ '--cols': 3, marginTop: 'clamp(28px, 4cqi, 48px)' } as CSSProperties}>{people}</div>
        {section.layout !== 'people' && (
          <div style={{ marginTop: 'clamp(40px, 6cqi, 80px)' }}>
            <span style={{ ...wLabel, color: v('muted') }}>What changed</span>
            <div style={{ marginTop: 'var(--bb-space-xs)' }}>{log}</div>
          </div>
        )}
      </Frame>
    );
  }

  return { datacolour: DataColour, social: Social, physical: Physical, contacts: Contacts };
}
