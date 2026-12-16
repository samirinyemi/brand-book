import { BookOpen, Check, Download, Loader2, Plus, Trash2, Users } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { BookPage, PageFrame } from '../components/book';
import { isHex, normaliseHex } from '../lib/colour';
import { colourName, MAX_COLOURS, newId, type Client } from '../lib/client';
import { getTemplate, templates } from '../templates';
import type { Pairing, Template } from '../templates/types';

export function BrandBookScreen({ client, onChange, onNewClient }: {
  client: Client;
  onChange: (c: Client) => void;
  onNewClient: () => void;
}) {
  const template = getTemplate(client.templateId);
  const pairing = template.pairings.find((p) => p.id === client.pairingId) ?? template.pairings[0];
  const [pageIndex, setPageIndex] = useState(0);
  const pages = template.pages;
  const current = pages[Math.min(pageIndex, pages.length - 1)];
  const { width, height } = template.tokens.page;
  // Only used on a landscape tablet, where Colours and Fonts share the panel as tabs.
  const [tab, setTab] = useState<'colours' | 'fonts'>('colours');
  const thumbsRef = useRef<HTMLOListElement>(null);
  const download = usePdfDownload(template, client, pairing);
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
        <button className="bb-rail-btn" aria-label="New client" title="New client" onClick={onNewClient}>
          <Users size={20} strokeWidth={1.75} aria-hidden />
        </button>
        <button className="bb-rail-btn is-current" aria-label="Brand book" title="Brand book" aria-current="page">
          <BookOpen size={20} strokeWidth={1.75} aria-hidden />
        </button>
        {/* On a portrait tablet the header is folded into this bar. */}
        <div className="bb-rail-name" aria-hidden>
          <strong>{client.name}</strong>
          <span className="bb-saved t-small"><Check size={16} strokeWidth={1.75} color="var(--accent)" aria-hidden />Saved</span>
        </div>
        <button className="btn btn-sm bb-rail-download" onClick={download.start} disabled={download.busy}
          aria-label={download.busy ? 'Getting your files ready…' : 'Download brand book'}>
          {download.busy ? <Loader2 size={16} strokeWidth={1.75} className="spin" aria-hidden /> : <Download size={16} strokeWidth={1.75} aria-hidden />}
          Download
        </button>
      </nav>

      <main className="bb-main">
        <header className="bb-header">
          <div className="bb-header-title">
            <button className="bb-crumb t-small" onClick={onNewClient}>Clients</button>
            <div className="bb-title-row">
              <h1 className="t-title">{client.name}</h1>
              <span className="bb-saved t-small t-muted"><Check size={16} strokeWidth={1.75} color="var(--success)" aria-hidden />Saved</span>
            </div>
          </div>
          <div className="bb-actions">
            <button className="btn btn-primary" onClick={download.start} disabled={download.busy} aria-live="polite">
              {download.busy
                ? <><Loader2 size={18} strokeWidth={1.75} className="spin" aria-hidden />Getting your files ready…</>
                : <><Download size={18} strokeWidth={1.75} aria-hidden />Download brand book</>}
            </button>
          </div>
        </header>
        {download.failed && <p className="t-small bb-download-error" role="alert">The download didn't finish. Try again.</p>}

        <div className="bb-stage">
          <div className="bb-page-wrap">
            <PageFrame width={width} height={height} label={`Page ${pageIndex + 1}: ${current.title}`}>
              <BookPage template={template} client={client} pairing={pairing}>
                <current.Page client={client} pairing={pairing} number={pageIndex + 1} total={pages.length} section={current.section} />
              </BookPage>
            </PageFrame>
          </div>
          <ol className="bb-thumbs" aria-label="Pages" ref={thumbsRef}>
            {pages.map((p, i) => (
              <li key={p.id}>
                <button className={`bb-thumb${i === pageIndex ? ' is-current' : ''}`} onClick={() => setPageIndex(i)}
                  aria-label={`Page ${i + 1}, ${p.title}`} aria-current={i === pageIndex ? 'page' : undefined}>
                  <span className="bb-thumb-page" aria-hidden>
                    <PageFrame width={width} height={height}>
                      <BookPage template={template} client={client} pairing={pairing}>
                        <p.Page client={client} pairing={pairing} number={i + 1} total={pages.length} section={p.section} />
                      </BookPage>
                    </PageFrame>
                  </span>
                  <span className="t-label">{String(i + 1).padStart(2, '0')}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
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

      {/* The pages at full size, off screen, drawn only while the PDF is made. */}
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
