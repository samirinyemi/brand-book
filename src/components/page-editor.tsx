import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowDown, ArrowLeft, ArrowUp, Check, EyeOff, Plus, RotateCcw, Shuffle, Trash2, X } from 'lucide-react';
import type { Client } from '../lib/client';
import { canAdd, LIBRARY, SECTION_KINDS, type ResolvedSection, type SectionType } from '../lib/sections';
import type { Pairing, Template } from '../templates/types';
import { MoveProvider, webVars } from './web';
import { InlineControls } from './section-controls';

/** The width a thumbnail draws its section at before shrinking it: a laptop. */
const DRAW_W = 1280;

/**
 * A section drawn small, exactly as it would be on the page, in the client's
 * colours, fonts and logo. Drawn only once it scrolls into view, and never
 * clickable inside.
 */
export function SectionThumb({ template, client, pairing, section, ratio = 0.62 }: {
  template: Template; client: Client; pairing: Pairing; section: ResolvedSection; ratio?: number;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0);
  const [seen, setSeen] = useState(false);
  // How far down the drawn section its layout starts, below the section's title: the card shows the layout, not the heading.
  const [skip, setSkip] = useState(0);
  const drawn = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setK(el.clientWidth / DRAW_W));
    ro.observe(el);
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setSeen(true); io.disconnect(); } }, { rootMargin: '200px' });
    io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); };
  }, []);
  useLayoutEffect(() => {
    const el = drawn.current;
    if (!el || !k) return;
    const top = el.getBoundingClientRect().top;
    const title = el.querySelector('h2, h1');
    const below = title ? (title.getBoundingClientRect().bottom - top) / k : 0;
    // Keep a little air above the layout; a title that is most of the section is not skipped.
    setSkip(below > 0 && below < el.offsetHeight * 0.6 ? below + 6 : 0);
  }, [seen, k, section.layout, client, pairing]);
  const Section = template.web.sections[section.type];
  const base: CSSProperties = {
    ...webVars(template, client, pairing),
    background: 'var(--bb-light)', color: 'var(--bb-dark)',
    fontFamily: 'var(--bb-body)', fontWeight: 'var(--bb-body-weight)' as unknown as number,
    fontSize: 'var(--bw-body-size)', lineHeight: 'var(--bw-body-line)',
    width: DRAW_W, position: 'absolute', left: 0, top: 0, transformOrigin: 'top left', transform: `translateY(${-skip * k}px) scale(${k})`, pointerEvents: 'none',
  };
  return (
    <div ref={box} className="pe-thumb" style={{ aspectRatio: `1 / ${ratio}`, background: client.light }} aria-hidden>
      {seen && k > 0 && (
        <div ref={drawn} className={`wb wb-${template.id}`} style={base} inert>
          <MoveProvider text={section.text} layout={section.layout}>
            <Section client={client} pairing={pairing} number={1} section={section} sections={[]} jump={() => undefined} assets={[]} />
          </MoveProvider>
        </div>
      )}
    </div>
  );
}

/**
 * One page of the book, open in Customise: every layout it can take, drawn
 * small in the client's brand to pick from, then its own controls.
 */
