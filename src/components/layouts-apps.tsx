import type { CSSProperties, ReactNode } from 'react';
import { readItems, type MediaItem } from '../lib/media';
import type { Client } from '../lib/client';
import type { BookSection } from '../lib/sections';
import type { WebTokens } from '../templates/types';
import { MediaGrid, MediaView } from './media';
import { ScaleBox } from './web';
import { bookColours } from './book';
import { textOn } from '../lib/colour';

/*
 * More ways to lay out the Applications section, from published brand
 * guidelines (docs/08-layout-research.md): a catalogue of even tiles, an
 * uneven mosaic, each piece on a field of colour, a line-up, a spec sheet,
 * and the designer's own mock-ups first. Each look draws the pieces (its
 * business card, post and story); these only arrange them, so every layout
 * keeps the look's own design.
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
const tint = `color-mix(in srgb, ${v('dark')} 5%, ${v('light')})`;

export const APP_LAYOUTS = ['catalogue', 'mosaic', 'stage', 'lineup', 'specs', 'mockups'] as const;
export const isMoreApps = (id?: string) => !!id && (APP_LAYOUTS as readonly string[]).includes(id);
/** The layouts that show the designer's own mock-ups, so the section's tools offer the upload. */
export const appsTakeMedia = (id?: string) => id === 'catalogue' || id === 'mosaic' || id === 'mockups';

interface Piece { key: string; label: string; note: string; w: number; h: number; node: ReactNode; edge?: boolean }

export interface AppsProps {
  client: Client;
  section: BookSection;
  layout: string;
  card: { w: number; h: number; front: ReactNode; back: ReactNode };
  post: { size: number; node: ReactNode };
  story: { w: number; h: number; node: ReactNode };
  /** What the look calls each piece's size, e.g. "85 × 55 mm". */
  sizes: { card: string; post: string; story: string };
  fonts: { heading: string; body: string };
  radius: string;
}

/**
 * A piece fitted inside its tile, as large as it can be with room round it.
 * The tile is a size container, so the fit holds at any width, however the
 * tile changes shape on a phone.
 */
function Fitted({ piece, fill = 0.78, fillH, shadow = true, radius }: { piece: Piece; fill?: number; fillH?: number; shadow?: boolean; radius: string }) {
  const a = piece.w / piece.h;
  const fh = fillH ?? fill;
  return (
    <div style={{ width: `min(${(fill * 100).toFixed(2)}cqw, ${(fh * 100 * a).toFixed(2)}cqh)`, flex: 'none' }}>
      <ScaleBox width={piece.w} height={piece.h} style={{ borderRadius: radius, boxShadow: [shadow ? '0 14px 34px rgba(0,0,0,0.14)' : '', piece.edge ? `inset 0 0 0 1px ${v('rule')}` : ''].filter(Boolean).join(', ') || undefined }}>
        {piece.node}
      </ScaleBox>
    </div>
  );
}

function Caption({ piece, light }: { piece: { label: string; note: string }; light?: boolean }) {
  return (
    <figcaption style={{ marginTop: light ? 0 : 'var(--bb-space-xs)', display: 'flex', justifyContent: 'space-between', gap: 'var(--bb-space-s)', flexWrap: 'wrap' }}>
      <span style={{ ...wText('small'), fontWeight: v('body-strong') as unknown as number }}>{piece.label}</span>
      <span style={{ ...wText('small'), opacity: light ? 0.75 : 1, color: light ? 'inherit' : v('muted') }}>{piece.note}</span>
    </figcaption>
  );
}

function Upload({ item, ratio }: { item: MediaItem; ratio?: string }) {
  return (
    <div style={{ width: '100%', height: '100%', aspectRatio: ratio, overflow: 'hidden', borderRadius: w('radius'), background: tint }}>
      <MediaView item={item} />
    </div>
  );
}

