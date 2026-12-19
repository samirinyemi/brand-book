import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Check, Copy, RotateCcw, X } from 'lucide-react';
import type { Logo } from '../lib/client';
import { bezierCss, motionCss, motionStyle, MOTION_STYLES, type Bezier, type MotionStyle } from '../lib/motion';
import { inlineSvg } from '../lib/svg';
import type { SectionType } from '../lib/sections';
import type { WebSection, WebSectionProps, WebTokens } from '../templates/types';
import { bookColours } from './book';
import { readItems } from '../lib/media';
import { MediaGrid, MotionInUse } from './media';
import { MisusePairs } from './layouts';
import { Editable, FitLogo, ScaleBox, useCopy, useEditing } from './web';
import { CoverBackdrop, coverLogo } from './covers';
import { coverSettings } from './section-controls';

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

/**
 * Two more openings for any look: the logo centred on Light, or the logo
 * alone and large on the main colour. The look's own cover stays the first.
 */
export function AltIntro({ client, section, sections }: WebSectionProps) {
  const c = bookColours(client);
  const facts = [['Sections', two(sections.length)], ['Version', '1.0'], ['Formats', 'Web and PDF']];
  const n = client.name.length;
  const nameSize = n > 22 ? 0.5 : n > 12 ? 0.7 : 1;
  if (section.layout === 'logo') {
    const onDark = client.logo.tone === 'light';
    return (
      <CoverBackdrop client={client} section={section} base={onDark ? v('dark') : v('primary')} ink={onDark ? v('light') : v('on-primary')} shade="even">
        <div className="wb-wrap" style={{ minHeight: 'max(560px, var(--bw-cover-h, 100svh))', display: 'flex', flexDirection: 'column', paddingTop: w('pad'), paddingBottom: w('pad') }}>
          <div style={{ ...wLabel, display: 'flex', justifyContent: 'space-between', gap: '1em' }}>
            <span>{client.name}</span><span>Brand guidelines</span>
          </div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'clamp(40px, 8cqi, 120px) 0' }}>
            <div style={{ width: 'min(62%, 720px)', aspectRatio: `${client.logo.width} / ${client.logo.height}`, maxHeight: '46svh' }}>
              <FitLogo logo={client.logo} colour={coverLogo(client, section, onDark ? undefined : 'var(--bb-on-primary)')} move="logo" />
            </div>
          </div>
          <div className="wb-tiles" data-keep="" style={{ '--cols': 3, paddingTop: 'var(--bb-space-s)', borderTop: '1px solid currentColor', ...wText('small') } as CSSProperties}>
            {facts.map(([k, val]) => <div key={k}><div style={{ opacity: 0.7 }}>{k}</div><div>{val}</div></div>)}
          </div>
        </div>
      </CoverBackdrop>
    );
  }
  // Centred, on Light.
  const onDark = client.logo.tone === 'light';
  const pictured = coverSettings(section.text).media.length > 0;
  return (
    <CoverBackdrop client={client} section={section} base={onDark ? v('dark') : v('light')} ink={onDark ? v('light') : v('dark')} shade="even">
      <div className="wb-wrap" style={{ minHeight: 'max(560px, var(--bw-cover-h, 100svh))', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 'clamp(24px, 4cqi, 48px)', paddingTop: w('pad'), paddingBottom: w('pad') }}>
        <div style={{ height: 'clamp(72px, 12cqi, 160px)', aspectRatio: `${client.logo.width} / ${client.logo.height}`, maxWidth: '70%' }}>
          <FitLogo logo={client.logo} colour={coverLogo(client, section, undefined)} move="logo" />
        </div>
        <Editable as="h1" section={section} field="cover-title" fallback={client.name} multiline style={{ ...wHead('display'), fontSize: `calc(${w('display-size')} * ${nameSize * 0.8})`, overflowWrap: 'break-word', maxWidth: '100%' }} />
        <Editable as="p" section={section} field="cover-line" fallback={`The ${client.name} logo, colours and type, and how to use them.`} multiline style={{ ...wText('lead'), margin: 0, maxWidth: '30em', color: onDark || pictured ? undefined : v('muted') }} />
        <div style={{ display: 'flex', gap: 'clamp(20px, 4cqi, 56px)', ...wText('small'), flexWrap: 'wrap', justifyContent: 'center' }}>
          {facts.map(([k, val]) => <span key={k}><span style={{ opacity: 0.6 }}>{k} </span>{val}</span>)}
          <span style={{ display: 'inline-flex', gap: 6 }} aria-hidden>{[...client.colours.map((k) => k.hex), c.dark].slice(0, 5).map((hex, i) => <span key={i} style={{ width: 14, height: 14, borderRadius: 7, background: hex, boxShadow: 'inset 0 0 0 1px rgba(127,127,127,0.3)' }} />)}</span>
        </div>
      </div>
    </CoverBackdrop>
  );
}

/** Applications as a wall: every piece pinned up together on one surface. */
export function ApplicationsWall({ card, post, story, caption, radius }: {
  card: { w: number; h: number; front: ReactNode; back: ReactNode };
  post: { size: number; node: ReactNode };
  story: { w: number; h: number; node: ReactNode };
  caption: (text: string) => ReactNode;
  radius: string;
}) {
  return (
    <div style={{ background: `color-mix(in srgb, ${v('dark')} 6%, ${v('light')})`, borderRadius: w('radius'), padding: 'clamp(20px, 4cqi, 56px)' }}>
      <div className="wb-grid" style={{ alignItems: 'start', rowGap: 'clamp(20px, 3cqi, 36px)' }}>
        <div {...cell(5)}><ScaleBox width={post.size} height={post.size} style={{ borderRadius: radius, boxShadow: '0 18px 40px rgba(0,0,0,0.14)' }}>{post.node}</ScaleBox>{caption('Post')}</div>
        <div {...cell(3, undefined, { maxWidth: 320, width: '100%', justifySelf: 'center' })}><ScaleBox width={story.w} height={story.h} style={{ borderRadius: radius, boxShadow: '0 18px 40px rgba(0,0,0,0.14)' }}>{story.node}</ScaleBox>{caption('Story')}</div>
        <div {...cell(4, undefined, { display: 'flex', flexDirection: 'column', gap: 'clamp(16px, 2.4cqi, 28px)' })}>
          <div style={{ transform: 'rotate(-2deg)' }}><ScaleBox width={card.w} height={card.h} style={{ borderRadius: radius, boxShadow: '0 14px 30px rgba(0,0,0,0.16)' }}>{card.front}</ScaleBox></div>
          <div style={{ transform: 'rotate(1.5deg)' }}><ScaleBox width={card.w} height={card.h} style={{ borderRadius: radius, boxShadow: '0 14px 30px rgba(0,0,0,0.16)' }}>{card.back}</ScaleBox></div>
          {caption('Business card, front and back')}
        </div>
      </div>
    </div>
  );
}

