/**
 * The brand book as one web page file: the book as it reads on screen, with
 * its styles and fonts inside it, so a designer can send it to a client or
 * put it on any host and it opens in a browser with nothing else. The files
 * in the Assets section download straight from the page. It is view only:
 * nothing in it can be changed, and it needs no account.
 *
 * Loaded only when someone asks for it, like the PDF code.
 */
import { getFontEmbedCSS } from 'html-to-image';

export interface SiteFile {
  /** The Assets row's download label, as on the page: "Download Logo (SVG)". */
  label: string;
  fileName: string;
  type: string;
  text: string;
}

/** Every style rule the page uses, except fonts, which come embedded instead. */
function pageCss(): string {
  const out: string[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try { rules = sheet.cssRules; } catch { continue; }
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSFontFaceRule) continue;
      out.push(rule.cssText);
    }
  }
  return out.join('\n');
}

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function saveSite({ book, title, fileName, files, background }: {
  book: HTMLElement; title: string; fileName: string; files: SiteFile[]; background: string;
}) {
  const fonts = await getFontEmbedCSS(book);
  const clone = book.cloneNode(true) as HTMLElement;

  // Nothing that only works inside the app.
  clone.querySelectorAll('[contenteditable]').forEach((el) => { el.removeAttribute('contenteditable'); el.removeAttribute('role'); el.removeAttribute('aria-label'); el.classList.remove('wb-edit'); });
  clone.querySelectorAll('.wb-replay, .wb-presets, .wb-screen-only, .mv').forEach((el) => el.remove());

  // The Assets rows become real downloads; a row with no file here is taken out.
  clone.querySelectorAll<HTMLButtonElement>('button[aria-label^="Download "]').forEach((btn) => {
    const file = files.find((f) => f.label === btn.getAttribute('aria-label'));
    const row = btn.closest('li, [role="listitem"]') ?? btn.parentElement;
    if (!file) { (row ?? btn).remove(); return; }
    const a = document.createElement('a');
    a.className = btn.className;
    a.setAttribute('style', btn.getAttribute('style') ?? '');
    a.innerHTML = btn.innerHTML;
    a.setAttribute('aria-label', file.label);
    a.href = `data:${file.type};charset=utf-8,${encodeURIComponent(file.text)}`;
    a.download = file.fileName;
    a.style.textDecoration = 'none';
    btn.replaceWith(a);
  });

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
${fonts}
${pageCss()}
html, body { margin: 0; background: ${background}; }
.wb-section { scroll-margin-top: 0; }
</style>
</head>
<body>
${clone.outerHTML}
<script>
// Colour codes and curves copy on click, as in the app. The value is the end of each button's label.
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('.wb-copy');
  if (!b) return;
  var v = (b.getAttribute('aria-label') || '').replace(/^Copy [^,]*, /, '');
  if (navigator.clipboard) navigator.clipboard.writeText(v);
  b.style.opacity = '0.5';
  setTimeout(function () { b.style.opacity = ''; }, 600);
});
</script>
</body>
</html>
`;
  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return html.length;
}