export function PageEditor({ template, client, pairing, section, number, first, last, extra, onBack, onLayout, onMove, onHide, onRemove, onReset, onConfirm }: {
  template: Template; client: Client; pairing: Pairing; section: ResolvedSection; number: number;
  first: boolean; last: boolean; extra?: ReactNode;
  onBack: () => void; onLayout: (id: string) => void; onMove: (by: -1 | 1) => void;
  onHide: () => void; onRemove?: () => void; onReset?: () => void; onConfirm?: () => void;
}) {
  const kind = SECTION_KINDS[section.type];
  const layouts = kind.layouts ?? [];
  const shuffle = () => {
    const others = layouts.filter((l) => l.id !== section.layout);
    if (others.length) onLayout(others[Math.floor(Math.random() * others.length)].id);
  };
  return (
    <section className="pe" aria-label={`Page ${number}, ${section.title}`}>
      <button className="pe-back" onClick={onBack}><ArrowLeft size={16} strokeWidth={1.75} aria-hidden />All sections</button>
      <div className="pe-head">
        <span className="pe-num">Page {String(number).padStart(2, '0')}</span>
        <h2 className="pe-title">{section.title}</h2>
        <p className="t-small t-muted">{kind.blurb}</p>
      </div>
      {onConfirm && (
        <div className="pe-draft">
          <span>Drafted by AI. Read it, then confirm.</span>
          <button className="btn btn-primary" onClick={onConfirm}><Check size={16} strokeWidth={2} aria-hidden />Looks right</button>
        </div>
      )}
      {layouts.length > 0 && (
        <div className="pe-block">
          <div className="pe-row">
            <h3 className="pe-label">Layout <span className="t-muted">{layouts.length}</span></h3>
            {layouts.length > 1 && <button className="pe-link" onClick={shuffle}><Shuffle size={14} strokeWidth={1.75} aria-hidden />Shuffle</button>}
          </div>
          <div className="pe-grid" role="radiogroup" aria-label={`${section.title} layout`}>
            {layouts.map((l) => {
              const on = (section.layout ?? layouts[0].id) === l.id;
              return (
                <button key={l.id} role="radio" aria-checked={on} className={`pe-card${on ? ' is-on' : ''}`} onClick={() => onLayout(l.id)} title={l.hint}>
                  <SectionThumb template={template} client={client} pairing={pairing} section={{ ...section, layout: l.id }} />
                  <span className="pe-card-name">{on && <Check size={14} strokeWidth={2.25} aria-hidden />}{l.name}</span>
                  <span className="pe-card-hint">{l.hint}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
      {extra && (
        <div className="pe-block">
          <h3 className="pe-label">Content</h3>
          <div className="pe-extra"><InlineControls.Provider value>{extra}</InlineControls.Provider></div>
        </div>
      )}
      <div className="pe-block">
        <h3 className="pe-label">Page</h3>
        <div className="pe-acts">
          <button className="pe-act" onClick={() => onMove(-1)} disabled={first}><ArrowUp size={15} strokeWidth={1.75} aria-hidden />Move up</button>
          <button className="pe-act" onClick={() => onMove(1)} disabled={last}><ArrowDown size={15} strokeWidth={1.75} aria-hidden />Move down</button>
          {onReset && <button className="pe-act" onClick={onReset}><RotateCcw size={15} strokeWidth={1.75} aria-hidden />Original words</button>}
          <button className="pe-act" onClick={onHide}><EyeOff size={15} strokeWidth={1.75} aria-hidden />Hide</button>
          {onRemove && <button className="pe-act is-danger" onClick={onRemove}><Trash2 size={15} strokeWidth={1.75} aria-hidden />Remove</button>}
        </div>
      </div>
    </section>
  );
}

/** Every kind of section that can be added, each drawn small in the client's brand, grouped. */
export function SectionGallery({ template, client, pairing, defaults, onPick, onClose }: {
  template: Template; client: Client; pairing: Pairing; defaults: SectionType[];
  onPick: (type: SectionType) => void; onClose?: () => void;
}) {
  const groups = ['Words', 'Logo', 'Foundations', 'Applications', 'Blank'] as const;
  return (
    <div className="lib">
      <div className="lib-head">
        <h3 className="t-heading">Add a section</h3>
        {onClose && <button className="btn-icon" onClick={onClose} aria-label="Close"><X size={18} strokeWidth={1.75} aria-hidden /></button>}
      </div>
      {groups.map((g) => {
        const kinds = LIBRARY.filter((t) => SECTION_KINDS[t].group === g);
        if (!kinds.length) return null;
        return (
          <div key={g} className="lib-group">
            <span className="t-label t-muted">{g}</span>
            <div className="lib-grid">
              {kinds.map((t) => {
                const k = SECTION_KINDS[t];
                const ok = canAdd(client, defaults, t);
                const preview: ResolvedSection = { key: `preview-${t}`, type: t, title: k.title, layout: k.layouts?.[0]?.id ?? '' };
                return (
                  <button key={t} className="lib-card" onClick={() => onPick(t)} disabled={!ok} title={ok ? k.blurb : 'Already in the book'}>
                    <SectionThumb template={template} client={client} pairing={pairing} section={preview} />
                    <span className="lib-name"><Plus size={14} strokeWidth={2} aria-hidden />{k.title}</span>
                    <span className="t-small t-muted">{k.blurb}</span>
                    {k.layouts && <span className="lib-layouts t-small">{k.layouts.length} layouts</span>}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
