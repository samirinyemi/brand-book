/**
 * Logo versions from the one SVG the designer uploaded.
 *
 * One colour: the logo becomes a stencil, its shapes painted in one colour.
 * White details inside it (the counter of a letter, a white line across a
 * badge) stay cut out, so the background shows through them, as a designer
 * would draw it by hand. A logo that is itself white (tone "light") has no such
 * details: there the white is the logo.
 *
 * Icon: the symbol on its own, when the logo is a symbol beside or above a
 * wordmark. Found by measuring where the shapes sit and looking for a clear gap.
 */
import { cssColourToHex, luminance } from './colour';
import type { Logo } from './client';

export interface Box { x: number; y: number; w: number; h: number }

export interface LogoStencil extends Box {
  /** A <mask> holding the logo: white where it is painted, black where it is cut out. IDs carry "__P__", to be swapped per use. */
  markup: string;
}

/** Parts whose paint isn't the logo's own: left as they are in the stencil. Shapes in defs and symbols are painted through <use>, so they are mapped. */
const NOT_PAINTED = 'mask, clipPath, pattern, linearGradient, radialGradient, filter, marker';
/** Parts that never sit on the page themselves, for measuring where the shapes are. */
const NOT_DRAWN = `${NOT_PAINTED}, symbol, defs`;
const SHAPES = 'path, rect, circle, ellipse, polygon, polyline, line, text, use';

function viewBox(root: Element, logo: Logo): Box {
  const vb = root.getAttribute('viewBox')?.trim().split(/[\s,]+/).map(Number);
  if (vb && vb.length === 4 && vb.every(Number.isFinite) && vb[2] > 0 && vb[3] > 0) return { x: vb[0], y: vb[1], w: vb[2], h: vb[3] };
  return { x: 0, y: 0, w: logo.width, h: logo.height };
}

/** Draws the logo off screen for a moment, so the browser can work out styles and sizes. */
function withDrawn<T>(logo: Logo, run: (svg: SVGSVGElement, box: Box) => T): T | null {
  const doc = new DOMParser().parseFromString(logo.svg, 'image/svg+xml');
  if (doc.querySelector('parsererror') || doc.documentElement.tagName.toLowerCase() !== 'svg') return null;
  const box = viewBox(doc.documentElement, logo);
  const holder = document.createElement('div');
  holder.style.cssText = 'position:fixed;left:-20000px;top:0;visibility:hidden;pointer-events:none';
  const svg = document.importNode(doc.documentElement, true) as unknown as SVGSVGElement;
  // One pixel per logo unit keeps the measuring simple.
  svg.setAttribute('width', String(box.w));
  svg.setAttribute('height', String(box.h));
  holder.appendChild(svg);
  document.body.appendChild(holder);
  try {
    return run(svg, box);
  } catch (err) {
    console.error('Reading the logo failed', err);
    return null;
  } finally {
    holder.remove();
  }
}

const stencils = new Map<string, LogoStencil | null>();

export function logoStencil(logo: Logo): LogoStencil | null {
  const key = `${logo.tone ?? 'dark'}|${logo.svg}`;
  if (!stencils.has(key)) stencils.set(key, buildStencil(logo));
  return stencils.get(key) ?? null;
}

function buildStencil(logo: Logo): LogoStencil | null {
  const cutWhite = logo.tone !== 'light';
  return withDrawn(logo, (svg, box) => {
    // Every shape's paint as the browser worked it out (classes, inherited styles), then as plain attributes.
    for (const el of svg.querySelectorAll<SVGElement>('*')) {
      if (el.closest(NOT_PAINTED)) continue;
      const cs = getComputedStyle(el);
      el.setAttribute('fill', paint(cs.fill, cutWhite));
      el.setAttribute('stroke', paint(cs.stroke, cutWhite));
      el.removeAttribute('style');
      el.removeAttribute('class');
    }
    // The logo's own style rules would reach the whole page once it sits inside it.
    svg.querySelectorAll('style, script, title, desc, metadata').forEach((n) => n.remove());

    // Each use gets its own IDs, so many logos on one page never borrow each other's parts.
    const ids = new Set<string>();
    svg.querySelectorAll('[id]').forEach((el) => { ids.add(el.id); el.id = `__P__${el.id}`; });
    const relink = (value: string) => value
      .replace(/url\(\s*['"]?#([^'")]+)['"]?\s*\)/g, (m, id) => (ids.has(id) ? `url(#__P__${id})` : m));
    for (const el of svg.querySelectorAll('*')) {
      for (const attr of [...el.attributes]) {
        if ((attr.name === 'href' || attr.name === 'xlink:href') && attr.value.startsWith('#') && ids.has(attr.value.slice(1))) {
          el.setAttribute(attr.name, `#__P__${attr.value.slice(1)}`);
        } else if (attr.value.includes('url(')) {
          el.setAttribute(attr.name, relink(attr.value));
        }
      }
    }

    const inner = [...svg.childNodes].map((n) => new XMLSerializer().serializeToString(n)).join('');
    const markup = `<mask id="__P__m" maskUnits="userSpaceOnUse" x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}">`
      + `<g fill="#fff" color="#fff">${inner}</g></mask>`;
    return { ...box, markup };
  });
}

