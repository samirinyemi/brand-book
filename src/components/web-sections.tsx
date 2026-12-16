import type { CSSProperties, ReactNode } from 'react';
import { X } from 'lucide-react';
import type { SectionType } from '../lib/sections';
import type { WebSection, WebSectionProps, WebTokens } from '../templates/types';
import { bookColours } from './book';
import { Editable, FitLogo } from './web';

/**
 * The sections a designer can add to any book: a statement, principles,
 * tone of voice, wrong ways with the logo, and a blank section. They are
 * drawn once here and dressed by each template: its frame (the opening with
 * the number, title and first line), its rules and its corners, and its
 * colour, font and size variables. So an added section always matches the
 * book it is added to.
 */
export interface Skin {
  /** The template's section opening, wrapped around the section's content. */
  Frame: (props: WebSectionProps & { intro: string; children: ReactNode }) => ReactNode;
  /** The template's dividing rule, such as "1px solid var(--bb-rule)". */
  rule: string;
  /** How the template bends a logo the wrong way, for Wrong ways. */
  misuse: { stretch: number; rotate: number; hue: number; shadow: number };
}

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
const statementSize = 'clamp(30px, 5.2cqi, 76px)';

export function extraSections(skin: Skin): Record<Extract<SectionType, 'statement' | 'principles' | 'voice' | 'misuse' | 'text'>, WebSection> {
  const { Frame, rule } = skin;

  function Statement(props: WebSectionProps) {
    const { client, section, number } = props;
    const fallback = `${client.name} makes the everyday a little better, and says so plainly.`;
    const words = (style: CSSProperties) => (
      <Editable as="p" section={section} field="statement" fallback={fallback} multiline style={{ ...wHead('title'), fontSize: statementSize, lineHeight: 1.08, ...style }} />
    );
    const label = (
      <div style={{ ...wLabel, display: 'flex', gap: '1em' }}>
        <span>{two(number)}</span>
        <Editable section={section} field="title" fallback={section.title} />
      </div>
    );
    if (section.layout === 'colour') {
      return (
        <div style={{ marginTop: w('section-gap'), background: v('primary'), color: v('on-primary') }}>
          <div className="wb-wrap" style={{ minHeight: 'clamp(420px, 62cqi, 760px)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 'clamp(40px, 8cqi, 96px)', paddingTop: w('pad'), paddingBottom: w('pad') }}>
            {label}
            {words({ maxWidth: '17em' })}
          </div>
        </div>
      );
    }
    if (section.layout === 'centred') {
      return (
        <div className="wb-wrap" style={{ paddingTop: w('section-gap'), textAlign: 'center' }}>
          <div style={{ borderTop: rule, paddingTop: 'var(--bb-space-s)', display: 'flex', justifyContent: 'center', color: v('muted') }}>{label}</div>
          <div style={{ minHeight: 'clamp(320px, 46cqi, 560px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {words({ maxWidth: '15em', marginInline: 'auto' })}
          </div>
        </div>
      );
    }
    return (
      <Frame {...props} intro="The line to remember. It sets the tone for everything after it.">
        {words({ maxWidth: '18em' })}
      </Frame>
    );
  }

  const PRINCIPLES = [
    ['Say it plainly', 'Short words and short sentences. If a line needs explaining, it gets rewritten.'],
    ['Made with care', 'Every detail is checked before it goes out. Small things are where trust is won.'],
    ['Leave room', 'Space around things lets them breathe. When in doubt, take something away.'],
  ];

  function Principles(props: WebSectionProps) {
    const { client, section } = props;
    const items = PRINCIPLES.map(([t, b], i) => ({
      n: two(i + 1),
      title: <Editable as="h3" section={section} field={`p${i + 1}`} fallback={t} style={{ ...wHead('heading'), fontSize: section.layout === 'list' ? `calc(${w('heading-size')} * 1.6)` : undefined }} />,
      body: <Editable as="p" section={section} field={`p${i + 1}b`} fallback={b} multiline style={{ margin: 0, color: v('muted'), maxWidth: '30em' }} />,
    }));
    return (
      <Frame {...props} intro={`Three ideas behind every choice ${client.name} makes.`}>
        {section.layout === 'list' ? (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {items.map((k) => (
              <div key={k.n} className="wb-grid" style={{ borderTop: rule, padding: 'clamp(20px, 3cqi, 36px) 0', alignItems: 'baseline' }}>
                <span {...cell(2, undefined, { ...wHead('title'), fontSize: `calc(${w('title-size')} * 0.6)`, color: v('primary-ink') })}>{k.n}</span>
                <div {...cell(5, 3)}>{k.title}</div>
                <div {...cell(5, 8)}>{k.body}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="wb-tiles" style={{ '--cols': 3, rowGap: 'clamp(28px, 4cqi, 48px)' } as CSSProperties}>
            {items.map((k) => (
              <div key={k.n} style={{ borderTop: rule, paddingTop: 'var(--bb-space-s)', display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-s)', minWidth: 0 }}>
                <span style={{ ...wLabel, color: v('primary-ink') }}>{k.n}</span>
                {k.title}
                {k.body}
              </div>
            ))}
          </div>
        )}
      </Frame>
    );
  }

  const TRAITS = [['Clear', 'Cold'], ['Warm', 'Gushing'], ['Confident', 'Loud']];

  function Voice(props: WebSectionProps) {
    const { client, section } = props;
    const is = (i: number) => <Editable section={section} field={`is${i + 1}`} fallback={TRAITS[i][0]} />;
    const not = (i: number) => <Editable section={section} field={`not${i + 1}`} fallback={TRAITS[i][1]} />;
    const example = (
      <div className="wb-tiles" style={{ '--cols': 2, marginTop: 'clamp(32px, 5cqi, 56px)' } as CSSProperties}>
        {[
          { label: 'Say this', field: 'say', fallback: 'Your order is on its way. It will be with you on Friday.', ink: v('dark'), bg: v('light'), edge: true },
          { label: 'Not this', field: 'notsay', fallback: 'We are absolutely thrilled to inform you that your order has now been dispatched!', ink: v('light'), bg: v('dark'), edge: false },
        ].map((k) => (
          <div key={k.field} style={{ background: k.bg, color: k.ink, borderRadius: w('radius'), padding: 'clamp(20px, 3cqi, 36px)', display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-m)', boxShadow: k.edge ? `inset 0 0 0 1px ${v('rule')}` : 'none', minWidth: 0 }}>
            <span style={{ ...wLabel, opacity: 0.7 }}>{k.label}</span>
            <Editable as="p" section={section} field={k.field} fallback={k.fallback} multiline style={{ ...wHead('heading'), margin: 0 }} />
          </div>
        ))}
      </div>
    );
    return (
      <Frame {...props} intro={`How ${client.name} sounds, in writing and out loud.`}>
        {section.layout === 'cards' ? (
          <div className="wb-tiles" style={{ '--cols': 3 } as CSSProperties}>
            {TRAITS.map((_, i) => (
              <div key={i} style={{ border: `1px solid ${v('rule')}`, borderRadius: w('radius'), padding: 'clamp(18px, 2.6cqi, 28px)', display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-xs)', minHeight: 'clamp(160px, 18cqi, 220px)', justifyContent: 'space-between', minWidth: 0 }}>
                <span style={{ ...wHead('heading'), fontSize: `calc(${w('heading-size')} * 1.5)` }}>{is(i)}</span>
                <span style={{ color: v('muted') }}>but never <span style={{ textDecoration: 'line-through' }}>{not(i)}</span></span>
              </div>
            ))}
          </div>
        ) : (
          <div className="wb-grid">
            {[{ label: 'We are', cells: is, struck: false }, { label: 'We are not', cells: not, struck: true }].map((col, c) => (
              <div key={col.label} {...cell(6, c ? 7 : undefined, { display: 'flex', flexDirection: 'column' })}>
                <span style={{ ...wLabel, color: v('muted'), marginBottom: 'var(--bb-space-xs)' }}>{col.label}</span>
                {TRAITS.map((_, i) => (
                  <span key={i} style={{ ...wHead('heading'), fontSize: `calc(${w('heading-size')} * 1.6)`, borderTop: rule, padding: 'var(--bb-space-s) 0', color: col.struck ? v('muted') : undefined, textDecoration: col.struck ? 'line-through' : undefined }}>{col.cells(i)}</span>
                ))}
              </div>
            ))}
          </div>
        )}
        {example}
      </Frame>
    );
  }

  function Misuse(props: WebSectionProps) {
    const { client, section } = props;
    const c = bookColours(client);
    const m = skin.misuse;
    const onDark = client.logo.tone === 'light';
    const bg = onDark ? c.dark : c.light;
    const logo = (style?: CSSProperties) => (
      <div style={{ width: '54%', height: '36%', ...style }}><FitLogo logo={client.logo} /></div>
    );
    const cases: { says: string; bg: string; art: ReactNode }[] = [
      { says: 'stretch or squash it', bg, art: logo({ transform: `scaleX(${m.stretch})`, width: `${54 / m.stretch}%` }) },
      { says: 'tilt or turn it', bg, art: logo({ transform: `rotate(${m.rotate}deg)` }) },
      { says: 'change its colours', bg, art: logo({ filter: `hue-rotate(${m.hue}deg)` }) },
      { says: 'add shadows or effects', bg, art: logo({ filter: `drop-shadow(0 ${m.shadow / 2}px ${m.shadow / 2}px ${c.dark})` }) },
      { says: 'put it where it gets lost', bg: onDark ? c.light : c.primary, art: logo() },
      {
        says: 'crowd it', bg,
        art: (
          <div style={{ position: 'relative', width: '54%', height: '36%' }}>
            <FitLogo logo={client.logo} />
            <span style={{ ...wLabel, position: 'absolute', right: '-8%', top: '-28%', background: v('secondary'), color: v('on-secondary'), padding: '3px 8px', borderRadius: w('radius') }}>New</span>
          </div>
        ),
      },
    ];
    const row = section.layout === 'row';
    return (
      <Frame {...props} intro="Keep the logo as it is. These are the most common mistakes, and each one makes the brand look careless.">
        <div className={row ? 'wb-scroll-row' : 'wb-tiles'} style={row ? undefined : ({ '--cols': 3, rowGap: 'clamp(20px, 3cqi, 32px)' } as CSSProperties)}>
          {cases.map((k) => (
            <figure key={k.says} style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-xs)', minWidth: 0, ...(row ? { flex: '0 0 clamp(220px, 30cqi, 320px)' } : {}) }}>
              <div style={{ aspectRatio: '4 / 3', background: k.bg, borderRadius: w('radius'), display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', boxShadow: k.bg === c.light ? `inset 0 0 0 1px ${v('rule')}` : 'none' }}>
                {k.art}
              </div>
              <figcaption style={{ ...wText('small'), display: 'flex', alignItems: 'center', gap: '0.4em' }}>
                <X size={14} strokeWidth={2} aria-hidden />Don't {k.says}
              </figcaption>
            </figure>
          ))}
        </div>
      </Frame>
    );
  }

  function Text(props: WebSectionProps) {
    const { section } = props;
    const lead = <Editable as="p" section={section} field="lead" fallback="A short line that says what this section is about." multiline style={{ ...wHead('heading'), margin: 0 }} />;
    const body = (
      <Editable as="p" section={section} field="body" multiline style={{ margin: 0, maxWidth: '62ch' }}
        fallback={'Write anything this guide needs that the other sections don\'t cover: a story, a rule, or a note for the people who use the brand.\n\nPress Enter for a new paragraph.'} />
    );
    return (
      <Frame {...props} intro="Your own words, laid out like the rest of the guide.">
        {section.layout === 'wide' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-m)' }}>{lead}{body}</div>
        ) : (
          <div className="wb-grid">
            <div {...cell(5)}>{lead}</div>
            <div {...cell(6, 7)}>{body}</div>
          </div>
        )}
      </Frame>
    );
  }

  return { statement: Statement, principles: Principles, voice: Voice, misuse: Misuse, text: Text };
}
