import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Client, Logo } from '../lib/client';
import { svgDataUrl } from '../lib/svg';
import type { Pairing, Template, WebAsset } from '../templates/types';
import { bookVars } from './book';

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

export function WebBook({ template, client, pairing, onJump, assets }: {
  template: Template; client: Client; pairing: Pairing; onJump: (id: string) => void; assets: WebAsset[];
}) {
  const sections = template.web.sections.map(({ id, title }) => ({ id, title }));
  return (
    <div className={`wb wb-${template.id}`} style={{
      ...webVars(template, client, pairing),
      background: 'var(--bb-light)', color: 'var(--bb-dark)',
      fontFamily: 'var(--bb-body)', fontWeight: 'var(--bb-body-weight)' as unknown as number,
      fontSize: 'var(--bw-body-size)', lineHeight: 'var(--bw-body-line)', fontKerning: 'normal',
    }}>
      {template.web.sections.map(({ id, Section }, i) => (
        <section key={id} id={sectionDomId(id)} className="wb-section" data-section={id}>
          <Section client={client} pairing={pairing} number={i + 1} sections={sections} jump={onJump} assets={assets} />
        </section>
      ))}
    </div>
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
      for (const el of els) if (el.getBoundingClientRect().top <= line) found = el.dataset.section ?? found;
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
export function FitLogo({ logo, colour, style }: { logo: Logo; colour?: string; style?: CSSProperties }) {
  const url = svgDataUrl(logo.svg);
  const box: CSSProperties = { display: 'block', width: '100%', height: '100%', ...style };
  if (!colour) return <img src={url} alt="" style={{ ...box, objectFit: 'contain' }} />;
  return (
    <div aria-hidden="true" style={{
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
