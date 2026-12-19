import { useContext, createContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { appsTakeMedia } from './layouts-apps';
import { ImagePlus, SlidersHorizontal } from 'lucide-react';
import type { Client } from '../lib/client';
import { readItems, type MediaItem } from '../lib/media';
import type { ResolvedSection, SectionType } from '../lib/sections';
import { MediaManager } from './media';

/*
 * Extra tools in a section's bar while customising: Adjust (the settings a
 * section has, such as the grid's columns or the pattern's size and colours)
 * and the pictures it holds. They save into the section's words, like
 * everything else on the page.
 */

type Save = (field: string, value: string) => void;

/** A button in the section bar that opens a panel under it. */
/** Set by the side panel: controls show open, one under another, instead of as pop-ups. */
export const InlineControls = createContext(false);

function Pop({ icon, label, wide, children }: { icon: ReactNode; label: string; wide?: boolean; children: ReactNode }) {
  const inline = useContext(InlineControls);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } };
    document.addEventListener('pointerdown', away);
    window.addEventListener('keydown', esc, true);
    return () => { document.removeEventListener('pointerdown', away); window.removeEventListener('keydown', esc, true); };
  }, [open]);
  if (inline) return (
    <div className="sp-inline" role="group" aria-label={label}>
      <span className="sp-inline-label">{icon}{label}</span>
      {children}
    </div>
  );
  return (
    <div className="sp" ref={ref}>
      <button className={`st-opt sp-btn${open ? ' is-on' : ''}`} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {icon}{label}
      </button>
      {open && <div className={`sp-panel${wide ? ' is-wide' : ''}`} role="dialog" aria-label={label}>{children}</div>}
    </div>
  );
}

function Range({ label, value, min, max, step, unit = '', onChange }: { label: string; value: number; min: number; max: number; step: number; unit?: string; onChange: (n: number) => void }) {
  return (
    <label className="sp-range">
      <span className="sp-row"><span>{label}</span><span className="sp-val">{Number(value.toFixed(2))}{unit}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

function Choice<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: { id: T; name: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="sp-choice">
      <span>{label}</span>
      <div className="sp-seg" role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button key={String(o.id)} role="radio" aria-checked={o.id === value} className={o.id === value ? 'is-on' : ''} onClick={() => onChange(o.id)}>{o.name}</button>
        ))}
      </div>
    </div>
  );
}

/** A row of the client's colours to pick from. */
function Colours({ label, value, client, onChange }: { label: string; value: string; client: Client; onChange: (hex: string) => void }) {
  const all = [{ name: 'Light', hex: client.light }, ...client.colours, { name: 'Dark', hex: client.dark }]
    .filter((c, i, a) => a.findIndex((x) => x.hex.toLowerCase() === c.hex.toLowerCase()) === i);
  return (
    <div className="sp-choice">
      <span>{label}</span>
      <div className="sp-dots" role="radiogroup" aria-label={label}>
        {all.map((c) => (
          <button key={c.hex} role="radio" aria-checked={c.hex.toLowerCase() === value.toLowerCase()} title={c.name} aria-label={c.name}
            className={c.hex.toLowerCase() === value.toLowerCase() ? 'is-on' : ''} style={{ background: c.hex }} onClick={() => onChange(c.hex)} />
        ))}
      </div>
    </div>
  );
}

const num = (t: Record<string, string> | undefined, k: string, d: number) => (t?.[k] !== undefined && Number.isFinite(Number(t[k])) ? Number(t[k]) : d);

/** The pattern settings each pattern reads, with their starting values. */
export function patternSettings(t: Record<string, string> | undefined, client: Client) {
  const primary = client.colours[0]?.hex ?? client.dark;
  const secondary = client.colours[1]?.hex ?? primary;
  return {
    size: num(t, 'tile:size', 9), angle: num(t, 'tile:angle', -12), strength: num(t, 'tile:strength', 16),
    gap: (t?.['tile:gap'] as 'tight' | 'even' | 'loose') ?? 'even',
    tileBg: t?.['tile:bg'] ?? primary, tileInk: t?.['tile:ink'] ?? client.light,
    cropScale: num(t, 'crop:scale', 170), cropBg: t?.['crop:bg'] ?? secondary,
    bandsAngle: num(t, 'bands:angle', -24), bandsCount: num(t, 'bands:count', 14),
  };
}

/** The cover's picture or film, and how it sits behind the words. */
export function coverSettings(t: Record<string, string> | undefined) {
  const logo = t?.['cover:logo'];
  const focus = t?.['cover:focus'];
  return {
    media: readItems(t?.['cover:media']),
    scrim: num(t, 'cover:scrim', 40),
    logo: (logo === 'full' || logo === 'dark' ? logo : 'light') as 'light' | 'full' | 'dark',
    focus: (focus === 'top' || focus === 'bottom' ? focus : 'center') as 'top' | 'center' | 'bottom',
  };
}

