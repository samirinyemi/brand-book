import { Fragment, createContext, createElement, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Minus, Move, Plus, RotateCcw } from 'lucide-react';
import type { Client, Logo } from '../lib/client';
import { visibleSections, type ResolvedSection, type SectionType } from '../lib/sections';
import { svgDataUrl } from '../lib/svg';
import { readItems } from '../lib/media';
import { ASSET_GROUPS } from '../templates/types';
import type { PageDef, Pairing, Template, TemplateTokens, WebAsset } from '../templates/types';
import { bookColours, bookVars } from './book';
import { chapterDomId, chaptersOf, type Chapter } from '../lib/chapters';

/**
 * The book on screen: one web page made of the template's sections.
 * Colours and fonts come from the same variables as the A4 pages (--bb-*);
 * sizes come from the template's web tokens (--bw-*), which follow the width
 * of the book, not the window.
 */
export function webVars(template: Template, client: Client, pairing: Pairing): CSSProperties {
  const t = template.web.tokens;
  const vars: Record<string, string> = {
    '--bw-max': `${t.maxWidth}px`,
    '--bw-pad': t.pad,
    '--bw-section-gap': t.sectionGap,
    '--bw-gutter': t.gutter,
    '--bw-radius': t.radius,
  };
  for (const [k, v] of Object.entries(t.type)) {
    vars[`--bw-${k}-size`] = v.size;
    vars[`--bw-${k}-line`] = v.line;
    vars[`--bw-${k}-tracking`] = v.tracking;
  }
  return { ...bookVars(template, client, pairing), ...(vars as CSSProperties) };
}

export const sectionDomId = (id: string) => `section-${id}`;

