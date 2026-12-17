import type { CSSProperties } from 'react';
import { textOn } from '../lib/colour';
import type { WebSection, WebSectionProps, WebTokens } from '../templates/types';
import { Editable, FitLogo } from './web';
import type { Skin } from './web-sections';

/**
 * Two sections a full brand system has that a logo-only book lacks:
 * Logo family (the logo at the sizes it really meets: app icon, favicon,
 * profile picture, and set beside the name as lockups) and Brand foundations
 * (mission, vision, values, audience, tagline and a boilerplate paragraph).
 * Drawn once here and dressed by each look's frame, rules, corners and type.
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
const radius = `var(--bw-radius, 0px)`;

function Caption({ label, note }: { label: string; note: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 'var(--bb-space-xs)' }}>
      <span style={{ ...wLabel, color: v('muted') }}>{label}</span>
      <span style={{ ...wText('small'), color: v('muted') }}>{note}</span>
    </div>
  );
}

export function brandSections(skin: Skin): Record<'family' | 'foundations', WebSection> {
  const { Frame } = skin;

  function Family(props: WebSectionProps) {
    const { client, section } = props;
    const primary = client.colours[0]?.hex ?? client.dark;
    const onPrimary = textOn(primary, client.light, client.dark);
    // A light logo on Light would vanish: give it Dark behind it.
    const ground = client.logo.tone === 'light' ? client.dark : client.light;
    const ratio = client.logo.width / Math.max(1, client.logo.height);
    const wide = ratio > 1.6;

    const icon = (
      <div>
        <div style={{ aspectRatio: '1', borderRadius: '22%', background: primary, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '22%' }}>
          <FitLogo logo={client.logo} colour={onPrimary} />
        </div>
        <Caption label="App icon" note="One colour on the main colour, with room on every side. Corners are drawn by the phone." />
      </div>
    );
    const favicons = (
      <div>
        <div style={{ aspectRatio: '1', borderRadius: radius, background: v('tint'), display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 'clamp(12px, 2.4cqi, 28px)', padding: '14%' }}>
          {[64, 32, 16].map((px) => (
            <div key={px} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <div style={{ width: px, height: px, borderRadius: px / 5, background: primary, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: px / 7 }}>
                <FitLogo logo={client.logo} colour={onPrimary} />
              </div>
              <span style={{ ...wText('small'), color: v('muted'), whiteSpace: 'nowrap' }}>{px} px</span>
            </div>
          ))}
        </div>
        <Caption label="Favicon" note="The browser tab at its real sizes. Below 32 px, use the simplest part of the logo." />
      </div>
    );
    const profile = (
      <div>
        <div style={{ aspectRatio: '1', borderRadius: radius, background: v('tint'), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: '62%', aspectRatio: '1', borderRadius: '50%', background: primary, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16%' }}>
            <FitLogo logo={client.logo} colour={onPrimary} />
          </div>
        </div>
        <Caption label="Profile picture" note="Cropped to a circle by every social network, so the logo sits well inside it." />
      </div>
    );

    const name = (size: keyof WebTokens['type']) => (
      <span style={{ ...wHead(size), color: v('dark'), overflowWrap: 'break-word', wordBreak: 'normal', minWidth: 0 }}>{client.name}</span>
    );
    const across = (
      <div>
        <div style={{ borderRadius: radius, background: ground, border: `1px solid ${v('rule')}`, padding: 'clamp(24px, 5cqi, 64px)', display: 'flex', alignItems: 'center', gap: 'clamp(14px, 2.4cqi, 28px)', minHeight: 'clamp(140px, 18cqi, 220px)' }}>
          <div style={{ flex: 'none', height: 'clamp(40px, 6cqi, 72px)', aspectRatio: `${ratio}`, maxWidth: '45%' }}><FitLogo logo={client.logo} /></div>
          {!wide && <span style={{ width: 1, alignSelf: 'stretch', background: v('rule') }} aria-hidden />}
          {!wide && <span style={{ color: textOn(ground, client.light, client.dark), minWidth: 0 }}>{name('heading')}</span>}
        </div>
        <Caption label="Lockup, across" note={wide ? 'The wordmark already carries the name, so it stands alone across.' : 'The logo, a thin rule, then the name in the heading font. For headers and signage.'} />
      </div>
    );
    const stacked = (
      <div>
        <div style={{ borderRadius: radius, background: ground, border: `1px solid ${v('rule')}`, padding: 'clamp(24px, 5cqi, 64px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 'clamp(10px, 1.6cqi, 18px)', minHeight: 'clamp(180px, 24cqi, 300px)', textAlign: 'center' }}>
          <div style={{ height: wide ? 'clamp(28px, 4cqi, 48px)' : 'clamp(48px, 8cqi, 96px)', aspectRatio: `${ratio}`, maxWidth: '80%' }}><FitLogo logo={client.logo} /></div>
          {!wide && <span style={{ color: textOn(ground, client.light, client.dark) }}>{name('heading')}</span>}
        </div>
        <Caption label="Lockup, stacked" note="The logo over the name, centred. For square spaces, packaging and the front of a card." />
      </div>
    );
    const onColour = (
      <div>
        <div style={{ borderRadius: radius, background: primary, padding: 'clamp(24px, 5cqi, 64px)', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 'clamp(180px, 24cqi, 300px)' }}>
          <div style={{ height: 'clamp(40px, 7cqi, 88px)', aspectRatio: `${ratio}`, maxWidth: '80%' }}><FitLogo logo={client.logo} colour={onPrimary} /></div>
        </div>
        <Caption label="Reversed" note="One colour on the main colour, for covers, merchandise and full-bleed moments." />
      </div>
    );

    const sizes = <div className="wb-tiles" style={{ '--cols': 3 } as CSSProperties}>{icon}{favicons}{profile}</div>;
    const lockups = <div className="wb-lockups">{across}{stacked}{onColour}</div>;
    const gap = { marginTop: 'clamp(32px, 5cqi, 64px)' };
    const intro = `${client.name}'s logo everywhere it lives: on a phone, in a browser tab, beside its name.`;
    if (section.layout === 'lockups') return <Frame {...props} intro={intro}>{lockups}<div style={gap}>{sizes}</div></Frame>;
    if (section.layout === 'sizes') return <Frame {...props} intro={intro}>{sizes}</Frame>;
    return <Frame {...props} intro={intro}>{sizes}<div style={gap}>{lockups}</div></Frame>;
  }

  function Foundations(props: WebSectionProps) {
    const { client, section } = props;
    const primary = client.colours[0]?.hex ?? client.dark;
    const onPrimary = textOn(primary, client.light, client.dark);
    const text = (field: string, fallback: string, kind: keyof WebTokens['type'] = 'body', head = false) => (
      <Editable as="p" section={section} field={field} fallback={fallback} multiline style={{ ...(head ? wHead(kind) : wText(kind)), margin: 0 }} />
    );
    const label = (t: string, colour = v('muted')) => <span style={{ ...wLabel, color: colour }}>{t}</span>;
    const block = (l: string, body: React.ReactNode, style?: CSSProperties) => (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-xs)', minWidth: 0, ...style }}>{label(l, style?.color as string | undefined)}{body}</div>
    );
    const mission = <Editable as="p" section={section} field="mission" fallback={`To make everyday life a little easier for the people ${client.name} serves.`} multiline style={{ ...wHead('heading'), fontSize: 'clamp(28px, 4.4cqi, 60px)', lineHeight: 1.08, margin: 0, maxWidth: '20em' }} />;
    const vision = text('vision', 'A world where good things are simple to find and a pleasure to use.', 'lead');
    const values = [
      ['value1', 'Care', 'We sweat the small things, because that is where trust is won.'],
      ['value2', 'Clarity', 'Plain words, honest prices, no surprises.'],
      ['value3', 'Craft', 'Made properly, then made better.'],
    ].map(([key, name, line]) => (
      <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingTop: 'var(--bb-space-s)', borderTop: skin.rule }}>
        <Editable as="h3" section={section} field={`${key}name`} fallback={name} style={{ ...wHead('heading') }} />
        <Editable as="p" section={section} field={key} fallback={line} multiline style={{ ...wText('body'), margin: 0, color: v('muted') }} />
      </div>
    ));
    const audience = text('audience', `People who want things done well and quickly, and notice when they are.`);
    const tagline = text('tagline', `${client.name}. Simply better.`, 'heading', true);
    const boiler = text('boilerplate', `${client.name} is a company that helps people with what matters to them. Founded with a simple idea, it now serves customers who value care, clarity and craft.`, 'small');
    const intro = `Why ${client.name} exists, what it believes and who it is for. The words every other part of the brand stands on.`;

    if (section.layout === 'list') {
      const row = (l: string, body: React.ReactNode) => (
        <div className="wb-grid" style={{ borderTop: skin.rule, padding: 'var(--bb-space-m) 0', rowGap: 8 }}>
          <span data-span="" style={{ '--span': 3, ...wLabel, color: v('muted') } as CSSProperties}>{l}</span>
          <div data-span="" style={{ '--span': 9, '--start': 4 } as CSSProperties}>{body}</div>
        </div>
      );
      return (
        <Frame {...props} intro={intro}>
          {row('Mission', mission)}{row('Vision', vision)}
          {row('Values', <div className="wb-tiles" style={{ '--cols': 3 } as CSSProperties}>{values}</div>)}
          {row('Audience', audience)}{row('Tagline', tagline)}{row('Boilerplate', boiler)}
        </Frame>
      );
    }
    const missionBlock = section.layout === 'colour'
      ? <div style={{ background: primary, color: onPrimary, borderRadius: radius, padding: 'clamp(28px, 6cqi, 80px)' }}>{block('Mission', mission, { color: onPrimary })}</div>
      : block('Mission', mission);
    return (
      <Frame {...props} intro={intro}>
        {missionBlock}
        <div style={{ marginTop: 'clamp(28px, 4cqi, 56px)', maxWidth: '44em' }}>{block('Vision', vision)}</div>
        <div style={{ marginTop: 'clamp(32px, 5cqi, 64px)' }}>
          {label('Values')}
          <div className="wb-tiles" style={{ '--cols': 3, marginTop: 'var(--bb-space-s)' } as CSSProperties}>{values}</div>
        </div>
        <div className="wb-tiles" style={{ '--cols': 3, marginTop: 'clamp(32px, 5cqi, 64px)' } as CSSProperties}>
          {block('Audience', audience)}{block('Tagline', tagline)}{block('Boilerplate', boiler)}
        </div>
      </Frame>
    );
  }

  return { family: Family, foundations: Foundations };
}
