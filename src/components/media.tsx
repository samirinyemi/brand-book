import { useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ExternalLink, ImagePlus, Link2, Loader2, Trash2 } from 'lucide-react';
import { addMediaFile, MEDIA_TYPES, newMediaId, readItems, safeLink, useMediaUrl, type MediaItem } from '../lib/media';
import type { WebSection, WebSectionProps, WebTokens } from '../templates/types';
import { Editable } from './web';
import type { Skin } from './web-sections';

/*
 * The designer's own work in the book: pictures and films they made elsewhere
 * (a website hero, other pages, versions, photos, patterns), each with a title,
 * a line and a link to where it lives. Drawn here, dressed by the look's
 * corners, rules, fonts and colours.
 */

const v = (name: string) => `var(--bb-${name})`;
const w = (name: string) => `var(--bw-${name})`;
const wText = (kind: keyof WebTokens['type']): CSSProperties => ({
  fontSize: w(`${kind}-size`), lineHeight: w(`${kind}-line`), letterSpacing: w(`${kind}-tracking`),
});
const wLabel: CSSProperties = {
  ...wText('label'), fontFamily: v('body'), fontWeight: v('body-strong') as unknown as number, textTransform: 'uppercase',
};

/** One picture or film, filling its box. A file that isn't here (an old link) shows its title instead. */
export function MediaView({ item, fit = 'cover', style }: { item: MediaItem; fit?: 'cover' | 'contain'; style?: CSSProperties }) {
  const url = useMediaUrl(item.media);
  const poster = useMediaUrl(item.kind === 'video' && item.media ? `${item.media}.poster` : undefined);
  const box: CSSProperties = { display: 'block', width: '100%', height: '100%', objectFit: fit, ...style };
  if (!item.media || !url) {
    return (
      <span style={{ ...box, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '8%', textAlign: 'center', background: `color-mix(in srgb, ${v('dark')} 6%, ${v('light')})`, color: v('muted'), ...wText('small') }}>
        {item.media ? 'Loading…' : item.title || 'A link'}
      </span>
    );
  }
  if (item.kind === 'video') return <video src={url} poster={poster ?? undefined} autoPlay muted loop playsInline style={box} />;
  return <img src={url} alt={item.title ?? ''} style={box} />;
}

/** The title, line and link under a piece of work. */
function Caption({ item }: { item: MediaItem }) {
  const link = safeLink(item.link);
  if (!item.title && !item.note && !link) return null;
  return (
    <figcaption style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '1em', marginTop: 'var(--bb-space-xs)', minWidth: 0 }}>
      <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
        {item.title && <span style={{ ...wText('small'), fontWeight: v('body-strong') as unknown as number, color: v('dark') }}>{item.title}</span>}
        {item.note && <span style={{ ...wText('small'), color: v('muted') }}>{item.note}</span>}
      </span>
      {link && (
        <a href={link} target="_blank" rel="noopener noreferrer" style={{ ...wLabel, color: v('primary-ink'), display: 'inline-flex', alignItems: 'center', gap: '0.4em', whiteSpace: 'nowrap', textDecoration: 'none', flex: 'none' }}>
          Open <ExternalLink size={12} strokeWidth={2} aria-hidden />
        </a>
      )}
    </figcaption>
  );
}

function Piece({ item, ratio, edge }: { item: MediaItem; ratio?: string; edge: string }) {
  return (
    <figure style={{ margin: 0, minWidth: 0, breakInside: 'avoid', marginBottom: ratio ? 0 : 'clamp(16px, 2.4cqi, 28px)' }}>
      <div style={{ aspectRatio: ratio ?? String(item.ratio ?? 4 / 3), borderRadius: w('radius'), overflow: 'hidden', boxShadow: `inset 0 0 0 1px ${edge}`, background: `color-mix(in srgb, ${v('dark')} 4%, ${v('light')})` }}>
        <MediaView item={item} />
      </div>
      <Caption item={item} />
    </figure>
  );
}

