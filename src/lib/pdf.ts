/*
 * The brand book PDF, made in the browser.
 * Each page is drawn at its fixed size (the same layout as the screen), captured at
 * print quality, and placed on an A4 landscape page. The fonts are the bundled ones,
 * so the file matches the screen.
 */
import { getFontEmbedCSS, toJpeg } from 'html-to-image';
import { jsPDF } from 'jspdf';
import type { Pairing } from '../templates/types';

/** About 300 dots to the inch on A4: 1123 page pixels across 297 mm. */
const PIXEL_RATIO = 3.125;
const QUALITY = 0.92;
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

export function pdfFileName(clientName: string): string {
  const slug = clientName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'client';
  return `${slug}-brand-book.pdf`;
}

/** Captures each page element and saves them as one PDF. */
export async function savePagesAsPdf({ pages, width, height, pairing, title, fileName, background }: {
  pages: HTMLElement[]; width: number; height: number; pairing: Pairing;
  title: string; fileName: string; background: string;
}): Promise<void> {
  if (pages.length === 0) throw new Error('No pages to save.');
  await fontsReady(pairing);
  // Two frames, so the offscreen pages have laid out with their fonts.
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

  const fontEmbedCSS = await getFontEmbedCSS(pages[0]);
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4', compress: true });
  pdf.setProperties({ title, creator: 'Brand Book' });

  for (let i = 0; i < pages.length; i++) {
    const image = await toJpeg(pages[i], {
      width, height, pixelRatio: PIXEL_RATIO, quality: QUALITY,
      backgroundColor: background, fontEmbedCSS, cacheBust: false,
    });
    if (i > 0) pdf.addPage('a4', 'landscape');
    pdf.addImage(image, 'JPEG', 0, 0, A4.width, A4.height, undefined, 'FAST');
  }
  pdf.save(fileName);
}
