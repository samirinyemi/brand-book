import { useState, type CSSProperties, type ReactNode } from 'react';
import { Bookmark, Check, Copy, Download, Heart, Loader2, MessageCircle, Send } from 'lucide-react';
import { contrast, hexToRgb, rgbToHex, textOn } from '../lib/colour';
import { readItems, saveZip } from '../lib/media';
import { saveFile } from '../lib/asset-files';
import { slug } from '../lib/brand-files';
import { copySignature, emailWords, newsletterHeader, officeColours, signatureFiles, slideDeck, slideWords } from '../lib/office-files';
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

/** A button that runs a file job, with its own busy and done states. */
function Act({ label, icon, run, done = 'Done' }: { label: string; icon: 'copy' | 'download'; run: () => Promise<boolean | void>; done?: string }) {
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'fail'>('idle');
  const go = async () => {
    if (state === 'busy') return;
    setState('busy');
    try { const ok = await run(); setState(ok === false ? 'fail' : 'done'); } catch (e) { console.error(e); setState('fail'); }
    setTimeout(() => setState('idle'), 2200);
  };
  const Icon = state === 'busy' ? Loader2 : state === 'done' ? Check : icon === 'copy' ? Copy : Download;
  return (
    <button onClick={go} disabled={state === 'busy'} style={{
      display: 'inline-flex', alignItems: 'center', gap: 8, height: 44, padding: '0 18px', borderRadius: 'calc(var(--bw-radius) * 4)', cursor: 'pointer', font: 'inherit',
      ...wText('small'), fontWeight: v('body-strong') as unknown as number, border: `1px solid ${v('dark')}`, background: icon === 'download' ? v('dark') : 'transparent', color: icon === 'download' ? v('light') : v('dark'),
    }}>
      <Icon size={16} strokeWidth={1.75} aria-hidden className={state === 'busy' ? 'spin' : undefined} />
      {state === 'done' ? done : state === 'fail' ? 'Try again' : label}
    </button>
  );
}

