export const NOT_SVG = 'We need the logo as an SVG file.';

export type ReadLogo =
  | { ok: true; svg: string; width: number; height: number; tone: 'light' | 'dark' }
  | { ok: false; message: string };

/** Reads a dropped file. Only a real SVG gets through. */
export async function readLogoFile(file: File): Promise<ReadLogo> {
  const looksSvg = file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg');
  if (!looksSvg) return { ok: false, message: NOT_SVG };
  if (file.size > 2 * 1024 * 1024) return { ok: false, message: 'That SVG is over 2 MB. Try a simpler export.' };

  const text = await file.text();
  const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
  const root = doc.documentElement;
  if (doc.querySelector('parsererror') || root.tagName.toLowerCase() !== 'svg') {
    return { ok: false, message: NOT_SVG };
  }

  // Embedded pictures inside the SVG are a PNG or JPG logo in disguise.
  if (root.querySelector('image')) {
    return { ok: false, message: 'This SVG holds a picture, not shapes. We need the logo as shapes (an SVG made in a design app).' };
  }

  // Strip anything that could run code. The logo is only ever shown as an
  // image, which never runs scripts, but the stored copy stays clean too.
  root.querySelectorAll('script, foreignObject').forEach((n) => n.remove());
  root.querySelectorAll('*').forEach((el) => {
    for (const attr of [...el.attributes]) {
      if (attr.name.toLowerCase().startsWith('on')) el.removeAttribute(attr.name);
    }
  });

  const size = svgSize(root);
  if (!root.getAttribute('viewBox')) root.setAttribute('viewBox', `0 0 ${size.width} ${size.height}`);
  // Logos exported from a frame often carry empty space around them: trim to the shapes.
  const box = contentBox(root);
  if (box) root.setAttribute('viewBox', `${box.x} ${box.y} ${box.width} ${box.height}`);
  const width = box?.width ?? size.width;
  const height = box?.height ?? size.height;
  // Size it by its viewBox so it scales cleanly anywhere.
  root.removeAttribute('width');
  root.removeAttribute('height');
  if (!root.getAttribute('xmlns')) root.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

  const svg = new XMLSerializer().serializeToString(root);
  return { ok: true, svg, width, height, tone: await logoTone(svg) };
}

/** The box around the logo's shapes, measured by drawing it off screen. */
function contentBox(root: Element): { x: number; y: number; width: number; height: number } | null {
  const holder = document.createElement('div');
  holder.style.cssText = 'position:fixed;left:-10000px;top:0;width:1000px;height:1000px;visibility:hidden;pointer-events:none';
  const clone = document.importNode(root, true) as SVGSVGElement;
  clone.setAttribute('width', '1000');
  clone.setAttribute('height', '1000');
  holder.appendChild(clone);
  document.body.appendChild(holder);
  try {
    const b = clone.getBBox();
    if (!(b.width > 0 && b.height > 0)) return null;
    const pad = Math.max(b.width, b.height) * 0.01;
    const r = (n: number) => Math.round(n * 100) / 100;
    return { x: r(b.x - pad), y: r(b.y - pad), width: r(b.width + pad * 2), height: r(b.height + pad * 2) };
  } catch {
    return null;
  } finally {
    holder.remove();
  }
}

function svgSize(root: Element): { width: number; height: number } {
  const vb = root.getAttribute('viewBox')?.trim().split(/[\s,]+/).map(Number);
  if (vb && vb.length === 4 && vb[2] > 0 && vb[3] > 0) return { width: vb[2], height: vb[3] };
  const w = parseFloat(root.getAttribute('width') ?? '');
  const h = parseFloat(root.getAttribute('height') ?? '');
  return { width: w > 0 ? w : 100, height: h > 0 ? h : 100 };
}

/**
 * "light" when much of the logo is near-white, so it would vanish on a light
 * background and needs a dark one. Measured by drawing it small.
 */
export async function logoTone(svg: string): Promise<'light' | 'dark'> {
  try {
    const img = new Image();
    img.src = svgDataUrl(svg);
    await img.decode();
    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return 'dark';
    ctx.drawImage(img, 0, 0, size, size);
    const data = ctx.getImageData(0, 0, size, size).data;
    let solid = 0;
    let pale = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 128) continue;
      solid++;
      const lum = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
      if (lum > 0.85) pale++;
    }
    return solid > 0 && pale / solid > 0.25 ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function svgDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * The logo as markup to put in the page, for animating its shapes. Cleaned
 * again on the way in: no scripts, no outside links, no event handlers.
 */
export function inlineSvg(svg: string): string {
  const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
  const root = doc.documentElement;
  if (doc.querySelector('parsererror') || root.tagName.toLowerCase() !== 'svg') return '';
  root.querySelectorAll('script, foreignObject, iframe, a, image, use[href^="http"]').forEach((n) => n.remove());
  root.querySelectorAll('*').forEach((el) => {
    for (const attr of [...el.attributes]) {
      const name = attr.name.toLowerCase();
      const value = attr.value.trim().toLowerCase();
      if (name.startsWith('on')) el.removeAttribute(attr.name);
      else if ((name === 'href' || name === 'xlink:href') && !value.startsWith('#')) el.removeAttribute(attr.name);
      else if (value.includes('javascript:')) el.removeAttribute(attr.name);
    }
  });
  for (const attr of [...root.attributes]) if (attr.name.toLowerCase().startsWith('on')) root.removeAttribute(attr.name);
  root.removeAttribute('width');
  root.removeAttribute('height');
  root.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  root.setAttribute('aria-hidden', 'true');
  return new XMLSerializer().serializeToString(root);
}
