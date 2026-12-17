import { type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { Copy } from 'lucide-react';
import { cmykLabel, hexToRgb, rgbLabel, rgbToHex, textOn } from '../lib/colour';
import { readItems } from '../lib/media';
import type { SectionType } from '../lib/sections';
import type { WebSectionProps, WebTokens } from '../templates/types';
import { bookColours } from './book';
import { MediaView } from './media';
import { FitLogo, useCopy } from './web';
import type { Skin } from './web-sections';

/*
 * More layouts for the logo, colour and type sections, taken from how
 * published brand guidelines arrange them: tall tiles, side notes, a size
 * ladder, colour tiers, a role table, type set huge and cut off at the edge.
 * Drawn once and dressed by each look's frame, rules, corners, fonts and colours.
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
const cell = (n: number, start?: number, style?: CSSProperties) => ({
  'data-span': '',
  style: { '--span': n, '--start': start ?? 'auto', ...style } as CSSProperties,
});
const gapY = 'clamp(20px, 3cqi, 32px)';

type Swatch = { name: string; hex: string };
const allColours = (p: WebSectionProps): Swatch[] => [
  ...p.client.colours.map((c) => ({ name: c.name, hex: c.hex })),
  { name: 'Light', hex: p.client.light },
  { name: 'Dark', hex: p.client.dark },
].filter((c, i, a) => a.findIndex((x) => x.hex.toLowerCase() === c.hex.toLowerCase()) === i);

function mix(hex: string, to: string, t: number): string {
  const a = hexToRgb(hex), b = hexToRgb(to);
  return rgbToHex(a.map((x, i) => Math.round(x + (b[i] - x) * t)) as [number, number, number]).toUpperCase();
}

/** A code that copies when clicked. */
function Code({ k, value, copied, copy }: { k: string; value: string; copied: string | null; copy: (t: string, k: string) => void }) {
  const id = `${k}${value}`;
  return (
    <button onClick={() => copy(value, id)} aria-label={`Copy ${k} ${value}`} className="wb-copy"
      style={{ ...wText('small'), display: 'flex', gap: '0.8em', alignItems: 'center', background: 'none', border: 0, padding: 0, color: 'inherit', font: 'inherit', cursor: 'copy', textAlign: 'left', minWidth: 0 }}>
      <span style={{ ...wLabel, opacity: 0.7, width: '3.4em', flex: 'none' }}>{k}</span>
      <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{copied === id ? 'Copied' : value}</span>
      <Copy size={12} strokeWidth={1.75} aria-hidden style={{ flex: 'none', opacity: 0.6 }} />
    </button>
  );
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const FIGURES = '0123456789';
const SIGNS = '&@#%?!()[]{}*+=/€£$';

export function researchLayouts(skin: Skin): Partial<Record<SectionType, Record<string, (p: WebSectionProps) => ReactElement>>> {
  const { Frame, rule } = skin;

  // --- Logo ------------------------------------------------------------------

  const tileBox = (bg: string, children: ReactNode, style?: CSSProperties): ReactNode => (
    <div style={{ position: 'relative', background: bg, borderRadius: w('radius'), overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `inset 0 0 0 1px ${v('rule')}`, minWidth: 0, ...style }}>{children}</div>
  );
  const caption = (text: ReactNode, colour?: string) => <figcaption style={{ ...wText('small'), color: colour ?? v('muted'), marginTop: 'var(--bb-space-xs)' }}>{text}</figcaption>;
  const logoIn = (client: WebSectionProps['client'], width: string, colour?: string) => (
    <div style={{ width, aspectRatio: `${client.logo.width} / ${client.logo.height}`, maxHeight: '46%' }}><FitLogo logo={client.logo} colour={colour} /></div>
  );

  /** Three tall tiles: on Light, on Dark, and with its clear space marked. */
  function LogoTall(props: WebSectionProps) {
    const { client } = props;
    const c = bookColours(client);
    const lightOk = client.logo.tone !== 'light';
    const corner = (pos: CSSProperties) => <span aria-hidden style={{ position: 'absolute', width: 10, height: 10, borderColor: v('primary-ink'), borderStyle: 'solid', borderWidth: 0, ...pos }} />;
    return (
      <Frame {...props} intro={`The ${client.name} logo on Light, on Dark, and with the space it always keeps around it.`}>
        <div className="wb-tiles" style={{ '--cols': 3, rowGap: gapY } as CSSProperties}>
          <figure style={{ margin: 0 }}>{tileBox(lightOk ? c.light : c.dark, logoIn(client, '46%', lightOk ? undefined : c.light), { aspectRatio: '3 / 5' })}{caption('01  On Light')}</figure>
          <figure style={{ margin: 0 }}>{tileBox(c.dark, logoIn(client, '46%', c.light), { aspectRatio: '3 / 5' })}{caption('02  On Dark')}</figure>
          <figure style={{ margin: 0 }}>
            {tileBox(lightOk ? c.light : c.dark, (
              <div style={{ position: 'relative', width: '46%', aspectRatio: `${client.logo.width} / ${client.logo.height}` }}>
                <div aria-hidden style={{ position: 'absolute', inset: '-24%', outline: `1px dashed ${v('primary-ink')}` }} />
                {corner({ left: '-24%', top: '-24%', borderLeftWidth: 2, borderTopWidth: 2 })}
                {corner({ right: '-24%', top: '-24%', borderRightWidth: 2, borderTopWidth: 2 })}
                {corner({ left: '-24%', bottom: '-24%', borderLeftWidth: 2, borderBottomWidth: 2 })}
                {corner({ right: '-24%', bottom: '-24%', borderRightWidth: 2, borderBottomWidth: 2 })}
                <FitLogo logo={client.logo} colour={lightOk ? undefined : c.light} />
              </div>
            ), { aspectRatio: '3 / 5' })}
            {caption('03  Clear space: keep half the logo’s height clear on every side')}
          </figure>
        </div>
      </Frame>
    );
  }

  /** Each version on its own row: a short note to the left, a large tile to the right. */
  function LogoNotes(props: WebSectionProps) {
    const { client } = props;
    const c = bookColours(client);
    const main = client.colours[0]?.name ?? 'the main colour';
    const rows = [
      { name: 'Full colour', note: 'The first choice. Use it on Light and on photographs with plenty of calm space.', bg: client.logo.tone === 'light' ? c.dark : c.light, ink: undefined },
      { name: `On ${main}`, note: `One colour, on the main colour, for covers, signs and anything that should feel like ${client.name} at a glance.`, bg: c.primary, ink: c.onPrimary },
      { name: 'On Dark', note: 'One colour, Light on Dark, for night-time screens, merchandise and dark photographs.', bg: c.dark, ink: c.light },
      { name: 'On Light', note: 'One colour, Dark on Light, for single-colour print, stamps and forms.', bg: c.light, ink: c.dark },
    ];
    return (
      <Frame {...props} intro={`Four versions of the ${client.name} logo and when to use each.`}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(28px, 4.4cqi, 56px)' }}>
          {rows.map((r, i) => (
            <div key={r.name} className="wb-grid" style={{ rowGap: 'var(--bb-space-s)', alignItems: 'start' }}>
              <div {...cell(3, undefined, { display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-xs)', borderTop: rule, paddingTop: 'var(--bb-space-s)' })}>
                <span style={{ ...wLabel, color: v('muted') }}>{String(i + 1).padStart(2, '0')}</span>
                <span style={wHead('heading')}>{r.name}</span>
                <span style={{ ...wText('small'), color: v('muted') }}>{r.note}</span>
              </div>
              <div {...cell(9, 4)}>{tileBox(r.bg, logoIn(client, '36%', r.ink), { aspectRatio: '16 / 9' })}</div>
            </div>
          ))}
        </div>
      </Frame>
    );
  }

  /** The logo as wide as the page, nothing else. */
  function LogoWide(props: WebSectionProps) {
    const { client } = props;
    const c = bookColours(client);
    const onDark = client.logo.tone === 'light';
    return (
      <Frame {...props} intro={`The ${client.name} logo at full width. Use the file as supplied, in full colour wherever you can.`}>
        <div style={{ background: onDark ? c.dark : 'transparent', borderRadius: w('radius'), padding: onDark ? 'clamp(24px, 5cqi, 72px)' : '0', borderTop: onDark ? 'none' : rule, borderBottom: onDark ? 'none' : rule, paddingTop: 'clamp(32px, 6cqi, 88px)', paddingBottom: 'clamp(32px, 6cqi, 88px)' }}>
          <div style={{ width: '100%', height: `min(clamp(200px, 52cqi, 680px), ${(100 * client.logo.height / client.logo.width).toFixed(2)}cqi)` }}><FitLogo logo={client.logo} /></div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--bb-space-s)', flexWrap: 'wrap', ...wText('small'), color: v('muted'), marginTop: 'var(--bb-space-s)' }}>
          <span>Primary logo, full colour</span><span>SVG, PNG and PDF in Assets</span>
        </div>
      </Frame>
    );
  }

  /** The logo in its colourways, and over one of your photographs. */
  function LogoPhoto(props: WebSectionProps) {
    const { client, section } = props;
    const c = bookColours(client);
    const pic = readItems(section.text?.['logo:items'])[0];
    const ways = [
      { name: `${client.colours[0]?.name ?? 'Main colour'} on Dark`, bg: c.dark, ink: c.primary.toLowerCase() === c.dark.toLowerCase() ? c.light : c.primary },
      { name: 'Light on Dark', bg: c.dark, ink: c.light },
      { name: 'Dark on Light', bg: c.light, ink: c.dark },
    ];
    return (
      <Frame {...props} intro={`The ${client.name} logo in each colourway, and on a photograph. On a picture, use Light over a calm, darker area.`}>
        <div className="wb-tiles" style={{ '--cols': 2, rowGap: gapY } as CSSProperties}>
          {ways.map((x) => <figure key={x.name} style={{ margin: 0 }}>{tileBox(x.bg, logoIn(client, '40%', x.ink), { aspectRatio: '4 / 3' })}{caption(x.name)}</figure>)}
          <figure style={{ margin: 0 }}>
            {tileBox(c.secondary, (
              <>
                {pic && <div style={{ position: 'absolute', inset: 0 }}><MediaView item={pic} /></div>}
                {pic && <div aria-hidden style={{ position: 'absolute', inset: 0, background: `color-mix(in srgb, ${c.dark} 30%, transparent)` }} />}
                <div style={{ position: 'relative', width: '40%', aspectRatio: `${client.logo.width} / ${client.logo.height}`, maxHeight: '46%' }}><FitLogo logo={client.logo} colour={pic ? c.light : textOn(c.secondary, c.light, c.dark)} /></div>
              </>
            ), { aspectRatio: '4 / 3' })}
            {caption(pic ? 'Light on a photograph' : 'On a photograph: add one with Picture')}
          </figure>
        </div>
      </Frame>
    );
  }

  /** Clear space drawn like crop marks: hairlines from the logo's edges out to the page. */
  function LogoGuides(props: WebSectionProps) {
    const { client } = props;
    const c = bookColours(client);
    const bg = client.logo.tone === 'light' ? c.dark : c.light;
    const ink = client.logo.tone === 'light' ? c.light : c.dark;
    const line = `1px dashed color-mix(in srgb, ${v('primary-ink')} 70%, transparent)`;
    const hair: CSSProperties = { position: 'absolute', pointerEvents: 'none' };
    return (
      <Frame {...props} intro={`Keep clear space around the ${client.name} logo equal to half its height. Nothing else goes inside these lines.`}>
        <div style={{ position: 'relative', background: bg, borderRadius: w('radius'), overflow: 'hidden', aspectRatio: '16 / 8', boxShadow: `inset 0 0 0 1px ${v('rule')}` }}>
          <div style={{ position: 'absolute', left: '50%', top: '50%', width: '34%', aspectRatio: `${client.logo.width} / ${client.logo.height}`, maxHeight: '40%', transform: 'translate(-50%, -50%)' }}>
            <div aria-hidden style={{ ...hair, left: '-200vw', right: '-200vw', top: 0, borderTop: line }} />
            <div aria-hidden style={{ ...hair, left: '-200vw', right: '-200vw', bottom: 0, borderBottom: line }} />
            <div aria-hidden style={{ ...hair, top: '-200vw', bottom: '-200vw', left: 0, borderLeft: line }} />
            <div aria-hidden style={{ ...hair, top: '-200vw', bottom: '-200vw', right: 0, borderRight: line }} />
            <div aria-hidden style={{ ...hair, inset: '-25%', background: `color-mix(in srgb, ${v('primary-ink')} 9%, transparent)`, outline: `1px solid color-mix(in srgb, ${v('primary-ink')} 60%, transparent)` }} />
            <FitLogo logo={client.logo} colour={client.logo.tone === 'light' ? undefined : undefined} />
            <span style={{ ...wLabel, position: 'absolute', left: '50%', top: '-25%', transform: 'translate(-50%, -120%)', color: ink }}>½ x</span>
            <span style={{ ...wLabel, position: 'absolute', left: '-25%', top: '50%', transform: 'translate(-130%, -50%)', color: ink }}>½ x</span>
          </div>
        </div>
        <p style={{ ...wText('small'), color: v('muted'), margin: 'var(--bb-space-s) 0 0' }}>x is the height of the logo. The shaded band is the clear space; the dashed lines show the logo’s own edges.</p>
      </Frame>
    );
  }

  /** The logo at four sizes, down to the smallest it may be used. */
  function LogoLadder(props: WebSectionProps) {
    const { client } = props;
    const c = bookColours(client);
    const sizes = [{ h: 120, name: '120 px' }, { h: 72, name: '72 px' }, { h: 40, name: '40 px' }, { h: 24, name: 'Minimum, 24 px · 8 mm in print' }];
    const bg = client.logo.tone === 'light' ? c.dark : c.light;
    return (
      <Frame {...props} intro={`The ${client.name} logo can get smaller, but never smaller than the last size here, or it stops being readable.`}>
        <div style={{ background: bg, borderRadius: w('radius'), boxShadow: `inset 0 0 0 1px ${v('rule')}`, padding: 'clamp(24px, 4cqi, 56px)', display: 'flex', alignItems: 'flex-start', gap: 'clamp(24px, 5cqi, 72px)', flexWrap: 'wrap' }}>
          {sizes.map((s, i) => (
            <figure key={s.h} style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-s)' }}>
              <div style={{ height: `min(${s.h}px, ${(s.h / 120) * 14}cqi)`, minHeight: i === 3 ? 24 : undefined, aspectRatio: `${client.logo.width} / ${client.logo.height}` }}><FitLogo logo={client.logo} /></div>
              <figcaption style={{ ...wText('small'), color: client.logo.tone === 'light' ? c.light : i === 3 ? v('primary-ink') : v('muted'), borderTop: `1px solid currentColor`, paddingTop: 6 }}>{s.name}</figcaption>
            </figure>
          ))}
        </div>
      </Frame>
    );
  }

  // --- Colour ----------------------------------------------------------------

  /** Equal tall columns in one row, each with its codes. */
  function ColourColumns(props: WebSectionProps) {
    const { copied, copy } = useCopy();
    const all = allColours(props);
    return (
      <Frame {...props} intro={`The ${props.client.name} colours side by side, each as tall as the next. Click a code to copy it.`}>
        <div className="wb-tiles" style={{ '--cols': Math.min(all.length, 6), gap: 0, borderRadius: w('radius'), overflow: 'hidden', boxShadow: `inset 0 0 0 1px ${v('rule')}` } as CSSProperties}>
          {all.map((c) => (
            <div key={c.hex} style={{ background: c.hex, color: textOn(c.hex, props.client.light, props.client.dark), minHeight: 'clamp(260px, 36cqi, 520px)', padding: 'clamp(14px, 2cqi, 24px)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 'var(--bb-space-s)', minWidth: 0 }}>
              <span style={wHead('heading')}>{c.name}</span>
              <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <Code k="HEX" value={c.hex.toUpperCase()} copied={copied} copy={copy} />
                <Code k="RGB" value={rgbLabel(c.hex)} copied={copied} copy={copy} />
              </span>
            </div>
          ))}
        </div>
      </Frame>
    );
  }

  /** Squares with a small table of codes in the corner. */
  function ColourSquares(props: WebSectionProps) {
    const { copied, copy } = useCopy();
    const all = allColours(props);
    return (
      <Frame {...props} intro={`Each ${props.client.name} colour as a square, its codes in the corner. Click a code to copy it.`}>
        <div className="wb-tiles" style={{ '--cols': 3, gap: 'clamp(8px, 1.2cqi, 14px)' } as CSSProperties}>
          {all.map((c) => (
            <div key={c.hex} style={{ aspectRatio: '1', background: c.hex, color: textOn(c.hex, props.client.light, props.client.dark), borderRadius: w('radius'), boxShadow: `inset 0 0 0 1px ${v('rule')}`, padding: 'clamp(14px, 2cqi, 24px)', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 4, minWidth: 0 }}>
              <span style={{ ...wHead('heading'), marginBottom: 'var(--bb-space-xs)' }}>{c.name}</span>
              <Code k="HEX" value={c.hex.toUpperCase()} copied={copied} copy={copy} />
              <Code k="RGB" value={rgbLabel(c.hex)} copied={copied} copy={copy} />
              <Code k="CMYK" value={cmykLabel(c.hex)} copied={copied} copy={copy} />
            </div>
          ))}
        </div>
      </Frame>
    );
  }

  /** The main colours large, then the supporting ones smaller, under a rule. */
  function ColourTiers(props: WebSectionProps) {
    const { copied, copy } = useCopy();
    const all = allColours(props);
    const main = props.client.colours.slice(0, Math.min(3, Math.max(1, props.client.colours.length)));
    const rest = all.filter((c) => !main.some((m) => m.hex.toLowerCase() === c.hex.toLowerCase()));
    const tile = (c: Swatch, big: boolean) => (
      <div key={c.hex} style={{ minWidth: 0 }}>
        <div style={{ aspectRatio: big ? '4 / 3' : '1', background: c.hex, borderRadius: w('radius'), boxShadow: `inset 0 0 0 1px ${v('rule')}` }} />
        <div style={{ marginTop: 'var(--bb-space-xs)', display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={wHead(big ? 'heading' : 'body')}>{c.name}</span>
          <Code k="HEX" value={c.hex.toUpperCase()} copied={copied} copy={copy} />
        </div>
      </div>
    );
    const head = (label: string, note: string) => (
      <div className="wb-grid" style={{ marginBottom: 'var(--bb-space-s)' }}>
        <span {...cell(4, undefined, { ...wLabel, color: v('muted') })}>{label}</span>
        <span {...cell(6, 5, { ...wText('small'), color: v('muted') })}>{note}</span>
      </div>
    );
    return (
      <Frame {...props} intro={`The ${props.client.name} palette in two tiers: the main colours that carry the brand, and the ones that support them.`}>
        {head('Main', 'These lead. Use them for the largest areas and the things people should remember.')}
        <div className="wb-tiles" style={{ '--cols': main.length, rowGap: gapY } as CSSProperties}>{main.map((c) => tile({ name: c.name, hex: c.hex }, true))}</div>
        <div style={{ borderTop: rule, margin: 'clamp(28px, 4.4cqi, 56px) 0 clamp(20px, 3cqi, 32px)' }} />
        {head('Supporting', 'These hold the rest together: backgrounds, text, lines and quiet details.')}
        <div className="wb-tiles" style={{ '--cols': Math.max(3, Math.min(rest.length, 5)), rowGap: gapY } as CSSProperties}>{rest.map((c) => tile(c, false))}</div>
      </Frame>
    );
  }

  /** The main colour across the page, Light and Dark under it, then the rest. */
  function ColourHero(props: WebSectionProps) {
    const { copied, copy } = useCopy();
    const { client } = props;
    const [first, ...others] = client.colours.length ? client.colours : [{ name: 'Dark', hex: client.dark }];
    const block = (c: Swatch, ratio: string, big = false) => {
      const ink = textOn(c.hex, client.light, client.dark);
      return (
        <div key={c.hex + ratio} style={{ aspectRatio: ratio, background: c.hex, color: ink, borderRadius: w('radius'), boxShadow: `inset 0 0 0 1px ${v('rule')}`, padding: 'clamp(14px, 2.2cqi, 28px)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minWidth: 0 }}>
          <span style={big ? { ...wHead('title') } : wHead('heading')}>{c.name}</span>
          <span style={{ display: 'flex', gap: 'clamp(12px, 2cqi, 28px)', flexWrap: 'wrap' }}>
            <Code k="HEX" value={c.hex.toUpperCase()} copied={copied} copy={copy} />
            {big && <Code k="RGB" value={rgbLabel(c.hex)} copied={copied} copy={copy} />}
          </span>
        </div>
      );
    };
    return (
      <Frame {...props} intro={`${first.name} leads. Light and Dark hold the page, and the other colours add detail.`}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(8px, 1.2cqi, 14px)' }}>
          {block({ name: first.name, hex: first.hex }, '5 / 2', true)}
          <div className="wb-tiles" data-keep="" style={{ '--cols': 2, gap: 'clamp(8px, 1.2cqi, 14px)' } as CSSProperties}>
            {block({ name: 'Light', hex: client.light }, '5 / 2')}{block({ name: 'Dark', hex: client.dark }, '5 / 2')}
          </div>
          {others.length > 0 && (
            <div className="wb-tiles" style={{ '--cols': Math.min(others.length, 3), gap: 'clamp(8px, 1.2cqi, 14px)' } as CSSProperties}>
              {others.map((c) => block({ name: c.name, hex: c.hex }, others.length === 1 ? '5 / 1.4' : others.length === 2 ? '5 / 2' : '3 / 2'))}
            </div>
          )}
        </div>
      </Frame>
    );
  }

  /** One strip of stripes in proportion, then each colour's tints. */
  function ColourStripes(props: WebSectionProps) {
    const { client } = props;
    const all = allColours(props);
    const weights = all.map((c, i) => (c.hex === client.light ? 3 : c.hex === client.dark ? 2 : i === 0 ? 5 : 1.4));
    return (
      <Frame {...props} intro={`The ${client.name} colours as one band, each as wide as it is used, then the lighter tints of each.`}>
        <div aria-hidden style={{ display: 'flex', height: 'clamp(120px, 18cqi, 240px)', borderRadius: w('radius'), overflow: 'hidden', boxShadow: `inset 0 0 0 1px ${v('rule')}` }}>
          {all.map((c, i) => <span key={c.hex} style={{ flex: weights[i], background: c.hex }} />)}
        </div>
        <div className="wb-tiles" style={{ '--cols': Math.min(client.colours.length || 1, 4), marginTop: gapY, rowGap: gapY } as CSSProperties}>
          {(client.colours.length ? client.colours : [{ name: 'Dark', hex: client.dark }]).map((c) => (
            <div key={c.hex} style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', height: 48, borderRadius: w('radius'), overflow: 'hidden' }}>
                {[0, 0.2, 0.4, 0.6, 0.8].map((t) => <span key={t} title={mix(c.hex, client.light, t)} style={{ flex: 1, background: mix(c.hex, client.light, t) }} />)}
              </div>
              <div style={{ ...wText('small'), marginTop: 'var(--bb-space-xs)', display: 'flex', justifyContent: 'space-between', gap: '1em' }}>
                <span>{c.name}</span><span style={{ color: v('muted') }}>100–20%</span>
              </div>
            </div>
          ))}
        </div>
      </Frame>
    );
  }

  /** A table: each colour, the job it does, and when to use it. */
  function ColourRoles(props: WebSectionProps) {
    const { copied, copy } = useCopy();
    const { client } = props;
    const jobs = ['Brand: the colour people remember. Large areas, covers, the logo.', 'Support: sections, charts and secondary buttons.', 'Accent: small highlights, links and one thing at a time.', 'Detail: illustrations, tags and charts.', 'Detail: illustrations, tags and charts.'];
    const rows = [
      ...client.colours.map((c, i) => ({ c: { name: c.name, hex: c.hex }, role: ['brand', 'support', 'accent', 'detail-1', 'detail-2'][i] ?? `extra-${i}`, job: jobs[i] ?? jobs[4] })),
      { c: { name: 'Light', hex: client.light }, role: 'surface', job: 'Backgrounds and text on dark colours.' },
      { c: { name: 'Dark', hex: client.dark }, role: 'text', job: 'Body text, headings and lines.' },
    ];
    return (
      <Frame {...props} intro={`What each ${client.name} colour is for. Name colours by their job in code and design files, so a change reaches everything at once.`}>
        <div role="table" style={{ display: 'flex', flexDirection: 'column' }}>
          {rows.map((r) => (
            <div key={r.role} role="row" className="wb-grid" style={{ alignItems: 'center', padding: 'var(--bb-space-s) 0', borderTop: rule, rowGap: 6 }}>
              <span role="cell" {...cell(1, undefined, { width: 36, height: 36, borderRadius: '50%', background: r.c.hex, boxShadow: `inset 0 0 0 1px ${v('rule')}` })} />
              <span role="cell" {...cell(3, undefined, { display: 'flex', flexDirection: 'column', gap: 2 })}>
                <span style={wHead('body')}>{r.c.name}</span>
                <code style={{ ...wText('small'), color: v('muted'), fontFamily: 'ui-monospace, monospace' }}>colour.{r.role}</code>
              </span>
              <span role="cell" {...cell(5, undefined, { ...wText('small') })}>{r.job}</span>
              <span role="cell" {...cell(3)}><Code k="HEX" value={r.c.hex.toUpperCase()} copied={copied} copy={copy} /></span>
            </div>
          ))}
        </div>
      </Frame>
    );
  }

  /** The colours at work: a headline, the logo and a button, each a small poster. */
  function ColourInUse(props: WebSectionProps) {
    const { client } = props;
    const c = bookColours(client);
    const tile = (bg: string, body: ReactNode, cap: string, note: string) => (
      <figure style={{ margin: 0, minWidth: 0 }}>
        <div style={{ aspectRatio: '4 / 3', background: bg, borderRadius: w('radius'), boxShadow: `inset 0 0 0 1px ${v('rule')}`, overflow: 'hidden', containerType: 'inline-size', position: 'relative' }}>
          <div style={{ position: 'absolute', inset: 0, padding: '8cqi', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>{body}</div>
        </div>
        <figcaption style={{ marginTop: 'var(--bb-space-xs)' }}><span style={{ ...wHead('body'), display: 'block' }}>{cap}</span><span style={{ ...wText('small'), color: v('muted') }}>{note}</span></figcaption>
      </figure>
    );
    const accentInk = c.primary.toLowerCase() === c.dark.toLowerCase() ? c.secondary : c.primary;
    return (
      <Frame {...props} intro={`The ${client.name} colours at work, so the balance is easy to copy.`}>
        <div className="wb-tiles" style={{ '--cols': 3, rowGap: gapY } as CSSProperties}>
          {tile(c.dark, <>
            <span style={{ ...wLabel, color: c.light, opacity: 0.7, fontSize: '3.4cqi' }}>{client.name}</span>
            <span style={{ fontFamily: v('head'), fontWeight: v('head-weight') as unknown as number, fontSize: '11cqi', lineHeight: 1.02, color: c.light }}>Made with <span style={{ color: accentInk }}>care</span>.</span>
          </>, 'One accent word', 'Dark holds the page; the main colour picks out one word.')}
          {tile(c.primary, <>
            <span />
            <div style={{ height: '22cqi', width: '60cqi' }}><FitLogo logo={client.logo} colour={c.onPrimary} style={{ objectPosition: 'left bottom' }} /></div>
          </>, 'The logo on the main colour', 'One colour, as large as the space allows.')}
          {tile(c.light, <>
            <span style={{ fontFamily: v('head'), fontWeight: v('head-weight') as unknown as number, fontSize: '7.4cqi', lineHeight: 1.1, color: c.dark }}>Ready when you are.</span>
            <span style={{ alignSelf: 'flex-start', background: c.primary, color: c.onPrimary, padding: '3cqi 6cqi', borderRadius: `calc(${w('radius')} * 4)`, fontSize: '4cqi', fontFamily: v('body'), fontWeight: v('body-strong') as unknown as number }}>Get started</span>
          </>, 'A call to action', 'Light behind, Dark for words, the main colour for the one button.')}
        </div>
      </Frame>
    );
  }

  // --- Typography --------------------------------------------------------------

  /** Each font's name set huge in itself, its details in a row underneath. */
  function TypeName(props: WebSectionProps) {
    const { pairing } = props;
    const fonts = [
      { role: 'Headings', name: pairing.heading.name, family: v('head'), weight: v('head-weight'), weights: `${pairing.heading.weight}` },
      { role: 'Body text', name: pairing.body.name, family: v('body'), weight: v('body-weight'), weights: `${pairing.body.weight} and ${pairing.body.strongWeight}` },
    ];
    return (
      <Frame {...props} intro={`Two fonts carry ${props.client.name}: one for headings, one for everything you read.`}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(40px, 7cqi, 96px)' }}>
          {fonts.map((f) => (
            <div key={f.role}>
              <div className="wb-grid" style={{ alignItems: 'end', rowGap: 'var(--bb-space-s)' }}>
                <span {...cell(9, undefined, { fontFamily: f.family, fontWeight: f.weight as unknown as number, fontSize: 'clamp(56px, 11cqi, 168px)', lineHeight: 0.95, letterSpacing: '-0.03em', overflowWrap: 'break-word' })}>{f.name}</span>
                <span {...cell(3, undefined, { fontFamily: f.family, fontWeight: f.weight as unknown as number, fontSize: 'clamp(28px, 4cqi, 56px)', lineHeight: 1, textAlign: 'right' })}>Aa</span>
              </div>
              <div className="wb-tiles" data-keep="" style={{ '--cols': 3, borderTop: rule, marginTop: 'var(--bb-space-s)', paddingTop: 'var(--bb-space-s)', ...wText('small') } as CSSProperties}>
                <span><span style={{ display: 'block', color: v('muted') }}>Role</span>{f.role}</span>
                <span><span style={{ display: 'block', color: v('muted') }}>Weights</span>{f.weights}</span>
                <span><span style={{ display: 'block', color: v('muted') }}>Files</span>In Assets</span>
              </div>
            </div>
          ))}
        </div>
      </Frame>
    );
  }

  /** The full set of characters, and one pair of letters set as large as the page. */
  function TypePair(props: WebSectionProps) {
    return (
      <Frame {...props} intro={`Every character in ${props.pairing.heading.name}, and two letters large enough to see how it is drawn.`}>
        <div className="wb-grid" style={{ alignItems: 'end', rowGap: 'var(--bb-space-m)' }}>
          <div {...cell(6, undefined, { fontFamily: v('head'), fontWeight: v('head-weight') as unknown as number, fontSize: 'clamp(20px, 2.6cqi, 34px)', lineHeight: 1.35, letterSpacing: '0.04em', overflowWrap: 'anywhere' })}>
            {ALPHABET}<br />{LOWER}<br />{FIGURES}<br />{SIGNS}
          </div>
          <div {...cell(6, 7, { fontFamily: v('head'), fontWeight: v('head-weight') as unknown as number, fontSize: 'clamp(96px, 28cqi, 420px)', lineHeight: 0.8, letterSpacing: '-0.04em', textAlign: 'right', color: v('primary-ink') })}>Ag</div>
        </div>
      </Frame>
    );
  }

  /** The alphabet huge, one row a font, cut off at the edge of the page. */
  function TypeRows(props: WebSectionProps) {
    const { pairing } = props;
    const rows = [
      { label: `${pairing.heading.name} · Headings`, family: v('head'), weight: v('head-weight'), text: ALPHABET },
      { label: `${pairing.heading.name} · Headings`, family: v('head'), weight: v('head-weight'), text: LOWER },
      { label: `${pairing.body.name} · Body`, family: v('body'), weight: v('body-weight'), text: ALPHABET + ' ' + LOWER },
      { label: `${pairing.body.name} · Body, strong`, family: v('body'), weight: v('body-strong'), text: FIGURES + ' ' + SIGNS },
    ];
    return (
      <Frame {...props} intro="Both fonts set as large as they go, so their shapes can be compared.">
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {rows.map((r, i) => (
            <div key={i} className="wb-grid" style={{ alignItems: 'center', borderTop: rule, padding: 'var(--bb-space-s) 0', rowGap: 4 }}>
              <span {...cell(3, undefined, { ...wText('small'), color: v('muted') })}>{r.label}</span>
              <span {...cell(9, undefined, { fontFamily: r.family, fontWeight: r.weight as unknown as number, fontSize: 'clamp(48px, 9cqi, 132px)', lineHeight: 1.05, whiteSpace: 'nowrap', overflow: 'hidden', maskImage: 'linear-gradient(to right, #000 88%, transparent)', WebkitMaskImage: 'linear-gradient(to right, #000 88%, transparent)' })}>{r.text}</span>
            </div>
          ))}
        </div>
      </Frame>
    );
  }

  /** A sample page on the main colour, each level named in the margin. */
  function TypeHierarchy(props: WebSectionProps) {
    const { client, pairing } = props;
    const c = bookColours(client);
    const levels: { spec: string; node: ReactNode }[] = [
      { spec: `Label · ${pairing.body.name} · ${pairing.body.strongWeight} · capitals`, node: <span style={{ ...wLabel }}>New in spring</span> },
      { spec: `Display · ${pairing.heading.name} · ${pairing.heading.weight}`, node: <span style={{ ...wHead('display'), fontSize: `calc(${w('display-size')} * 0.7)`, display: 'block' }}>A new season at {client.name}</span> },
      { spec: `Lead · ${pairing.body.name} · ${pairing.body.weight}`, node: <span style={{ ...wText('lead'), display: 'block', maxWidth: '30em' }}>What we have been making, and the people who helped us make it.</span> },
      { spec: `Body · ${pairing.body.name} · ${pairing.body.weight}`, node: <span style={{ display: 'block', maxWidth: '36em', opacity: 0.9 }}>Body text is set for reading: a comfortable size, open spacing and lines of 60 to 75 characters. Keep paragraphs short and let space, not rules, separate them.</span> },
    ];
    return (
      <Frame {...props} intro="How the type steps down on a real page, each level named beside it.">
        <div style={{ background: c.primary, color: c.onPrimary, borderRadius: w('radius'), padding: 'clamp(24px, 5cqi, 72px)' }}>
          {levels.map((l, i) => (
            <div key={i} className="wb-grid" style={{ alignItems: 'baseline', rowGap: 6, marginTop: i ? 'clamp(16px, 2.6cqi, 32px)' : 0 }}>
              <span {...cell(3, undefined, { ...wText('small'), opacity: 0.75, borderTop: '1px solid currentColor', paddingTop: 6 })}>{l.spec}</span>
              <div {...cell(9)}>{l.node}</div>
            </div>
          ))}
        </div>
      </Frame>
    );
  }

  /** A card for each font: its role, its characters and a line set in it. */
  function TypeCards(props: WebSectionProps) {
    const { client, pairing } = props;
    const c = bookColours(client);
    const cards = [
      { role: 'Headings', name: pairing.heading.name, family: v('head'), weight: v('head-weight'), weights: `${pairing.heading.weight}`, line: `${client.name}, said clearly.`, bg: c.primary, ink: c.onPrimary },
      { role: 'Body text', name: pairing.body.name, family: v('body'), weight: v('body-weight'), weights: `${pairing.body.weight}, ${pairing.body.strongWeight}`, line: 'Made for long reading, on screens and on paper.', bg: c.light, ink: c.dark },
    ];
    return (
      <Frame {...props} intro={`The two ${client.name} fonts, one card each.`}>
        <div className="wb-tiles" style={{ '--cols': 2, rowGap: gapY } as CSSProperties}>
          {cards.map((k) => (
            <div key={k.role} style={{ background: k.bg, color: k.ink, borderRadius: w('radius'), boxShadow: `inset 0 0 0 1px ${v('rule')}`, padding: 'clamp(20px, 3.4cqi, 44px)', display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-m)', minWidth: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1em', ...wText('small') }}><span style={{ ...wLabel }}>{k.role}</span><span style={{ opacity: 0.75 }}>Weights {k.weights}</span></div>
              <span style={{ fontFamily: k.family, fontWeight: k.weight as unknown as number, fontSize: 'clamp(40px, 6cqi, 88px)', lineHeight: 1, overflowWrap: 'break-word' }}>{k.name}</span>
              <span style={{ fontFamily: k.family, fontWeight: k.weight as unknown as number, fontSize: 'clamp(16px, 1.8cqi, 22px)', letterSpacing: '0.06em', overflowWrap: 'anywhere', opacity: 0.85 }}>{ALPHABET.slice(0, 13)} {LOWER.slice(0, 13)} {FIGURES}</span>
              <span style={{ fontFamily: k.family, fontWeight: k.weight as unknown as number, fontSize: 'clamp(20px, 2.4cqi, 30px)', lineHeight: 1.25, borderTop: '1px solid currentColor', paddingTop: 'var(--bb-space-s)' }}>{k.line}</span>
            </div>
          ))}
        </div>
      </Frame>
    );
  }

  /** Huge letters from both fonts overlapping on the main colour, cut off at the edges. */
  function TypeCropped(props: WebSectionProps) {
    const { client, pairing } = props;
    const c = bookColours(client);
    const big = (family: string, weight: string, text: string, pos: CSSProperties, op = 1) => (
      <span aria-hidden style={{ position: 'absolute', fontFamily: family, fontWeight: weight as unknown as number, lineHeight: 0.8, letterSpacing: '-0.04em', whiteSpace: 'nowrap', opacity: op, ...pos }}>{text}</span>
    );
    return (
      <Frame {...props} intro={`${pairing.heading.name} and ${pairing.body.name} together, at a size where they stop being words and become shapes.`}>
        <div style={{ position: 'relative', overflow: 'hidden', background: c.primary, color: c.onPrimary, borderRadius: w('radius'), aspectRatio: '16 / 8', containerType: 'inline-size' }}>
          {big(v('head'), v('head-weight'), 'Ag', { fontSize: '52cqi', left: '-4cqi', top: '-2cqi' })}
          {big(v('body'), v('body-strong'), 'Rs', { fontSize: '40cqi', right: '-6cqi', bottom: '-8cqi' }, 0.35)}
          {big(v('head'), v('head-weight'), '&', { fontSize: '30cqi', left: '52cqi', top: '8cqi' }, 0.6)}
          <span style={{ ...wLabel, position: 'absolute', left: '3cqi', bottom: '3cqi' }}>{pairing.heading.name} · {pairing.body.name}</span>
        </div>
      </Frame>
    );
  }

  return {
    logo: { tall: LogoTall, notes: LogoNotes, wide: LogoWide, photo: LogoPhoto, guides: LogoGuides, ladder: LogoLadder },
    colour: { columns: ColourColumns, squares: ColourSquares, tiers: ColourTiers, hero: ColourHero, stripes: ColourStripes, roles: ColourRoles, inuse: ColourInUse },
    typography: { name: TypeName, pair: TypePair, rows: TypeRows, hierarchy: TypeHierarchy, cards: TypeCards, cropped: TypeCropped },
  };
}