/** Scrolls the book to a section, wherever the book's scroll happens. */
export function jumpTo(id: string) {
  document.getElementById(sectionDomId(id))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function WebBook({ template, client, pairing, onJump, assets, tools, insert, edit, selected }: {
  template: Template; client: Client; pairing: Pairing; onJump: (id: string) => void; assets: WebAsset[];
  /** Controls drawn at the top of each section while the designer customises. */
  tools?: (section: ResolvedSection, index: number, count: number) => ReactNode;
  /** A control drawn between sections while customising, to add one there. */
  insert?: (after: ResolvedSection) => ReactNode;
  /** While customising: saves words the designer changes on the page. */
  edit?: (key: string, field: string, value: string) => void;
  /** While customising: the section open in the side panel, outlined on the page. */
  selected?: string | null;
}) {
  const book = visibleSections(client, template.web.book);
  const sections = book.map((s) => ({ id: s.key, title: s.title }));
  // Chapter openers: a banner before the first section of each chapter after the cover's.
  const openers = new Map<string, { chapter: Chapter; index: number }>();
  if (client.chapterOpeners !== false) chaptersOf(book).forEach((c) => { if (c.id !== 'introduction') openers.set(c.key, { chapter: c, index: openers.size }); });
  return (
    <div className={`wb wb-${template.id}`} style={{
      ...webVars(template, client, pairing),
      background: 'var(--bb-light)', color: 'var(--bb-dark)',
      fontFamily: 'var(--bb-body)', fontWeight: 'var(--bb-body-weight)' as unknown as number,
      fontSize: 'var(--bw-body-size)', lineHeight: 'var(--bw-body-line)', fontKerning: 'normal',
    }}>
      {book.map((section, i) => {
        const Section = template.web.sections[section.type];
        const opener = openers.get(section.key);
        return (
          <Fragment key={section.key}>
          {opener && <ChapterOpener chapter={opener.chapter} client={client} index={opener.index} />}
          <section key={section.key} id={sectionDomId(section.key)} className={`wb-section${edit ? ' is-pickable' : ''}${selected === section.key ? ' is-selected' : ''}`} data-section={section.key}>
            {tools?.(section, i, book.length)}
            <MoveProvider text={section.text} layout={section.layout}>
              <EditContext.Provider value={edit ? { editing: true, save: (field, value) => edit(section.key, field, value) } : null}>
                <Section client={client} pairing={pairing} number={i + 1} section={section} sections={sections} jump={onJump} assets={assets} />
              </EditContext.Provider>
            </MoveProvider>
            {insert && i < book.length - 1 && insert(section)}
          </section>
          </Fragment>
        );
      })}
      {edit && <MoveLayer save={edit} />}
    </div>
  );
}

/**
 * A chapter's opening banner: its number, its name very large and one line,
 * on one of the brand's colours in turn. Fonts and colours come from the book's
 * own variables, so it takes on the look and the client's brand.
 */
function ChapterOpener({ chapter, client, index }: { chapter: Chapter; client: Client; index: number }) {
  const c = bookColours(client);
  const fills: [string, string][] = [[c.primary, c.onPrimary], [c.dark, c.light], [c.secondary, c.onSecondary], [c.accent, c.onAccent]];
  const [bg, ink] = fills[index % fills.length];
  return (
    <div id={chapterDomId(chapter.key)} className="wb-chapter" style={{ background: bg, color: ink }}>
      <div className="wb-chapter-in">
        <span className="wb-chapter-num">{String(chapter.number).padStart(2, '0')}</span>
        <h2 className="wb-chapter-title">{chapter.title}</h2>
        <p className="wb-chapter-line">{chapter.line}</p>
      </div>
    </div>
  );
}

// --- The PDF follows the book ---------------------------------------------------

/** The look's own A4 pages for each section it draws in print. */
const PRINT_PAGES: Partial<Record<SectionType, string[]>> = {
  introduction: ['cover'],
  logo: ['logo', 'construction', 'clear-space'],
  misuse: ['misuse'],
  colour: ['colours', 'colour-use'],
  typography: ['typography', 'type-sizes'],
  applications: ['business-card', 'social'],
};

export interface PrintPage { key: string; title: string; section?: string; def?: PageDef; web?: ResolvedSection }

/**
 * The PDF's pages, in the book's order: the look's own A4 pages for the
 * sections it has them for, and every other section (a statement, principles,
 * your own words) drawn on an A4 page in the same look. Hidden sections, and
 * the Assets list, stay out. The cover always comes first.
 */
export function printPages(template: Template, client: Client): PrintPage[] {
  const out: PrintPage[] = [];
  const used = new Set<string>();
  const page = (id: string, key: string) => {
    const def = template.pages.find((p) => p.id === id);
    if (!def || used.has(id)) return;
    used.add(id);
    out.push({ key, title: def.title, section: def.section, def });
  };
  const sections = visibleSections(client, template.web.book);
  // A section the designer has rearranged prints from the web book, so the PDF
  // shows things where they were put; the look's own A4 pages can't move them.
  const rearranged = (sec: ResolvedSection) => Object.entries(sec.text ?? {}).some(([k, val]) => k.startsWith('move:') && val !== '0,0,1');
  // The look's own A4 cover stands in for its own cover layout only; any other
  // cover, or one over a picture, prints as it is on screen.
  const ownCover = (sec: ResolvedSection) => sec.layout === 'cover' && !rearranged(sec) && !readItems(sec.text?.['cover:media']).length;
  const intro = sections.find((sec) => sec.type === 'introduction');
  if (!intro || ownCover(intro)) page('cover', 'cover');
  for (const s of sections) {
    if (s.type === 'assets') continue;
    if (s.type === 'introduction') {
      if (!ownCover(s)) out.push({ key: s.key, title: s.title, section: s.title, web: s });
      continue;
    }
    const ids = PRINT_PAGES[s.type];
    if (ids && !rearranged(s)) ids.forEach((id) => page(id, `${s.key}:${id}`));
    else out.push({ key: s.key, title: s.title, section: s.title, web: s });
  }
  return out;
}

/** Space kept clear at the top of a continued page and the bottom of every page. */
const PRINT_TOP = 56;
const PRINT_BOTTOM = 48;

/**
 * A web section on A4 pages, for the PDF. It is laid out at the page's width,
 * as on a wide screen. If it is a little too tall it is scaled down to fit one
 * page; if it is much taller it runs on over more pages, each break falling
 * at the top of a block so nothing is cut in half.
 */
export function WebSectionPage({ template, client, pairing, section, number, total }: {
  template: Template; client: Client; pairing: Pairing; section: ResolvedSection; number: number; total: number;
}) {
  const { width, height } = template.tokens.page;
  const measure = useRef<HTMLDivElement>(null);
  const cover = section.type === 'introduction';
  // The section is laid out as on a laptop (vw wide) and scaled onto the page, so a page holds what a screen does.
  const [plan, setPlan] = useState<{ vw: number; scale: number; cuts: number[]; full: number }>({ vw: width, scale: 1, cuts: [0], full: height });
  useLayoutEffect(() => {
    const el = measure.current;
    if (!el) return;
    const content = el.firstElementChild as HTMLElement | null;
    const planAt = (vw: number, shrink = 1) => {
      el.style.width = `${vw}px`;
      // shrink below 1 draws the section smaller than the page is wide, so more of it fits on each page.
      const k = (width / vw) * shrink;
      // The page, the running head and the foot, in the section's own (unscaled) pixels.
      // A cover fills its page to the foot, with no margin kept under it.
      const H = height / k, TOP = PRINT_TOP / k, BOTTOM = cover ? 0 : PRINT_BOTTOM / k;
      const full = Math.max(1, (content?.offsetHeight ?? el.scrollHeight) + BOTTOM);
      if (full <= H) return { vw, scale: k, cuts: [0], full, empty: 0, shrink };
      // A small squeeze reads better than a nearly empty second page.
      if (full * 0.8 <= H) return { vw, scale: k * (H / full), cuts: [0], full, empty: 0, shrink: shrink * (H / full) };
      const top0 = (content ?? el).getBoundingClientRect().top;
      // Every block, line of words and picture, as the span of page it covers.
      // Anything taller than most of a page is a container, and may be broken across pages.
      const tallest = (H - BOTTOM - TOP) * 0.85;
      const spans = Array.from((content ?? el).querySelectorAll<HTMLElement>('*'))
        .map((b) => { const r = b.getBoundingClientRect(); return [Math.round(r.top - top0), Math.round(r.bottom - top0)] as const; })
        .filter(([t, b]) => b > t && b - t < tallest);
      // A clean break is the top of something that nothing else crosses.
      // A sub-heading stays with what follows it: no break just under one.
      const heads = Array.from((content ?? el).querySelectorAll<HTMLElement>('h2, h3'))
        .map((h) => { const r = h.getBoundingClientRect(); return Math.round(r.bottom - top0); });
      const clean = [...new Set(spans.map(([t]) => t))]
        .filter((y) => y > 0 && !spans.some(([t, b]) => t < y - 2 && b > y + 2))
        .filter((y) => !heads.some((b) => b <= y + 2 && y - b < 140))
        .sort((a, b) => a - b);
      const cuts = [0];
      let start = 0;
      let empty = 0;
      // Never more than a handful of pages for one section, whatever goes wrong in measuring.
      while (full - start > H - (start ? TOP : 0) && cuts.length < 8) {
        const room = H - BOTTOM - (start ? TOP : 0);
        const limit = start + room;
        // The last clean break that fits; a later one is better than an early one.
        const fits = clean.filter((y) => y > start + 40 && y <= limit);
        // If what would be left for the next page fits on it, leave it a fair share, not a scrap.
        const last = full - limit <= H - TOP;
        const fair = last ? fits.filter((y) => full - y >= room * 0.3 && y > start + room * 0.4) : [];
        const pick = fair.length ? fair : fits;
        const next = pick.length ? pick[pick.length - 1] : limit;
        // How much of this page is left blank, to compare one width with another.
        empty += Math.max(0, room - (next - start)) / room;
        cuts.push(next);
        start = next;
      }
      return { vw, scale: k, cuts, full, empty, shrink };
    };
    const fit = () => {
      // Try a laptop width at full size, then a little smaller, and keep whichever packs best:
      // fewest pages, least left blank, and no smaller than it needs to be.
      let best: ReturnType<typeof planAt> | null = null;
      let bestScore = Infinity;
      for (const vw of [Math.max(1440, width)]) {
        for (const shrink of [1, 0.9, 0.8, 0.72]) {
          const p = planAt(vw, shrink);
          const score = p.cuts.length + p.empty * 0.9 + (1 - p.shrink) * 2.2;
          if (score < bestScore - 0.01) { best = p; bestScore = score; }
          if (p.cuts.length === 1) break;
        }
      }
      el.style.width = `${best!.vw}px`;
      setPlan({ vw: best!.vw, scale: best!.scale, cuts: best!.cuts, full: best!.full });
    };
    fit();
    const ro = new ResizeObserver(() => fit());
    ro.observe(content ?? el);
    return () => ro.disconnect();
  }, [height, width, cover]);
  const Section = template.web.sections[section.type];
  // The page's own number and the book's page count, for the section's running head.
  const pages = Array.from({ length: total }, (_, i) => ({ id: `page-${i + 1}`, title: '' }));
  const look = `wb wb-print wb-${template.id}`;
  const base: CSSProperties = {
    ...webVars(template, client, pairing),
    background: 'var(--bb-light)', color: 'var(--bb-dark)',
    fontFamily: 'var(--bb-body)', fontWeight: 'var(--bb-body-weight)' as unknown as number,
    fontSize: 'var(--bw-body-size)', lineHeight: 'var(--bw-body-line)', fontKerning: 'normal',
    // A cover is as tall as the page it prints on, laid out at a laptop's width.
    ...(cover ? { '--bw-cover-h': `${Math.floor((height * Math.max(1440, width)) / width)}px` } : {}),
  } as CSSProperties;
  const body = (
    <MoveProvider text={section.text} layout={section.layout}>
      <Section client={client} pairing={pairing} number={number} section={section} sections={pages} jump={() => undefined} assets={[]} />
    </MoveProvider>
  );
  return (
    <>
      {/* Drawn once at full height, out of sight, to find where the pages break. Not captured. */}
      <div ref={measure} className={look} aria-hidden style={{ ...base, width: plan.vw, position: 'absolute', left: 0, top: 0, height: 'auto', minHeight: 0, visibility: 'hidden' }}><div>{body}</div></div>
      {plan.cuts.map((start, k) => {
        const end = plan.cuts[k + 1] ?? plan.full;
        const top = k ? PRINT_TOP : 0;
        // A single page that was squeezed sits in the middle of the page's width.
        const left = (width - plan.vw * plan.scale) / 2;
        return (
          <div key={start} className={`bb-page ${look}`} style={{ ...base, width, height, overflow: 'hidden', position: 'relative' }}>
            <div style={{ position: 'absolute', left: 0, top, width, height: plan.cuts.length > 1 ? (end - start) * plan.scale : height, overflow: 'hidden' }}>
              <div className={look} style={{ ...base, width: plan.vw, position: 'absolute', left, top: 0, transform: `scale(${plan.scale}) translateY(${-start}px)`, transformOrigin: 'top left' }}>{body}</div>
            </div>
          </div>
        );
      })}
    </>
  );
}

/**
 * Which section is being read: the last one whose top has passed a line a
 * third of the way down the screen. Works whether the book scrolls inside its
 * own box or with the whole page.
 */
export function useCurrentSection(ids: string[]) {
  const [current, setCurrent] = useState(ids[0]);
  const lock = useRef(0);
  const key = ids.join('|');
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(sectionDomId(id))).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const scroller = scrollParent(els[0]);
    const target: HTMLElement | Window = scroller ?? window;
    const update = () => {
      if (Date.now() < lock.current) return;
      const box = scroller ? scroller.getBoundingClientRect() : { top: 0, height: window.innerHeight };
      const line = box.top + box.height / 3;
      let found = ids[0];
      for (const el of els) {
        // A chapter's banner counts as the start of the section after it.
        const prev = el.previousElementSibling;
        const start = prev?.classList.contains('wb-chapter') ? prev : el;
        if (start.getBoundingClientRect().top <= line) found = el.dataset.section ?? found;
      }
      // At the very bottom, the last section counts even if its top never reaches the line.
      const atEnd = scroller
        ? scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2
        : window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      if (atEnd) found = ids[ids.length - 1];
      setCurrent(found);
    };
    update();
    target.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      target.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const jump = useCallback((id: string) => {
    // Mark the section straight away, and let the smooth scroll finish before following it again.
    setCurrent(id);
    lock.current = Date.now() + 700;
    jumpTo(id);
  }, []);
  return { current, jump };
}

