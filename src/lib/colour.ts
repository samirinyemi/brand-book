export type RGB = [number, number, number];

const HEX6 = /^#[0-9a-f]{6}$/i;

export function isHex(value: string): boolean {
  return HEX6.test(value.trim());
}

/** Turns "#abc", "#AABBCC" or "aabbcc" into "#AABBCC", or null. */
export function normaliseHex(value: string): string | null {
  let v = value.trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(v)) v = v.split('').map((c) => c + c).join('');
  if (/^[0-9a-f]{8}$/i.test(v)) v = v.slice(0, 6);
  return /^[0-9a-f]{6}$/i.test(v) ? `#${v.toUpperCase()}` : null;
}

export function hexToRgb(hex: string): RGB {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
}

export function rgbToHex([r, g, b]: RGB): string {
  return '#' + [r, g, b].map((n) => Math.round(n).toString(16).padStart(2, '0')).join('').toUpperCase();
}

export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((n) => {
    const x = n / 255;
    return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** The light or the dark colour, whichever is easier to read on `background`. */
export function textOn(background: string, light: string, dark: string): string {
  return contrast(background, light) >= contrast(background, dark) ? light : dark;
}

function distance(a: string, b: string): number {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  // Weighted RGB distance: close enough to how people see it for grouping.
  return Math.sqrt(2 * (r1 - r2) ** 2 + 4 * (g1 - g2) ** 2 + 3 * (b1 - b2) ** 2);
}

// ---------------------------------------------------------------------------
// Reading colours from an SVG

let probe: CanvasRenderingContext2D | null = null;

/** Any CSS colour ("red", "rgb(0 0 0)", "#abc") to "#RRGGBB", or null. */
export function cssColourToHex(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;
  const lower = value.toLowerCase();
  if (['none', 'transparent', 'currentcolor', 'inherit', 'initial', 'unset'].includes(lower)) return null;
  if (lower.startsWith('url(') || lower.startsWith('var(')) return null;
  const hex = normaliseHex(value);
  if (hex && value.startsWith('#')) return hex;
  if (!probe) probe = document.createElement('canvas').getContext('2d');
  if (!probe) return null;
  // The canvas turns any colour it understands into #rrggbb or rgba().
  probe.fillStyle = '#000001';
  probe.fillStyle = value;
  const out = String(probe.fillStyle);
  if (out === '#000001') return null;
  if (out.startsWith('#')) return normaliseHex(out);
  const m = out.match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const parts = m[1].split(',').map((p) => parseFloat(p));
  if (parts.length === 4 && parts[3] === 0) return null;
  return rgbToHex([parts[0], parts[1], parts[2]]);
}

const COLOUR_PROPS = ['fill', 'stroke', 'stop-color', 'color'];

/**
 * Reads the fill, stroke and gradient colours of an SVG, most used first,
 * with near-duplicates merged. Keeps up to `max`.
 */
export function coloursFromSvg(svgText: string, max = 5): string[] {
  const doc = new DOMParser().parseFromString(svgText, 'image/svg+xml');
  const counts = new Map<string, number>();
  const add = (raw: string | null | undefined, weight = 1) => {
    if (!raw) return;
    const hex = cssColourToHex(raw);
    if (hex) counts.set(hex, (counts.get(hex) ?? 0) + weight);
  };

  doc.querySelectorAll('*').forEach((el) => {
    const tag = el.tagName.toLowerCase();
    if (tag === 'mask' || tag === 'clippath') return;
    if (el.closest('mask, clipPath')) return;
    for (const prop of COLOUR_PROPS) add(el.getAttribute(prop));
    const style = el.getAttribute('style');
    if (style) {
      style.split(';').forEach((decl) => {
        const [k, v] = decl.split(':');
        if (k && v && COLOUR_PROPS.includes(k.trim().toLowerCase())) add(v);
      });
    }
  });

  // Colours set in <style> blocks.
  doc.querySelectorAll('style').forEach((s) => {
    const css = s.textContent ?? '';
    const re = /(fill|stroke|stop-color)\s*:\s*([^;}]+)/gi;
    let m: RegExpExecArray | null;
    while ((m = re.exec(css))) add(m[2]);
  });

  const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([hex]) => hex);
  const kept: string[] = [];
  for (const hex of ranked) {
    if (kept.every((k) => distance(k, hex) > 60)) kept.push(hex);
    if (kept.length === max) break;
  }
  return kept;
}

export function rgbLabel(hex: string): string {
  return hexToRgb(hex).join(' ');
}

export function hslLabel(hex: string): string {
  const [r, g, b] = hexToRgb(hex).map((n) => n / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  let h = 0;
  const sat = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
  }
  h = Math.round(h * 60);
  if (h < 0) h += 360;
  return `${h} ${Math.round(sat * 100)}% ${Math.round(l * 100)}%`;
}

/** A rough CMYK, labelled as a guide only on the pages. */
export function cmykLabel(hex: string): string {
  const [r, g, b] = hexToRgb(hex).map((n) => n / 255);
  const k = 1 - Math.max(r, g, b);
  if (k >= 1) return '0 0 0 100';
  const c = (1 - r - k) / (1 - k);
  const m = (1 - g - k) / (1 - k);
  const y = (1 - b - k) / (1 - k);
  return [c, m, y, k].map((n) => Math.round(n * 100)).join(' ');
}