export type GalleryLayout = 'grid' | 'stack' | 'feature' | 'moodboard' | 'row' | 'circles' | 'wall' | 'hero' | 'rows';

/** A set of pieces in one of the gallery layouts. */
export function MediaGrid({ items, layout, empty }: { items: MediaItem[]; layout: GalleryLayout; empty: ReactNode }) {
  const edge = v('rule');
  if (!items.length) {
    return (
      <div style={{ borderRadius: w('radius'), border: `1px dashed color-mix(in srgb, ${v('dark')} 30%, transparent)`, padding: 'clamp(28px, 5cqi, 64px)', textAlign: 'center', color: v('muted'), ...wText('small') }}>
        {empty}
      </div>
    );
  }
  if (layout === 'stack') {
    return <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(28px, 4cqi, 56px)' }}>{items.map((i) => <Piece key={i.id} item={i} edge={edge} />)}</div>;
  }
  if (layout === 'moodboard') {
    return <div className="wb-masonry">{items.map((i) => <Piece key={i.id} item={i} edge={edge} />)}</div>;
  }
  if (layout === 'row') {
    return (
      <div className="wb-scroll-row">
        {items.map((i) => <div key={i.id} style={{ flex: '0 0 clamp(240px, 34cqi, 420px)' }}><Piece item={i} ratio="4 / 3" edge={edge} /></div>)}
      </div>
    );
  }
  if (layout === 'circles') {
    // Round cut-outs in a row that runs off the edge.
    return (
      <div className="wb-scroll-row">
        {items.map((i) => (
          <figure key={i.id} style={{ margin: 0, flex: '0 0 clamp(180px, 26cqi, 340px)' }}>
            <div style={{ aspectRatio: '1', borderRadius: '50%', overflow: 'hidden', background: `color-mix(in srgb, ${v('dark')} 4%, ${v('light')})` }}><MediaView item={i} /></div>
            {i.title && <figcaption style={{ ...wText('small'), textAlign: 'center', marginTop: 'var(--bb-space-xs)', color: v('muted') }}>{i.title}</figcaption>}
          </figure>
        ))}
      </div>
    );
  }
  if (layout === 'wall') {
    // Many pictures packed edge to edge, some larger than others.
    return (
      <div className="wb-wall" style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gridAutoRows: 'clamp(70px, 11cqi, 150px)', gridAutoFlow: 'dense', gap: 4, borderRadius: w('radius'), overflow: 'hidden' }}>
        {items.map((i, k) => (
          <div key={i.id} style={{ gridColumn: k % 7 === 0 ? 'span 2' : k % 5 === 2 ? 'span 2' : 'span 1', gridRow: k % 7 === 0 ? 'span 2' : k % 4 === 3 ? 'span 2' : 'span 1', overflow: 'hidden', background: `color-mix(in srgb, ${v('dark')} 4%, ${v('light')})` }}><MediaView item={i} /></div>
        ))}
      </div>
    );
  }
  if (layout === 'hero') {
    // One wide picture, then small ones in a tight row under it.
    const [first, ...rest] = items;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(12px, 1.6cqi, 20px)' }}>
        <Piece item={first} ratio="21 / 9" edge={edge} />
        {rest.length > 0 && <div className="wb-tiles" data-keep="" style={{ '--cols': Math.max(3, Math.min(4, rest.length)), gap: 'clamp(8px, 1.2cqi, 14px)' } as CSSProperties}>{rest.map((i) => <Piece key={i.id} item={i} ratio="4 / 3" edge={edge} />)}</div>}
      </div>
    );
  }
  if (layout === 'rows') {
    // In threes, each three under its own label.
    const groups: MediaItem[][] = [];
    items.forEach((i, k) => { if (k % 3 === 0) groups.push([]); groups[groups.length - 1].push(i); });
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(28px, 4.4cqi, 56px)' }}>
        {groups.map((g, k) => (
          <div key={k} className="wb-grid" style={{ rowGap: 'var(--bb-space-s)' }}>
            <span {...{ 'data-span': '', style: { '--span': 3, '--start': 1, ...wLabel, color: v('muted'), borderTop: `1px solid ${v('rule')}`, paddingTop: 'var(--bb-space-s)' } as CSSProperties }}>{g[0].title || `Set ${k + 1}`}</span>
            <div {...{ 'data-span': '', style: { '--span': 9, '--start': 4 } as CSSProperties }}>
              <div className="wb-tiles" data-keep="" style={{ '--cols': 3, gap: 'clamp(8px, 1.2cqi, 14px)' } as CSSProperties}>
                {g.map((i) => <div key={i.id} style={{ aspectRatio: '4 / 5', borderRadius: w('radius'), overflow: 'hidden', background: `color-mix(in srgb, ${v('dark')} 4%, ${v('light')})` }}><MediaView item={i} /></div>)}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (layout === 'feature') {
    const [first, ...rest] = items;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(24px, 3cqi, 40px)' }}>
        <Piece item={first} ratio="16 / 9" edge={edge} />
        {rest.length > 0 && <div className="wb-tiles" style={{ '--cols': 3 } as CSSProperties}>{rest.map((i) => <Piece key={i.id} item={i} ratio="4 / 3" edge={edge} />)}</div>}
      </div>
    );
  }
  return <div className="wb-tiles" style={{ '--cols': 2, rowGap: 'clamp(24px, 3cqi, 40px)' } as CSSProperties}>{items.map((i) => <Piece key={i.id} item={i} ratio="4 / 3" edge={edge} />)}</div>;
}

/**
 * The panel for a section's pieces, opened from the section's tools: add
 * pictures, films and links, give each a title, a line and a link, put them
 * in order or take them out.
 */
export function MediaManager({ items, onChange, what = 'pictures' }: { items: MediaItem[]; onChange: (items: MediaItem[]) => void; what?: string }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [link, setLink] = useState('');
  const set = (id: string, patch: Partial<MediaItem>) => onChange(items.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  const move = (index: number, by: -1 | 1) => {
    const next = [...items];
    const [it] = next.splice(index, 1);
    next.splice(index + by, 0, it);
    onChange(next);
  };
  async function addFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setErrors([]);
    const added: MediaItem[] = [];
    const bad: string[] = [];
    for (const f of Array.from(files).slice(0, 12)) {
      const r = await addMediaFile(f);
      if (r.ok) added.push(r.item); else bad.push(r.message);
    }
    setBusy(false);
    setErrors(bad);
    if (added.length) onChange([...items, ...added]);
  }
  function addLink() {
    const href = safeLink(link);
    if (!href) { setErrors(['That link doesn’t look right. Paste a web address, such as a Figma file or a website.']); return; }
    onChange([...items, { id: newMediaId(), title: new URL(href).hostname.replace(/^www\./, ''), link: href }]);
    setLink('');
    setErrors([]);
  }
  return (
    <div className="mm">
      <div className="mm-add">
        <button className="mm-btn is-primary" onClick={() => fileRef.current?.click()} disabled={busy}>
          {busy ? <Loader2 size={15} strokeWidth={1.75} className="spin" aria-hidden /> : <ImagePlus size={15} strokeWidth={1.75} aria-hidden />}
          {busy ? 'Adding…' : `Add ${what}`}
        </button>
        <span className="mm-hint">PNG, JPG, WebP, GIF, MP4 or WebM</span>
        <input ref={fileRef} type="file" accept={MEDIA_TYPES} multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
      </div>
      <form className="mm-link" onSubmit={(e) => { e.preventDefault(); addLink(); }}>
        <Link2 size={15} strokeWidth={1.75} aria-hidden />
        <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="Or paste a link: Figma, a website…" aria-label="Add a link" />
        <button className="mm-btn" type="submit" disabled={!link.trim()}>Add</button>
      </form>
      {errors.map((e) => <p key={e} className="mm-error" role="alert">{e}</p>)}
      {items.length > 0 && (
        <ol className="mm-list">
          {items.map((it, i) => (
            <li key={it.id} className="mm-row">
              <span className="mm-thumb"><MediaView item={it} /></span>
              <span className="mm-fields">
                <input value={it.title ?? ''} onChange={(e) => set(it.id, { title: e.target.value })} placeholder="Title" aria-label="Title" />
                <input value={it.note ?? ''} onChange={(e) => set(it.id, { note: e.target.value })} placeholder="A line about it" aria-label="Note" />
                <input value={it.link ?? ''} onChange={(e) => set(it.id, { link: e.target.value })} placeholder="Link to where it lives (optional)" aria-label="Link"
                  className={it.link && !safeLink(it.link) ? 'is-bad' : undefined} />
              </span>
              <span className="mm-acts">
                <button onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up" title="Move up"><ArrowUp size={14} strokeWidth={1.75} aria-hidden /></button>
                <button onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Move down" title="Move down"><ArrowDown size={14} strokeWidth={1.75} aria-hidden /></button>
                <button onClick={() => onChange(items.filter((x) => x.id !== it.id))} aria-label="Remove" title="Remove"><Trash2 size={14} strokeWidth={1.75} aria-hidden /></button>
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

// --- Sections made of the designer's own pictures --------------------------------

const cell = (n: number, start?: number, style?: CSSProperties) => ({
  'data-span': '',
  style: { '--span': n, '--start': start ?? 'auto', ...style } as CSSProperties,
});

function Rule({ label, field, fallback, section }: { label: string; field: string; fallback: string; section: WebSectionProps['section'] }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-xs)', minWidth: 0 }}>
      <span style={{ ...wLabel, color: v('muted') }}>{label}</span>
      <Editable as="p" section={section} field={field} fallback={fallback} multiline style={{ ...wText('body'), margin: 0 }} />
    </div>
  );
}

export function mediaSections(skin: Skin): Record<'gallery' | 'imagery', WebSection> {
  const { Frame } = skin;

  function Gallery(props: WebSectionProps) {
    const { client, section } = props;
    const items = readItems(section.text?.items);
    return (
      <Frame {...props} intro={`${client.name} at work: mock-ups, screens and versions made for the brand, each with a link to where it lives.`}>
        <MediaGrid items={items} layout={(section.layout as GalleryLayout) ?? 'grid'}
          empty={<>Your mock-ups, website pages and films go here. In Customise, use <strong>Pictures</strong> in this section's bar to add them.</>} />
      </Frame>
    );
  }

  function Imagery(props: WebSectionProps) {
    const { client, section } = props;
    const items = readItems(section.text?.items);
    const rules = (
      <div className="wb-tiles" style={{ '--cols': 3 } as CSSProperties}>
        <Rule section={section} label="Light" field="light" fallback="Natural light, soft shadows. Bright, never washed out." />
        <Rule section={section} label="People" field="people" fallback="Real people, caught in the middle of something. Never posed at the camera." />
        <Rule section={section} label="Avoid" field="avoid" fallback="Stock smiles, heavy filters, and anything that fights the brand's colours." />
      </div>
    );
    const empty = <>Photos that feel like {client.name} go here. In Customise, use <strong>Photos</strong> in this section's bar to add them.</>;
    if (section.layout === 'rules') {
      return (
        <Frame {...props} intro={`The pictures ${client.name} uses, and what makes one right.`}>
          <div className="wb-grid" style={{ rowGap: 'clamp(24px, 3cqi, 40px)' }}>
            <div {...cell(4, undefined, { display: 'flex', flexDirection: 'column', gap: 'var(--bb-space-m)' })}>
              <Rule section={section} label="Light" field="light" fallback="Natural light, soft shadows. Bright, never washed out." />
              <Rule section={section} label="People" field="people" fallback="Real people, caught in the middle of something. Never posed at the camera." />
              <Rule section={section} label="Avoid" field="avoid" fallback="Stock smiles, heavy filters, and anything that fights the brand's colours." />
            </div>
            <div {...cell(8, 5)}><MediaGrid items={items} layout="moodboard" empty={empty} /></div>
          </div>
        </Frame>
      );
    }
    return (
      <Frame {...props} intro={`The pictures ${client.name} uses, and what makes one right.`}>
        <MediaGrid items={items} layout={(['feature', 'circles', 'wall', 'hero', 'rows'].includes(section.layout) ? section.layout : 'moodboard') as GalleryLayout} empty={empty} />
        <div style={{ marginTop: 'clamp(28px, 4cqi, 48px)' }}>{rules}</div>
      </Frame>
    );
  }

  return { gallery: Gallery, imagery: Imagery };
}

/**
 * Motion in real use: a carousel of the brand's own pictures, a list that
 * reveals, a switch and a message, each moving with the brand's curve and
 * timing. Pictures come from the book's Photography and Showcase sections;
 * without any, the brand's colours stand in.
 */
export function MotionInUse({ pictures, ease, ms, stagger }: { pictures: MediaItem[]; ease: string; ms: number; stagger: number }) {
  const fills = [v('primary'), v('secondary'), v('accent'), `color-mix(in srgb, ${v('dark')} 18%, ${v('light')})`];
  const cards = Array.from({ length: 4 }, (_, i) => pictures[i % Math.max(1, pictures.length)]);
  const card = (i: number) => (
    <span key={i} className="wm-card" style={{ background: fills[i % fills.length] }}>
      {pictures.length > 0 && <MediaView item={cards[i % 4]} />}
    </span>
  );
  const tile = (name: string, use: string, art: ReactNode) => (
    <figure style={{ margin: 0, minWidth: 0 }}>
      <div className="wm-stage" style={{ borderRadius: w('radius'), background: `color-mix(in srgb, ${v('dark')} 5%, ${v('light')})` }}>{art}</div>
      <figcaption style={{ marginTop: 'var(--bb-space-xs)', display: 'flex', flexDirection: 'column', gap: 2 }}>
        <span style={{ ...wText('small'), fontWeight: v('body-strong') as unknown as number }}>{name}</span>
        <span style={{ ...wText('small'), color: v('muted') }}>{use}</span>
      </figcaption>
    </figure>
  );
  return (
    <div className="wb-tiles wm" style={{ '--cols': 4, '--wm-ease': ease, '--wm-ms': `${ms}ms`, '--wm-stagger': `${stagger}ms` } as CSSProperties}>
      {tile('Carousel', 'One picture slides to the next.', <div className="wm-track">{[0, 1, 2, 3, 0].map((n, i) => <span key={i} className="wm-slot">{card(n)}</span>)}</div>)}
      {tile('Reveal', 'A list arrives one row at a time.', (
        <div className="wm-list">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="wm-row" style={{ animationDelay: `calc(var(--wm-stagger) * ${i})` }}>
              <span className="wm-dot" style={{ background: fills[i % fills.length] }}>{pictures.length > 0 && <MediaView item={cards[i]} />}</span>
              <span className="wm-line" />
            </span>
          ))}
        </div>
      ))}
      {tile('Switch', 'On and off, settling without a bounce.', <span className="wm-switch"><span className="wm-knob" /></span>)}
      {tile('Message', 'A note rises in, waits, and goes.', (
        <span className="wm-toast">
          <span className="wm-dot" style={{ background: v('primary') }}>{pictures.length > 0 && <MediaView item={cards[0]} />}</span>
          <span className="wm-line" />
        </span>
      ))}
    </div>
  );
}