function scrollParent(el: HTMLElement): HTMLElement | null {
  for (let p = el.parentElement; p; p = p.parentElement) {
    const o = getComputedStyle(p).overflowY;
    if ((o === 'auto' || o === 'scroll') && p.scrollHeight > p.clientHeight) return p;
  }
  return null;
}

/**
 * The logo filling its box without stretching. With a colour, every shape is
 * painted in that one colour (for the logo on a coloured background).
 */
export function FitLogo({ logo, colour, style, move }: { logo: Logo; colour?: string; style?: CSSProperties; move?: string }) {
  const url = svgDataUrl(logo.svg);
  const moved = useMoveStyle(move, style?.marginTop);
  const raw = useMoveRaw(move);
  const box: CSSProperties = { display: 'block', width: '100%', height: '100%', ...style, ...moved };
  const tag = move ? { 'data-move': move, 'data-mv': raw, 'data-mt': marginOf(style?.marginTop) } : {};
  if (!colour) return <img src={url} alt="" style={{ ...box, objectFit: 'contain' }} {...tag} />;
  return (
    <div aria-hidden="true" {...tag} style={{
      ...box, background: colour,
      WebkitMaskImage: `url("${url}")`, maskImage: `url("${url}")`,
      WebkitMaskSize: 'contain', maskSize: 'contain',
      WebkitMaskPosition: 'center', maskPosition: 'center',
      WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat',
    }} />
  );
}

