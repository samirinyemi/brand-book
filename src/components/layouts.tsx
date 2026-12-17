import type { CSSProperties, ReactElement, ReactNode } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { cmykLabel, contrast, hexToRgb, rgbLabel, rgbToHex, textOn } from '../lib/colour';
import type { SectionType } from '../lib/sections';
import type { WebSection, WebSectionProps, WebTokens } from '../templates/types';
import { FitLogo, useCopy } from './web';
import type { Skin } from './web-sections';
import { researchLayouts } from './layouts-more';

/*
 * More ways to lay out the sections every look draws itself (colour, logo,
 * type), so two books from the same look need not look alike. Drawn once
 * here and dressed by the look's frame, rules, corners, fonts and colours.
 * A look's own layouts stay its own; these join them.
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

type Swatch = { name: string; hex: string };
const palette = (p: WebSectionProps): Swatch[] => [
  ...p.client.colours.map((c) => ({ name: c.name, hex: c.hex })),
  { name: 'Light', hex: p.client.light },
  { name: 'Dark', hex: p.client.dark },
].filter((c, i, a) => a.findIndex((x) => x.hex.toLowerCase() === c.hex.toLowerCase()) === i);

/** A code that copies when clicked. */
function Code({ k, value, copied, copy, colour }: { k: string; value: string; copied: string | null; copy: (t: string, k: string) => void; colour?: string }) {
  const id = `${k}${value}`;
  return (
    <button onClick={() => copy(value, id)} aria-label={`Copy ${k} ${value}`} className="wb-copy"
      style={{ ...wText('small'), display: 'flex', gap: '0.8em', alignItems: 'center', background: 'none', border: 0, padding: 0, color: colour ?? 'inherit', font: 'inherit', cursor: 'copy', textAlign: 'left', minWidth: 0 }}>
      <span style={{ ...wLabel, opacity: 0.7, width: '3.4em', flex: 'none' }}>{k}</span>
      <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{copied === id ? 'Copied' : value}</span>
      <Copy size={12} strokeWidth={1.75} aria-hidden style={{ flex: 'none', opacity: 0.6 }} />
    </button>
  );
}

/** A colour mixed toward another by t (0 keeps it, 1 gives the other). */
function mix(hex: string, to: string, t: number): string {
  const a = hexToRgb(hex), b = hexToRgb(to);
  return rgbToHex(a.map((x, i) => Math.round(x + (b[i] - x) * t)) as [number, number, number]).toUpperCase();
}

