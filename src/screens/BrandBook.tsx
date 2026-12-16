import { ArrowDown, ArrowLeft, ArrowUp, Check, Download, Eye, EyeOff, Link2, Loader2, Monitor, Plus, Smartphone, Tablet, RotateCcw, SlidersHorizontal, Trash2, X } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { BookPage } from '../components/book';
import { saveText, useCurrentSection, WebBook } from '../components/web';
import { addSection, bookOf, canAdd, LIBRARY, moveSection, removeSection, resolveSection, SECTION_KINDS, setSectionText, updateSection, visibleSections, type BookSection, type ResolvedSection, type SectionType } from '../lib/sections';
import { brandJson, coloursCss, slug } from '../lib/brand-files';
import { isHex, normaliseHex } from '../lib/colour';
import { colourName, MAX_COLOURS, newId, type Client } from '../lib/client';
import { getTemplate, templates } from '../templates';
import type { Pairing, Template, WebAsset } from '../templates/types';

const two = (n: number) => String(n).padStart(2, '0');

/**
 * The brand book screen works like a website: the book is the page and
 * scrolls with the window, with a light contents column beside it. The
 * designer's tools are one small floating bar; Customise opens the template,
 * colour and font controls in a drawer over the page.
 */
export function BrandBookScreen({ client, onChange, onNewClient }: {
  client: Client;
  onChange: (c: Client) => void;
  onNewClient: () => void;
}) {
  const template = getTemplate(client.templateId);
  const pairing = template.pairings.find((p) => p.id === client.pairingId) ?? template.pairings[0];
  const pages = template.pages;
  const sections = visibleSections(client, template.web.book).map((s) => ({ id: s.key, title: s.title }));
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'sections' | 'style'>('style');
  // While customising: how wide to show the book, to check it on smaller screens.
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'phone'>('desktop');
  // Where the section library is open on the page: after this section's key.
  const [inserting, setInserting] = useState<string | null>(null);
  const defaults = template.web.book;
  const book = bookOf(client, defaults);
  const download = usePdfDownload(template, client, pairing);
  const { current, jump } = useCurrentSection(sections.map((s) => s.id));
  const stripRef = useRef<HTMLDivElement>(null);
  const customiseRef = useRef<HTMLButtonElement>(null);

  // Keep the current section's chip in view in the contents strip.
  useEffect(() => {
    const strip = stripRef.current;
    const chip = strip?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!strip || !chip || strip.scrollWidth <= strip.clientWidth) return;
    strip.scrollTo({ left: chip.offsetLeft - (strip.clientWidth - chip.offsetWidth) / 2, behavior: 'smooth' });
  }, [current]);

  // Escape closes the drawer and hands focus back to the button that opened it.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); customiseRef.current?.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const add = (type: SectionType, at?: number) => {
    const r = addSection(client, defaults, type, at);
    onChange(r.client);
    setInserting(null);
    // Let the new section draw, then bring it into view.
    requestAnimationFrame(() => requestAnimationFrame(() => jump(r.key)));
  };

  const name = slug(client.name, 'client');
  const assets: WebAsset[] = [
    { id: 'pdf', name: 'Brand book', detail: `The whole guide, ${pages.length} A4 pages for print and sending on`, format: 'PDF', run: download.start, busy: download.busy },
    { id: 'logo', name: 'Logo', detail: `Full colour, as supplied (${client.logo.fileName})`, format: 'SVG', run: () => saveText(`${name}-logo.svg`, client.logo.svg, 'image/svg+xml') },
    { id: 'css', name: 'Colours for the web', detail: 'Every colour as a CSS variable, ready to paste', format: 'CSS', run: () => saveText(`${name}-colours.css`, coloursCss(client), 'text/css') },
    { id: 'json', name: 'Brand data', detail: 'Name, colours, fonts and logo size, for other tools and AI', format: 'JSON', run: () => saveText(`${name}-brand.json`, brandJson(client, pairing), 'application/json') },
  ];

  return (
    <div className={`site${open ? ' is-customising' : ''}`}>
      <aside className="site-toc" aria-label="Contents">
        <button className="site-back t-small" onClick={onNewClient}>
          <ArrowLeft size={16} strokeWidth={1.75} aria-hidden />Clients
        </button>
        <div className="site-name">
          <h1>{client.name}</h1>
          <span className="t-small t-muted">Brand guidelines</span>
        </div>
        <div className="site-list">
          <span className="t-small t-muted">Contents</span>
          <ol className="bb-toc">
            {sections.map((s, i) => (
              <li key={s.id}>
                <button className={`bb-toc-item${current === s.id ? ' is-current' : ''}`} aria-current={current === s.id ? 'true' : undefined} onClick={() => jump(s.id)}>
                  <span className="bb-toc-num">{two(i + 1)}</span>
                  <span className="bb-toc-title">{s.title}</span>
                  <span className="bb-toc-dash" aria-hidden />
                </button>
              </li>
            ))}
          </ol>
          <span className="t-small t-muted">{two(sections.length)} sections</span>
        </div>
        <span className="bb-saved t-small t-muted site-saved"><Check size={16} strokeWidth={1.75} color="var(--success)" aria-hidden />Saved in this browser</span>
      </aside>

      <main className="site-main" data-device={open ? device : 'desktop'}>
        {/* Below a laptop: the contents as a row of chips that stays at the top of the page. */}
        <nav className="site-strip" aria-label="Contents">
          <button className="site-strip-back" onClick={onNewClient} aria-label="Clients"><ArrowLeft size={18} strokeWidth={1.75} aria-hidden /></button>
          {/* The chips scroll in their own lane, which stops short of the floating tools. */}
          <div className="site-strip-chips" ref={stripRef}>
            {sections.map((s, i) => (
              <button key={s.id} className={`bb-chip${current === s.id ? ' is-current' : ''}`} aria-current={current === s.id ? 'true' : undefined} onClick={() => jump(s.id)}>
                <span className="bb-toc-num">{two(i + 1)}</span>{s.title}
              </button>
            ))}
          </div>
        </nav>
        <WebBook template={template} client={client} pairing={pairing} onJump={jump} assets={assets}
          edit={open ? (key, field, value) => onChange(setSectionText(client, defaults, key, field, value)) : undefined}
          tools={open ? (section, i, count) => (
            <SectionTools section={section} first={i === 0} last={i === count - 1}
              onLayout={(layout) => onChange(updateSection(client, defaults, section.key, { layout }))}
              onMove={(by) => { onChange(moveSection(client, defaults, section.key, by)); requestAnimationFrame(() => jump(section.key)); }}
              onHide={() => onChange(updateSection(client, defaults, section.key, { hidden: true }))}
              onReset={section.text && Object.keys(section.text).length ? () => onChange(updateSection(client, defaults, section.key, { text: undefined })) : undefined} />
          ) : undefined}
          insert={open ? (after) => (
            inserting === after.key ? (
              <div className="wb-insert-panel">
                <SectionLibrary client={client} defaults={defaults} onPick={(type) => add(type, book.findIndex((s) => s.key === after.key) + 1)} onClose={() => setInserting(null)} />
              </div>
            ) : (
              <div className="wb-insert">
                <button className="wb-insert-btn" onClick={() => setInserting(after.key)}>
                  <Plus size={14} strokeWidth={2} aria-hidden />Add a section here
                </button>
              </div>
            )
          ) : undefined} />
      </main>

      {/* The designer's tools: one small bar that floats over the page. */}
      <div className="site-bar" role="toolbar" aria-label="Brand book tools">
        <button ref={customiseRef} className={`site-bar-btn${open ? ' is-on' : ''}`} aria-expanded={open} aria-controls="customise" onClick={() => setOpen((o) => !o)}>
          <SlidersHorizontal size={16} strokeWidth={1.75} aria-hidden />Customise
        </button>
        <button className="site-bar-btn" disabled title="Share links come with accounts">
          <Link2 size={16} strokeWidth={1.75} aria-hidden />Share
        </button>
        <button className="site-bar-btn is-primary" onClick={download.start} disabled={download.busy} aria-live="polite">
          {download.busy ? <Loader2 size={16} strokeWidth={1.75} className="spin" aria-hidden /> : <Download size={16} strokeWidth={1.75} aria-hidden />}
          <span>{download.busy ? 'Getting your files ready…' : 'Download PDF'}</span>
        </button>
      </div>
      {download.failed && <p className="t-small site-error" role="alert">The download didn't finish. Try again.</p>}

      {/* Customise: the controls, in a drawer over the page so every change shows as it happens. */}
      <aside id="customise" className="site-drawer" aria-label="Customise" inert={!open}>
        <div className="site-drawer-head">
          <h2 className="t-heading">Customise</h2>
          <button className="btn-icon" aria-label="Close" onClick={() => { setOpen(false); customiseRef.current?.focus(); }}>
            <X size={20} strokeWidth={1.75} aria-hidden />
          </button>
        </div>
        <div className="dw-device" role="radiogroup" aria-label="Preview size">
          <span className="t-label t-muted">Preview</span>
          <div className="dw-device-seg">
            {([['desktop', Monitor, 'Desktop'], ['tablet', Tablet, 'Tablet'], ['phone', Smartphone, 'Phone']] as const).map(([id, Icon, label]) => (
              <button key={id} role="radio" aria-checked={device === id} aria-label={label} title={label}
                className={`dw-device-btn${device === id ? ' is-on' : ''}`} onClick={() => setDevice(id)}>
                <Icon size={16} strokeWidth={1.75} aria-hidden />
              </button>
            ))}
          </div>
        </div>
        <div className="dw-tabs" role="tablist" aria-label="Customise">
          {(['style', 'sections'] as const).map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} className={`bb-tab${tab === t ? ' is-on' : ''}`} onClick={() => setTab(t)}>
              {t === 'style' ? 'Style' : 'Sections'}
            </button>
          ))}
        </div>
        {tab === 'sections' ? (
          <SectionList book={book} current={current}
            onJump={(key) => jump(key)}
            onMove={(key, by) => onChange(moveSection(client, defaults, key, by))}
            onToggle={(key, hidden) => onChange(updateSection(client, defaults, key, { hidden }))}
            onRemove={(key) => onChange(removeSection(client, defaults, key))}
            library={<SectionLibrary client={client} defaults={defaults} onPick={(type) => add(type)} />} />
        ) : (<>
        <TemplateSwitch current={template} onPick={(t) => {
          // Keep the pairing when the new template has it; otherwise start on its first.
          const pairingId = t.pairings.some((p) => p.id === client.pairingId) ? client.pairingId : t.pairings[0].id;
          onChange({ ...client, templateId: t.id, pairingId });
        }} />
        <ColourControls client={client} onChange={onChange} />
        <div className="bb-rule" />
        <FontControls template={template} pairing={pairing} onPick={(p) => onChange({ ...client, pairingId: p.id })} />
        </>)}
      </aside>

      {/* The PDF's A4 pages at full size, off screen, drawn only while the PDF is made. */}
      {download.busy && (
        <div className="bb-export" ref={download.ref} aria-hidden>
          {pages.map((p, i) => (
            <div key={p.id} data-export-page>
              <BookPage template={template} client={client} pairing={pairing}>
                <p.Page client={client} pairing={pairing} number={i + 1} total={pages.length} section={p.section} />
              </BookPage>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** Draws every page off screen, then saves them as one PDF. */
function usePdfDownload(template: Template, client: Client, pairing: Pairing) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!busy || !ref.current) return;
    const pages = Array.from(ref.current.querySelectorAll<HTMLElement>('[data-export-page] > .bb-page'));
    let live = true;
    // The PDF code loads only when someone downloads, to keep the app quick to open.
    import('../lib/pdf')
      .then(({ pdfFileName, savePagesAsPdf }) => savePagesAsPdf({
        pages, ...template.tokens.page, pairing,
        title: `${client.name} brand guidelines`,
        fileName: pdfFileName(client.name),
        background: client.light,
      }))
      .catch((err) => { console.error(err); if (live) setFailed(true); })
      .finally(() => { if (live) setBusy(false); });
    return () => { live = false; };
    // The pages are drawn once per download, from the client as it was when it started.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busy]);

  return {
    busy, failed, ref,
    start: () => { if (busy) return; setFailed(false); setBusy(true); },
  };
}

// ---------------------------------------------------------------------------

type Picked = { kind: 'brand'; id: string } | { kind: 'light' } | { kind: 'dark' };

function ColourControls({ client, onChange }: { client: Client; onChange: (c: Client) => void }) {
  const [picked, setPicked] = useState<Picked>({ kind: 'brand', id: client.colours[0].id });
  const brand = picked.kind === 'brand' ? client.colours.find((c) => c.id === picked.id) : undefined;
  const sel = picked.kind === 'light'
    ? { name: 'Light', hex: client.light }
    : picked.kind === 'dark'
      ? { name: 'Dark', hex: client.dark }
      : brand ?? client.colours[0];

  function setHex(hex: string) {
    if (picked.kind === 'light') onChange({ ...client, light: hex });
    else if (picked.kind === 'dark') onChange({ ...client, dark: hex });
    else onChange({ ...client, colours: client.colours.map((c) => (c.id === (brand?.id ?? client.colours[0].id) ? { ...c, hex } : c)) });
  }
  function setName(name: string) {
    if (!brand) return;
    onChange({ ...client, colours: client.colours.map((c) => (c.id === brand.id ? { ...c, name } : c)) });
  }
  function add() {
    const c = { id: newId(), name: colourName(client.colours.length), hex: '#8A8A8F' };
    onChange({ ...client, colours: [...client.colours, c], coloursFound: true });
    setPicked({ kind: 'brand', id: c.id });
  }
  function remove() {
    if (!brand || client.colours.length < 2) return;
    const rest = client.colours.filter((c) => c.id !== brand.id);
    onChange({ ...client, colours: rest });
    setPicked({ kind: 'brand', id: rest[0].id });
  }

  const isPicked = (p: Picked) =>
    p.kind === picked.kind && (p.kind !== 'brand' || (picked.kind === 'brand' && p.id === picked.id));

  const row = (p: Picked, name: string, hex: string) => (
    <button key={p.kind === 'brand' ? p.id : p.kind} className={`cc-row${isPicked(p) ? ' is-picked' : ''}`}
      onClick={() => setPicked(p)} aria-pressed={isPicked(p)}>
      <span className="cc-dot" style={{ background: hex }} />
      <span className="cc-name">{name}</span>
      <span className="t-label t-muted">{hex}</span>
    </button>
  );

  return (
    <section className="cc">
      <div className="cc-head">
        <h2 className="t-heading">Colours</h2>
        <span className="t-label t-muted">{client.coloursFound ? 'From your logo' : ''}</span>
      </div>
      {client.coloursFound
        ? <p className="t-small t-muted cc-note">Pick one to change it. The book and the PDF update.</p>
        : <p className="t-small cc-note cc-warn" role="status">We couldn't find colours. Add yours.</p>}
      <div className="cc-list">
        {client.colours.map((c) => row({ kind: 'brand', id: c.id }, c.name, c.hex))}
        {client.colours.length < MAX_COLOURS && (
          <button className="btn btn-quiet btn-sm cc-add" onClick={add}>
            <Plus size={16} strokeWidth={1.75} aria-hidden /> Add a colour
          </button>
        )}
      </div>
      <span className="t-label t-muted cc-sub">Text colours</span>
      <div className="cc-list">
        {row({ kind: 'light' }, 'Light', client.light)}
        {row({ kind: 'dark' }, 'Dark', client.dark)}
      </div>
      <ColourEditor
        key={picked.kind === 'brand' ? picked.id : picked.kind}
        name={sel.name}
        hex={sel.hex}
        canRename={picked.kind === 'brand'}
        canRemove={picked.kind === 'brand' && client.colours.length > 1}
        onHex={setHex}
        onName={setName}
        onRemove={remove}
      />
    </section>
  );
}

function ColourEditor({ name, hex, canRename, canRemove, onHex, onName, onRemove }: {
  name: string; hex: string; canRename: boolean; canRemove: boolean;
  onHex: (hex: string) => void; onName: (name: string) => void; onRemove: () => void;
}) {
  const [draft, setDraft] = useState(hex);
  const hexId = useId();
  const nameId = useId();
  useEffect(() => setDraft(hex), [hex]);
  const bad = draft.length > 0 && !normaliseHex(draft);

  return (
    <div className="cc-edit">
      <div className="cc-edit-top">
        <span className="t-body" style={{ fontWeight: 500 }}>Change {name}</span>
        {canRemove && (
          <button className="btn-icon cc-remove" onClick={onRemove} aria-label={`Remove ${name}`} title={`Remove ${name}`}>
            <Trash2 size={16} strokeWidth={1.75} aria-hidden />
          </button>
        )}
      </div>
      {canRename && (
        <div className="cc-pill">
          <label htmlFor={nameId} className="t-small t-muted cc-pill-label">Name</label>
          <input id={nameId} className="cc-pill-input" value={name} maxLength={24}
            onChange={(e) => onName(e.target.value)} />
        </div>
      )}
      <div className={`cc-pill${bad ? ' is-bad' : ''}`}>
        <label htmlFor={hexId} className="t-small t-muted cc-pill-label">Hex</label>
        <input id={hexId} className="cc-pill-input cc-hex" value={draft} spellCheck={false} maxLength={7}
          aria-invalid={bad}
          onChange={(e) => {
            setDraft(e.target.value);
            const h = normaliseHex(e.target.value);
            if (h && e.target.value.replace('#', '').length === 6) onHex(h);
          }}
          onBlur={() => { const h = normaliseHex(draft); if (h) { setDraft(h); onHex(h); } else setDraft(hex); }} />
        <input type="color" className="cc-picker" aria-label={`Pick ${name}`}
          value={isHex(hex) ? hex.toLowerCase() : '#000000'}
          onChange={(e) => onHex(e.target.value.toUpperCase())} />
      </div>
      {bad && <p className="t-small cc-bad" role="status">Use a code like #1F3D2B.</p>}
    </div>
  );
}

function TemplateSwitch({ current, onPick }: { current: Template; onPick: (t: Template) => void }) {
  return (
    <section className="tp" aria-label="Look">
      <span className="t-label t-muted">Look</span>
      <div className="tp-switch" role="group" aria-label="Look">
        {templates.map((t) => (
          <button key={t.id} className={`bb-tab${t.id === current.id ? ' is-on' : ''}`} aria-pressed={t.id === current.id} onClick={() => onPick(t)}>
            {t.name}
          </button>
        ))}
      </div>
    </section>
  );
}

function FontControls({ template, pairing, onPick }: {
  template: Template; pairing: Pairing; onPick: (p: Pairing) => void;
}) {
  return (
    <section className="fc">
      <h2 className="t-heading">Fonts</h2>
      <p className="t-small t-muted fc-note">A heading font and a body font, used across the book.</p>
      <div className="fc-list">
        {template.pairings.map((p) => {
          const on = p.id === pairing.id;
          return (
            <button key={p.id} className={`fc-card${on ? ' is-picked' : ''}`} onClick={() => onPick(p)} aria-pressed={on}>
              <span className="fc-aa" style={{ fontFamily: p.heading.family, fontWeight: p.heading.weight }} aria-hidden>Aa</span>
              <span className="fc-names">
                <span className="fc-name">{p.heading.name}</span>
                <span className="t-small t-muted">with {p.body.name}</span>
              </span>
              {on && <Check size={18} strokeWidth={1.75} aria-hidden />}
            </button>
          );
        })}
      </div>
    </section>
  );
}

/** On the page while customising: the section's name, its layouts, and moving or hiding it. */
function SectionTools({ section, first, last, onLayout, onMove, onHide, onReset }: {
  section: ResolvedSection; first: boolean; last: boolean;
  onLayout: (id: string) => void; onMove: (by: -1 | 1) => void; onHide: () => void; onReset?: () => void;
}) {
  const layouts = SECTION_KINDS[section.type].layouts;
  return (
    <div className="st" role="group" aria-label={`${section.title} section`}>
      <span className="st-name">{section.title}</span>
      {layouts && (
        <div className="st-seg" role="radiogroup" aria-label="Layout">
          {layouts.map((l) => (
            <button key={l.id} role="radio" aria-checked={section.layout === l.id} title={l.hint}
              className={`st-opt${section.layout === l.id ? ' is-on' : ''}`} onClick={() => onLayout(l.id)}>
              {l.name}
            </button>
          ))}
        </div>
      )}
      <div className="st-acts">
        <button className="st-icon" onClick={() => onMove(-1)} disabled={first} aria-label="Move up" title="Move up"><ArrowUp size={15} strokeWidth={1.75} aria-hidden /></button>
        <button className="st-icon" onClick={() => onMove(1)} disabled={last} aria-label="Move down" title="Move down"><ArrowDown size={15} strokeWidth={1.75} aria-hidden /></button>
        {onReset && <button className="st-icon" onClick={onReset} aria-label="Put back the original words" title="Put back the original words"><RotateCcw size={15} strokeWidth={1.75} aria-hidden /></button>}
        <button className="st-icon" onClick={onHide} aria-label="Hide section" title="Hide section"><EyeOff size={15} strokeWidth={1.75} aria-hidden /></button>
      </div>
    </div>
  );
}

/** Customise, Sections tab: every section in the book, in order, then the library to add more. */
function SectionList({ book, current, onJump, onMove, onToggle, onRemove, library }: {
  book: BookSection[]; current: string | null;
  onJump: (key: string) => void; onMove: (key: string, by: -1 | 1) => void;
  onToggle: (key: string, hidden: boolean) => void; onRemove: (key: string) => void; library: ReactNode;
}) {
  let n = 0;
  return (
    <section className="sl">
      <h2 className="t-heading">Sections</h2>
      <p className="t-small t-muted cc-note">Click a title on the page to change it. Hidden sections stay here, out of the book.</p>
      <ol className="sl-list">
        {book.map((raw, i) => {
          const s = resolveSection(raw);
          if (!s.hidden) n += 1;
          return (
            <li key={s.key} className={`sl-row${s.hidden ? ' is-hidden' : ''}${current === s.key ? ' is-current' : ''}`}>
              <button className="sl-title" onClick={() => !s.hidden && onJump(s.key)} disabled={s.hidden}>
                <span className="bb-toc-num">{s.hidden ? '—' : String(n).padStart(2, '0')}</span>
                <span className="sl-name">{s.title}</span>
              </button>
              <button className="st-icon is-light" onClick={() => onMove(s.key, -1)} disabled={i === 0} aria-label={`Move ${s.title} up`}><ArrowUp size={15} strokeWidth={1.75} aria-hidden /></button>
              <button className="st-icon is-light" onClick={() => onMove(s.key, 1)} disabled={i === book.length - 1} aria-label={`Move ${s.title} down`}><ArrowDown size={15} strokeWidth={1.75} aria-hidden /></button>
              <button className="st-icon is-light" onClick={() => onToggle(s.key, !s.hidden)} aria-label={s.hidden ? `Show ${s.title}` : `Hide ${s.title}`} title={s.hidden ? 'Show' : 'Hide'}>
                {s.hidden ? <Eye size={15} strokeWidth={1.75} aria-hidden /> : <EyeOff size={15} strokeWidth={1.75} aria-hidden />}
              </button>
              <button className="st-icon is-light cc-remove" onClick={() => onRemove(s.key)} disabled={book.length < 2} aria-label={`Remove ${s.title}`} title="Remove"><Trash2 size={15} strokeWidth={1.75} aria-hidden /></button>
            </li>
          );
        })}
      </ol>
      <div className="bb-rule" />
      {library}
    </section>
  );
}

/** The kinds of section that can be added, grouped, each with what it is for. */
function SectionLibrary({ client, defaults, onPick, onClose }: {
  client: Client; defaults: SectionType[]; onPick: (type: SectionType) => void; onClose?: () => void;
}) {
  const groups = ['Words', 'Logo', 'Foundations', 'Blank'] as const;
  return (
    <div className="lib">
      <div className="lib-head">
        <h3 className="t-heading">Add a section</h3>
        {onClose && <button className="btn-icon" onClick={onClose} aria-label="Close"><X size={18} strokeWidth={1.75} aria-hidden /></button>}
      </div>
      {groups.map((g) => {
        const kinds = LIBRARY.filter((t) => SECTION_KINDS[t].group === g);
        return (
          <div key={g} className="lib-group">
            <span className="t-label t-muted">{g}</span>
            <div className="lib-grid">
              {kinds.map((t) => {
                const k = SECTION_KINDS[t];
                const ok = canAdd(client, defaults, t);
                return (
                  <button key={t} className="lib-card" onClick={() => onPick(t)} disabled={!ok} title={ok ? undefined : 'Already in the book'}>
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