/** Space as a share of the box's width, for padding that keeps the logo's proportions. */
export function clearSpaceBox(logo: Logo, share: number) {
  const pad = logo.height * share;
  const w = logo.width + 2 * pad;
  const h = logo.height + 2 * pad;
  return {
    aspectRatio: `${w} / ${h}`, padding: `${(pad / w) * 100}%`, insetPct: (pad / w) * 100, insetPctY: (pad / h) * 100,
    /** Width that fits a share of a size container both across and down (needs container-type: size on the box). */
    fit: (across: number, down: number) => `min(${across}cqw, ${down * (w / h)}cqh)`,
  };
}

/**
 * Shows something drawn at its real size (a business card, a 1080 pixel post)
 * scaled down to fill the width it is given.
 */
export function ScaleBox({ width, height, style, children }: {
  width: number; height: number; style?: CSSProperties; children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / width);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);
  return (
    <div ref={ref} style={{ position: 'relative', width: '100%', aspectRatio: `${width} / ${height}`, overflow: 'hidden', ...style }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width, height, transform: `scale(${scale})`, transformOrigin: '0 0' }}>{children}</div>
    </div>
  );
}

/** Copies text, and remembers which item was copied for a moment so it can say "Copied". */
export function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const copy = useCallback(async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Older browsers: copy through a hidden text box.
      const t = document.createElement('textarea');
      t.value = text;
      t.style.position = 'fixed';
      t.style.opacity = '0';
      document.body.appendChild(t);
      t.select();
      document.execCommand('copy');
      t.remove();
    }
    setCopied(key);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(null), 1400);
  }, []);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return { copied, copy };
}

