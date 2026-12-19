import { ArrowLeft, ChevronLeft, ChevronRight, Download, PanelLeftClose, PanelLeftOpen, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { LogoMark, bookColours } from './book';
import { chapterOfSection, type Chapter } from '../lib/chapters';
import type { Client } from '../lib/client';
import type { Pairing } from '../templates/types';

const two = (n: number) => String(n).padStart(2, '0');

/**
 * The book's side menu: the brand at the top, a search, then every chapter
 * with a small picture and how many parts it has. The chapter being read is
 * open and its part marked; others open with a click and stay open, so the
 * reader never loses one they opened. It folds away to a small pill.
 */
export function SideMenu({ client, pairing, chapters, current, onJump, onJumpChapter, onBack, onFold, made, sheet, tools }: {
  client: Client;
  pairing: Pairing;
  chapters: Chapter[];
  /** The section in view. */
  current: string | undefined;
  onJump: (key: string) => void;
  onJumpChapter: (chapter: Chapter) => void;
  /** Back to every client: the designer only. */
  onBack?: () => void;
  /** Folds the menu away (laptop) or closes it (tablet and phone). */
  onFold: () => void;
  made: string;
  /** Shown as a sheet over the page (tablet and phone): its button closes it. */
  sheet?: boolean;
  /** Preview, Customise, Share and Download, at the foot of the menu. */
  tools?: ReactNode;
}) {
  const here = chapterOfSection(chapters, current);
  const [opened, setOpened] = useState<Set<string>>(() => new Set());
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLOListElement>(null);

  // "/" goes to the search, as on most documentation sites, unless the reader is typing somewhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.closest('input, textarea, select, [contenteditable="true"]'))) return;
      if (!searchRef.current?.offsetParent) return;
      e.preventDefault();
      searchRef.current.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // The part being read stays in view in the menu as the book scrolls.
  useEffect(() => {
    // Only the list scrolls: scrollIntoView would also stop the book's own smooth scroll.
    const list = listRef.current;
    const el = list?.querySelector<HTMLElement>('.sm-sub-item.is-current, .sm-ch.is-current > .sm-ch-row');
    if (!list || !el) return;
    const t = setTimeout(() => {
      const top = el.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop;
      if (top < list.scrollTop) list.scrollTop = top - 8;
      else if (top + el.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = top + el.offsetHeight - list.clientHeight + 8;
    }, 320);
    return () => clearTimeout(t);
  }, [current]);

  const q = query.trim().toLowerCase();
  const shown = useMemo(() => {
    if (!q) return chapters.map((c) => ({ chapter: c, sections: c.sections }));
    return chapters
      .map((c) => ({ chapter: c, sections: c.title.toLowerCase().includes(q) ? c.sections : c.sections.filter((s) => s.title.toLowerCase().includes(q)) }))
      .filter((r) => r.sections.length);
  }, [chapters, q]);

  const toggle = (key: string, open: boolean) => setOpened((o) => {
    const next = new Set(o);
    if (open) next.add(key); else next.delete(key);
    return next;
  });

  return (
    <nav className="sm" aria-label={`${client.name} brand guidelines`}>
      <div className="sm-head">
        {onBack && (
          <button className="sm-icon" onClick={onBack} aria-label="All clients" title="All clients">
            <ArrowLeft size={16} strokeWidth={1.75} aria-hidden />
          </button>
        )}
        <span className="sm-mark" style={{ background: client.logo.tone === 'light' ? client.dark : '#FFFFFF' }} aria-hidden>
          <LogoMark logo={client.logo} height={client.logo.width / client.logo.height > 2.2 ? 10 : 18} style={{ maxWidth: 26 }} />
        </span>
        <span className="sm-brand">
          <strong>{client.name}</strong>
          <span>Brand guidelines</span>
        </span>
        <button className="sm-icon" onClick={onFold} aria-label={sheet ? 'Close the menu' : 'Hide the menu'} title={sheet ? 'Close' : 'Hide the menu'} autoFocus={sheet}>
          {sheet ? <X size={18} strokeWidth={1.75} aria-hidden /> : <PanelLeftClose size={16} strokeWidth={1.75} aria-hidden />}
        </button>
      </div>

      <label className="sm-search">
        <Search size={15} strokeWidth={1.75} aria-hidden />
        <input ref={searchRef} type="search" value={query} placeholder="Search" aria-label="Search the guidelines"
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') { setQuery(''); e.currentTarget.blur(); }
            if (e.key === 'Enter' && shown[0]) { onJump(shown[0].sections[0].key); }
          }} />
        {query ? (
          <button className="sm-clear" onClick={() => { setQuery(''); searchRef.current?.focus(); }} aria-label="Clear the search"><X size={14} strokeWidth={1.75} aria-hidden /></button>
        ) : <kbd className="sm-kbd" aria-hidden>/</kbd>}
      </label>

      <ol className="sm-list" ref={listRef}>
        {shown.map(({ chapter, sections }) => {
          const isHere = here?.key === chapter.key;
          const many = chapter.sections.length > 1;
          const open = !!q || isHere || opened.has(chapter.key);
          return (
            <li key={chapter.key} className={`sm-ch${isHere ? ' is-current' : ''}${open && many ? ' is-open' : ''}`}>
              <button className="sm-ch-row" aria-expanded={many ? open : undefined} aria-current={isHere && !many ? 'true' : undefined}
                onClick={() => {
                  if (many && open && !isHere) { toggle(chapter.key, false); return; }
                  if (many) toggle(chapter.key, true);
                  onJumpChapter(chapter);
                }}>
                <ChapterThumb chapter={chapter} client={client} pairing={pairing} />
                <span className="sm-ch-title">{chapter.title}</span>
                <span className="sm-ch-count">{chapter.sections.length}</span>
              </button>
              {many && (
                <div className="sm-sub" inert={!open}>
                  <ol>
                    {sections.map((s) => (
                      <li key={s.key}>
                        <button className={`sm-sub-item${current === s.key ? ' is-current' : ''}`} aria-current={current === s.key ? 'true' : undefined} onClick={() => onJump(s.key)}>
                          {s.title}
                        </button>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </li>
          );
        })}
        {!shown.length && <li className="sm-none">Nothing called “{query.trim()}”</li>}
      </ol>

      {tools && <div className="sm-tools" role="toolbar" aria-label="Brand book tools">{tools}</div>}
      <div className="sm-foot">
        <span>Made with Brand Book</span>
        <span>{made}</span>
      </div>
    </nav>
  );
}

/**
 * The menu folded away: a small pill at the bottom with where you are, and
 * arrows to the part before and after.
 */
export function MenuPill({ client, pairing, chapters, current, onJump, onOpen, tools }: {
  client: Client; pairing: Pairing; chapters: Chapter[]; current: string | undefined;
  onJump: (key: string) => void; onOpen: () => void; tools?: ReactNode;
}) {
  const all = chapters.flatMap((c) => c.sections);
  const i = Math.max(0, all.findIndex((s) => s.key === current));
  const here = chapterOfSection(chapters, current) ?? chapters[0];
  if (!here) return null;
  return (
    <div className="sm-pill" role="navigation" aria-label="Brand book">
      <button className="sm-pill-open" onClick={onOpen} aria-label="Show the menu" title="Show the menu">
        <PanelLeftOpen size={16} strokeWidth={1.75} aria-hidden />
      </button>
      <ChapterThumb chapter={here} client={client} pairing={pairing} small />
      <span className="sm-pill-where">
        <span className="sm-pill-client">{client.name}</span>
        <span className="sm-pill-sep" aria-hidden>/</span>
        <span className="sm-pill-ch">{here.title}</span>
      </span>
      <button className="sm-pill-arrow" disabled={i === 0} onClick={() => onJump(all[i - 1].key)} aria-label="Previous part">
        <ChevronLeft size={16} strokeWidth={1.75} aria-hidden />
      </button>
      <button className="sm-pill-arrow" disabled={i >= all.length - 1} onClick={() => onJump(all[i + 1].key)} aria-label="Next part">
        <ChevronRight size={16} strokeWidth={1.75} aria-hidden />
      </button>
      {tools && <><span className="sm-pill-div" aria-hidden />{tools}</>}
    </div>
  );
}

/** A small picture of what a chapter holds, drawn in the client's own colours, logo and font. */
export function ChapterThumb({ chapter, client, pairing, small }: { chapter: Chapter; client: Client; pairing: Pairing; small?: boolean }) {
  const c = bookColours(client);
  const box = (bg: string, children?: ReactNode, edge = false) => (
    <span className={`sm-thumb${small ? ' is-small' : ''}`} style={{ background: bg, boxShadow: edge ? 'inset 0 0 0 1px rgba(24,24,27,0.1)' : undefined }} aria-hidden>{children}</span>
  );
  const wide = client.logo.width / client.logo.height > 2.2;
  const logo = (colour?: string) => <LogoMark logo={client.logo} height={wide ? 6 : 14} colour={colour} style={{ maxWidth: '78%' }} />;
  const head = { fontFamily: pairing.heading.family, fontWeight: pairing.heading.weight, lineHeight: 1 };
  switch (chapter.id) {
    case 'introduction':
      return box(c.primary, logo(c.onPrimary));
    case 'logo':
      return box(client.logo.tone === 'light' ? c.dark : c.light, logo(), true);
    case 'colour':
      return (
        <span className={`sm-thumb sm-thumb-row${small ? ' is-small' : ''}`} aria-hidden>
          {[c.primary, c.secondary, c.accent, c.dark].map((hex, i) => <span key={i} style={{ background: hex, flex: i === 0 ? 2 : 1 }} />)}
        </span>
      );
    case 'type':
      return box(c.light, <span style={{ ...head, fontSize: 13, color: c.dark }}>Aa</span>, true);
    case 'graphics':
      return box(c.secondary, <span className="sm-thumb-grid" style={{ color: c.onSecondary }}><i /><i /><i /><i /></span>);
    case 'imagery':
      return box(`linear-gradient(150deg, ${c.accent}, ${c.primary} 55%, ${c.dark})`);
    case 'voice':
      return box(c.dark, <span style={{ ...head, fontSize: 15, color: c.light }}>“</span>);
    case 'applications':
      return box(c.light, <span className="sm-thumb-card" style={{ background: c.dark }}><span style={{ background: c.primary }} /></span>, true);
    case 'downloads':
      return box(c.light, <Download size={small ? 11 : 13} strokeWidth={2} color={c.dark} aria-hidden />, true);
  }
}

export { two as chapterNumber };