/** White in the stencil shows the colour; black cuts it out. */
function paint(computed: string, cutWhite: boolean): string {
  const value = computed.trim().toLowerCase();
  if (!value || value === 'none' || value === 'transparent') return 'none';
  if (value.startsWith('url(')) return '#fff';
  const hex = cssColourToHex(value);
  if (!hex) return 'none';
  return cutWhite && luminance(hex) > 0.85 ? '#000' : '#fff';
}

/** The symbol on its own, or null when the logo has no separate symbol. */
export function findSymbol(logo: Logo): Logo | null {
  const ratio = logo.width / logo.height;
  // A square-ish logo is its own icon.
  if (ratio <= 1.5 && ratio >= 0.67) return null;
  const across = ratio > 1.5;
  return withDrawn(logo, (svg, box) => {
    const root = svg.getBoundingClientRect();
    const sx = box.w / root.width;
    const sy = box.h / root.height;
    const parts: Box[] = [];
    for (const el of svg.querySelectorAll(SHAPES)) {
      if (el.closest(NOT_DRAWN)) continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;
      const b = { x: box.x + (r.left - root.left) * sx, y: box.y + (r.top - root.top) * sy, w: r.width * sx, h: r.height * sy };
      // A background that fills the whole logo says nothing about where the symbol is.
      if (b.w > box.w * 0.9 && b.h > box.h * 0.9) continue;
      parts.push(b);
    }
    if (parts.length < 2) return null;

    // Group the shapes along the logo's long side, splitting where there is a clear gap.
    const start = (b: Box) => (across ? b.x : b.y);
    const end = (b: Box) => (across ? b.x + b.w : b.y + b.h);
    const gapNeeded = 0.18 * (across ? box.h : box.w);
    parts.sort((a, b) => start(a) - start(b));
    const groups: Box[][] = [];
    let reach = -Infinity;
    for (const p of parts) {
      if (start(p) - reach > gapNeeded || groups.length === 0) groups.push([p]);
      else groups[groups.length - 1].push(p);
      reach = Math.max(reach, end(p));
    }
    if (groups.length < 2) return null;

    const first = union(groups[0]);
    const aspect = first.w / first.h;
    const bigEnough = across ? first.h >= box.h * 0.55 : first.w >= box.w * 0.35;
    if (aspect < 0.5 || aspect > 2 || !bigEnough) return null;

    const pad = Math.max(first.w, first.h) * 0.04;
    const crop = { x: first.x - pad, y: first.y - pad, w: first.w + 2 * pad, h: first.h + 2 * pad };
    svg.setAttribute('viewBox', `${crop.x} ${crop.y} ${crop.w} ${crop.h}`);
    svg.removeAttribute('width');
    svg.removeAttribute('height');
    return { ...logo, svg: new XMLSerializer().serializeToString(svg), width: crop.w, height: crop.h };
  });
}

function union(boxes: Box[]): Box {
  const x = Math.min(...boxes.map((b) => b.x));
  const y = Math.min(...boxes.map((b) => b.y));
  const r = Math.max(...boxes.map((b) => b.x + b.w));
  const btm = Math.max(...boxes.map((b) => b.y + b.h));
  return { x, y, w: r - x, h: btm - y };
}
