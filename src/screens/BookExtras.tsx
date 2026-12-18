/*
 * Two screens that open from the brand book: Add a page (a template's
 * ready-made layouts, drawn in the client's look) and Logo assets (the logo's
 * versions). Both follow the app's own look (docs/06); the pages and logos in
 * them are the client's.
 */
import { Plus, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { BookPage, fitLogo, LogoMark, PageFrame, bookColours } from '../components/book';
import type { Client, Logo } from '../lib/client';
import { findSymbol } from '../lib/logo-versions';
import type { Pairing, Template } from '../templates/types';

/** True after the first paint, so the grey loading cards show while the real ones are drawn. */
function useAfterPaint(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let second = 0;
    const first = requestAnimationFrame(() => { second = requestAnimationFrame(() => setReady(true)); });
    return () => { cancelAnimationFrame(first); cancelAnimationFrame(second); };
  }, []);
  return ready;
}

export function AddPageDialog({ template, client, pairing, after, total, book, onAdd, onClose }: {
  template: Template; client: Client; pairing: Pairing;
  /** The page it will follow, for the note at the top. */
  after: { number: number; title: string };
  /** Pages in the book once it is added. */
  total: number;
  /** The book as it is, so the preview's contents show where the page will go. */
  book: { title: string; section?: string }[];
  onAdd: (layoutId: string) => void;
  onClose: () => void;
}) {
  const ready = useAfterPaint();
  const dialog = useRef<HTMLDivElement>(null);
  const { width, height } = template.tokens.page;

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    dialog.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); before?.focus?.(); };
  }, [onClose]);

  return (
    <div className="ap-scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="ap" role="dialog" aria-modal="true" aria-labelledby="ap-title" tabIndex={-1} ref={dialog}>
        <header className="ap-head">
          <div>
            <h2 id="ap-title" className="t-heading">Add a page</h2>
            <p className="t-small t-muted">{template.name} layouts, in {client.name}’s colours and fonts. It goes after page {String(after.number).padStart(2, '0')}, {after.title}.</p>
          </div>
          <button className="btn-icon" onClick={onClose} aria-label="Close"><X size={20} strokeWidth={1.75} aria-hidden /></button>
        </header>
        <ul className="ap-grid" aria-busy={!ready}>
          {template.layouts.map((l) => (
            <li key={l.id} className={`ap-card${ready ? '' : ' is-ghost'}`}>
              <div className="ap-preview" aria-hidden>
                {ready && (
                  <PageFrame width={width} height={height}>
                    <BookPage template={template} client={client} pairing={pairing}>
                      <l.Page client={client} pairing={pairing} number={after.number + 1} total={total} section={l.section}
                        book={[...book.slice(0, after.number), { title: l.title, section: l.section }, ...book.slice(after.number)]} />
                    </BookPage>
                  </PageFrame>
                )}
              </div>
              <div className="ap-card-text">
                <span className="t-label t-muted">{l.section}</span>
                <strong className="ap-card-title">{l.title}</strong>
                <span className="t-small t-muted">{l.blurb}</span>
              </div>
              <button className="btn btn-secondary btn-sm" disabled={!ready} onClick={() => onAdd(l.id)}>
                <Plus size={16} strokeWidth={1.75} aria-hidden />Add
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------

interface Version {
  name: string;
  note: string;
  logo: Logo;
  ground: string;
  /** No colour: the logo as uploaded. */
  ink?: string;
  edge?: boolean;
  /** For the icon: the rounded square it sits in. */
  tile?: string;
}

export function LogoAssets({ client }: { client: Client }) {
  const [versions, setVersions] = useState<Version[] | null>(null);
  const [iconNote, setIconNote] = useState('');

  useEffect(() => {
    setVersions(null);
    // Measuring the logo takes a moment on a big file: let "Making your logo versions…" show first.
    const id = window.setTimeout(() => {
      const c = bookColours(client);
      const symbol = findSymbol(client.logo);
      const light = client.logo.tone === 'light';
      setIconNote(symbol
        ? 'The symbol on its own, for app icons, favicons and profile pictures.'
        : 'No separate symbol was found, so the icon uses the whole logo.');
      setVersions([
        {
          name: 'Full colour', logo: client.logo, ground: light ? '#18181B' : '#FFFFFF', edge: !light,
          note: light ? 'As supplied. It is mostly white, so it is shown on dark.' : 'As supplied, for anywhere it reads on a light ground.',
        },
        { name: 'Black', logo: client.logo, ground: '#FFFFFF', ink: '#000000', edge: true, note: 'One colour, for single-colour print, stamps and forms.' },
        { name: 'White', logo: client.logo, ground: '#18181B', ink: '#FFFFFF', note: 'One colour, for photos and dark grounds.' },
        { name: 'Icon', logo: symbol ?? client.logo, ground: 'var(--surface-sunken)', tile: c.primary, ink: c.onPrimary, note: '' },
      ]);
    }, 60);
    return () => window.clearTimeout(id);
  }, [client]);

  return (
    <section className="la" aria-labelledby="la-title" aria-busy={!versions}>
      <div className="la-head">
        <span className="t-label t-muted">Logo assets</span>
        <h2 id="la-title" className="t-heading">Your logo’s versions</h2>
        <p className="t-small t-muted">Made from {client.logo.fileName}. White details inside the logo stay cut out in the one-colour versions.</p>
      </div>
      {!versions ? (
        <p className="la-loading t-small t-muted" role="status">Making your logo versions…</p>
      ) : (
        <ul className="la-grid">
          {versions.map((ver) => (
            <li key={ver.name} className="la-card">
              <div className={`la-ground${ver.edge ? ' has-edge' : ''}`} style={{ background: ver.ground }}>
                {ver.tile ? (
                  <div className="la-icon" style={{ background: ver.tile }}>
                    <LogoMark logo={ver.logo} {...fitLogo(ver.logo, 84, 84)} colour={ver.ink} />
                  </div>
                ) : (
                  <LogoMark logo={ver.logo} {...fitLogo(ver.logo, 220, 96)} colour={ver.ink} />
                )}
              </div>
              <div className="la-text">
                <strong>{ver.name}</strong>
                <span className="t-small t-muted">{ver.tile ? iconNote : ver.note}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