/** Type in use: the two fonts setting a short editorial page, so the pairing is seen working. */
export function TypeInUse({ client, section, rule }: WebSectionProps & { rule: string }) {
  return (
    <div style={{ borderTop: rule, paddingTop: 'clamp(24px, 4cqi, 48px)', marginTop: 'clamp(20px, 3cqi, 36px)' }}>
      <div className="wb-grid" style={{ rowGap: 'clamp(20px, 3cqi, 32px)' }}>
        <span {...cell(12, undefined, { ...wLabel, color: v('primary-ink') })}>Journal · {client.name}</span>
        <div {...cell(10)}>
          <Editable as="h3" section={section} field="sample-head" fallback="Good things take the time they need." multiline
            style={{ ...wHead('display'), fontSize: 'clamp(40px, 7.4cqi, 112px)', lineHeight: 1.02 }} />
        </div>
        <div {...cell(7)}>
          <Editable as="p" section={section} field="sample-lead" fallback={`How ${client.name} works, and why we keep it simple.`} multiline
            style={{ ...wText('lead'), margin: 0, color: v('muted') }} />
        </div>
        <div {...cell(6, undefined, { display: 'flex', flexDirection: 'column', gap: '1em' })}>
          <Editable as="p" section={section} field="sample-body" multiline style={{ margin: 0, maxWidth: '62ch' }}
            fallback={'Headings use the heading font, large and tight. Everything you read for longer uses the body font, at a size and spacing made for reading.\n\nKeep lines between 60 and 75 characters, and let the space between paragraphs do the work of rules and boxes.'} />
        </div>
        <div {...cell(5, 8)}>
          <Editable as="p" section={section} field="sample-quote" fallback="Clear type is a kindness to the reader." multiline
            style={{ ...wHead('heading'), fontSize: `calc(${w('heading-size')} * 1.5)`, lineHeight: 1.15, margin: 0, color: v('primary-ink'), borderLeft: rule, paddingLeft: 'var(--bb-space-s)' }} />
        </div>
      </div>
    </div>
  );
}