/** Saves text as a file in the browser. */
export function saveText(fileName: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * How each colour tile sits on the mosaic's 12-column grid, by how many
 * colours there are: columns across and rows down, in order, the main colour
 * first and largest. Every count has its own arrangement, so any palette
 * comes out balanced.
 */
const MOSAIC: Record<number, [number, number][]> = {
  1: [[12, 4]],
  2: [[8, 4], [4, 4]],
  3: [[8, 4], [4, 2], [4, 2]],
  4: [[8, 4], [4, 4], [6, 2], [6, 2]],
  5: [[8, 4], [4, 2], [4, 2], [6, 2], [6, 2]],
  6: [[6, 4], [6, 2], [3, 2], [3, 2], [6, 2], [6, 2]],
  7: [[6, 4], [6, 2], [3, 2], [3, 2], [4, 2], [4, 2], [4, 2]],
  8: [[6, 4], [6, 2], [3, 2], [3, 2], [3, 2], [3, 2], [3, 2], [3, 2]],
};

export type TileSize = 'l' | 'm' | 's';

export function mosaicTiles(count: number): { cols: number; rows: number; size: TileSize }[] {
  const recipe = MOSAIC[Math.min(Math.max(count, 1), 8)];
  return Array.from({ length: count }, (_, i) => {
    const [cols, rows] = recipe[i] ?? [3, 2];
    return { cols, rows, size: i === 0 ? 'l' : cols * rows >= 12 ? 'm' : 's' };
  });
}

/**
 * The colour mosaic's grid. Each child is one tile, placed by mosaicTiles().
 * On a narrow book it becomes two columns, then one.
 */
export function Mosaic({ gap, row, children }: { gap: string; row: string; children: ReactNode[] }) {
  const tiles = mosaicTiles(children.length);
  return (
    <div className="wb-mosaic" style={{ gap, '--mosaic-row': row } as CSSProperties}>
      {children.map((child, i) => (
        <div key={i} className="wb-mosaic-tile" style={{ '--c': tiles[i].cols, '--r': tiles[i].rows } as CSSProperties}>{child}</div>
      ))}
    </div>
  );
}

/**
 * Every colour with its share of a layout, adding up to 100: Light the most,
 * then the main colour, the second, and the rest shared out between the
 * others and Dark.
 */
export function colourShares(client: Client, pr: TemplateTokens['proportions']) {
  const [first, second, ...others] = client.colours;
  const out = [
    { id: 'light', name: 'Light', hex: client.light, share: pr.light, edge: true },
    { id: first.id, name: first.name, hex: first.hex, share: pr.primary + (second ? 0 : pr.secondary), edge: false },
    ...(second ? [{ id: second.id, name: second.name, hex: second.hex, share: pr.secondary, edge: false }] : []),
  ];
  const tail = [...others.map((k) => ({ id: k.id, name: k.name, hex: k.hex })), { id: 'dark', name: 'Dark', hex: client.dark }];
  const each = Math.floor(pr.rest / tail.length);
  tail.forEach((k, i) => out.push({ ...k, share: each + (i === 0 ? pr.rest - each * tail.length : 0), edge: false }));
  return out;
}

/** While customising: saves a field of the section being drawn. Null when reading. */
// --- Moving and resizing things on the page ------------------------------------

/**
 * Where the designer has moved or resized things in a section. Kept with the
 * section's words as "move:<id>" = "x,y,scale", where x and y are in cqi (a
 * hundredth of the book's width), so a moved thing keeps its place at every
 * screen size and in the PDF.
 */
const MoveContext = createContext<Record<string, string> | undefined>(undefined);

/** The blocks a section is built from: grid cells and tiles. Words and logos move on their own. */
const BLOCKS = '.wb-grid > :not([data-move]), .wb-tiles > :not([data-move])';

/** Where an element sits inside a section, as child numbers from the section's root: "0.2.1". */
export function elementPath(root: Element, el: Element): string | null {
  const steps: number[] = [];
  let at: Element | null = el;
  while (at && at !== root) {
    const parent: Element | null = at.parentElement;
    if (!parent) return null;
    steps.unshift(Array.prototype.indexOf.call(parent.children, at));
    at = parent;
  }
  return at === root ? steps.join('.') : null;
}

function atPath(root: Element, path: string): HTMLElement | null {
  let at: Element | undefined = root;
  for (const step of path.split('.')) at = at?.children[Number(step)];
  return at instanceof HTMLElement || at instanceof SVGElement ? (at as HTMLElement) : null;
}

type Move = { x: number; y: number; s: number };
const still = (m: Move | null): m is null => !m || (m.x === 0 && m.y === 0 && m.s === 1);

/**
 * How a moved thing is placed, like auto layout: its size takes real room, so
 * what is round it makes way (zoom), and moving it up or down pushes or pulls
 * what comes after (its top margin). Moving it sideways nudges it, so a grid
 * or a centred line keeps its shape. Zoom scales the element's own lengths,
 * so the move is divided by it to land where the designer dropped it.
 */
export function moveCss(m: Move, baseMargin: string = '0px'): CSSProperties {
  return {
    zoom: m.s,
    translate: m.x ? `calc(${m.x}cqi / ${m.s}) 0` : undefined,
    marginTop: m.y ? `calc((${baseMargin} + ${m.y}cqi) / ${m.s})` : m.s !== 1 ? `calc(${baseMargin} / ${m.s})` : undefined,
    position: 'relative', zIndex: 1,
  };
}

/** Reads where a thing was left, from the element itself while it is being moved. */
export function readMove(el: HTMLElement): Move {
  return parseMove(el.dataset.mv) ?? { x: 0, y: 0, s: 1 };
}

/** Puts a moved thing in place on the page, keeping the margin its layout gave it. */
export function applyMove(b: HTMLElement, m: Move | null) {
  if (b.dataset.mt === undefined) b.dataset.mt = b.style.marginTop || getComputedStyle(b).marginTop || '0px';
  if (!still(m)) {
    const css = moveCss(m, b.dataset.mt);
    b.style.zoom = String(css.zoom);
    b.style.translate = css.translate ? String(css.translate) : '';
    b.style.marginTop = css.marginTop ? String(css.marginTop) : b.dataset.mt;
    if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
    b.style.zIndex = '1';
    if (getComputedStyle(b).display === 'inline') b.style.display = 'inline-block';
    b.dataset.moved = '1';
    b.dataset.mv = `${m.x},${m.y},${m.s}`;
  } else if (b.dataset.moved) {
    b.style.zoom = '';
    b.style.translate = '';
    b.style.marginTop = b.dataset.mt === '0px' ? '' : b.dataset.mt;
    b.style.zIndex = '';
    b.style.transform = '';
    delete b.dataset.moved;
    delete b.dataset.mv;
  }
}
const placeMoved = applyMove;

/**
 * Gives a section's moved things their places. Words and logos read theirs
 * through useMoveStyle; blocks (cells and tiles) are found in the drawn
 * section and named by their place in the layout, so any of them can move.
 */
export function MoveProvider({ text, layout, children }: { text?: Record<string, string>; layout?: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  // After every draw: name each block, and put moved ones where they were left.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    el.querySelectorAll<HTMLElement>(BLOCKS).forEach((b, i) => {
      const id = `block-${layout ?? 'base'}-${i + 1}`;
      b.dataset.moveBlock = id;
      placeMoved(b, parseMove(text?.[`move:${id}`]));
    });
    // Any single element, picked with Option-click: found again by where it sits.
    const prefix = `move:el-${layout ?? 'base'}-`;
    for (const [key, raw] of Object.entries(text ?? {})) {
      if (!key.startsWith(prefix)) continue;
      const b = atPath(el, key.slice(prefix.length));
      if (!b) continue;
      b.dataset.moveBlock = key.slice('move:'.length);
      placeMoved(b, parseMove(raw));
    }
  });
  return (
    <MoveContext.Provider value={text}>
      <div ref={root} data-move-root={layout ?? 'base'} style={{ display: 'contents' }}>{children}</div>
    </MoveContext.Provider>
  );
}