export function ApplicationsMore(props: AppsProps) {
  const { client, section, layout, card, post, story, sizes, fonts, radius } = props;
  const c = bookColours(client);
  const uploads = readItems(section.text?.['apps:items']);
  const pieces: Piece[] = [
    { key: 'front', label: 'Business card, front', note: sizes.card, w: card.w, h: card.h, node: card.front },
    { key: 'back', label: 'Business card, back', note: sizes.card, w: card.w, h: card.h, node: card.back, edge: true },
    { key: 'post', label: 'Square post', note: sizes.post, w: post.size, h: post.size, node: post.node },
    { key: 'story', label: 'Story', note: sizes.story, w: story.w, h: story.h, node: story.node },
  ];
  const [front, back, square, tall] = pieces;
  const uploadCaption = (u: MediaItem) => ({ label: u.title || 'Your mock-up', note: u.note || '' });

  if (layout === 'catalogue') {
    // Every piece on its own even tile, like a product catalogue.
    return (
      <div className="wb-tiles" style={{ '--cols': 3, rowGap: 'clamp(24px, 3.4cqi, 44px)' } as CSSProperties}>
        {pieces.map((p) => (
          <figure key={p.key} style={{ margin: 0, minWidth: 0 }}>
            <div style={{ aspectRatio: '4 / 3', containerType: 'size', background: tint, borderRadius: w('radius'), display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
              <Fitted piece={p} radius={radius} fill={0.7} />
            </div>
            <Caption piece={p} />
          </figure>
        ))}
        {uploads.map((u) => (
          <figure key={u.id} style={{ margin: 0, minWidth: 0 }}>
            <Upload item={u} ratio="4 / 3" />
            <Caption piece={uploadCaption(u)} />
          </figure>
        ))}
      </div>
    );
  }

  if (layout === 'mosaic') {
    // Uneven tiles: the card wide, the story tall, the rest filling round them.
    const span = (cols: number, rows: number): CSSProperties => ({ gridColumn: `span ${cols}`, gridRow: `span ${rows}` });
    const cellStyle: CSSProperties = { containerType: 'size', background: tint, borderRadius: w('radius'), display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', minWidth: 0, position: 'relative' };
    const placed: { p: Piece; s: CSSProperties; bg?: string; tall?: boolean }[] = [
      { p: front, s: span(4, 2) },
      { p: tall, s: span(2, 4), tall: true, bg: `color-mix(in srgb, ${v('dark')} 14%, ${v('light')})` },
      { p: square, s: span(2, 2) },
      { p: back, s: span(2, 2) },
    ];
    return (
      <div className="wb-apps-mosaic" style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gridAutoRows: 'clamp(90px, 13cqi, 190px)', gridAutoFlow: 'dense', gap: 'clamp(8px, 1.2cqi, 16px)' }}>
        {placed.map(({ p, s, bg, tall: isTall }) => (
          <figure key={p.key} className={isTall ? 'wb-apps-tallcell' : undefined} aria-label={`${p.label}, ${p.note}`} style={{ ...cellStyle, ...s, margin: 0, background: bg ?? tint }}>
            <Fitted piece={p} radius={radius} fill={0.74} />
          </figure>
        ))}
        {uploads.map((u, i) => (
          <figure key={u.id} aria-label={u.title || 'Your mock-up'} style={{ ...cellStyle, ...span(i % 3 === 0 ? 4 : 2, 2), margin: 0 }}>
            <MediaView item={u} />
          </figure>
        ))}
      </div>
    );
  }

  if (layout === 'stage') {
    // One piece at a time on a full field of the brand's colours.
    const fields = [c.primary, c.dark, c.secondary, c.light];
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(12px, 1.6cqi, 20px)' }}>
        {pieces.map((p, i) => {
          const bg = fields[i % fields.length];
          const isLight = bg.toLowerCase() === c.light.toLowerCase();
          const ink = textOn(bg, c.light, c.dark);
          return (
            <figure key={p.key} className="wb-apps-stage" style={{ margin: 0, background: isLight ? tint : bg, color: isLight ? v('dark') : ink, borderRadius: w('radius'), aspectRatio: '16 / 9', containerType: 'size', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
              <Fitted piece={p} radius={radius} fill={p.key === 'story' ? 0.7 : 0.56} />
              <div style={{ position: 'absolute', left: 'clamp(14px, 2.4cqi, 32px)', right: 'clamp(14px, 2.4cqi, 32px)', bottom: 'clamp(12px, 2cqi, 28px)' }}>
                <Caption piece={p} light />
              </div>
            </figure>
          );
        })}
      </div>
    );
  }

  if (layout === 'lineup') {
    // Everything standing in one row on a shelf, the same height, so the set reads as one family.
    const height = 'clamp(170px, 15cqi, 300px)';
    const order = [tall, front, square, back];
    return (
      <div>
        <div className="wb-scroll-row" style={{ alignItems: 'flex-end', paddingBottom: 'var(--bb-space-s)', borderBottom: `1px solid ${v('rule')}` }}>
          {order.map((p) => (
            <div key={p.key} style={{ flex: 'none', height, aspectRatio: `${p.w} / ${p.h}` }}>
              <ScaleBox width={p.w} height={p.h} style={{ borderRadius: radius, boxShadow: ['0 10px 24px rgba(0,0,0,0.12)', p.edge ? `inset 0 0 0 1px ${v('rule')}` : ''].filter(Boolean).join(', ') }}>{p.node}</ScaleBox>
            </div>
          ))}
        </div>
        <div className="wb-tiles" data-keep="" style={{ '--cols': 4, marginTop: 'var(--bb-space-s)' } as CSSProperties}>
          {order.map((p) => (
            <div key={p.key} style={{ minWidth: 0 }}>
              <span style={{ ...wText('small'), display: 'block', fontWeight: v('body-strong') as unknown as number }}>{p.label}</span>
              <span style={{ ...wText('small'), color: v('muted') }}>{p.note}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (layout === 'specs') {
    // Each piece beside what it is made of: size, colours, type and logo.
    const swatches = (hexes: string[]) => (
      <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
        {hexes.map((h) => <span key={h} title={h} style={{ width: 18, height: 18, borderRadius: '50%', background: h, boxShadow: `inset 0 0 0 1px ${v('rule')}` }} />)}
      </span>
    );
    const rows = (p: Piece, colours: string[], logo: string): [string, ReactNode][] => [
      ['Size', p.note],
      ['Colours', swatches(colours)],
      ['Type', `${fonts.heading} and ${fonts.body}`],
      ['Logo', logo],
    ];
    const sets: { title: string; show: ReactNode; ratio: number; spec: [string, ReactNode][] }[] = [
      {
        title: 'Business card',
        ratio: 4 / 3,
        show: (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4cqh', width: '100%', alignItems: 'center' }}>
            <Fitted piece={front} radius={radius} fill={0.7} fillH={0.38} />
            <Fitted piece={back} radius={radius} fill={0.7} fillH={0.38} />
          </div>
        ),
        spec: rows(front, [c.primary, c.dark, c.light], client.logo.tone === 'light' ? 'Light on the front, Dark on the back' : 'One colour on the front, full colour on the back'),
      },
      { title: 'Square post', ratio: 4 / 3, show: <Fitted piece={square} radius={radius} fill={0.7} />, spec: rows(square, [c.primary, c.light], 'In a top corner, never smaller than a tenth of the width') },
      { title: 'Story', ratio: 4 / 3, show: <Fitted piece={tall} radius={radius} fill={0.86} />, spec: rows(tall, [c.dark, c.primary, c.light], 'At the top, clear of the app’s own buttons') },
    ];
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(32px, 5cqi, 64px)' }}>
        {sets.map((s) => (
          <div key={s.title} className="wb-grid" style={{ rowGap: 'var(--bb-space-m)', alignItems: 'center' }}>
            <div data-span="" style={{ '--span': 7, '--start': 1, containerType: 'size', background: tint, borderRadius: w('radius'), aspectRatio: '4 / 3', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' } as CSSProperties}>{s.show}</div>
            <div data-span="" style={{ '--span': 5, '--start': 8 } as CSSProperties}>
              <h3 style={{ ...wHead('heading'), fontSize: `calc(${w('heading-size')} * 1.4)`, marginBottom: 'var(--bb-space-s)' }}>{s.title}</h3>
              <dl style={{ margin: 0 }}>
                {s.spec.map(([k, val]) => (
                  <div key={k} style={{ display: 'grid', gridTemplateColumns: '7em minmax(0, 1fr)', gap: 'var(--bb-space-s)', borderTop: `1px solid ${v('rule')}`, padding: 'var(--bb-space-xs) 0', alignItems: 'center' }}>
                    <dt style={{ ...wLabel, color: v('muted') }}>{k}</dt>
                    <dd style={{ margin: 0, ...wText('small') }}>{val}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // 'mockups': the designer's own mock-ups first, large; the drawn pieces small under them.
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(28px, 4cqi, 48px)' }}>
      <MediaGrid items={uploads} layout="hero"
        empty={<>Mock-ups you made elsewhere (a website hero, a shop front, a van) go here. In Customise, use <strong>Mock-ups</strong> in this section's bar to add them.</>} />
      <div className="wb-tiles" style={{ '--cols': 4, rowGap: 'clamp(16px, 2.4cqi, 28px)' } as CSSProperties}>
        {pieces.map((p) => (
          <figure key={p.key} style={{ margin: 0, minWidth: 0 }}>
            <div style={{ aspectRatio: '1', containerType: 'size', background: tint, borderRadius: w('radius'), display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
              <Fitted piece={p} radius={radius} fill={0.76} shadow={false} />
            </div>
            <Caption piece={p} />
          </figure>
        ))}
      </div>
    </div>
  );
}