export function extraSections(skin: Skin): Record<Extract<SectionType, 'statement' | 'principles' | 'voice' | 'misuse' | 'motion' | 'text'>, WebSection> {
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
    if (section.layout === 'card') {
      return (
        <div className="wb-wrap" style={{ paddingTop: w('section-gap') }}>
          <div style={{ borderTop: rule, paddingTop: 'var(--bb-space-s)', color: v('muted'), marginBottom: 'var(--bb-space-m)' }}>{label}</div>
          <div style={{ background: `color-mix(in srgb, ${v('dark')} 5%, ${v('light')})`, borderRadius: `calc(${w('radius')} * 2)`, padding: 'clamp(40px, 9cqi, 140px) clamp(24px, 7cqi, 110px)', textAlign: 'center' }}>
            {words({ maxWidth: '16em', marginInline: 'auto', textTransform: 'uppercase', letterSpacing: '-0.01em', fontSize: `calc(${statementSize} * 0.9)` })}
            <Editable as="p" section={section} field="summary" fallback="What we believe, in one line." style={{ ...wText('small'), color: v('muted'), margin: 'var(--bb-space-m) 0 0' }} />
          </div>
        </div>
      );
    }
    if (section.layout === 'side') {
      return (
        <div style={{ marginTop: w('section-gap'), background: `color-mix(in srgb, ${v('primary')} 12%, ${v('light')})` }}>
          <div className="wb-wrap" style={{ paddingTop: 'clamp(48px, 9cqi, 140px)', paddingBottom: 'clamp(48px, 9cqi, 140px)' }}>
            <div className="wb-grid" style={{ rowGap: 'var(--bb-space-m)', alignItems: 'start' }}>
              <div {...cell(3, undefined, { color: v('primary-ink'), borderTop: '1px solid currentColor', paddingTop: 'var(--bb-space-s)' })}>{label}</div>
              <div {...cell(9, 4)}>{words({ maxWidth: '20em' })}</div>
            </div>
          </div>
        </div>
      );
    }
    if (section.layout === 'quote') {
      return (
        <Frame {...props} intro="The line to remember. It sets the tone for everything after it.">
          <Editable as="p" section={section} field="quote" fallback="“Better, every day.”" style={{ ...wHead('heading'), color: v('primary-ink'), margin: '0 0 var(--bb-space-m)' }} />
          {words({ maxWidth: '20em' })}
          <Editable as="p" section={section} field="summary" fallback="What we believe, in one line." style={{ ...wText('lead'), color: v('muted'), margin: 'var(--bb-space-m) 0 0', borderTop: rule, paddingTop: 'var(--bb-space-s)', maxWidth: '32em' }} />
        </Frame>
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
      body: <Editable as="p" section={section} field={`p${i + 1}b`} fallback={b} multiline style={{ margin: 0, color: section.layout === 'numbers' ? 'inherit' : v('muted'), maxWidth: '30em' }} />,
    }));
    if (section.layout === 'pillars') {
      return (
        <Frame {...props} intro={`Three ideas behind every choice ${client.name} makes.`}>
          <div className="wb-tiles" style={{ '--cols': 3, rowGap: 'clamp(20px, 3cqi, 32px)' } as CSSProperties}>
            {items.map((k) => (
              <div key={k.n} style={{ background: `color-mix(in srgb, ${v('dark')} 5%, ${v('light')})`, borderRadius: `calc(${w('radius')} * 2)`, padding: 'clamp(24px, 4cqi, 52px) clamp(18px, 2.6cqi, 32px)', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--bb-space-s)', minWidth: 0 }}>
                <span style={{ ...wLabel, color: v('primary-ink') }}>{k.n}</span>
                <div style={{ textTransform: 'uppercase' }}>{k.title}</div>
                <span aria-hidden style={{ width: '40%', borderTop: `1px dashed ${v('rule')}` }} />
                {k.body}
              </div>
            ))}
          </div>
        </Frame>
      );
    }
    if (section.layout === 'grid') {
      const four = [...items, {
        n: '04',
        title: <Editable as="h3" section={section} field="p4" fallback="Keep promises" style={wHead('heading')} />,
        body: <Editable as="p" section={section} field="p4b" fallback="Say what we will do, then do it, on time." multiline style={{ margin: 0, color: v('muted'), maxWidth: '30em' }} />,
      }];
      return (
        <Frame {...props} intro={`Four ideas behind every choice ${client.name} makes.`}>
          <div className="wb-tiles" style={{ '--cols': 2, rowGap: 'clamp(32px, 5cqi, 64px)', columnGap: 'clamp(24px, 5cqi, 80px)' } as CSSProperties}>
            {four.map((k) => (
              <div key={k.n} style={{ borderTop: rule, paddingTop: 'var(--bb-space-s)', display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-s)', minWidth: 0 }}>
                <div style={{ color: v('primary-ink'), fontSize: '1.25em' }}>{k.title}</div>
                {k.body}
              </div>
            ))}
          </div>
        </Frame>
      );
    }
    return (
      <Frame {...props} intro={`Three ideas behind every choice ${client.name} makes.`}>
        {section.layout === 'numbers' ? (
          <div className="wb-tiles" style={{ '--cols': 3 } as CSSProperties}>
            {items.map((k) => (
              <div key={k.n} style={{ background: v('primary'), color: v('on-primary'), borderRadius: w('radius'), padding: 'clamp(20px, 3cqi, 36px)', display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-s)', minHeight: 'clamp(260px, 30cqi, 420px)', minWidth: 0 }}>
                <span style={{ ...wHead('display'), fontSize: 'clamp(64px, 11cqi, 160px)', lineHeight: 0.9 }}>{k.n}</span>
                <div style={{ flex: 1 }} />
                <div style={{ color: 'inherit' }}>{k.title}</div>
                <div style={{ opacity: 0.85 }}>{k.body}</div>
              </div>
            ))}
          </div>
        ) : section.layout === 'list' ? (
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
  const HOW = ['Use short words and say the point first.', 'Write like a person, and thank people plainly.', 'State what we know, without shouting it.'];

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
    if (section.layout === 'examples') {
      const ex = [
        ['Thanks for waiting. Your order left today.', 'Say the news first', 'Lead with what the reader wants to know.'],
        ['That didn’t work. Try the card again, or use another.', 'Own the problem', 'Say what went wrong and what to do next.'],
        ['New in: the spring range.', 'Keep it short', 'Five words beat fifteen when they say the same.'],
        ['We’re here from 9 to 6, every weekday.', 'Be specific', 'Times, dates and names, not "soon" and "someone".'],
      ];
      return (
        <Frame {...props} intro={`How ${client.name} sounds, shown in lines we would really write.`}>
          <div className="wb-tiles" style={{ '--cols': 2, rowGap: 'clamp(28px, 4cqi, 48px)' } as CSSProperties}>
            {ex.map(([line, head, note], i) => (
              <figure key={i} style={{ margin: 0, minWidth: 0 }}>
                <div style={{ background: `color-mix(in srgb, ${v('dark')} 5%, ${v('light')})`, borderRadius: `calc(${w('radius')} * 2)`, padding: 'clamp(28px, 5cqi, 64px) clamp(20px, 3.4cqi, 44px)', minHeight: 'clamp(180px, 22cqi, 300px)', display: 'flex', alignItems: 'center' }}>
                  <Editable as="p" section={section} field={`ex${i + 1}`} fallback={line} multiline style={{ ...wHead('heading'), fontSize: `calc(${w('heading-size')} * 1.4)`, margin: 0 }} />
                </div>
                <figcaption style={{ marginTop: 'var(--bb-space-s)' }}>
                  <Editable as="span" section={section} field={`ex${i + 1}h`} fallback={head} style={{ ...wHead('body'), display: 'block' }} />
                  <Editable as="span" section={section} field={`ex${i + 1}n`} fallback={note} style={{ ...wText('small'), color: v('muted') }} />
                </figcaption>
              </figure>
            ))}
          </div>
        </Frame>
      );
    }
    if (section.layout === 'spectrum') {
      return (
        <Frame {...props} intro={`Where ${client.name} sits between two ways of sounding. Lean to the left; never reach the right.`}>
          <div className="wb-tiles" style={{ '--cols': 3, gap: 0, borderRadius: w('radius'), overflow: 'hidden' } as CSSProperties}>
            {TRAITS.map((_, i) => (
              <div key={i} style={{ background: i % 2 ? `color-mix(in srgb, ${v('primary')} 18%, ${v('light')})` : v('primary'), color: i % 2 ? v('dark') : v('on-primary'), padding: 'clamp(24px, 4cqi, 52px) clamp(18px, 2.6cqi, 32px)', minHeight: 'clamp(200px, 24cqi, 320px)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 'var(--bb-space-m)', minWidth: 0 }}>
                <span style={{ ...wHead('heading'), fontSize: `calc(${w('heading-size')} * 1.7)`, lineHeight: 1.05, overflowWrap: 'break-word', minWidth: 0 }}>{is(i)}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.6em', ...wText('body') }}><span aria-hidden>→</span><span style={{ textDecoration: 'line-through', opacity: 0.8 }}>{not(i)}</span></span>
              </div>
            ))}
          </div>
          {example}
        </Frame>
      );
    }
    if (section.layout === 'ledger') {
      const rows = [
        ['A headline', 'Fresh bread, every morning.', 'The ultimate artisanal bakery experience awaits you!'],
        ['An error', 'We couldn’t save that. Check your connection and try again.', 'Error 0x80. Operation failed.'],
        ['A button', 'Book a table', 'Click here to proceed'],
      ];
      return (
        <Frame {...props} intro={`What ${client.name} would write, and what it wouldn't, for the places words turn up most.`}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {rows.map(([where, yes, no], i) => (
              <div key={i} className="wb-grid" style={{ borderTop: rule, padding: 'clamp(20px, 3cqi, 32px) 0', rowGap: 'var(--bb-space-s)', alignItems: 'start' }}>
                <span {...cell(3)}><Editable as="span" section={section} field={`l${i + 1}`} fallback={where} style={{ ...wLabel, color: v('muted') }} /></span>
                <div {...cell(9, 4, { display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-s)' })}>
                  <div style={{ display: 'flex', gap: 'var(--bb-space-s)', alignItems: 'stretch' }}>
                    <span aria-hidden style={{ width: 4, background: v('primary'), borderRadius: 2, flex: 'none' }} />
                    <span><span style={{ ...wLabel, color: v('primary-ink'), display: 'block' }}>Do</span><Editable as="span" section={section} field={`l${i + 1}y`} fallback={yes} style={{ ...wHead('heading') }} /></span>
                  </div>
                  <div style={{ display: 'flex', gap: 'var(--bb-space-s)', alignItems: 'stretch', color: v('muted') }}>
                    <span aria-hidden style={{ width: 4, background: v('rule'), borderRadius: 2, flex: 'none' }} />
                    <span><span style={{ ...wLabel, display: 'block' }}>Don’t</span><Editable as="span" section={section} field={`l${i + 1}n`} fallback={no} style={{ textDecoration: 'line-through' }} /></span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Frame>
      );
    }
    return (
      <Frame {...props} intro={`How ${client.name} sounds, in writing and out loud.`}>
        {section.layout === 'table' ? (
          <div role="table" aria-label="Tone of voice">
            <div role="row" className="wb-grid" style={{ ...wLabel, color: v('muted'), paddingBottom: 'var(--bb-space-xs)' }}>
              <span role="columnheader" {...cell(4)}>We are</span>
              <span role="columnheader" {...cell(4, 5)}>But not</span>
              <span role="columnheader" {...cell(4, 9)}>So we</span>
            </div>
            {TRAITS.map((_, i) => (
              <div role="row" key={i} className="wb-grid" style={{ borderTop: rule, padding: 'var(--bb-space-s) 0', alignItems: 'baseline' }}>
                <span role="cell" {...cell(4, undefined, { ...wHead('heading'), fontSize: `calc(${w('heading-size')} * 1.3)` })}>{is(i)}</span>
                <span role="cell" {...cell(4, 5, { ...wHead('heading'), fontSize: `calc(${w('heading-size')} * 1.3)`, color: v('muted'), textDecoration: 'line-through' })}>{not(i)}</span>
                <span role="cell" {...cell(4, 9, { color: v('muted') })}><Editable section={section} field={`how${i + 1}`} fallback={HOW[i]} /></span>
              </div>
            ))}
          </div>
        ) : section.layout === 'cards' ? (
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
    const intro = "Keep the logo as it is. These are the most common mistakes, and each one makes the brand look careless.";
    if (section.layout === 'pairs') {
      return <Frame {...props} intro="The logo as it should be, beside each common mistake. If it doesn't look like the left, it's wrong."><MisusePairs cases={cases} right={logo()} bg={bg} /></Frame>;
    }
    if (section.layout === 'large') {
      return (
        <Frame {...props} intro={intro}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(32px, 5cqi, 56px)' }}>
            {cases.map((k, i) => (
              <figure key={k.says} className="wb-misuse-large" style={{ margin: 0, display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: 'var(--bb-space-m)', alignItems: 'end' }}>
                <div style={{ aspectRatio: '16 / 9', background: k.bg, borderRadius: w('radius'), display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', boxShadow: k.bg === c.light ? `inset 0 0 0 1px ${v('rule')}` : 'none' }}>{k.art}</div>
                <figcaption style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-xs)', borderTop: rule, paddingTop: 'var(--bb-space-s)' }}>
                  <span style={{ ...wLabel, color: v('muted') }}>{two(i + 1)}</span>
                  <span style={{ ...wHead('heading'), display: 'flex', alignItems: 'center', gap: '0.4em' }}><X size={18} strokeWidth={2} aria-hidden />Don't {k.says}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </Frame>
      );
    }
    if (section.layout === 'badges') {
      return (
        <Frame {...props} intro={intro}>
          <div className="wb-tiles" style={{ '--cols': 2, rowGap: 'clamp(24px, 3.4cqi, 40px)' } as CSSProperties}>
            {cases.map((k) => (
              <figure key={k.says} style={{ margin: 0, minWidth: 0 }}>
                <div style={{ position: 'relative', aspectRatio: '16 / 9', background: k.bg === c.light ? `color-mix(in srgb, ${v('dark')} 4%, ${v('light')})` : k.bg, borderRadius: w('radius'), display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                  {k.art}
                  <span aria-label="Not allowed" style={{ position: 'absolute', left: 'var(--bb-space-s)', top: 'var(--bb-space-s)', width: 28, height: 28, borderRadius: '50%', background: v('dark'), color: v('light'), display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={16} strokeWidth={2.5} aria-hidden /></span>
                </div>
                <figcaption style={{ ...wHead('body'), marginTop: 'var(--bb-space-xs)' }}>Don't {k.says}</figcaption>
              </figure>
            ))}
          </div>
        </Frame>
      );
    }
    if (section.layout === 'lists') {
      const dos = ['Use the logo files as supplied', 'Give it clear space on every side', 'Use Light or Dark over photographs', 'Keep it level and the right way up', 'Make it large enough to read'];
      return (
        <Frame {...props} intro={intro}>
          <div className="wb-grid" style={{ rowGap: 'clamp(28px, 4cqi, 48px)' }}>
            {[{ head: 'Please do', list: dos, mark: <Check size={18} strokeWidth={2.2} aria-hidden /> }, { head: 'Please don’t', list: cases.map((k) => k.says.charAt(0).toUpperCase() + k.says.slice(1)), mark: <X size={18} strokeWidth={2.2} aria-hidden /> }].map((col, i) => (
              <div key={col.head} {...cell(5, i ? 7 : undefined)}>
                <span style={{ ...wHead('heading'), display: 'block', marginBottom: 'var(--bb-space-s)' }}>{col.head}</span>
                <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                  {col.list.map((t) => <li key={t} style={{ display: 'flex', gap: '0.7em', alignItems: 'baseline', borderTop: rule, padding: 'var(--bb-space-s) 0', color: i ? v('muted') : undefined }}><span style={{ color: i ? v('muted') : v('primary-ink'), position: 'relative', top: 3 }}>{col.mark}</span>{t}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </Frame>
      );
    }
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
        {section.layout === 'quote' ? (
          <div className="wb-grid" style={{ rowGap: 'var(--bb-space-m)' }}>
            <div {...cell(12)}>
              <Editable as="blockquote" section={section} field="quote" multiline fallback="“Say the one thing that matters, and leave room around it.”"
                style={{ ...wHead('title'), fontSize: statementSize, lineHeight: 1.08, margin: 0, color: v('primary-ink') }} />
            </div>
            <div {...cell(5)}>{lead}</div>
            <div {...cell(6, 7)}>{body}</div>
          </div>
        ) : section.layout === 'wide' ? (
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

  function Motion(props: WebSectionProps) {
    const { client, section } = props;
    const editing = useEditing();
    const style = motionStyle(section.text?.preset);
    const { copied, copy } = useCopy();
    const onDark = client.logo.tone === 'light';
    const c = bookColours(client);
    // The brand's own pictures for the "in use" loops, and any films the designer added here.
    const pictures = (client.book ?? []).filter((b) => b.type === 'imagery' || b.type === 'gallery')
      .flatMap((b) => readItems(b.text?.items)).filter((i) => i.media && i.kind !== 'video');
    const films = readItems(section.text?.['motion:items']);
    const moves: { label: string; use: string; b: Bezier; ms: number }[] = [
      { label: 'Enter', use: 'Things arriving on screen', b: style.ease.enter, ms: style.ms.ui },
      { label: 'Move', use: 'Things moving from place to place', b: style.ease.move, ms: style.ms.ui },
      { label: 'Exit', use: 'Things leaving the screen', b: style.ease.exit, ms: Math.round(style.ms.ui * 0.8) },
    ];
    const mode = ANIM_MODES.includes(section.layout) ? section.layout : (section.text?.anim && ANIM_MODES.includes(section.text.anim) ? section.text.anim : 'draw');
    const intro = `How ${client.name} moves. ${style.name}: ${style.feel}`;
    const presets = editing && (
      <div className="wb-presets" role="radiogroup" aria-label="Motion style">
        {MOTION_STYLES.map((m) => (
          <button key={m.id} role="radio" aria-checked={m.id === style.id} className={m.id === style.id ? 'is-on' : ''} onClick={() => editing.save('preset', m.id)} title={m.feel}>{m.name}</button>
        ))}
      </div>
    );
    const logoAnim = (extra?: { ratio?: string }) => <AnimatedLogo logo={client.logo} mode={mode} motion={style} bg={onDark ? c.dark : c.light} ink={onDark ? c.light : c.dark} edge={!onDark} {...extra} />;
    const copyBtn = (text: string, key: string, label: string) => (
      <button className="wb-copy" onClick={() => copy(text, key)} aria-label={`Copy ${label}, ${text}`}
        style={{ ...wText('small'), display: 'flex', alignItems: 'center', gap: '0.5em', background: 'none', border: 0, padding: 0, color: 'inherit', font: 'inherit', cursor: 'copy', textAlign: 'left', minWidth: 0 }}>
        <Copy size={13} strokeWidth={1.75} aria-hidden style={{ flex: 'none' }} />
        <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{copied === key ? 'Copied' : text}</span>
      </button>
    );
    const live = <span className="sr-only" aria-live="polite">{copied ? 'Copied' : ''}</span>;
    const durations = [['Small', style.ms.micro, 'hovers, presses'], ['Interface', style.ms.ui, 'menus, panels'], ['Reveal', style.ms.reveal, 'pages, the logo'], ['Stagger', style.ms.stagger, 'between items']] as const;

    if (section.layout === 'loops') {
      // The logo's animations side by side on the brand's colours, each playing again and again.
      const loops = [
        { m: 'draw', name: 'Draw in', bg: onDark ? c.dark : c.light, force: undefined, edge: !onDark },
        { m: 'rise', name: 'Rise', bg: c.primary, force: c.onPrimary, edge: false },
        { m: 'build', name: 'Build', bg: c.dark, force: c.light, edge: false },
        { m: 'draw', name: 'Draw in', bg: c.secondary, force: c.onSecondary, edge: false },
      ];
      return (
        <Frame {...props} intro={intro}>
          {presets}
          <div className="wb-tiles" style={{ '--cols': 2, rowGap: 'clamp(20px, 3cqi, 32px)' } as CSSProperties}>
            {loops.map((l, i) => (
              <figure key={i} style={{ margin: 0, minWidth: 0 }}>
                <AnimatedLogo logo={client.logo} mode={l.m} motion={style} bg={l.bg} ink={l.force ?? (onDark ? c.light : c.dark)} edge={l.edge} force={l.force} loop ratio="4 / 3" />
                <figcaption style={{ display: 'flex', justifyContent: 'space-between', gap: '1em', marginTop: 'var(--bb-space-xs)' }}>
                  <span style={{ ...wText('small'), fontWeight: v('body-strong') as unknown as number }}>{l.name}</span>
                  <span style={{ ...wText('small'), color: v('muted') }}>{style.ms.reveal} ms</span>
                </figcaption>
              </figure>
            ))}
          </div>
          {live}
        </Frame>
      );
    }

    if (section.layout === 'curves') {
      // Each curve large, with what it is for and its code beside it.
      return (
        <Frame {...props} intro={intro}>
          {presets}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {moves.map((k) => (
              <div key={k.label} className="wb-grid" style={{ borderTop: rule, padding: 'clamp(20px, 3cqi, 36px) 0', rowGap: 'var(--bb-space-s)', alignItems: 'center' }}>
                <div {...cell(4, 1, { display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-xs)' })}>
                  <span style={{ ...wHead('title'), fontSize: `calc(${w('title-size')} * 0.7)` }}>{k.label}</span>
                  <span style={{ ...wText('small'), color: v('muted') }}>{k.use} · {k.ms} ms</span>
                  {copyBtn(bezierCss(k.b), k.label, `${k.label} curve`)}
                </div>
                <div {...cell(7, 6)}><EaseCurve b={k.b} ms={k.ms} big /></div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 'clamp(28px, 4cqi, 48px)' }}>{logoAnim()}</div>
          {live}
        </Frame>
      );
    }

    if (section.layout === 'frames') {
      // The logo's animation as five stills, so it can be read on paper too.
      return (
        <Frame {...props} intro={`${intro} The logo's animation, frame by frame.`}>
          {presets}
          <LogoFrames logo={client.logo} mode={mode} motion={style} bg={onDark ? c.dark : c.light} edge={!onDark} />
          <div style={{ marginTop: 'clamp(28px, 4cqi, 48px)' }}>{logoAnim()}</div>
          {live}
        </Frame>
      );
    }

    if (section.layout === 'pairs') {
      // Right and wrong, moving side by side.
      const demo = (kind: 'ease' | 'stagger' | 'speed', right: boolean) => {
        const ease = kind === 'ease' && !right ? 'linear' : bezierCss(style.ease.move);
        const ms = kind === 'speed' && !right ? 1800 : style.ms.ui * 3;
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 'clamp(18px, 3cqi, 32px)', background: `color-mix(in srgb, ${v('dark')} 4%, ${v('light')})`, borderRadius: w('radius'), minHeight: 120, justifyContent: 'center' }}>
            {(kind === 'stagger' ? [0, 1, 2] : [0]).map((i) => (
              <div key={i} className="wb-ease-track" style={{ '--ease': ease, '--ms': `${ms}ms`, background: v('rule'), margin: '8px 0' } as CSSProperties}>
                <span style={{ background: right ? v('primary-ink') : v('muted'), animationDelay: kind === 'stagger' && right ? `${i * style.ms.stagger * 2}ms` : undefined }} />
              </div>
            ))}
          </div>
        );
      };
      const pairs: [('ease' | 'stagger' | 'speed'), string, string][] = [
        ['ease', 'Ease in and out', 'Not at one even speed. Things speed up and slow down, like real objects.'],
        ['stagger', 'One after another', `Not all at once. Start each item ${style.ms.stagger} ms after the last.`],
        ['speed', 'Quick', `Not slow. Interface moves take ${style.ms.ui} ms; nobody should wait for an animation.`],
      ];
      return (
        <Frame {...props} intro={intro}>
          {presets}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(28px, 4cqi, 48px)' }}>
            {pairs.map(([k, title, note]) => (
              <div key={k}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1em', flexWrap: 'wrap', borderTop: rule, paddingTop: 'var(--bb-space-s)', marginBottom: 'var(--bb-space-s)' }}>
                  <span style={wHead('heading')}>{title}</span>
                  <span style={{ ...wText('small'), color: v('muted'), maxWidth: '36em' }}>{note}</span>
                </div>
                <div className="wb-tiles" data-keep="" style={{ '--cols': 2 } as CSSProperties}>
                  <figure style={{ margin: 0, minWidth: 0 }}>{demo(k, true)}<figcaption style={{ ...wLabel, color: v('primary-ink'), marginTop: 'var(--bb-space-xs)', display: 'flex', alignItems: 'center', gap: 6 }}><Check size={14} strokeWidth={2.2} aria-hidden />Do</figcaption></figure>
                  <figure style={{ margin: 0, minWidth: 0 }}>{demo(k, false)}<figcaption style={{ ...wLabel, color: v('muted'), marginTop: 'var(--bb-space-xs)', display: 'flex', alignItems: 'center', gap: 6 }}><X size={14} strokeWidth={2.2} aria-hidden />Don’t</figcaption></figure>
                </div>
              </div>
            ))}
          </div>
          {live}
        </Frame>
      );
    }

    if (section.layout === 'spec') {
      // Every value as a table, ready for a developer to copy.
      const rows: [string, string, string][] = [
        ['--ease-enter', bezierCss(style.ease.enter), 'Things arriving'],
        ['--ease-move', bezierCss(style.ease.move), 'Things moving'],
        ['--ease-exit', bezierCss(style.ease.exit), 'Things leaving'],
        ...durations.map(([k, ms, use]) => [`--duration-${k === 'Interface' ? 'ui' : k === 'Small' ? 'micro' : k.toLowerCase()}`.replace('--duration-stagger', '--stagger'), `${ms}ms`, use.charAt(0).toUpperCase() + use.slice(1)] as [string, string, string]),
      ];
      return (
        <Frame {...props} intro={intro}>
          {presets}
          <div className="wb-grid" style={{ rowGap: 'clamp(24px, 4cqi, 40px)', alignItems: 'start' }}>
            <div {...cell(5, 1)}>{logoAnim({ ratio: '4 / 3' })}</div>
            <div {...cell(7, 6)}>
              <table style={{ width: '100%', borderCollapse: 'collapse', ...wText('small') }}>
                <thead><tr>{['Name', 'Value', 'For'].map((h) => <th key={h} style={{ ...wLabel, color: v('muted'), textAlign: 'left', padding: '0 0 var(--bb-space-xs)' }}>{h}</th>)}</tr></thead>
                <tbody>
                  {rows.map(([name, val, use]) => (
                    <tr key={name} style={{ borderTop: rule }}>
                      <td style={{ padding: 'var(--bb-space-xs) 12px var(--bb-space-xs) 0', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: '0.92em', whiteSpace: 'nowrap' }}>{name}</td>
                      <td style={{ padding: 'var(--bb-space-xs) 12px var(--bb-space-xs) 0', maxWidth: 0, width: '45%' }}>{copyBtn(val, name, name)}</td>
                      <td style={{ padding: 'var(--bb-space-xs) 0', color: v('muted') }}>{use}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <button className="wb-copy wb-screen-only" onClick={() => copy(motionCss(style), 'css')}
                style={{ ...wText('small'), marginTop: 'var(--bb-space-m)', display: 'inline-flex', alignItems: 'center', gap: '0.5em', border: `1px solid ${v('rule')}`, borderRadius: 999, padding: '10px 16px', background: 'none', color: 'inherit', font: 'inherit', cursor: 'copy' }}>
                <Copy size={14} strokeWidth={1.75} aria-hidden />{copied === 'css' ? 'Copied' : 'Copy all as CSS'}
              </button>
            </div>
          </div>
          {live}
        </Frame>
      );
    }

    if (section.layout === 'films') {
      // The designer's own motion files first, large; the curves under them.
      return (
        <Frame {...props} intro={intro}>
          {presets}
          <MediaGrid items={films} layout="hero" empty={<>Logo animations, product films and GIFs made for {client.name} go here. In Customise, use <strong>Motion files</strong> in this section's bar to add them.</>} />
          <div className="wb-tiles" style={{ '--cols': 3, marginTop: 'clamp(32px, 5cqi, 56px)' } as CSSProperties}>
            {moves.map((k) => (
              <div key={k.label} style={{ borderTop: rule, paddingTop: 'var(--bb-space-s)', display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-s)', minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1em' }}><span style={wHead('heading')}>{k.label}</span><span style={{ ...wText('small'), color: v('muted') }}>{k.ms} ms</span></div>
                <EaseCurve b={k.b} ms={k.ms} />
                {copyBtn(bezierCss(k.b), k.label, `${k.label} curve`)}
              </div>
            ))}
          </div>
          {live}
        </Frame>
      );
    }

    return (
      <Frame {...props} intro={`How ${client.name} moves. ${style.name}: ${style.feel}`}>
        {editing && (
          <div className="wb-presets" role="radiogroup" aria-label="Motion style">
            {MOTION_STYLES.map((m) => (
              <button key={m.id} role="radio" aria-checked={m.id === style.id} className={m.id === style.id ? 'is-on' : ''} onClick={() => editing.save('preset', m.id)} title={m.feel}>{m.name}</button>
            ))}
          </div>
        )}
        <AnimatedLogo logo={client.logo} mode={section.layout} motion={style} bg={onDark ? c.dark : c.light} ink={onDark ? c.light : c.dark} edge={!onDark} />
        <div className="wb-tiles" style={{ '--cols': 3, marginTop: 'clamp(32px, 5cqi, 56px)' } as CSSProperties}>
          {moves.map((k) => {
            const css = bezierCss(k.b);
            return (
              <div key={k.label} style={{ borderTop: rule, paddingTop: 'var(--bb-space-s)', display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-s)', minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1em' }}>
                  <span style={wHead('heading')}>{k.label}</span>
                  <span style={{ ...wText('small'), color: v('muted') }}>{k.ms} ms</span>
                </div>
                <EaseCurve b={k.b} ms={k.ms} />
                <span style={{ ...wText('small'), color: v('muted') }}>{k.use}</span>
                <button className="wb-copy" onClick={() => copy(css, k.label)} aria-label={`Copy ${k.label} curve, ${css}`}
                  style={{ ...wText('small'), display: 'flex', alignItems: 'center', gap: '0.5em', background: 'none', border: 0, padding: 0, color: 'inherit', font: 'inherit', cursor: 'copy', textAlign: 'left', minWidth: 0 }}>
                  <Copy size={13} strokeWidth={1.75} aria-hidden style={{ flex: 'none' }} />
                  <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{copied === k.label ? 'Copied' : css}</span>
                </button>
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 'clamp(32px, 5cqi, 56px)', display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 'var(--bb-space-m)', borderTop: rule, paddingTop: 'var(--bb-space-s)' }}>
          <div className="wb-tiles" data-keep="" style={{ '--cols': 4, flex: '1 1 420px' } as CSSProperties}>
            {[['Small', style.ms.micro, 'hovers, presses'], ['Interface', style.ms.ui, 'menus, panels'], ['Reveal', style.ms.reveal, 'pages, the logo'], ['Stagger', style.ms.stagger, 'between items']].map(([k, ms, use]) => (
              <div key={k as string} style={{ minWidth: 0 }}>
                <div style={{ ...wHead('heading'), fontSize: `calc(${w('heading-size')} * 1.3)` }}>{ms}<span style={{ ...wText('small'), color: v('muted') }}> ms</span></div>
                <div style={wLabel}>{k}</div>
                <div style={{ ...wText('small'), color: v('muted') }}>{use}</div>
              </div>
            ))}
          </div>
          <button className="wb-copy wb-screen-only" onClick={() => copy(motionCss(style), 'css')}
            style={{ ...wText('small'), display: 'inline-flex', alignItems: 'center', gap: '0.5em', border: `1px solid ${v('rule')}`, borderRadius: 999, padding: '10px 16px', background: 'none', color: 'inherit', font: 'inherit', cursor: 'copy' }}>
            <Copy size={14} strokeWidth={1.75} aria-hidden />{copied === 'css' ? 'Copied' : 'Copy as CSS'}
          </button>
        </div>
        <div style={{ marginTop: 'clamp(40px, 6cqi, 72px)' }}>
          <span style={{ ...wLabel, color: v('muted'), display: 'block', marginBottom: 'var(--bb-space-s)' }}>In use</span>
          <MotionInUse pictures={pictures} ease={bezierCss(style.ease.move)} ms={style.ms.ui} stagger={style.ms.stagger} />
        </div>
        {films.length > 0 && (
          <div style={{ marginTop: 'clamp(40px, 6cqi, 72px)' }}>
            <span style={{ ...wLabel, color: v('muted'), display: 'block', marginBottom: 'var(--bb-space-s)' }}>Motion files</span>
            <MediaGrid items={films} layout="grid" empty={null} />
          </div>
        )}
        <span className="sr-only" aria-live="polite">{copied ? 'Copied' : ''}</span>
      </Frame>
    );
  }

  return { statement: Statement, principles: Principles, voice: Voice, misuse: Misuse, motion: Motion, text: Text };
}

/**
 * The client's logo, animated from its own shapes: drawn line by line and
 * filled, risen into place, or built up piece by piece. It plays when it
 * comes into view and again on Replay. With reduced motion it stays still.
 */
function AnimatedLogo({ logo, mode, motion, bg, ink, edge, force, loop, ratio = '16 / 8' }: { logo: Logo; mode: string; motion: MotionStyle; bg: string; ink: string; edge: boolean; force?: string; loop?: boolean; ratio?: string }) {
  const markup = useMemo(() => inlineSvg(logo.svg), [logo.svg]);
  const box = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(0);
  const [seen, setSeen] = useState(false);

  // In a loop, play again every few seconds while on screen.
  useEffect(() => {
    if (!loop || !seen || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const every = motion.ms.reveal * 2.6 + 1800;
    const t = window.setInterval(() => { if (box.current && box.current.getBoundingClientRect().bottom > 0 && box.current.getBoundingClientRect().top < innerHeight) setRun((r) => r + 1); }, every);
    return () => window.clearInterval(t);
  }, [loop, seen, motion]);

  // Play the first time the logo comes into view.
  useEffect(() => {
    const el = box.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); setRun((r) => r + 1); } }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);

  useLayoutEffect(() => {
    const svg = box.current?.querySelector('svg');
    if (!svg || !run) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const shapes = [...svg.querySelectorAll<SVGGeometryElement>('path, rect, circle, ellipse, polygon, polyline, line')];
    const vb = svg.viewBox.baseVal;
    const ease = bezierCss(motion.ease.enter);
    const { reveal, stagger } = motion.ms;
    const anims: Animation[] = [];
    if (mode === 'rise') {
      anims.push(svg.animate([{ opacity: 0, transform: 'translateY(6%) scale(0.92)' }, { opacity: 1, transform: 'none' }], { duration: reveal, easing: ease, fill: 'both' }));
    } else if (mode === 'build') {
      shapes.forEach((el, i) => {
        el.style.transformBox = 'fill-box';
        el.style.transformOrigin = 'center';
        anims.push(el.animate([{ opacity: 0, transform: 'translateY(30%) scale(0.8)' }, { opacity: 1, transform: 'none' }], { duration: reveal * 0.7, delay: i * stagger * 1.4, easing: ease, fill: 'both' }));
      });
    } else {
      const sw = Math.max(vb.width || 100, vb.height || 100) * 0.006;
      shapes.forEach((el, i) => {
        let len = 0;
        try { len = el.getTotalLength(); } catch { len = 0; }
        if (!len) return;
        const cs = getComputedStyle(el);
        const ink = cs.fill && cs.fill !== 'none' ? cs.fill : cs.stroke;
        el.style.stroke = ink;
        el.style.strokeWidth = String(Number(cs.strokeWidth) > 0 && cs.stroke !== 'none' ? cs.strokeWidth : sw);
        el.style.strokeDasharray = String(len);
        const delay = i * stagger;
        anims.push(el.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: reveal * 1.4, delay, easing: ease, fill: 'both' }));
        anims.push(el.animate([{ fillOpacity: 0 }, { fillOpacity: 0, offset: 0.55 }, { fillOpacity: 1 }], { duration: reveal * 2, delay, easing: 'linear', fill: 'both' }));
      });
    }
    return () => anims.forEach((a) => a.cancel());
  }, [run, mode, motion, markup]);

  return (
    <div ref={box} className={force ? 'wb-anim-ink' : undefined} style={{ position: 'relative', aspectRatio: ratio, background: bg, ['--ink' as string]: force, borderRadius: w('radius'), display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', boxShadow: edge ? `inset 0 0 0 1px ${v('rule')}` : 'none' }}>
      {/* A fresh copy for each play, so no step of the last one is left behind. */}
      <div key={`${run}-${mode}-${motion.id}`} className="wb-anim-logo" style={{ width: '46%', height: '42%' }} dangerouslySetInnerHTML={{ __html: markup }} />
      <button className="wb-replay" onClick={() => setRun((r) => r + 1)} style={{ ...wText('small'), color: ink }}>
        <RotateCcw size={14} strokeWidth={1.75} aria-hidden />Replay
      </button>
    </div>
  );
}

const ANIM_MODES = ['draw', 'rise', 'build'];

/**
 * The logo's animation as five stills, from start to finish, drawn from its
 * own shapes. Still, so it reads the same on screen and in the PDF.
 */
function LogoFrames({ logo, mode, motion, bg, edge }: { logo: Logo; mode: string; motion: MotionStyle; bg: string; edge: boolean }) {
  const markup = useMemo(() => inlineSvg(logo.svg), [logo.svg]);
  const box = useRef<HTMLDivElement>(null);
  const steps = [0.08, 0.3, 0.55, 0.78, 1];
  useLayoutEffect(() => {
    const frames = [...(box.current?.querySelectorAll<HTMLDivElement>('[data-t]') ?? [])];
    frames.forEach((f) => {
      const t = Number(f.dataset.t);
      const svg = f.querySelector('svg');
      if (!svg) return;
      const shapes = [...svg.querySelectorAll<SVGGeometryElement>('path, rect, circle, ellipse, polygon, polyline, line')];
      const ease = (x: number) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3;
      if (mode === 'rise') {
        const e = ease(t);
        svg.style.opacity = String(e);
        svg.style.transform = `translateY(${(1 - e) * 6}%) scale(${0.92 + 0.08 * e})`;
      } else if (mode === 'build') {
        shapes.forEach((el, i) => {
          const local = ease(t * (shapes.length + 2) / 3 - i / 3);
          el.style.transformBox = 'fill-box';
          el.style.transformOrigin = 'center';
          el.style.opacity = String(local);
          el.style.transform = `translateY(${(1 - local) * 30}%) scale(${0.8 + 0.2 * local})`;
        });
      } else {
        const vb = svg.viewBox.baseVal;
        const sw = Math.max(vb.width || 100, vb.height || 100) * 0.006;
        shapes.forEach((el) => {
          let len = 0;
          try { len = el.getTotalLength(); } catch { len = 0; }
          if (!len) return;
          const cs = getComputedStyle(el);
          el.style.stroke = cs.fill && cs.fill !== 'none' ? cs.fill : cs.stroke;
          el.style.strokeWidth = String(sw);
          el.style.strokeDasharray = String(len);
          el.style.strokeDashoffset = String(len * (1 - ease(t / 0.7)));
          el.style.fillOpacity = String(t < 0.55 ? 0 : (t - 0.55) / 0.45);
        });
      }
    });
  }, [markup, mode]);
  return (
    <div ref={box} className="wb-tiles" data-keep="" style={{ '--cols': 5, gap: 'clamp(6px, 1cqi, 12px)' } as CSSProperties}>
      {steps.map((t) => (
        <figure key={t} style={{ margin: 0, minWidth: 0 }}>
          <div style={{ aspectRatio: '1', background: bg, borderRadius: w('radius'), display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: edge ? `inset 0 0 0 1px ${v('rule')}` : 'none', overflow: 'hidden' }}>
            <div data-t={t} className="wb-anim-logo" style={{ width: '64%', height: '50%' }} dangerouslySetInnerHTML={{ __html: markup }} />
          </div>
          <figcaption style={{ ...wLabel, color: v('muted'), marginTop: 'var(--bb-space-xs)' }}>{Math.round(t * motion.ms.reveal)} ms</figcaption>
        </figure>
      ))}
    </div>
  );
}

/** An easing curve drawn as a line, with a dot that moves along a track using it. */
function EaseCurve({ b, ms, big }: { b: Bezier; ms: number; big?: boolean }) {
  const [x1, y1, x2, y2] = b;
  const y = (n: number) => 110 - n * 100;
  const d = `M 10 ${y(0)} C ${10 + x1 * 100} ${y(y1)}, ${10 + x2 * 100} ${y(y2)}, 110 ${y(1)}`;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-xs)' }}>
      <svg viewBox="0 -40 120 200" preserveAspectRatio={big ? 'none' : undefined} style={{ width: '100%', height: big ? 'clamp(140px, 18cqi, 240px)' : 'clamp(110px, 14cqi, 160px)', overflow: 'visible' }} aria-hidden>
        <line x1="10" y1={y(0)} x2="110" y2={y(0)} stroke={v('rule')} strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <line x1="10" y1={y(1)} x2="110" y2={y(1)} stroke={v('rule')} strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <path d={d} fill="none" stroke={v('primary-ink')} strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="wb-ease-track" style={{ '--ease': bezierCss(b), '--ms': `${Math.max(ms * 3, 600)}ms`, background: v('rule') } as CSSProperties}>
        <span style={{ background: v('primary-ink') }} />
      </div>
    </div>
  );
}
