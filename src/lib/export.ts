/*
 * The brand book downloads, made in the browser: a PDF, or a .zip with a PNG of
 * every page. Each page is drawn at its fixed size (the same layout as the
 * screen) and captured; the fonts are the bundled ones, so the files match the
 * screen. This code loads only when someone downloads.
 */
import { zipSync } from 'fflate';
import { getFontEmbedCSS, toCanvas } from 'html-to-image';
import { jsPDF } from 'jspdf';
import type { Pairing } from '../templates/types';

export type DownloadFormat = 'pdf' | 'png';

/** About 300 dots to the inch on A4: 1123 page pixels across 297 mm. */
const PRINT_RATIO = 3.125;
/** Twice the page size: sharp on any screen, and a zip that stays a sensible size. */
const SCREEN_RATIO = 2;
const JPEG_QUALITY = 0.92;
const A4 = { width: 297, height: 210 };

/** Waits until the pairing's fonts are loaded, so no page is captured in a fallback font. */
async function fontsReady(pairing: Pairing) {
  const family = (f: string) => f.split(',')[0].trim();
  await Promise.all([
    document.fonts.load(`${pairing.heading.weight} 32px ${family(pairing.heading.family)}`),
    document.fonts.load(`${pairing.body.weight} 16px ${family(pairing.body.family)}`),
    document.fonts.load(`${pairing.body.strongWeight} 16px ${family(pairing.body.family)}`),
  ]);
  await document.fonts.ready;
}

export function slug(clientName: string): string {
  return clientName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'client';
}

export function downloadName(clientName: string, format: DownloadFormat): string {
  return format === 'pdf' ? `${slug(clientName)}-brand-book.pdf` : `${slug(clientName)}-brand-book-png.zip`;
}

function saveBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

const canvasBlob = (canvas: HTMLCanvasElement, type: string, quality?: number) =>
  new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('The page could not be drawn.'))), type, quality));

/** Captures each page element and saves them as one PDF, or a zip of PNGs named by page. */
export async function savePages({ format, pages, titles, width, height, pairing, title, clientName, background }: {
  format: DownloadFormat;
  pages: HTMLElement[];
  /** Each page's title, for the PNG file names. */
  titles: string[];
  width: number; height: number; pairing: Pairing;
  title: string; clientName: string; background: string;
}): Promise<void> {
  if (pages.length === 0) throw new Error('No pages to save.');
  await fontsReady(pairing);
  // Two frames, so the offscreen pages have laid out with their fonts.
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const fontEmbedCSS = await getFontEmbedCSS(pages[0]);
  const capture = (page: HTMLElement, pixelRatio: number) =>
    toCanvas(page, { width, height, pixelRatio, backgroundColor: background, fontEmbedCSS, cacheBust: false });

  if (format === 'pdf') {
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4', compress: true });
    pdf.setProperties({ title, creator: 'Brand Book' });
    for (let i = 0; i < pages.length; i++) {
      const canvas = await capture(pages[i], PRINT_RATIO);
      if (i > 0) pdf.addPage('a4', 'landscape');
      pdf.addImage(canvas.toDataURL('image/jpeg', JPEG_QUALITY), 'JPEG', 0, 0, A4.width, A4.height, undefined, 'FAST');
    }
    pdf.save(downloadName(clientName, 'pdf'));
    return;
  }

  const files: Record<string, Uint8Array> = {};
  const base = slug(clientName);
  for (let i = 0; i < pages.length; i++) {
    const canvas = await capture(pages[i], SCREEN_RATIO);
    const png = await canvasBlob(canvas, 'image/png');
    const name = `${String(i + 1).padStart(2, '0')}-${slug(titles[i] ?? 'page')}.png`;
    files[`${base}-brand-book/${name}`] = new Uint8Array(await png.arrayBuffer());
  }
  // PNGs are already compressed, so the zip only stores them.
  const zip = zipSync(files, { level: 0 });
  saveBlob(new Blob([zip as BlobPart], { type: 'application/zip' }), downloadName(clientName, 'png'));
}