export function parseMove(raw?: string): { x: number; y: number; s: number } | null {
  if (!raw) return null;
  const [x, y, sc] = raw.split(',').map(Number);
  if (![x, y, sc].every(Number.isFinite)) return null;
  return { x, y, s: sc };
}

/** The style that puts a moved thing where the designer left it. */
const marginOf = (m: CSSProperties['marginTop']) => (typeof m === 'number' ? `${m}px` : m ?? '0px');

/** The saved move, as written, so the move frame can read it from the element. */
function useMoveRaw(id: string | undefined): string | undefined {
  const text = useContext(MoveContext);
  return id ? text?.[`move:${id}`] : undefined;
}

export function useMoveStyle(id: string | undefined, baseMargin?: CSSProperties['marginTop']): (CSSProperties & { 'data-mv'?: string }) | undefined {
  const text = useContext(MoveContext);
  const m = id ? parseMove(text?.[`move:${id}`]) : null;
  if (still(m)) return undefined;
  const base = typeof baseMargin === 'number' ? `${baseMargin}px` : baseMargin ?? '0px';
  return moveCss(m, base);
}

export function useEditing() { return useContext(EditContext); }

const EditContext = createContext<{ editing: boolean; save: (field: string, value: string) => void } | null>(null);

/**
 * Words on the page the designer can change. While customising, a click
 * puts the cursor in them; the change is saved when the cursor leaves.
 * The section keeps the words by field name, and shows the fallback
 * (the template's own words) until they are changed.
 */
