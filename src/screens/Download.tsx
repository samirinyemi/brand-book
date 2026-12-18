/*
 * Download: pick PDF or PNG, then the pages are drawn off screen at full size
 * and saved. On the free plan every page carries a small "Made with Brand Book".
 */
import { FileImage, FileText, Loader2, X } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { BookPage } from '../components/book';
import type { BookPageDef } from '../lib/book-pages';
import type { Client } from '../lib/client';
import type { DownloadFormat } from '../lib/export';
import type { Pairing, Template } from '../templates/types';

export type Plan = 'free' | 'pro';

/**
 * The small mark on every page of a free download: bottom centre, in the
 * page's margin, on a light pill so it reads on any colour. It is drawn into
 * the page before capture, so it is part of the picture, not an overlay.
 */
export function MadeWithMark() {
  const pill: CSSProperties = {
    position: 'absolute', left: '50%', bottom: 14, transform: 'translateX(-50%)', zIndex: 10,
    display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px 4px 5px', borderRadius: 999,
    background: 'rgba(255, 255, 255, 0.92)', color: '#18181B', boxShadow: '0 0 0 1px rgba(24, 24, 27, 0.08)',
    fontFamily: "'Inter', system-ui, sans-serif", fontSize: 9, lineHeight: '12px', fontWeight: 500,
    letterSpacing: '0.01em', whiteSpace: 'nowrap', pointerEvents: 'none',
  };
  const mark: CSSProperties = {
    width: 14, height: 14, borderRadius: 4, background: '#18181B', color: '#FFFFFF',
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 8, fontWeight: 600,
  };
  return (
    <div style={pill} data-made-with>
      <span style={mark}>B</span>
      Made with Brand Book
    </div>
  );
}

const FORMATS: { id: DownloadFormat; name: string; detail: string; Icon: typeof FileText }[] = [
  { id: 'pdf', name: 'PDF', detail: 'One file with every page, A4 landscape, sharp enough to print.', Icon: FileText },
  { id: 'png', name: 'PNG', detail: 'A .zip with a picture of every page, for slides, posts and messages.', Icon: FileImage },
];

export function DownloadDialog({ template, client, pairing, pages, book, plan, onClose }: {
  template: Template; client: Client; pairing: Pairing;
  pages: BookPageDef[];
  book: { title: string; section?: string }[];
  plan: Plan;
  onClose: () => void;
}) {
  const [format, setFormat] = useState<DownloadFormat>('pdf');
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    dialog.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !busy) onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); before?.focus?.(); };
  }, [onClose, busy]);

  // Once the pages are drawn off screen, capture them.
  useEffect(() => {
    if (!busy || !exportRef.current) return;
    const els = Array.from(exportRef.current.querySelectorAll<HTMLElement>('[data-export-page] > .bb-page'));
    let live = true;
    // The download code loads only when someone downloads, to keep the app quick to open.
    import('../lib/export')
      .then(({ savePages }) => savePages({
        format, pages: els, titles: pages.map((p) => p.title), ...template.tokens.page, pairing,
        title: `${client.name} brand guidelines`, clientName: client.name, background: client.light,
      }))
      .then(() => { if (live) onClose(); })
      .catch((err) => { console.error(err); if (live) { setFailed(true); setBusy(false); } });
    return () => { live = false; };
    // The pages are drawn once per download, from the client as it was when it started.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busy]);

  return (
    <div className="ap-scrim" onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) onClose(); }}>
      <div className="ap dl" role="dialog" aria-modal="true" aria-labelledby="dl-title" tabIndex={-1} ref={dialog}>
        <header className="ap-head">
          <div>
            <h2 id="dl-title" className="t-heading">Download</h2>
            <p className="t-small t-muted">{client.name}’s brand book, all {pages.length} pages.</p>
          </div>
          <button className="btn-icon" onClick={onClose} disabled={busy} aria-label="Close"><X size={20} strokeWidth={1.75} aria-hidden /></button>
        </header>

        <div className="dl-options" role="radiogroup" aria-label="File type">
          {FORMATS.map(({ id, name, detail, Icon }) => (
            <button key={id} type="button" role="radio" aria-checked={format === id} disabled={busy}
              className={`dl-option${format === id ? ' is-on' : ''}`} onClick={() => setFormat(id)}>
              <Icon size={22} strokeWidth={1.75} aria-hidden />
              <span className="dl-option-text">
                <strong>{name}</strong>
                <span className="t-small t-muted">{detail}</span>
              </span>
            </button>
          ))}
        </div>

        {plan === 'free' && (
          <p className="dl-note t-small">
            Free downloads have a small “Made with Brand Book” at the bottom of every page. Pro downloads are clean.
          </p>
        )}

        {failed && <p className="t-small dl-error" role="alert">The download didn't finish. Try again.</p>}

        <div className="dl-actions">
          <button className="btn btn-primary" onClick={() => { setFailed(false); setBusy(true); }} disabled={busy} aria-live="polite">
            {busy
              ? <><Loader2 size={18} strokeWidth={1.75} className="spin" aria-hidden />Getting your files ready…</>
              : <>Download {format === 'pdf' ? 'PDF' : 'PNGs'}</>}
          </button>
        </div>
      </div>

      {/* The pages at full size, off screen, drawn only while the files are made. */}
      {busy && (
        <div className="bb-export" ref={exportRef} aria-hidden>
          {pages.map((p, i) => (
            <div key={p.key} data-export-page>
              <BookPage template={template} client={client} pairing={pairing}>
                <p.Page client={client} pairing={pairing} number={i + 1} total={pages.length} section={p.section} book={book} />
                {plan === 'free' && <MadeWithMark />}
              </BookPage>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
