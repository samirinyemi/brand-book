import type { CSSProperties, ReactElement, ReactNode } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { cmykLabel, rgbLabel, textOn } from '../lib/colour';
import type { SectionType } from '../lib/sections';
import type { WebSection, WebSectionProps, WebTokens } from '../templates/types';
import { FitLogo, useCopy } from './web';
import type { Skin } from './web-sections';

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

  const extra: Partial<Record<SectionType, Record<string, (p: WebSectionProps) => ReactElement>>> = {
    colour: { stack: ColourStack, swatches: ColourSwatches },
    logo: { backgrounds: LogoBackgrounds },
    typography: { glyphs: TypeGlyphs },
  };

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
