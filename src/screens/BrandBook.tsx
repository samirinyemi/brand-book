import { BookOpen, Check, Download, Plus, Shapes, Trash2, Users } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { BookPage, PageFrame } from '../components/book';
import { isHex, normaliseHex } from '../lib/colour';
import { addedKey, bookPages } from '../lib/book-pages';
import { colourName, MAX_COLOURS, newId, type Client } from '../lib/client';
import { AddPageDialog, LogoAssets } from './BookExtras';
import { DownloadDialog } from './Download';
import type { Plan } from '../lib/plan';
import type { ProReason } from './Pro';
import { getTemplate, templates } from '../templates';
import type { Pairing, Template } from '../templates/types';

export type SaveState = 'browser' | 'saved' | 'saving' | 'error';
const SAVE_NOTE: Record<SaveState, string> = {
  browser: 'Saved',
  saved: 'Saved',
  saving: 'Saving…',
  error: 'Not saved yet',
};

export function BrandBookScreen({ client, onChange, onNewClient, saved = 'browser', plan = 'free', onPro }: {
  client: Client;
  onChange: (c: Client) => void;
  /** Without accounts: New client. With them: back to Clients. */
  onNewClient: () => void;
  /** Whether the last change is in: in this browser, or saved to the account. */
  saved?: SaveState;
  /** Free downloads carry "Made with Brand Book"; Pro downloads are clean and add Figma. */
  plan?: Plan;
  /** Opens Pro, saying why. Only with accounts. */
  onPro?: (reason: ProReason) => void;
}) {
  const accounts = saved !== 'browser';
  const savedMark = saved === 'saved' || saved === 'browser';
  const template = getTemplate(client.templateId);
  const pairing = template.pairings.find((p) => p.id === client.pairingId) ?? template.pairings[0];
  const [pageIndex, setPageIndex] = useState(0);
  const pages = bookPages(template, client);
  const book = pages.map((p) => ({ title: p.title, section: p.section }));
  const at = Math.min(pageIndex, pages.length - 1);
  const current = pages[at];
  const [view, setView] = useState<'book' | 'assets'>('book');
  const [adding, setAdding] = useState(false);
  const [note, setNote] = useState('');
  useEffect(() => {
    if (!note) return;
    const id = window.setTimeout(() => setNote(''), 3000);
    return () => window.clearTimeout(id);
  }, [note]);

  function addPage(layoutId: string) {
    const added = { id: newId(), layout: layoutId, after: current.key };
    onChange({ ...client, added: [...(client.added ?? []), added] });
    setAdding(false);
    setView('book');
    // The new page lands straight after the one you were on.
    setPageIndex(at + 1);
    setNote('Page added.');
  }

  function removePage() {
    const gone = current.added;
    if (!gone) return;
    // Anything added after this page moves up to follow the page before it.
    const before = at > 0 ? pages[at - 1].key : pages[0].key;
    const rest = (client.added ?? [])
      .filter((a) => a.id !== gone.id)
      .map((a) => (a.after === addedKey(gone) ? { ...a, after: before } : a));
    onChange({ ...client, added: rest });
    setPageIndex(Math.max(0, at - 1));
    setNote('Page removed.');
  }
  const { width, height } = template.tokens.page;
  // Only used on a landscape tablet, where Colours and Fonts share the panel as tabs.
  const [tab, setTab] = useState<'colours' | 'fonts'>('colours');
  const thumbsRef = useRef<HTMLOListElement>(null);
  const [downloading, setDownloading] = useState(false);
  useEffect(() => {
    const el = thumbsRef.current?.children[pageIndex] as HTMLElement | undefined;
    const list = thumbsRef.current;
    if (!el || !list || list.scrollWidth <= list.clientWidth) return;
    list.scrollTo({ left: el.offsetLeft - (list.clientWidth - el.offsetWidth) / 2, behavior: 'smooth' });
  }, [pageIndex]);

  return (
    <div className="bb">
      <nav className="bb-rail" aria-label="Main">
        <div className="bb-mark" aria-hidden>B</div>
        <div className="bb-rail-gap" />
        <button className="bb-rail-btn" aria-label={accounts ? 'Clients' : 'New client'} title={accounts ? 'Clients' : 'New client'} onClick={onNewClient}>
          <Users size={20} strokeWidth={1.75} aria-hidden />
        </button>
        <button className={`bb-rail-btn${view === 'book' ? ' is-current' : ''}`} aria-label="Brand book" title="Brand book"
          aria-current={view === 'book' ? 'page' : undefined} onClick={() => setView('book')}>
          <BookOpen size={20} strokeWidth={1.75} aria-hidden />
        </button>
        <button className={`bb-rail-btn${view === 'assets' ? ' is-current' : ''}`} aria-label="Logo assets" title="Logo assets"
          aria-current={view === 'assets' ? 'page' : undefined} onClick={() => setView('assets')}>
          <Shapes size={20} strokeWidth={1.75} aria-hidden />
        </button>
        {/* On a portrait tablet the header is folded into this bar. */}
        <div className="bb-rail-name" aria-hidden>
          <strong>{client.name}</strong>
          <span className="bb-saved t-small">{savedMark && <Check size={16} strokeWidth={1.75} color="var(--accent)" aria-hidden />}{SAVE_NOTE[saved]}</span>
        </div>
        <button className="btn btn-sm bb-rail-download" onClick={() => setDownloading(true)} aria-label="Download">
          <Download size={16} strokeWidth={1.75} aria-hidden />
          Download
        </button>
      </nav>

      <main className="bb-main">
        <header className="bb-header">
          <div className="bb-header-title">
            <button className="bb-crumb t-small" onClick={onNewClient}>Clients</button>
            <div className="bb-title-row">
              <h1 className="t-title">{client.name}</h1>
              <span className="bb-saved t-small t-muted" role="status">{savedMark && <Check size={16} strokeWidth={1.75} color="var(--success)" aria-hidden />}{SAVE_NOTE[saved]}</span>
            </div>
          </div>
          <div className="bb-actions">
            <button className="btn btn-secondary" onClick={() => setAdding(true)}>
              <Plus size={18} strokeWidth={1.75} aria-hidden />Add a page
            </button>
            <button className="btn btn-secondary" aria-pressed={view === 'assets'} onClick={() => setView(view === 'assets' ? 'book' : 'assets')}>
              {view === 'assets'
                ? <><BookOpen size={18} strokeWidth={1.75} aria-hidden />Back to the book</>
                : <><Shapes size={18} strokeWidth={1.75} aria-hidden />Logo assets</>}
            </button>
            <button className="btn btn-primary" onClick={() => setDownloading(true)}>
              <Download size={18} strokeWidth={1.75} aria-hidden />Download
            </button>
          </div>
        </header>
        {saved === 'error' && <p className="t-small bb-download-error" role="alert">Your last change isn’t saved yet. Trying again…</p>}

        {note && <p className="bb-note t-small" role="status"><Check size={16} strokeWidth={1.75} aria-hidden />{note}</p>}

        {view === 'assets' ? <LogoAssets client={client} /> : (
        <div className={`bb-stage${current.added ? ' has-added' : ''}`}>
          <div className="bb-page-area">
            <div className="bb-page-wrap">
              <PageFrame width={width} height={height} label={`Page ${at + 1}: ${current.title}`}>
                <BookPage template={template} client={client} pairing={pairing}>
                  <current.Page client={client} pairing={pairing} number={at + 1} total={pages.length} section={current.section} book={book} />
                </BookPage>
              </PageFrame>
            </div>
          </div>
          {current.added && (
            <div className="bb-added t-small t-muted">
              <span>You added this page.</span>
              <button className="btn btn-quiet btn-sm" onClick={removePage}><Trash2 size={16} strokeWidth={1.75} aria-hidden />Remove page</button>
            </div>
          )}
          <ol className="bb-thumbs" aria-label="Pages" ref={thumbsRef}>
            {pages.map((p, i) => (
              <li key={p.key}>
                <button className={`bb-thumb${i === at ? ' is-current' : ''}`} onClick={() => setPageIndex(i)}
                  aria-label={`Page ${i + 1}, ${p.title}`} aria-current={i === at ? 'page' : undefined}>
                  <span className="bb-thumb-page" aria-hidden>
                    <PageFrame width={width} height={height}>
                      <BookPage template={template} client={client} pairing={pairing}>
                        <p.Page client={client} pairing={pairing} number={i + 1} total={pages.length} section={p.section} book={book} />
                      </BookPage>
                    </PageFrame>
                  </span>
                  <span className="t-label">{String(i + 1).padStart(2, '0')}</span>
                </button>
              </li>
            ))}
            <li>
              <button className="bb-thumb bb-thumb-add" onClick={() => setAdding(true)} aria-label="Add a page">
                <span className="bb-thumb-page bb-thumb-plus" aria-hidden><Plus size={18} strokeWidth={1.75} /></span>
                <span className="t-label">Add</span>
              </button>
            </li>
          </ol>
        </div>
        )}
      </main>

      <aside className="bb-panel" aria-label="Template, colours and fonts">
        <TemplateSwitch current={template} onPick={(t) => {
          // Keep the pairing when the new template has it; otherwise start on its first.
          const pairingId = t.pairings.some((p) => p.id === client.pairingId) ? client.pairingId : t.pairings[0].id;
          onChange({ ...client, templateId: t.id, pairingId });
        }} />
        <div className="bb-tabs">
          {(['colours', 'fonts'] as const).map((t) => (
            <button key={t} className={`bb-tab${tab === t ? ' is-on' : ''}`} aria-pressed={tab === t} onClick={() => setTab(t)}>
              {t === 'colours' ? 'Colours' : 'Fonts'}
            </button>
          ))}
        </div>
        <div className={`bb-section${tab === 'colours' ? '' : ' is-tab-hidden'}`}>
          <ColourControls client={client} onChange={onChange} />
        </div>
        <div className="bb-rule" />
        <div className={`bb-section${tab === 'fonts' ? '' : ' is-tab-hidden'}`}>
          <FontControls template={template} pairing={pairing} onPick={(p) => onChange({ ...client, pairingId: p.id })} />
        </div>
      </aside>

      {adding && (
        <AddPageDialog template={template} client={client} pairing={pairing}
          after={{ number: at + 1, title: current.title }} total={pages.length + 1} book={book} onAdd={addPage} onClose={() => setAdding(false)} />
      )}

      {downloading && (
        <DownloadDialog template={template} client={client} pairing={pairing} pages={pages} book={book} plan={plan}
          onPro={onPro && ((r) => { setDownloading(false); onPro(r); })} onClose={() => setDownloading(false)} />
      )}
    </div>
  );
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
        ? <p className="t-small t-muted cc-note">Pick one to change it. Every page updates.</p>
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
    <section className="tp" aria-label="Template">
      <span className="t-label t-muted">Template</span>
      <div className="tp-switch" role="group" aria-label="Template">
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
      <p className="t-small t-muted fc-note">A heading font and a body font, used on every page.</p>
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