export function Editable({ section, field, fallback, as = 'span', style, multiline = false, className }: {
  section: ResolvedSection; field: string; fallback: string; as?: ElementType;
  style?: CSSProperties; multiline?: boolean; className?: string;
}) {
  const ctx = useContext(EditContext);
  const value = field === 'title' ? section.title : section.text?.[field] ?? fallback;
  const moved = useMoveStyle(field, style?.marginTop);
  const raw = useMoveRaw(field);
  // A moved line of words needs a box of its own to move.
  const placed = moved ? { ...style, ...moved, display: as === 'span' ? 'inline-block' : style?.display } : style;
  if (!ctx) return createElement(as, { style: placed, className, 'data-move': field, 'data-mv': raw, 'data-mt': marginOf(style?.marginTop) }, value);
  return createElement(as, {
    // Remount when the saved words change, so the browser's own editing never fights React.
    key: value,
    'data-move': field,
    'data-mv': raw,
    'data-mt': marginOf(style?.marginTop),
    style: { ...placed, whiteSpace: multiline ? 'pre-wrap' : undefined },
    className: `wb-edit${className ? ` ${className}` : ''}`,
    contentEditable: 'plaintext-only',
    suppressContentEditableWarning: true,
    spellCheck: true,
    role: 'textbox',
    'aria-multiline': multiline || undefined,
    'aria-label': `Edit ${field === 'title' ? 'title' : field}`,
    onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
      if (e.key === 'Escape') { e.currentTarget.textContent = value; e.currentTarget.blur(); e.stopPropagation(); }
      if (e.key === 'Enter' && !multiline) { e.preventDefault(); e.currentTarget.blur(); }
    },
    onBlur: (e: React.FocusEvent<HTMLElement>) => {
      const next = (e.currentTarget.textContent ?? '').replace(/\u00a0/g, ' ');
      if (next.trim() === '') { e.currentTarget.textContent = value; return; }
      if (next !== value) ctx.save(field, next);
    },
  }, value);
}

/**
 * While customising: click anything that can move (a line of words or a
 * logo) to put a frame round it. Drag the frame's grip to move it, drag its
 * corner or use − and + to resize it, and Reset to put it back.
 */