/** The tools a kind of section adds to its bar. Null when it has none. */
export function SectionControls({ section, client, save }: { section: ResolvedSection; client: Client; save: Save }) {
  const t = section.text;
  const items = (field: string) => readItems(t?.[field]);
  const setItems = (field: string) => (list: MediaItem[]) => save(field, JSON.stringify(list));
  const media = (field: string, label: string, what: string) => (
    <Pop icon={<ImagePlus size={14} strokeWidth={1.75} aria-hidden />} label={`${label}${items(field).length ? ` (${items(field).length})` : ''}`} wide>
      <MediaManager items={items(field)} onChange={setItems(field)} what={what} />
    </Pop>
  );
  const type: SectionType = section.type;

  if (type === 'grid') {
    const cols = [4, 6, 8, 12].includes(num(t, 'grid:cols', 12)) ? num(t, 'grid:cols', 12) : 12;
    return (
      <Pop icon={<SlidersHorizontal size={14} strokeWidth={1.75} aria-hidden />} label="Adjust">
        <Choice label="Columns" value={cols} options={[4, 6, 8, 12].map((n) => ({ id: n, name: String(n) }))} onChange={(n) => save('grid:cols', String(n))} />
        <Range label="Margin" value={num(t, 'grid:margin', 6)} min={2} max={12} step={0.5} unit="%" onChange={(n) => save('grid:margin', String(n))} />
        <Range label="Gutter" value={num(t, 'grid:gutter', 1.6)} min={0.5} max={4} step={0.1} unit="%" onChange={(n) => save('grid:gutter', String(n))} />
      </Pop>
    );
  }
  if (type === 'pattern') {
    const p = patternSettings(t, client);
    return (
      <>
        <Pop icon={<SlidersHorizontal size={14} strokeWidth={1.75} aria-hidden />} label="Adjust">
          <span className="sp-head">Logo pattern</span>
          <Range label="Size" value={p.size} min={4} max={22} step={0.5} onChange={(n) => save('tile:size', String(n))} />
          <Range label="Angle" value={p.angle} min={-45} max={45} step={1} unit="°" onChange={(n) => save('tile:angle', String(n))} />
          <Range label="Strength" value={p.strength} min={5} max={100} step={1} unit="%" onChange={(n) => save('tile:strength', String(n))} />
          <Choice label="Spacing" value={p.gap} options={[{ id: 'tight', name: 'Tight' }, { id: 'even', name: 'Even' }, { id: 'loose', name: 'Loose' }]} onChange={(g) => save('tile:gap', g)} />
          <Colours label="Background" value={p.tileBg} client={client} onChange={(h) => save('tile:bg', h)} />
          <Colours label="Logo" value={p.tileInk} client={client} onChange={(h) => save('tile:ink', h)} />
          <span className="sp-head">Close crop</span>
          <Range label="Size" value={p.cropScale} min={100} max={300} step={5} unit="%" onChange={(n) => save('crop:scale', String(n))} />
          <Colours label="Background" value={p.cropBg} client={client} onChange={(h) => save('crop:bg', h)} />
          <span className="sp-head">Colour bands</span>
          <Range label="Angle" value={p.bandsAngle} min={-60} max={60} step={1} unit="°" onChange={(n) => save('bands:angle', String(n))} />
          <Range label="Bands" value={p.bandsCount} min={4} max={28} step={1} onChange={(n) => save('bands:count', String(n))} />
        </Pop>
        {media('pattern:items', 'Your patterns', 'patterns')}
      </>
    );
  }
  if (type === 'motion') {
    const own = !['draw', 'rise', 'build'].includes(section.layout ?? 'draw');
    return (
      <>
        {own && (
          <Pop icon={<SlidersHorizontal size={14} strokeWidth={1.75} aria-hidden />} label="Logo animation">
            <Choice label="Animation" value={t?.anim ?? 'draw'} options={[{ id: 'draw', name: 'Draw in' }, { id: 'rise', name: 'Rise' }, { id: 'build', name: 'Build' }]} onChange={(id) => save('anim', id)} />
          </Pop>
        )}
        {media('motion:items', 'Motion files', 'films or GIFs')}
      </>
    );
  }
  if (type === 'introduction') {
    const c = coverSettings(t);
    return (
      <>
        {media('cover:media', 'Background', 'pictures or films')}
        {c.media.length > 0 && (
          <Pop icon={<SlidersHorizontal size={14} strokeWidth={1.75} aria-hidden />} label="Over the picture">
            <Range label="Shade" value={c.scrim} min={0} max={80} step={5} unit="%" onChange={(n) => save('cover:scrim', String(n))} />
            <Choice label="Logo" value={c.logo} options={[{ id: 'light', name: 'Light' }, { id: 'full', name: 'Full colour' }, { id: 'dark', name: 'Dark' }]} onChange={(id) => save('cover:logo', id)} />
            <Choice label="Keep in view" value={c.focus} options={[{ id: 'top', name: 'Top' }, { id: 'center', name: 'Middle' }, { id: 'bottom', name: 'Bottom' }]} onChange={(id) => save('cover:focus', id)} />
          </Pop>
        )}
      </>
    );
  }
  if (type === 'logo' && section.layout === 'photo') return media('logo:items', 'Picture', 'pictures');
  if (type === 'applications' && appsTakeMedia(section.layout)) return media('apps:items', 'Mock-ups', 'mock-ups');
  if (type === 'gallery') return media('items', 'Pictures', 'pictures');
  if (type === 'physical') return media('items', 'Mock-ups', 'mock-ups');
  if (type === 'imagery') return media('items', 'Photos', 'photos');
  if (type === 'digital') return media('site:items', 'Your designs', 'designs');
  return null;
}