export function systemSections(skin: Skin): Record<'datacolour' | 'social' | 'physical' | 'contacts' | 'email' | 'slides', WebSection> {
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
    const logo = (bg: string, h = '14cqi') => <div style={{ height: h, width: `min(44cqi, calc(${h} * ${client.logo.width / Math.max(1, client.logo.height)}))` }}><FitLogo logo={client.logo} colour={logoOn(bg)} style={{ objectPosition: 'left center' }} /></div>;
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
    const third = client.colours[2]?.hex ?? mix(primary, client.light, 0.55);
    const face = (size: string): CSSProperties => ({ fontFamily: v('head'), fontWeight: v('head-weight') as unknown as number, fontSize: size, lineHeight: 1, letterSpacing: '-0.02em', margin: 0 });
    const word = (field: string, fallback: string, size: string) => <Editable as="span" section={section} field={field} fallback={fallback} style={face(size)} />;
    const centred = (bg: string, size = '44cqi') => <div style={{ margin: 'auto', width: size, height: size }}><FitLogo logo={client.logo} colour={logoOn(bg)} /></div>;
    // A square for a feed or a split post: sized from its own width, like the posts above.
    const sq = (key: string, bg: string, body: ReactNode, pad = '9cqi') => (
      <div key={key} style={{ aspectRatio: '1', background: bg, color: on(bg), containerType: 'inline-size', position: 'relative', overflow: 'hidden', minWidth: 0 }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', padding: pad }}>{body}</div>
      </div>
    );
    const note = (field: string, label: string, fallback: string) => (
      <div style={{ borderTop: `1px solid ${v('rule')}`, paddingTop: 'var(--bb-space-s)' }}>
        <span style={{ ...wLabel, color: v('muted'), display: 'block', marginBottom: 6 }}>{label}</span>
        <Editable as="p" section={section} field={field} fallback={fallback} multiline style={{ margin: 0, ...wText('body') }} />
      </div>
    );

    if (section.layout === 'feed') {
      // The profile grid as a whole: words, logo and colour taking turns.
      const feed = [
        sq('f1', primary, <>{logo(primary, '13cqi')}<div style={{ marginTop: 'auto' }}>{head('announce', 'Something new is here.', '12cqi')}</div></>),
        sq('f2', client.light, centred(client.light)),
        sq('f3', second, <div style={{ marginTop: 'auto' }}>{word('feed-word', 'Hello.', '24cqi')}</div>),
        sq('f4', client.dark, <><span aria-hidden style={{ ...face('26cqi'), color: primary }}>“</span>{head('quote', 'They made it feel simple from the very first day.', '8.6cqi')}</>),
        sq('f5', third, <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '9cqi', margin: 'auto', width: '100%' }}>{Array.from({ length: 9 }, (_, i) => <div key={i} style={{ aspectRatio: '1' }}><FitLogo logo={client.logo} colour={logoOn(third)} /></div>)}</div>, '12cqi'),
        sq('f6', client.light, <><span style={{ fontSize: '5cqi', opacity: 0.7 }}>01 / 05</span><div style={{ marginTop: 'auto' }}>{head('carousel', 'Five things we learned this year', '11cqi')}</div></>),
        sq('f7', second, centred(second, '40cqi')),
        sq('f8', client.dark, <>{logo(client.dark, '12cqi')}<div style={{ marginTop: 'auto' }}>{head('story', 'Swipe up to see what we made.', '10cqi')}</div></>),
        sq('f9', primary, <div style={{ marginTop: 'auto' }}>{word('feed-word2', 'Open today.', '15cqi')}</div>),
      ];
      return (
        <Frame {...props} intro={`How the ${client.name} feed reads as a whole: words, logo and colour taking turns, so no two posts side by side look the same.`}>
          <div className="wb-grid" style={{ rowGap: 'clamp(28px, 4cqi, 48px)', alignItems: 'start' }}>
            <div data-span="" style={{ '--span': 7, '--start': 1 } as CSSProperties}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 3, borderRadius: radius, overflow: 'hidden' }}>{feed}</div>
            </div>
            <div data-span="" style={{ '--span': 4, '--start': 9, display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-m)' } as CSSProperties}>
              {note('feed-r1', 'Rhythm', 'Never put two posts of the same colour side by side, across or down.')}
              {note('feed-r2', 'Words', 'One short line per post, set large. If it needs more, make it a carousel.')}
              {note('feed-r3', 'Logo', 'On every third post at most. The colours and type already say who it is.')}
            </div>
          </div>
        </Frame>
      );
    }

    if (section.layout === 'phones') {
      // A profile, a story and a post, each inside a phone, as people will see them.
      const handle = `@${client.name.toLowerCase().replace(/[^a-z0-9]+/g, '')}`;
      const avatar = (size: string) => (
        <span style={{ width: size, height: size, borderRadius: '50%', background: primary, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: `calc(${size} * 0.2)` }}>
          <FitLogo logo={client.logo} colour={logoOn(primary)} />
        </span>
      );
      const phone = (key: string, label: string, bg: string, screen: ReactNode) => (
        <figure key={key} style={{ margin: 0, minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ width: '100%', maxWidth: 300, aspectRatio: '9 / 19', background: '#141414', borderRadius: '14% / 6.6%', padding: '3.4%', boxShadow: '0 22px 44px rgba(0,0,0,0.18)' }}>
            <div style={{ width: '100%', height: '100%', borderRadius: '11% / 5%', overflow: 'hidden', background: bg, color: on(bg), containerType: 'inline-size', display: 'flex', flexDirection: 'column', position: 'relative' }}>{screen}</div>
          </div>
          <figcaption style={{ ...wLabel, color: v('muted'), marginTop: 'var(--bb-space-s)' }}>{label}</figcaption>
        </figure>
      );
      const mini = [primary, client.light, second, client.dark, third, primary, client.light, second, client.dark];
      const icon: CSSProperties = { width: '7cqi', height: '7cqi' };
      const phones = [
        phone('profile', 'Profile', client.light, <div style={{ padding: '14cqi 6cqi 0', display: 'flex', flexDirection: 'column', gap: '4cqi', height: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5cqi' }}>
            {avatar('22cqi')}
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '5.6cqi', fontWeight: v('body-strong') as unknown as number }}>{client.name}</div>
              <div style={{ fontSize: '4.2cqi', opacity: 0.65 }}>{handle}</div>
            </div>
          </div>
          <Editable as="p" section={section} field="bio" fallback={`Made with care. New every week.`} style={{ fontSize: '4.4cqi', margin: 0, lineHeight: 1.35 }} />
          <div style={{ background: primary, color: on(primary), borderRadius: '2.4cqi', textAlign: 'center', padding: '2.6cqi', fontSize: '4.4cqi', fontWeight: v('body-strong') as unknown as number }}>Follow</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, margin: '0 -6cqi' }}>
            {mini.map((bg, i) => <div key={i} style={{ aspectRatio: '1', background: bg, boxShadow: bg === client.light ? `inset 0 0 0 1px ${v('rule')}` : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '7cqi' }}>{i % 3 === 1 ? <FitLogo logo={client.logo} colour={logoOn(bg)} /> : null}</div>)}
          </div>
        </div>),
        phone('story', 'Story', client.dark, <div style={{ padding: '12cqi 6cqi 10cqi', display: 'flex', flexDirection: 'column', height: '100%' }}>
          <div style={{ display: 'flex', gap: '1.6cqi' }}>{[1, 0.4, 0.4].map((o, i) => <span key={i} style={{ flex: 1, height: '0.9cqi', borderRadius: 9, background: 'currentColor', opacity: o }} />)}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '3cqi', marginTop: '4cqi', fontSize: '4.2cqi' }}>{avatar('9cqi')}<span>{handle}</span></div>
          <div style={{ marginTop: 'auto' }}>{head('story', 'Swipe up to see what we made.', '12cqi')}</div>
          <div style={{ marginTop: '6cqi', alignSelf: 'flex-start', background: primary, color: on(primary), borderRadius: 999, padding: '3cqi 6cqi', fontSize: '4.6cqi' }}>
            <Editable as="span" section={section} field="story-cta" fallback="See more" />
          </div>
        </div>),
        phone('post', 'Post in the feed', client.light, <div style={{ paddingTop: '12cqi', display: 'flex', flexDirection: 'column', height: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '3cqi', padding: '0 5cqi 3cqi', fontSize: '4.2cqi', fontWeight: v('body-strong') as unknown as number }}>{avatar('9cqi')}<span>{handle}</span></div>
          {sq('post', primary, <>{logo(primary, '13cqi')}<div style={{ marginTop: 'auto' }}>{head('announce', 'Something new is here.', '12cqi')}</div></>)}
          <div style={{ display: 'flex', gap: '4cqi', padding: '4cqi 5cqi 2cqi' }}><Heart style={icon} strokeWidth={1.75} aria-hidden /><MessageCircle style={icon} strokeWidth={1.75} aria-hidden /><Send style={icon} strokeWidth={1.75} aria-hidden /><Bookmark style={{ ...icon, marginLeft: 'auto' }} strokeWidth={1.75} aria-hidden /></div>
          <p style={{ fontSize: '4.2cqi', margin: 0, padding: '0 5cqi', lineHeight: 1.35 }}>
            <strong>{handle} </strong><Editable as="span" section={section} field="post-caption" fallback="It’s finally here. Come and see it this week." />
          </p>
        </div>),
      ];
      return <Frame {...props} intro={`The posts where people will see them: on the profile, as a story and in the feed. Click any words to change them.`}><div className="wb-tiles" style={{ '--cols': 3, rowGap: 'clamp(28px, 4cqi, 48px)' } as CSSProperties}>{phones}</div></Frame>;
    }

    if (section.layout === 'posters') {
      return <Frame {...props} intro={intro}><div className="wb-tiles" style={{ '--cols': 2, alignItems: 'start', rowGap: 'clamp(24px, 3.4cqi, 40px)' } as CSSProperties}>{[tiles[0], tiles[3]]}</div></Frame>;
    }

    if (section.layout === 'stories') {
      const stories = [
        tiles[2],
        tile('story2', 'Quote story · 1080 × 1920', '9 / 16', primary, <>
          <span aria-hidden style={{ ...face('40cqi'), lineHeight: 0.7, color: on(primary) }}>“</span>
          {head('story2', 'The best thing we did all year.', '12cqi')}
          <div style={{ marginTop: 'auto' }}>{logo(primary, '11cqi')}</div>
        </>),
        tile('story3', 'Launch story · 1080 × 1920', '9 / 16', second, <>
          {centred(second, '52cqi')}
          <div style={{ textAlign: 'center' }}>{head('story3', 'Opening Friday', '11cqi')}</div>
          <div style={{ textAlign: 'center', marginTop: '4cqi' }}>{small('story3-sub', 'Doors at 10. Everyone welcome.')}</div>
        </>),
      ];
      return <Frame {...props} intro={`Stories, full screen and tall. Keep words in the middle, clear of the app's buttons at the top and bottom.`}><div className="wb-tiles" style={{ '--cols': 3, alignItems: 'start', rowGap: 'clamp(24px, 3.4cqi, 40px)' } as CSSProperties}>{stories}</div></Frame>;
    }

    if (section.layout === 'carousel') {
      // The carousel cover, then the slides that follow it.
      const slides = [
        ['Start with the problem', 'Say what is wrong before you say how to fix it.'],
        ['One idea per slide', 'If a slide needs two points, make it two slides.'],
        ['Keep the words short', 'People swipe fast. Eight words a slide is plenty.'],
      ];
      const row = [
        tiles[3],
        ...slides.map(([t, b], i) => {
          const bg = i % 2 ? mix(second, client.light, 0.86) : client.light;
          return tile(`slide${i + 2}`, `Slide ${i + 2} · 1080 × 1350`, '4 / 5', bg, <>
            <span style={{ ...face('22cqi'), color: contrast(second, bg) >= 3 ? second : on(bg) }}>{String(i + 2).padStart(2, '0')}</span>
            <div style={{ marginTop: 'auto' }}>{head(`slide${i + 2}`, t, '10cqi')}</div>
            <div style={{ marginTop: '4cqi' }}>{small(`slide${i + 2}b`, b)}</div>
          </>);
        }),
        tile('slide5', 'Last slide · 1080 × 1350', '4 / 5', primary, <>
          {centred(primary, '44cqi')}
          <div style={{ textAlign: 'center' }}>{head('slide5', 'Follow for more', '10cqi')}</div>
        </>),
      ];
      return <Frame {...props} intro={`A carousel from cover to last slide. Each slide carries one idea; swipe the row to see them all.`}><div className="wb-scroll-row" style={{ alignItems: 'flex-start' }}>{row.map((t, i) => <div key={i} style={{ flex: '0 0 clamp(220px, 26cqi, 320px)' }}>{t}</div>)}</div></Frame>;
    }

    if (section.layout === 'split') {
      // A post built from four cells: logo, a word, and two colours.
      const split = (key: string, cells: ReactNode[]) => (
        <figure key={key} style={{ margin: 0, minWidth: 0 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderRadius: radius, overflow: 'hidden', boxShadow: `inset 0 0 0 1px ${v('rule')}` }}>{cells}</div>
          <figcaption style={{ ...wLabel, color: v('muted'), marginTop: 'var(--bb-space-xs)' }}>Split post · 1080 × 1080</figcaption>
        </figure>
      );
      const posts = [
        split('a', [
          sq('a1', primary, centred(primary, '58cqi'), '12cqi'),
          sq('a2', client.light, <div style={{ marginTop: 'auto' }}>{word('split-a', 'New', '30cqi')}</div>, '12cqi'),
          sq('a3', second, null),
          sq('a4', client.dark, <div style={{ marginTop: 'auto' }}>{head('split-a2', 'Out now, in every shop.', '13cqi')}</div>, '12cqi'),
        ]),
        split('b', [
          sq('b1', client.light, <div style={{ marginTop: 'auto' }}>{word('split-b', '20%', '34cqi')}</div>, '12cqi'),
          sq('b2', third, null),
          sq('b3', client.dark, <div style={{ marginTop: 'auto' }}>{head('split-b2', 'Off everything this weekend.', '13cqi')}</div>, '12cqi'),
          sq('b4', primary, centred(primary, '58cqi'), '12cqi'),
        ]),
      ];
      return <Frame {...props} intro={`Posts made of four cells: the logo, a word and two colours. Swap the cells round to make a new post in seconds.`}><div className="wb-tiles" style={{ '--cols': 2, rowGap: 'clamp(24px, 3.4cqi, 40px)' } as CSSProperties}>{posts}</div></Frame>;
    }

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

  /** An email signature to copy into a mail app, and a newsletter header. */
  function Email(props: WebSectionProps) {
    const { client, section, pairing } = props;
    const words = emailWords(client, section.text);
    const c = officeColours(client);
    const name = slug(client.name);
    const field = (k: string, d: string, style: CSSProperties) => <Editable as="span" section={section} field={k} fallback={d} style={style} />;
    const accent = c.primary;
    const signature = (
      <div style={{ background: '#FFFFFF', color: '#18181B', borderRadius: radius, boxShadow: `inset 0 0 0 1px ${v('rule')}`, padding: 'clamp(20px, 3cqi, 36px)', minWidth: 0 }}>
        <div style={{ ...wLabel, color: '#8A8A8F', marginBottom: 14 }}>Email signature</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap', fontFamily: v('body') }}>
          <div style={{ height: 48, width: Math.min(160, 48 * client.logo.width / Math.max(1, client.logo.height)), paddingRight: 16, borderRight: `2px solid ${accent}`, boxSizing: 'content-box' }}>
            <FitLogo logo={client.logo} colour={client.logo.tone === 'light' ? client.dark : undefined} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
            {field('sig-name', words.name, { fontFamily: v('head'), fontWeight: v('head-weight') as unknown as number, fontSize: 16 })}
            {field('sig-role', words.role, { fontSize: 13, opacity: 0.7 })}
            <span style={{ fontSize: 13, paddingTop: 4, display: 'flex', flexWrap: 'wrap', gap: '0 10px' }}>
              {field('sig-phone', words.phone, {})}
              {field('sig-email', words.email, { color: accent })}
              {field('sig-site', words.site, { color: accent })}
            </span>
          </div>
        </div>
      </div>
    );
    const header = (
      <div style={{ minWidth: 0 }}>
        <div style={{ aspectRatio: '3 / 1', background: c.primary, color: c.onPrimary, borderRadius: radius, containerType: 'inline-size', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', inset: 0, padding: '6cqi', display: 'flex', flexDirection: 'column' }}>
            <div style={{ height: '5.4cqi', width: `min(30cqi, calc(5.4cqi * ${client.logo.width / Math.max(1, client.logo.height)}))` }}><FitLogo logo={client.logo} colour={c.onPrimary} style={{ objectPosition: 'left center' }} /></div>
            <div style={{ marginTop: 'auto' }}>
              {field('news-head', words.headline, { display: 'block', fontFamily: v('head'), fontWeight: v('head-weight') as unknown as number, fontSize: '6cqi', lineHeight: 1.05, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })}
              {field('news-sub', words.sub, { display: 'block', fontSize: '2.4cqi', opacity: 0.85, marginTop: '1.2cqi' })}
            </div>
          </div>
        </div>
        <div style={{ ...wLabel, color: v('muted'), marginTop: 'var(--bb-space-xs)' }}>Newsletter header · 600 × 200, sharp on every screen</div>
      </div>
    );
    const actions = (
      <div className="wb-no-print" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 'var(--bb-space-s)' }}>
        <Act label="Copy signature" done="Copied, now paste it" icon="copy" run={() => copySignature(client, pairing, words)} />
        <Act label="Signature files" icon="download" run={async () => { const f = await signatureFiles(client, pairing, words, name); await saveZip(`${name}-email-signature.zip`, [{ name: `${name}-signature.html`, text: f.html }, { name: `${name}-signature-logo.png`, data: f.logo }], []); }} />
        <Act label="Newsletter header" icon="download" run={async () => saveFile(`${name}-newsletter-header.png`, await newsletterHeader(client, pairing, words), 'image/png')} />
      </div>
    );
    const intro = `Email in the ${client.name} brand: a signature anyone on the team can paste in, and a header for newsletters. Click any words to change them.`;
    if (section.layout === 'signature') return <Frame {...props} intro={intro}>{signature}{actions}</Frame>;
    return (
      <Frame {...props} intro={intro}>
        <div className="wb-tiles" style={{ '--cols': 2, alignItems: 'start', rowGap: 'clamp(20px, 3cqi, 32px)' } as CSSProperties}>{signature}{header}</div>
        {actions}
        <p className="wb-no-print" style={{ ...wText('small'), color: v('muted'), margin: 'var(--bb-space-s) 0 0', maxWidth: '44em' }}>Copy signature puts it on the clipboard with the logo inside; paste it into Gmail, Outlook or Apple Mail's signature settings. If Gmail drops the logo, use Signature files: it has the logo as a file and a page that says what to do.</p>
      </Frame>
    );
  }

  /** A short slide deck in the brand, drawn here and downloaded as a PowerPoint file. */
  function Slides(props: WebSectionProps) {
    const { client, section, pairing } = props;
    const words = slideWords(client, section.text);
    const c = officeColours(client);
    const name = slug(client.name);
    const ed = (k: string, d: string, style: CSSProperties) => <Editable as="span" section={section} field={k} fallback={d} multiline style={{ display: 'block', ...style }} />;
    const headStyle = (size: string): CSSProperties => ({ fontFamily: v('head'), fontWeight: v('head-weight') as unknown as number, fontSize: size, lineHeight: 1.05, letterSpacing: '-0.02em' });
    const slide = (key: string, label: string, bg: string, ink: string, body: ReactNode) => (
      <figure key={key} style={{ margin: 0, minWidth: 0 }}>
        <div style={{ aspectRatio: '16 / 9', background: bg, color: ink, borderRadius: radius, boxShadow: `inset 0 0 0 1px ${v('rule')}`, containerType: 'inline-size', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', inset: 0, padding: '5.4cqi', display: 'flex', flexDirection: 'column' }}>{body}</div>
        </div>
        <figcaption style={{ ...wLabel, color: v('muted'), marginTop: 'var(--bb-space-xs)' }}>{label}</figcaption>
      </figure>
    );
    const logo = (bg: string, h: string, w: string) => <div style={{ height: h, width: `min(${w}, calc(${h} * ${client.logo.width / Math.max(1, client.logo.height)}))` }}><FitLogo logo={client.logo} colour={bg.toLowerCase() === client.light.toLowerCase() && client.logo.tone !== 'light' ? undefined : textOn(bg, client.light, client.dark)} style={{ objectPosition: 'left center' }} /></div>;
    const numColour = c.primary.toLowerCase() === client.dark.toLowerCase() ? client.light : c.primary;
    const slides = [
      slide('s1', '01 · Title', c.primary, c.onPrimary, <>
        {logo(c.primary, '7cqi', '18cqi')}
        <div style={{ marginTop: 'auto' }}>{ed('s1-title', words.title, headStyle('7.2cqi'))}</div>
        <div style={{ marginTop: '1.6cqi' }}>{ed('s1-sub', words.sub, { fontSize: '2.6cqi', opacity: 0.9 })}</div>
      </>),
      slide('s2', '02 · Section', client.dark, client.light, <>
        {ed('s2-num', words.num, { ...headStyle('6.4cqi'), color: numColour })}
        <div style={{ marginTop: 'auto' }}>{ed('s2-title', words.section, headStyle('6.4cqi'))}</div>
      </>),
      slide('s3', '03 · Content', client.light, client.dark, <>
        <span aria-hidden style={{ width: '6.8cqi', height: '0.9cqi', background: c.primary, display: 'block' }} />
        <div style={{ marginTop: '2.4cqi' }}>{ed('s3-head', words.heading, headStyle('4.8cqi'))}</div>
        <ul style={{ margin: '3.6cqi 0 0', padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1.8cqi', fontSize: '2.6cqi', maxWidth: '70%' }}>
          {[1, 2, 3].map((n) => <li key={n} style={{ display: 'flex', gap: '1.4cqi' }}><span aria-hidden>—</span>{ed(`s3-p${n}`, words.points[n - 1], {})}</li>)}
        </ul>
        <div style={{ marginTop: 'auto', alignSelf: 'flex-end' }}>{logo(client.light, '3.8cqi', '9cqi')}</div>
      </>),
      slide('s4', '04 · Closing', c.second, c.onSecond, <>
        <div style={{ marginTop: 'auto' }}>{ed('s4-title', words.close, headStyle('8.4cqi'))}</div>
        <div style={{ marginTop: '1.6cqi' }}>{ed('s4-contact', words.contact, { fontSize: '2.6cqi' })}</div>
        <div style={{ marginTop: '5cqi' }}>{logo(c.second, '6cqi', '14cqi')}</div>
      </>),
    ];
    const intro = `A short deck in the ${client.name} brand: title, section, content and closing. Change the words here, then download it for PowerPoint, Keynote or Google Slides.`;
    return (
      <Frame {...props} intro={intro}>
        {section.layout === 'stack'
          ? <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(20px, 3cqi, 36px)' }}>{slides}</div>
          : <div className="wb-tiles" style={{ '--cols': 2, rowGap: 'clamp(20px, 3cqi, 32px)' } as CSSProperties}>{slides}</div>}
        <div className="wb-no-print" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, marginTop: 'var(--bb-space-s)' }}>
          <Act label="Download PowerPoint" icon="download" run={async () => saveFile(`${name}-slides.pptx`, await slideDeck(client, pairing, words), 'application/vnd.openxmlformats-officedocument.presentationml.presentation')} />
          <span style={{ ...wText('small'), color: v('muted') }}>Uses {pairing.heading.name} and {pairing.body.name}; install them from the Typefaces downloads so the slides match.</span>
        </div>
      </Frame>
    );
  }

  return { datacolour: DataColour, social: Social, physical: Physical, contacts: Contacts, email: Email, slides: Slides };
}