export function moreLayouts(skin: Skin) {
  const { Frame, rule } = skin;

  function ColourStack(props: WebSectionProps) {
    const { copied, copy } = useCopy();
    const all = palette(props);
    return (
      <Frame {...props} intro={`The ${props.client.name} colours, one band each, the main colour first. Click any code to copy it.`}>
        <div style={{ display: 'flex', flexDirection: 'column', borderRadius: w('radius'), overflow: 'hidden', boxShadow: `inset 0 0 0 1px ${v('rule')}` }}>
          {all.map((c, i) => {
            const ink = textOn(c.hex, props.client.light, props.client.dark);
            return (
              <div key={c.hex} style={{ background: c.hex, color: ink, minHeight: i === 0 ? 'clamp(160px, 22cqi, 280px)' : 'clamp(96px, 11cqi, 150px)', padding: 'clamp(16px, 2.6cqi, 32px)', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 'var(--bb-space-s)' }}>
                <span style={{ ...wHead(i === 0 ? 'title' : 'heading'), fontSize: i === 0 ? 'clamp(32px, 5cqi, 64px)' : undefined }}>{c.name}</span>
                <span style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 'min(220px, 100%)' }}>
                  <Code k="HEX" value={c.hex.toUpperCase()} copied={copied} copy={copy} />
                  <Code k="RGB" value={rgbLabel(c.hex)} copied={copied} copy={copy} />
                  <Code k="CMYK" value={cmykLabel(c.hex)} copied={copied} copy={copy} />
                </span>
              </div>
            );
          })}
        </div>
      </Frame>
    );
  }

  function ColourSwatches(props: WebSectionProps) {
    const { copied, copy } = useCopy();
    const all = palette(props);
    return (
      <Frame {...props} intro={`Every ${props.client.name} colour as a swatch card, like a paint chip. Click any code to copy it.`}>
        <div className="wb-tiles" style={{ '--cols': 4, rowGap: 'clamp(20px, 3cqi, 32px)' } as CSSProperties}>
          {all.map((c) => (
            <div key={c.hex} style={{ borderRadius: w('radius'), overflow: 'hidden', boxShadow: `0 0 0 1px ${v('rule')}, 0 10px 24px -12px rgba(0,0,0,0.18)`, background: v('light'), minWidth: 0 }}>
              <div style={{ aspectRatio: '1', background: c.hex }} />
              <div style={{ padding: 'clamp(12px, 1.8cqi, 20px)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ ...wHead('heading') }}>{c.name}</span>
                <Code k="HEX" value={c.hex.toUpperCase()} copied={copied} copy={copy} />
                <Code k="RGB" value={rgbLabel(c.hex)} copied={copied} copy={copy} />
                <Code k="CMYK" value={cmykLabel(c.hex)} copied={copied} copy={copy} />
              </div>
            </div>
          ))}
        </div>
      </Frame>
    );
  }

  function LogoBackgrounds(props: WebSectionProps) {
    const { client } = props;
    const all = palette(props);
    return (
      <Frame {...props} intro={`The ${client.name} logo on every colour in the palette. Full colour where it reads, one colour where it wouldn't.`}>
        <div className="wb-tiles" style={{ '--cols': 3, rowGap: 'clamp(20px, 3cqi, 32px)' } as CSSProperties}>
          {all.map((c) => {
            // Full colour on the light colour (unless the logo itself is light); one readable colour everywhere else.
            const full = c.hex.toLowerCase() === client.light.toLowerCase() && client.logo.tone !== 'light';
            return (
              <figure key={c.hex} style={{ margin: 0, minWidth: 0 }}>
                <div style={{ aspectRatio: '4 / 3', background: c.hex, borderRadius: w('radius'), display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `inset 0 0 0 1px ${v('rule')}` }}>
                  <div style={{ width: '50%', height: '34%' }}><FitLogo logo={client.logo} colour={full ? undefined : textOn(c.hex, client.light, client.dark)} /></div>
                </div>
                <figcaption style={{ ...wText('small'), color: v('muted'), marginTop: 'var(--bb-space-xs)' }}>On {c.name}{full ? ', full colour' : ''}</figcaption>
              </figure>
            );
          })}
        </div>
      </Frame>
    );
  }

  function TypeGlyphs(props: WebSectionProps) {
    const { pairing } = props;
    const sets = [
      { label: 'Capitals', text: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' },
      { label: 'Small letters', text: 'abcdefghijklmnopqrstuvwxyz' },
      { label: 'Numbers and marks', text: '0123456789 & ! ? @ # % ( ) “ ” ’ — ₦ $ £ €' },
    ];
    const face = (head: boolean) => (
      <div style={{ borderTop: rule, paddingTop: 'var(--bb-space-s)', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 2fr)', gap: 'var(--bb-space-m)', alignItems: 'start' }} className="wb-glyphs">
        <div style={{ minWidth: 0 }}>
          <span style={{ ...wLabel, color: v('muted') }}>{head ? 'Headings' : 'Body'}</span>
          <div style={{ fontFamily: head ? v('head') : v('body'), fontWeight: (head ? v('head-weight') : v('body-weight')) as unknown as number, fontSize: 'clamp(72px, 13cqi, 180px)', lineHeight: 1, marginTop: 'var(--bb-space-xs)' }}>Aa</div>
          <span style={{ ...wHead('heading'), display: 'block', marginTop: 'var(--bb-space-xs)' }}>{head ? pairing.heading.name : pairing.body.name}</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-s)', minWidth: 0 }}>
          {sets.map((s) => (
            <div key={s.label}>
              <span style={{ ...wLabel, color: v('muted') }}>{s.label}</span>
              <p style={{ margin: '4px 0 0', fontFamily: head ? v('head') : v('body'), fontWeight: (head ? v('head-weight') : v('body-weight')) as unknown as number, fontSize: 'clamp(22px, 3.2cqi, 40px)', lineHeight: 1.2, overflowWrap: 'anywhere' }}>{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    );
    return (
      <Frame {...props} intro="Every letter, number and mark in the two fonts, so you can see how each one draws them.">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(32px, 5cqi, 56px)' }}>{face(true)}{face(false)}</div>
      </Frame>
    );
  }

  /** Each colour from near white to near black, the brand colour itself marked. */
  function ColourTints(props: WebSectionProps) {
    const { copied, copy } = useCopy();
    const brand = props.client.colours;
    const steps = [0.9, 0.75, 0.55, 0.35, 0, 0.25, 0.45, 0.6, 0.75];
    return (
      <Frame {...props} intro={`Each ${props.client.name} colour from its lightest tint to its deepest shade. The brand colour sits in the middle. Click a step to copy its code.`}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(20px, 3cqi, 36px)' }}>
          {brand.map((c) => (
            <div key={c.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 'var(--bb-space-xs)' }}>
                <span style={{ ...wHead('heading') }}>{c.name}</span>
                <span style={{ ...wText('small'), color: v('muted') }}>{c.hex.toUpperCase()}</span>
              </div>
              <div className="wb-tint-row" style={{ display: 'grid', gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))`, borderRadius: w('radius'), overflow: 'hidden', boxShadow: `inset 0 0 0 1px ${v('rule')}` }}>
                {steps.map((t, i) => {
                  const hex = i === 4 ? c.hex.toUpperCase() : mix(c.hex, i < 4 ? '#FFFFFF' : '#000000', t);
                  const ink = textOn(hex, props.client.light, props.client.dark);
                  const id = `tint${c.id}${i}`;
                  return (
                    <button key={i} onClick={() => copy(hex, id)} aria-label={`Copy ${c.name} ${(i + 1) * 100} ${hex}`} className="wb-copy"
                      style={{ background: hex, color: ink, border: 0, padding: 'clamp(8px, 1.2cqi, 14px)', minHeight: i === 4 ? 'clamp(120px, 15cqi, 190px)' : 'clamp(96px, 12cqi, 150px)', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'flex-start', gap: 2, font: 'inherit', cursor: 'copy', minWidth: 0, outline: i === 4 ? `2px solid ${ink}` : undefined, outlineOffset: -6 }}>
                      <span style={{ ...wLabel }}>{(i + 1) * 100}</span>
                      <span className="wb-wide-only" style={{ ...wText('small'), whiteSpace: 'nowrap' }}>{copied === id ? 'Copied' : hex}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </Frame>
    );
  }

  /** The palette as circles, sized by how much each colour is used. */
  function ColourCircles(props: WebSectionProps) {
    const { copied, copy } = useCopy();
    const all = palette(props);
    const size = (i: number) => (i === 0 ? 100 : i === 1 ? 72 : 56);
    return (
      <Frame {...props} intro={`The ${props.client.name} palette, each circle as large as its part in a layout. Click a code to copy it.`}>
        <div className="wb-circles" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: 'clamp(16px, 3cqi, 40px)' }}>
          {all.map((c, i) => (
            <figure key={c.hex} style={{ margin: 0, flex: `0 1 calc(${size(i)} * 0.28cqi + 60px)`, minWidth: 96, display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-xs)' }}>
              <div style={{ aspectRatio: '1', borderRadius: '50%', background: c.hex, boxShadow: `inset 0 0 0 1px ${v('rule')}` }} />
              <figcaption style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                <span style={{ ...wHead('heading') }}>{c.name}</span>
                <button onClick={() => copy(c.hex.toUpperCase(), `circle${c.hex}`)} aria-label={`Copy ${c.name} ${c.hex.toUpperCase()}`} className="wb-copy"
                  style={{ ...wText('small'), display: 'inline-flex', gap: 6, alignItems: 'center', background: 'none', border: 0, padding: 0, color: v('muted'), font: 'inherit', cursor: 'copy', whiteSpace: 'nowrap' }}>
                  {copied === `circle${c.hex}` ? 'Copied' : c.hex.toUpperCase()}<Copy size={12} strokeWidth={1.75} aria-hidden style={{ opacity: 0.6 }} />
                </button>
              </figcaption>
            </figure>
          ))}
        </div>
      </Frame>
    );
  }

  /** Every pair of colours that reads, as words on a background, with its contrast. */
  function ColourPairs(props: WebSectionProps) {
    const all = palette(props);
    const pairs = all.flatMap((bg) => all.filter((fg) => fg.hex !== bg.hex).map((fg) => ({ bg, fg, ratio: contrast(bg.hex, fg.hex) })))
      .filter((p) => p.ratio >= 3)
      .sort((a, b) => b.ratio - a.ratio)
      .slice(0, 9);
    return (
      <Frame {...props} intro={`The ${props.client.name} colours in pairs that read well together: words on a background, with how strong the contrast is.`}>
        <div className="wb-tiles" style={{ '--cols': 3, rowGap: 'clamp(16px, 2.4cqi, 28px)' } as CSSProperties}>
          {pairs.map(({ bg, fg, ratio }) => (
            <div key={bg.hex + fg.hex} style={{ background: bg.hex, color: fg.hex, borderRadius: w('radius'), boxShadow: `inset 0 0 0 1px ${v('rule')}`, padding: 'clamp(18px, 2.6cqi, 32px)', minHeight: 'clamp(150px, 18cqi, 220px)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12, minWidth: 0 }}>
              <span style={{ fontFamily: v('head'), fontWeight: v('head-weight') as unknown as number, fontSize: 'clamp(40px, 6cqi, 72px)', lineHeight: 1 }}>Aa</span>
              <span style={{ display: 'flex', justifyContent: 'space-between', gap: 8, ...wText('small') }}>
                <span>{fg.name} on {bg.name}</span>
                <span style={{ ...wLabel }}>{ratio >= 4.5 ? 'Any text' : 'Large text'} · {ratio.toFixed(1)}:1</span>
              </span>
            </div>
          ))}
        </div>
      </Frame>
    );
  }

  /** Smooth blends between brand colours, for backgrounds and motion, with CSS to copy. */
  function ColourGradients(props: WebSectionProps) {
    const { copied, copy } = useCopy();
    const all = palette(props);
    const [a, b] = [all[0], all[1] ?? all[all.length - 1]];
    const dark = all.find((c) => c.name === 'Dark') ?? all[all.length - 1];
    const light = all.find((c) => c.name === 'Light') ?? all[0];
    const blends = [
      { name: `${a.name} to ${b.name}`, css: `linear-gradient(135deg, ${a.hex} 0%, ${b.hex} 100%)` },
      { name: `${a.name} to ${dark.name}`, css: `linear-gradient(180deg, ${a.hex} 0%, ${dark.hex} 100%)` },
      { name: `${b.name} glow`, css: `radial-gradient(120% 120% at 0% 0%, ${b.hex} 0%, ${a.hex} 55%, ${dark.hex} 100%)` },
      { name: `Soft ${a.name}`, css: `linear-gradient(180deg, ${light.hex} 0%, ${mix(a.hex, '#FFFFFF', 0.7)} 100%)` },
    ];
    return (
      <Frame {...props} intro={`Blends made only from the ${props.client.name} colours, for backgrounds, covers and motion. Click to copy the CSS.`}>
        <div className="wb-tiles" style={{ '--cols': 2, rowGap: 'clamp(16px, 2.4cqi, 28px)' } as CSSProperties}>
          {blends.map((g, i) => (
            <figure key={i} style={{ margin: 0, minWidth: 0 }}>
              <div style={{ aspectRatio: '16 / 9', background: g.css, borderRadius: w('radius'), boxShadow: `inset 0 0 0 1px ${v('rule')}` }} />
              <figcaption style={{ marginTop: 'var(--bb-space-xs)', display: 'flex', flexDirection: 'column', gap: 2 }}>
                <span style={{ ...wHead('heading') }}>{g.name}</span>
                <Code k="CSS" value={g.css} copied={copied} copy={copy} />
              </figcaption>
            </figure>
          ))}
        </div>
      </Frame>
    );
  }

  const extra: Partial<Record<SectionType, Record<string, (p: WebSectionProps) => ReactElement>>> = {
    colour: { stack: ColourStack, swatches: ColourSwatches, tints: ColourTints, circles: ColourCircles, pairs: ColourPairs, gradients: ColourGradients },
    logo: { backgrounds: LogoBackgrounds },
    typography: { glyphs: TypeGlyphs },
  };
  for (const [type, more] of Object.entries(researchLayouts(skin)) as [SectionType, Record<string, (p: WebSectionProps) => ReactElement>][]) {
    extra[type] = { ...extra[type], ...more };
  }

  /** The look's own section, or one of these when its layout is picked. */
  return function wrap(type: SectionType, Base: WebSection): WebSection {
    return function Section(props: WebSectionProps) {
      const Alt = extra[type]?.[props.section.layout];
      return Alt ? <Alt {...props} /> : <Base {...props} />;
    };
  };
}

/** Do and don't, for Wrong ways: the logo right beside each mistake. */
export function MisusePairs({ cases, right, bg }: { cases: { says: string; bg: string; art: ReactNode }[]; right: ReactNode; bg: string }) {
  const tile = (b: string, art: ReactNode) => (
    <div style={{ aspectRatio: '4 / 3', background: b, borderRadius: w('radius'), display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', boxShadow: `inset 0 0 0 1px ${v('rule')}` }}>{art}</div>
  );
  return (
    <div className="wb-tiles" style={{ '--cols': 2, rowGap: 'clamp(24px, 3.4cqi, 40px)' } as CSSProperties}>
      {cases.map((k) => (
        <div key={k.says} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--bb-space-xs)', minWidth: 0 }}>
          <figure style={{ margin: 0 }}>{tile(bg, right)}<figcaption style={{ ...wText('small'), display: 'flex', alignItems: 'center', gap: '0.4em', marginTop: 'var(--bb-space-xs)' }}><Check size={14} strokeWidth={2} aria-hidden />Do</figcaption></figure>
          <figure style={{ margin: 0 }}>{tile(k.bg, k.art)}<figcaption style={{ ...wText('small'), display: 'flex', alignItems: 'center', gap: '0.4em', marginTop: 'var(--bb-space-xs)', color: v('primary-ink') }}><X size={14} strokeWidth={2} aria-hidden />Don't {k.says}</figcaption></figure>
        </div>
      ))}
    </div>
  );
}