function MoveLayer({ save }: { save: (key: string, field: string, value: string) => void }) {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const [, redraw] = useState(0);
  const drag = useRef<{ kind: 'move' | 'size'; x0: number; y0: number; start: { x: number; y: number; s: number }; width: number; size: number } | null>(null);

  // Pick what was clicked; a click anywhere else lets it go.
  useEffect(() => {
    const down = (e: PointerEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest('.mv')) return;
      // Option (Alt) picks exactly the element under the pointer, whatever it is.
      const root = el.closest<HTMLElement>('.wb [data-move-root]');
      if (e.altKey && root) {
        const pick = (el.closest('svg') as Element | null) ?? el;
        const path = elementPath(root, pick);
        if (path && pick !== root) {
          (pick as HTMLElement).dataset.moveBlock = `el-${root.dataset.moveRoot}-${path}`;
          e.preventDefault();
          setTarget(pick as HTMLElement);
          return;
        }
      }
      // The innermost thing that can move: a line of words, a logo, or the block around them.
      const hit = el.closest<HTMLElement>('.wb [data-move], .wb [data-move-block]');
      setTarget(hit && hit.closest('[data-section]') ? hit : null);
    };
    document.addEventListener('pointerdown', down, true);
    return () => document.removeEventListener('pointerdown', down, true);
  }, []);

  // Follow the target as the page scrolls or changes.
  useEffect(() => {
    if (!target) return;
    let raf = 0;
    const tick = () => { redraw((n) => n + 1); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  if (!target || !target.isConnected) return null;
  const id = (target.dataset.move ?? target.dataset.moveBlock)!;
  const key = target.closest<HTMLElement>('[data-section]')!.dataset.section!;
  const book = target.closest<HTMLElement>('.wb')!;
  const now = () => readMove(target);
  const apply = (m: { x: number; y: number; s: number }) => applyMove(target, m);
  const commit = (m: { x: number; y: number; s: number }) => {
    const r = (n: number, d = 2) => Number(n.toFixed(d));
    save(key, `move:${id}`, `${r(m.x)},${r(m.y)},${r(m.s, 3)}`);
  };
  const start = (kind: 'move' | 'size') => (e: React.PointerEvent) => {
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const box = target.getBoundingClientRect();
    drag.current = { kind, x0: e.clientX, y0: e.clientY, start: now(), width: book.getBoundingClientRect().width, size: Math.max(box.width, box.height) };
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x0;
    const dy = e.clientY - d.y0;
    if (d.kind === 'move') apply({ ...d.start, x: d.start.x + (dx / d.width) * 100, y: d.start.y + (dy / d.width) * 100 });
    else apply({ ...d.start, s: Math.min(4, Math.max(0.25, d.start.s * (1 + (dx + dy) / 2 / Math.max(40, d.size)))) });
  };
  const end = () => { if (drag.current) { drag.current = null; commit(now()); } };
  const step = (by: number) => { const m = now(); const next = { ...m, s: Math.min(4, Math.max(0.25, Number((m.s * by).toFixed(3)))) }; apply(next); commit(next); };
  const reset = () => { applyMove(target, null); commit({ x: 0, y: 0, s: 1 }); };

  const r = target.getBoundingClientRect();
  const moved = !!target.dataset.mv;
  return createPortal(
    <div className="mv" style={{ position: 'fixed', left: r.left - 6, top: r.top - 6, width: r.width + 12, height: r.height + 12 }}>
      <div className="mv-bar" style={{ top: r.top > 120 ? -40 : 'calc(100% + 6px)' }}>
        <button className="mv-grip" onPointerDown={start('move')} onPointerMove={move} onPointerUp={end} aria-label="Drag to move" title="Drag to move"><Move size={14} strokeWidth={2} aria-hidden /></button>
        <button onClick={() => step(1 / 1.1)} aria-label="Smaller" title="Smaller"><Minus size={14} strokeWidth={2} aria-hidden /></button>
        <button onClick={() => step(1.1)} aria-label="Larger" title="Larger"><Plus size={14} strokeWidth={2} aria-hidden /></button>
        <button onClick={reset} disabled={!moved} aria-label="Put back" title="Put back"><RotateCcw size={14} strokeWidth={2} aria-hidden /></button>
      </div>
      <span className="mv-size" onPointerDown={start('size')} onPointerMove={move} onPointerUp={end} role="button" aria-label="Drag to resize" title="Drag to resize" />
    </div>,
    document.body,
  );
}

/** The Assets list in its groups, in the order the section shows them, and the one "everything" file apart. */
export function groupAssets(assets: WebAsset[]) {
  const all = assets.find((a) => !a.group);
  const groups = ASSET_GROUPS.map((g) => ({ ...g, items: assets.filter((a) => a.group === g.id) })).filter((g) => g.items.length);
  return { all, groups };
}
