import { ArrowDown, ArrowLeft, ArrowUp, Check, ChevronDown, Download, FileDown, Eye, EyeOff, Heart, Mail, Star, Link2, Loader2, Monitor, Plus, Smartphone, Tablet, RotateCcw, Shuffle, SlidersHorizontal, Trash2, X } from 'lucide-react';
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { BookPage, LogoMark } from '../components/book';
import { printPages, saveText, useCurrentSection, WebBook, WebSectionPage } from '../components/web';
import { SectionControls } from '../components/section-controls';
import { itemsInBook, readMedia, saveMedia, saveZip, type MediaItem } from '../lib/media';
import { addSection, bookOf, moveSection, removeSection, resolveSection, setSectionText, shuffleLayouts, updateSection, visibleSections, type BookSection, type ResolvedSection, type SectionType } from '../lib/sections';
import { brandJson, brandLlmsTxt, coloursCss, slug, designTokens, tailwindTheme } from '../lib/brand-files';
import { PageEditor, SectionGallery } from '../components/page-editor';
import { logoKit } from '../lib/logo-kit';
import { emailWords, newsletterHeader, signatureFiles, slideDeck, slideWords } from '../lib/office-files';
import { aseSwatches, logoPng, recolourSvg, saveFile, sizeLabel } from '../lib/asset-files';
import { isHex, normaliseHex, textOn } from '../lib/colour';
import { colourName, MAX_COLOURS, newId, type Client } from '../lib/client';
import { SharePanel, type LiveStatus } from '../components/share-panel';
import { pushLive, shareable } from '../lib/share';
import { DraftWords } from '../components/draft-words';
import { applyDraft, confirmDraft, DRAFTED } from '../lib/draft-apply';
import { ensureClientFonts, FONT_CATEGORIES, FONT_FILE_TYPES, GOOGLE_FONTS, loadGoogleFont, previewFamily, readFontFile, resolvePairing, useClientFonts, type CustomFont, type FontCategory, type FontSlot } from '../lib/custom-fonts';
import { getTemplate, templates } from '../templates';
import type { Pairing, Template, WebAsset } from '../templates/types';

const two = (n: number) => String(n).padStart(2, '0');

/**
 * The brand book screen works like a website: the book is the page and
 * scrolls with the window, with a light contents column beside it. The
 * designer's tools are one small floating bar; Customise opens the template,
 * colour and font controls in a drawer over the page.
 */
export function BrandBookScreen({ client, onChange, onNewClient, viewOnly = false }: {
  client: Client;
  onChange: (c: Client) => void;
  onNewClient: () => void;
  /** Opened from a share link: reading and downloads only. */
  viewOnly?: boolean;
}) {
  const template = getTemplate(client.templateId);
  const basePairing = template.pairings.find((p) => p.id === client.pairingId) ?? template.pairings[0];
  const pairing = resolvePairing(basePairing, client.fonts);
  useClientFonts(client);
  const pages = printPages(template, client);
  // The PDF's parts, each with its first page, for the contents in print.
  const contents = pages.reduce<{ name: string; first: number }[]>((acc, p, i) => {
    if (p.section && !acc.some((k) => k.name === p.section)) acc.push({ name: p.section, first: i + 1 });
    return acc;
  }, []);
  const visible = visibleSections(client, template.web.book);
  const sections = visible.map((s) => ({ id: s.key, title: s.title }));
  const [open, setOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  // "Preview as client": the book exactly as a share link shows it, without leaving the editor.
  const [previewing, setPreviewing] = useState(false);
  // A live link follows the designer's edits: each change is sent a moment after it is made.
  const [liveStatus, setLiveStatus] = useState<LiveStatus>('idle');
  const liveBody = client.live && !viewOnly ? JSON.stringify(shareable(client).client) : null;
  useEffect(() => {
    if (!liveBody || !client.live) return;
    setLiveStatus('saving');
    const t = setTimeout(async () => {
      const r = await pushLive(client);
      if (r.ok) return setLiveStatus('saved');
      setLiveStatus(r.reason);
      // Taken down somewhere else: forget it, so a new one can be made.
      if (r.reason === 'gone') { const { live: _l, ...rest } = client; onChange(rest); }
    }, 1500);
    return () => clearTimeout(t);
    // Only a change to what the client sees is sent.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveBody, client.live?.id]);
  const reading = viewOnly || previewing;
  const [indexOpen, setIndexOpen] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);
  const progress = useScrollProgress(pageRef);
  const shrink = useShrink();
  const [tab, setTab] = useState<'sections' | 'style'>('style');
  // While customising: how wide to show the book, to check it on smaller screens.
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'phone'>('desktop');
  // Where the section library is open on the page: after this section's key.
  const [inserting, setInserting] = useState<string | null>(null);
  // The page open in Customise: its layouts to pick from and its own controls.
  const [selected, setSelected] = useState<string | null>(null);
  const defaults = template.web.book;
  const book = bookOf(client, defaults);
  const download = usePdfDownload(template, client, pairing);
  const { current, jump } = useCurrentSection(sections.map((s) => s.id));
  const customiseRef = useRef<HTMLButtonElement>(null);


  // Escape closes the drawer and hands focus back to the button that opened it.
  useEffect(() => {
    if (!indexOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setIndexOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [indexOpen]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); customiseRef.current?.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const add = (type: SectionType, at?: number) => {
    const r = addSection(client, defaults, type, at);
    onChange(r.client);
    setInserting(null);
    setSelected(r.key);
    setTab('sections');
    // Let the new section draw, then bring it into view.
    requestAnimationFrame(() => requestAnimationFrame(() => jump(r.key)));
  };
  /** Opens a page in Customise: its layouts and controls. */
  const openPage = (key: string) => { setSelected(key); setTab('sections'); setOpen(true); };
  const picked = selected ? book.find((b) => b.key === selected) : undefined;
  const pickedSection = picked ? resolveSection(picked) : undefined;
  const pickedIndex = picked ? book.indexOf(picked) : -1;

  const name = slug(client.name, 'client');
  const [siteBusy, setSiteBusy] = useState(false);
  /** The guide as one web page file. Customise closes first, so the file holds the book as a client reads it. */
  async function saveSiteFile() {
    if (siteBusy) return;
    setSiteBusy(true);
    try {
      if (open) {
        setOpen(false);
        await new Promise((r) => setTimeout(r, 450));
      }
      await ensureClientFonts(client);
      const book = document.querySelector<HTMLElement>('.site-main .wb');
      if (!book) throw new Error('No book on the page');
      const { saveSite } = await import('../lib/site-export');
      await saveSite({
        book, background: client.light,
        title: `${client.name} brand guidelines`,
        fileName: `${name}-brand-site.html`,
        files: [
          { label: 'Download Logo (SVG)', fileName: `${name}-logo.svg`, type: 'image/svg+xml', text: client.logo.svg },
          { label: 'Download Colours for the web (CSS)', fileName: `${name}-colours.css`, type: 'text/css', text: coloursCss(client) },
          { label: 'Download Brand data (JSON)', fileName: `${name}-brand.json`, type: 'application/json', text: brandJson(client, pairing, template) },
          { label: 'Download Brand summary for AI (TXT)', fileName: `${name}-llms.txt`, type: 'text/plain', text: brandLlmsTxt(client, pairing, template) },
        ],
      });
    } catch (err) {
      console.error(err);
    } finally {
      setSiteBusy(false);
    }
  }
  const pieces = itemsInBook(book.map((b) => resolveSection(b)));
  const pieceInfo = usePieceInfo(pieces.map((p) => p.item));
  const oneColour = (hex: string) => recolourSvg(client.logo.svg, hex);
  const fontAsset = (slot: FontSlot): WebAsset => {
    const own = client.fonts?.[slot];
    const name = slot === 'heading' ? pairing.heading.name : pairing.body.name;
    const role = slot === 'heading' ? 'Headings' : 'Body text';
    if (own?.source === 'upload' && own.data) {
      const data = own.data;
      return { id: `font-${slot}`, group: 'type', name, detail: `${role}. Your own file (${own.fileName ?? 'font'}), kept with this brand`, format: 'FONT',
        run: () => { const a = document.createElement('a'); a.href = data; a.download = own.fileName ?? `${slug(name)}.woff2`; document.body.appendChild(a); a.click(); a.remove(); } };
    }
    const href = `https://fonts.google.com/specimen/${encodeURIComponent(name).replace(/%20/g, '+')}`;
    return { id: `font-${slot}`, group: 'type', name, detail: `${role}. Free from Google Fonts, for print, web and apps`, format: 'FONT', href,
      run: () => { window.open(href, '_blank', 'noopener,noreferrer'); } };
  };
  const mailWords = emailWords(client, book.find((b) => b.type === 'email')?.text);
  const deckWords = slideWords(client, book.find((b) => b.type === 'slides')?.text);
  const [kitStep, setKitStep] = useState<string | null>(null);
  /** The everyday templates, for Download everything; any that fails is left out. */
  const officeFiles = async () => {
    const out: { name: string; text?: string; data?: Uint8Array }[] = [];
    try { const f = await signatureFiles(client, pairing, mailWords, name); out.push({ name: `templates/email/${name}-signature.html`, text: f.html }, { name: `templates/email/${name}-signature-logo.png`, data: f.logo }); } catch (e) { console.error(e); }
    try { out.push({ name: `templates/email/${name}-newsletter-header.png`, data: await newsletterHeader(client, pairing, mailWords) }); } catch (e) { console.error(e); }
    try { out.push({ name: `templates/${name}-slides.pptx`, data: await slideDeck(client, pairing, deckWords) }); } catch (e) { console.error(e); }
    return out;
  };
  const makeKit = async () => {
    if (kitStep) return;
    setKitStep('the files');
    try {
      const files = await logoKit(client, (d, t) => setKitStep(`file ${d} of ${t}`));
      await saveZip(`${name}-logo-kit.zip`, files, []);
    } catch (e) { console.error(e); }
    setKitStep(null);
  };
  const logoText = [
    { name: `logo/${name}-logo.svg`, text: client.logo.svg },
    { name: `logo/${name}-logo-dark.svg`, text: oneColour(client.dark) },
    { name: `logo/${name}-logo-light.svg`, text: oneColour(client.light) },
  ];
  const assets: WebAsset[] = [
    { id: 'logo', group: 'logo', name: 'Full colour', detail: `As supplied (${client.logo.fileName})`, format: 'SVG', run: () => saveText(`${name}-logo.svg`, client.logo.svg, 'image/svg+xml') },
    { id: 'logo-dark', group: 'logo', name: 'One colour, dark', detail: `In ${client.dark.toUpperCase()}, for light backgrounds`, format: 'SVG', run: () => saveText(`${name}-logo-dark.svg`, oneColour(client.dark), 'image/svg+xml') },
    { id: 'logo-light', group: 'logo', name: 'One colour, light', detail: `In ${client.light.toUpperCase()}, for dark backgrounds and photos`, format: 'SVG', run: () => saveText(`${name}-logo-light.svg`, oneColour(client.light), 'image/svg+xml') },
    { id: 'logo-kit', group: 'logo', name: 'Logo kit', detail: kitStep ? `Making ${kitStep}` : 'Every colour as SVG, PNG and JPG at three sizes, on each brand colour, plus favicons, app icons and social pictures, in folders', format: 'ZIP', busy: !!kitStep,
      run: () => { void makeKit(); } },
    { id: 'logo-png', group: 'logo', name: 'Full colour picture', detail: '2000 pixels wide, clear background, for slides and documents', format: 'PNG',
      run: () => { void logoPng(client.logo.svg).then((png) => saveFile(`${name}-logo.png`, png, 'image/png')).catch((e) => console.error(e)); } },
    fontAsset('heading'),
    fontAsset('body'),
    { id: 'css', group: 'colour', name: 'Colours for the web', detail: 'Every colour as a CSS variable, ready to paste', format: 'CSS', run: () => saveText(`${name}-colours.css`, coloursCss(client), 'text/css') },
    { id: 'ase', group: 'colour', name: 'Swatches for Adobe', detail: 'Open in Illustrator, Photoshop or InDesign (Swatches, Open Swatch Library)', format: 'ASE', run: () => saveFile(`${name}-colours.ase`, aseSwatches(client), 'application/octet-stream') },
    { id: 'tokens', group: 'colour', name: 'Design tokens', detail: 'Colours, fonts and type sizes in the W3C format, for Figma (Variables, Import), Tokens Studio and code', format: 'JSON', run: () => saveText(`${name}-tokens.json`, designTokens(client, pairing, template), 'application/json') },
    { id: 'tailwind', group: 'colour', name: 'Tailwind theme', detail: 'The same tokens as a Tailwind CSS 4 @theme block, ready to paste', format: 'CSS', run: () => saveText(`${name}-tailwind.css`, tailwindTheme(client, pairing, template), 'text/css') },
    { id: 'json', group: 'colour', name: 'Brand data', detail: 'Colours with their roles, fonts and sizes, logo rules, motion and voice, for other tools', format: 'JSON', run: () => saveText(`${name}-brand.json`, brandJson(client, pairing, template), 'application/json') },
    ...pieces.map(({ item, where }) => ({
      id: `m-${item.id}`, group: 'imagery' as const, name: item.title || 'Picture', detail: `From ${where}${item.link ? ', with a link to the original' : ''}`,
      meta: pieceInfo[item.id], format: item.kind === 'video' ? 'FILM' : 'IMG', run: () => { void saveMedia(item); },
    })),
    { id: 'signature', group: 'templates', name: 'Email signature', detail: 'For Gmail, Outlook and Apple Mail: the signature, its logo, and how to put it in', format: 'ZIP',
      run: () => { void (async () => { const f = await signatureFiles(client, pairing, mailWords, name); await saveZip(`${name}-email-signature.zip`, [{ name: `${name}-signature.html`, text: f.html }, { name: `${name}-signature-logo.png`, data: f.logo }], []); })().catch((e) => console.error(e)); } },
    { id: 'newsletter', group: 'templates', name: 'Newsletter header', detail: '600 × 200, at twice the size for sharp screens', format: 'PNG',
      run: () => { void newsletterHeader(client, pairing, mailWords).then((png) => saveFile(`${name}-newsletter-header.png`, png, 'image/png')).catch((e) => console.error(e)); } },
    { id: 'slides', group: 'templates', name: 'Slides', detail: 'Title, section, content and closing slides, for PowerPoint, Keynote and Google Slides', format: 'PPTX',
      run: () => { void slideDeck(client, pairing, deckWords).then((f) => saveFile(`${name}-slides.pptx`, f, 'application/vnd.openxmlformats-officedocument.presentationml.presentation')).catch((e) => console.error(e)); } },
    { id: 'pdf', group: 'guide', name: 'Brand book', detail: "The whole guide on A4 pages, for print and sending on", format: 'PDF', run: download.start, busy: download.busy },
    { id: 'site', group: 'guide', name: 'Brand site', detail: 'This guide as one web page file, to send to a client or put online. View only, with these files inside', format: 'HTML', run: saveSiteFile, busy: siteBusy },
    { id: 'llms', group: 'guide', name: 'Brand summary for AI', detail: 'The same brand in plain words, for an AI to follow (llms.txt)', format: 'TXT', run: () => saveText(`${name}-llms.txt`, brandLlmsTxt(client, pairing, template), 'text/plain') },
    { id: 'zip', name: 'Download everything', detail: `Logo files, colours, brand data and summary${pieces.length ? `, and ${pieces.length} picture${pieces.length === 1 ? '' : 's'}` : ''}, in one ZIP`, format: 'ZIP',
      run: () => { void (async () => {
        const kit = await logoKit(client).catch((e) => { console.error(e); return undefined; });
        const png = kit ? undefined : await logoPng(client.logo.svg).catch(() => undefined);
        await saveZip(`${name}-brand-files.zip`, [
          ...(kit ? kit.map((f) => ({ ...f, name: `logo/${f.name}` })) : [...logoText, ...(png ? [{ name: `logo/${name}-logo.png`, data: png }] : [])]),
          ...(await officeFiles()),
          { name: `tokens/${name}-tokens.json`, text: designTokens(client, pairing, template) }, { name: `tokens/${name}-tailwind.css`, text: tailwindTheme(client, pairing, template) },
          { name: `colours/${name}-colours.css`, text: coloursCss(client) }, { name: `colours/${name}-colours.ase`, data: aseSwatches(client) },
          { name: `${name}-brand.json`, text: brandJson(client, pairing, template) }, { name: `${name}-llms.txt`, text: brandLlmsTxt(client, pairing, template) },
          { name: 'fonts.txt', text: `${client.name} fonts\n\nHeadings: ${pairing.heading.name}\nBody text: ${pairing.body.name}\n\nGoogle Fonts families are free at https://fonts.google.com\n` },
        ], pieces.map((p) => p.item));
      })(); } },
  ];


  return (
    <div className={`site${open ? ' is-customising' : ''}${open && device === 'desktop' ? ' is-shrunk' : ''}`} style={{ '--s': shrink } as CSSProperties}>

      {/* The whole site, top bar and book. While customising it shrinks into a card beside the panel, so every part stays in view. */}
      <div className="site-page" ref={pageRef}>
        <header className="site-top">
{!reading && (
          <button className="site-top-back" onClick={onNewClient} aria-label="All clients" title="All clients">
            <ArrowLeft size={18} strokeWidth={1.75} aria-hidden />
          </button>
          )}
          <span className="site-top-client">{client.name}</span>
          <span className="site-top-sep" aria-hidden>/</span>
          <button className={`site-top-where${indexOpen ? ' is-on' : ''}`} aria-expanded={indexOpen} aria-controls="book-index" onClick={() => setIndexOpen((o) => !o)}>
            <span className="site-top-num">{two(Math.max(1, sections.findIndex((s) => s.id === current) + 1))}</span>
            <span className="site-top-title">{sections.find((s) => s.id === current)?.title ?? sections[0]?.title}</span>
            <ChevronDown size={16} strokeWidth={1.75} aria-hidden className="site-top-chev" />
          </button>
          <div className="site-top-tools" role="toolbar" aria-label="Brand book tools">
            {!reading && (
              <>
                <button className="site-bar-btn" aria-label="Preview as client" title="Preview as client" onClick={() => { setOpen(false); setShareOpen(false); setIndexOpen(false); setPreviewing(true); }}>
                  <Eye size={16} strokeWidth={1.75} aria-hidden /><span>Preview</span>
                </button>
                <button ref={customiseRef} className={`site-bar-btn${open ? ' is-on' : ''}`} aria-expanded={open} aria-controls="customise" aria-label="Customise" onClick={() => { setIndexOpen(false); setShareOpen(false); if (!open) { setSelected((k) => k ?? current ?? sections[0]?.id ?? null); setTab('sections'); } setOpen((o) => !o); }}>
                  <SlidersHorizontal size={16} strokeWidth={1.75} aria-hidden /><span>Customise</span>
                </button>
                <button className={`site-bar-btn${shareOpen ? ' is-on' : ''}`} aria-expanded={shareOpen} aria-controls="share" aria-label="Share" onClick={() => { setIndexOpen(false); setShareOpen((o) => !o); }}>
                  <Link2 size={16} strokeWidth={1.75} aria-hidden /><span>Share</span>
                </button>
              </>
            )}
            <button className="site-bar-btn is-primary" onClick={download.start} disabled={download.busy} aria-live="polite" aria-label={download.busy ? 'Getting your files ready' : 'Download PDF'}>
              {download.busy ? <Loader2 size={16} strokeWidth={1.75} className="spin" aria-hidden /> : <Download size={16} strokeWidth={1.75} aria-hidden />}
              <span>{download.busy ? 'Getting your files ready…' : 'Download PDF'}</span>
            </button>
          </div>
          <span className="site-top-progress" aria-hidden style={{ transform: `scaleX(${progress})` }} />
        </header>

      <main className="site-main" data-device={open ? device : 'desktop'}
        onClick={open ? (e) => {
          // Clicking anywhere on a page opens it in Customise, unless the click was on a control.
          const t = e.target as HTMLElement;
          if (t.closest('.st, .wb-insert, .wb-insert-panel, button, a, input, select, textarea, [contenteditable="true"]')) return;
          const key = t.closest<HTMLElement>('[data-section]')?.dataset.section;
          if (key) { setSelected(key); setTab('sections'); }
        } : undefined}>
        <WebBook template={template} client={client} pairing={pairing} onJump={jump} assets={assets} selected={open ? selected : null}
          edit={open ? (key, field, value) => onChange(setSectionText(client, defaults, key, field, value)) : undefined}
          tools={open ? (section, i, count) => section.key === selected ? (
            <SectionTools section={section} number={i + 1} first={i === 0} last={i === count - 1}
              onMove={(by) => { onChange(moveSection(client, defaults, section.key, by)); requestAnimationFrame(() => jump(section.key)); }}
              onHide={() => { onChange(updateSection(client, defaults, section.key, { hidden: true })); setSelected(null); }}
              onClose={() => setSelected(null)} />
          ) : null : undefined}
          insert={open ? (after) => (
            inserting === after.key ? (
              <div className="wb-insert-panel">
                <SectionGallery template={template} client={client} pairing={pairing} defaults={defaults} onPick={(type) => add(type, book.findIndex((s) => s.key === after.key) + 1)} onClose={() => setInserting(null)} />
              </div>
            ) : (
              <div className="wb-insert">
                <button className="wb-insert-btn" onClick={() => setInserting(after.key)}>
                  <Plus size={14} strokeWidth={2} aria-hidden />Add a section here
                </button>
              </div>
            )
          ) : undefined} />
      </main>
      </div>

      {/* The top bar: the client, where you are in the book, and the tools. The section name opens the index. */}

      {previewing && (
        <div className="site-preview-bar" role="status">
          <Eye size={16} strokeWidth={1.75} aria-hidden />
          <span className="site-preview-long">This is how your client sees it</span>
          <span className="site-preview-short">Client view</span>
          <button className="btn btn-primary" onClick={() => setPreviewing(false)}>Back to editing</button>
        </div>
      )}
      {shareOpen && !reading && <SharePanel client={client} onClose={() => setShareOpen(false)} onChange={onChange} liveStatus={liveStatus} />}

      {/* The index: every section, large, with a small preview of each. */}
      {indexOpen && (
        <div id="book-index" className="site-index" role="dialog" aria-modal="true" aria-label="Index">
          <div className="site-index-head">
            <div>
              <span className="t-label t-muted">Index</span>
              <h2 className="site-index-name">{client.name}</h2>
            </div>
            <button className="btn-icon" aria-label="Close index" onClick={() => setIndexOpen(false)} autoFocus>
              <X size={20} strokeWidth={1.75} aria-hidden />
            </button>
          </div>
          <ol className="site-index-grid">
            {visible.map((s, i) => (
              <li key={s.key}>
                <button className={`site-index-card${current === s.key ? ' is-current' : ''}`} onClick={() => { setIndexOpen(false); jump(s.key); }}>
                  <IndexPreview type={s.type} client={client} pairing={pairing} />
                  <span className="site-index-label">
                    <span className="site-top-num">{two(i + 1)}</span>
                    <span className="site-index-title">{s.title}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <span className="bb-saved t-small t-muted"><Check size={16} strokeWidth={1.75} color="var(--success)" aria-hidden />Saved in this browser</span>
        </div>
      )}

      {download.failed && <p className="t-small site-error" role="alert">The download didn't finish. Try again.</p>}

      {/* Customise: the controls, in a drawer over the page so every change shows as it happens. */}
      <aside id="customise" className="site-drawer" aria-label="Customise" inert={!open}>
        <div className="dw-top">
          <span className="dw-kicker">Customise<span className="dw-kicker-name">{client.name}</span></span>
          <div className="dw-top-right">
            <div className="dw-device-seg" role="radiogroup" aria-label="Preview size">
              {([['desktop', Monitor, 'Desktop'], ['tablet', Tablet, 'Tablet'], ['phone', Smartphone, 'Phone']] as const).map(([id, Icon, label]) => (
                <button key={id} role="radio" aria-checked={device === id} aria-label={`Preview on ${label.toLowerCase()}`} title={label}
                  className={`dw-device-btn${device === id ? ' is-on' : ''}`} onClick={() => setDevice(id)}>
                  <Icon size={15} strokeWidth={1.75} aria-hidden />
                </button>
              ))}
            </div>
            <button className="dw-close" aria-label="Close" title="Close (Esc)" onClick={() => { setOpen(false); customiseRef.current?.focus(); }}>
              <X size={18} strokeWidth={1.75} aria-hidden />
            </button>
          </div>
        </div>
        <nav className="dw-nav" role="tablist" aria-label="Customise">
          {([['style', 'Style', 'Look, colours and fonts'], ['sections', 'Sections', `${visible.length} in the book, their order and layouts`]] as const).map(([id, name, hint], i) => (
            <button key={id} role="tab" aria-selected={tab === id} className={`dw-nav-item${tab === id ? ' is-on' : ''}`} onClick={() => setTab(id)}>
              <span className="dw-nav-num">{two(i + 1)}</span>
              <span className="dw-nav-text">
                <span className="dw-nav-label">{name}</span>
                <span className="dw-nav-hint">{hint}</span>
              </span>
            </button>
          ))}
        </nav>
        <div className="dw-body" key={tab}>
        {tab === 'sections' && pickedSection ? (
          <PageEditor template={template} client={client} pairing={pairing} section={pickedSection}
            number={Math.max(1, visible.findIndex((v) => v.key === pickedSection.key) + 1)}
            first={pickedIndex === 0} last={pickedIndex === book.length - 1}
            onBack={() => setSelected(null)}
            onLayout={(layout) => onChange(updateSection(client, defaults, pickedSection.key, { layout }))}
            onMove={(by) => { onChange(moveSection(client, defaults, pickedSection.key, by)); requestAnimationFrame(() => jump(pickedSection.key)); }}
            onHide={() => { onChange(updateSection(client, defaults, pickedSection.key, { hidden: true })); setSelected(null); }}
            onRemove={book.length > 1 ? () => { onChange(removeSection(client, defaults, pickedSection.key)); setSelected(null); } : undefined}
            onReset={pickedSection.text && Object.keys(pickedSection.text).some((k) => !k.endsWith('items')) ? () => onChange(updateSection(client, defaults, pickedSection.key, { text: keepItems(pickedSection.text) })) : undefined}
            onConfirm={pickedSection.text?.[DRAFTED] ? () => onChange(confirmDraft(client, defaults, pickedSection.key)) : undefined}
            extra={<SectionControls section={pickedSection} client={client} save={(field, value) => onChange(setSectionText(client, defaults, pickedSection.key, field, value))} />} />
        ) : tab === 'sections' ? (<>
          <DraftWords client={client} pairing={pairing} onDraft={(d) => onChange(applyDraft(client, defaults, d))} onUndo={onChange} />
          <div className="dw-shuffle">
            <button className="btn btn-secondary" onClick={() => onChange(shuffleLayouts(client, defaults))}>
              <Shuffle size={16} strokeWidth={1.75} aria-hidden />Shuffle layouts
            </button>
            <span className="t-small t-muted">A fresh layout for every section. Each one is still yours to change.</span>
          </div>
          <SectionList book={book} current={current}
            onJump={(key) => { openPage(key); jump(key); }}
            onMove={(key, by) => onChange(moveSection(client, defaults, key, by))}
            onToggle={(key, hidden) => onChange(updateSection(client, defaults, key, { hidden }))}
            onRemove={(key) => onChange(removeSection(client, defaults, key))}
            library={<SectionGallery template={template} client={client} pairing={pairing} defaults={defaults} onPick={(type) => add(type)} />} />
        </>) : (<>
        <TemplateSwitch current={template} onPick={(t) => {
          // Keep the pairing when the new template has it; otherwise start on its first.
          const pairingId = t.pairings.some((p) => p.id === client.pairingId) ? client.pairingId : t.pairings[0].id;
          onChange({ ...client, templateId: t.id, pairingId });
        }} />
        <ColourControls client={client} onChange={onChange} />
        <div className="bb-rule" />
        <FontControls template={template} pairing={pairing} base={basePairing} client={client}
          onPick={(p) => onChange({ ...client, pairingId: p.id, fonts: undefined })}
          onFont={(slot, font) => {
            const fonts = { ...client.fonts, [slot]: font };
            if (!font) delete fonts[slot];
            onChange({ ...client, fonts: fonts.heading || fonts.body ? fonts : undefined });
          }} />
        </>)}
        </div>
      </aside>

      {/* The PDF's A4 pages at full size, off screen, drawn only while the PDF is made. */}
      {download.busy && (
        <div className="bb-export" ref={download.ref} aria-hidden>
          {pages.map((p, i) => (
            <div key={p.key} data-export-page style={{ position: 'relative' }}>
              {p.def ? (
                <BookPage template={template} client={client} pairing={pairing}>
                  <p.def.Page client={client} pairing={pairing} number={i + 1} total={pages.length} section={p.section} contents={contents} />
                </BookPage>
              ) : p.web ? (
                <WebSectionPage template={template} client={client} pairing={pairing} section={p.web} number={i + 1} total={pages.length} />
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** Putting the words back keeps the pictures a section holds. */
function keepItems(text?: Record<string, string>): Record<string, string> | undefined {
  const kept = Object.fromEntries(Object.entries(text ?? {}).filter(([k]) => k.endsWith('items')));
  return Object.keys(kept).length ? kept : undefined;
}

/** Draws every page off screen, then saves them as one PDF. */
function usePdfDownload(template: Template, client: Client, pairing: Pairing) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!busy || !ref.current) return;
    const root = ref.current;
    let live = true;
    // The PDF code loads only when someone downloads, to keep the app quick to open.
    // The designer's own fonts first, so no page is captured in a stand-in.
    ensureClientFonts(client)
      .then(() => import('../lib/pdf'))
      // A tall web section may have split into more pages once its fonts arrived, so count them now.
      .then(async (pdf) => { await new Promise((r) => setTimeout(r, 60)); return pdf; })
      .then(({ pdfFileName, savePagesAsPdf }) => savePagesAsPdf({
        pages: Array.from(root.querySelectorAll<HTMLElement>('[data-export-page] > .bb-page')), ...template.tokens.page, pairing,
        title: `${client.name} brand guidelines`,
        fileName: pdfFileName(client.name),
        background: client.light,
      }))
      .catch((err) => { console.error(err); if (live) setFailed(true); })
      .finally(() => { if (live) setBusy(false); });
    return () => { live = false; };
    // The pages are drawn once per download, from the client as it was when it started.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busy]);

  return {
    busy, failed, ref,
    start: () => { if (busy) return; setFailed(false); setBusy(true); },
  };
}

// ---------------------------------------------------------------------------

type Picked = { kind: 'brand'; id: string } | { kind: 'light' } | { kind: 'dark' };

function ColourControls({ client, onChange }: { client: Client; onChange: (c: Client) => void }) {
  const [picked, setPicked] = useState<Picked>({ kind: 'brand', id: client.colours[0].id });
  const brand = picked.kind === 'brand' ? client.colours.find((c) => c.id === picked.id) : undefined;
  const sel = picked.kind === 'light'
    ? { name: 'Light', hex: client.light }
    : picked.kind === 'dark'
      ? { name: 'Dark', hex: client.dark }
      : brand ?? client.colours[0];

  function setHex(hex: string) {
    if (picked.kind === 'light') onChange({ ...client, light: hex });
    else if (picked.kind === 'dark') onChange({ ...client, dark: hex });
    else onChange({ ...client, colours: client.colours.map((c) => (c.id === (brand?.id ?? client.colours[0].id) ? { ...c, hex } : c)) });
  }
  function setName(name: string) {
    if (!brand) return;
    onChange({ ...client, colours: client.colours.map((c) => (c.id === brand.id ? { ...c, name } : c)) });
  }
  function add() {
    const c = { id: newId(), name: colourName(client.colours.length), hex: '#8A8A8F' };
    onChange({ ...client, colours: [...client.colours, c], coloursFound: true });
    setPicked({ kind: 'brand', id: c.id });
  }
  function remove() {
    if (!brand || client.colours.length < 2) return;
    const rest = client.colours.filter((c) => c.id !== brand.id);
    onChange({ ...client, colours: rest });
    setPicked({ kind: 'brand', id: rest[0].id });
  }

  const isPicked = (p: Picked) =>
    p.kind === picked.kind && (p.kind !== 'brand' || (picked.kind === 'brand' && p.id === picked.id));

  const row = (p: Picked, name: string, hex: string) => (
    <button key={p.kind === 'brand' ? p.id : p.kind} className={`cc-row${isPicked(p) ? ' is-picked' : ''}`}
      onClick={() => setPicked(p)} aria-pressed={isPicked(p)}>
      <span className="cc-dot" style={{ background: hex }} />
      <span className="cc-name">{name}</span>
      <span className="t-label t-muted">{hex}</span>
    </button>
  );

  return (
    <section className="cc">
      <div className="cc-head">
        <h2 className="t-heading">Colours</h2>
        <span className="t-label t-muted">{client.coloursFound ? 'From your logo' : ''}</span>
      </div>
      {client.coloursFound
        ? <p className="t-small t-muted cc-note">Pick one to change it. The book and the PDF update.</p>
        : <p className="t-small cc-note cc-warn" role="status">We couldn't find colours. Add yours.</p>}
      <div className="cc-list">
        {client.colours.map((c) => row({ kind: 'brand', id: c.id }, c.name, c.hex))}
        {client.colours.length < MAX_COLOURS && (
          <button className="btn btn-quiet btn-sm cc-add" onClick={add}>
            <Plus size={16} strokeWidth={1.75} aria-hidden /> Add a colour
          </button>
        )}
      </div>
      <span className="t-label t-muted cc-sub">Text colours</span>
      <div className="cc-list">
        {row({ kind: 'light' }, 'Light', client.light)}
        {row({ kind: 'dark' }, 'Dark', client.dark)}
      </div>
      <ColourEditor
        key={picked.kind === 'brand' ? picked.id : picked.kind}
        name={sel.name}
        hex={sel.hex}
        canRename={picked.kind === 'brand'}
        canRemove={picked.kind === 'brand' && client.colours.length > 1}
        onHex={setHex}
        onName={setName}
        onRemove={remove}
      />
    </section>
  );
}

function ColourEditor({ name, hex, canRename, canRemove, onHex, onName, onRemove }: {
  name: string; hex: string; canRename: boolean; canRemove: boolean;
  onHex: (hex: string) => void; onName: (name: string) => void; onRemove: () => void;
}) {
  const [draft, setDraft] = useState(hex);
  const hexId = useId();
  const nameId = useId();
  useEffect(() => setDraft(hex), [hex]);
  const bad = draft.length > 0 && !normaliseHex(draft);

  return (
    <div className="cc-edit">
      <div className="cc-edit-top">
        <span className="t-body" style={{ fontWeight: 500 }}>Change {name}</span>
        {canRemove && (
          <button className="btn-icon cc-remove" onClick={onRemove} aria-label={`Remove ${name}`} title={`Remove ${name}`}>
            <Trash2 size={16} strokeWidth={1.75} aria-hidden />
          </button>
        )}
      </div>
      {canRename && (
        <div className="cc-pill">
          <label htmlFor={nameId} className="t-small t-muted cc-pill-label">Name</label>
          <input id={nameId} className="cc-pill-input" value={name} maxLength={24}
            onChange={(e) => onName(e.target.value)} />
        </div>
      )}
      <div className={`cc-pill${bad ? ' is-bad' : ''}`}>
        <label htmlFor={hexId} className="t-small t-muted cc-pill-label">Hex</label>
        <input id={hexId} className="cc-pill-input cc-hex" value={draft} spellCheck={false} maxLength={7}
          aria-invalid={bad}
          onChange={(e) => {
            setDraft(e.target.value);
            const h = normaliseHex(e.target.value);
            if (h && e.target.value.replace('#', '').length === 6) onHex(h);
          }}
          onBlur={() => { const h = normaliseHex(draft); if (h) { setDraft(h); onHex(h); } else setDraft(hex); }} />
        <input type="color" className="cc-picker" aria-label={`Pick ${name}`}
          value={isHex(hex) ? hex.toLowerCase() : '#000000'}
          onChange={(e) => onHex(e.target.value.toUpperCase())} />
      </div>
      {bad && <p className="t-small cc-bad" role="status">Use a code like #1F3D2B.</p>}
    </div>
  );
}

function TemplateSwitch({ current, onPick }: { current: Template; onPick: (t: Template) => void }) {
  return (
    <section className="tp" aria-label="Look">
      <span className="t-label t-muted">Look</span>
      <div className="tp-switch" role="group" aria-label="Look">
        {templates.map((t) => (
          <button key={t.id} className={`bb-tab${t.id === current.id ? ' is-on' : ''}`} aria-pressed={t.id === current.id} onClick={() => onPick(t)}>
            {t.name}
          </button>
        ))}
      </div>
    </section>
  );
}

function FontControls({ template, pairing, base, client, onPick, onFont }: {
  template: Template; pairing: Pairing; base: Pairing; client: Client;
  onPick: (p: Pairing) => void; onFont: (slot: FontSlot, font: CustomFont | undefined) => void;
}) {
  const own = client.fonts;
  const [picking, setPicking] = useState<FontSlot | null>(null);
  return (
    <section className="fc">
      <h2 className="t-heading">Fonts</h2>
      <p className="t-small t-muted fc-note">A heading font and a body font, used across the book.</p>
      <div className="fc-list">
        {template.pairings.map((p) => {
          const on = p.id === base.id && !own;
          return (
            <button key={p.id} className={`fc-card${on ? ' is-picked' : ''}`} onClick={() => { setPicking(null); onPick(p); }} aria-pressed={on}>
              <span className="fc-aa" style={{ fontFamily: p.heading.family, fontWeight: p.heading.weight }} aria-hidden>Aa</span>
              <span className="fc-names">
                <span className="fc-name">{p.heading.name}</span>
                <span className="t-small t-muted">with {p.body.name}</span>
              </span>
              {on && <Check size={18} strokeWidth={1.75} aria-hidden />}
            </button>
          );
        })}
      </div>

      <div className="fo">
        <div className="fo-head">
          <span className="t-label t-muted">Your own fonts</span>
          <span className="t-small t-muted">Any Google font, or a file</span>
        </div>
        {(['heading', 'body'] as FontSlot[]).map((slot) => {
          const f = own?.[slot];
          const shown = slot === 'heading' ? pairing.heading : pairing.body;
          return (
            <div key={slot} className={`fo-row${f ? ' is-own' : ''}`}>
              <span className="fo-aa" style={{ fontFamily: shown.family, fontWeight: shown.weight }} aria-hidden>Aa</span>
              <span className="fc-names">
                <span className="t-small t-muted">{slot === 'heading' ? 'Headings' : 'Body text'}</span>
                <span className="fc-name">{shown.name}{f && <span className="fo-src"> · {f.source === 'google' ? 'Google Fonts' : 'Uploaded'}</span>}</span>
              </span>
              {f && (
                <button className="btn-icon fo-icon" aria-label={`Back to ${slot === 'heading' ? base.heading.name : base.body.name}`} title="Back to the pairing's font" onClick={() => onFont(slot, undefined)}>
                  <RotateCcw size={16} strokeWidth={1.75} aria-hidden />
                </button>
              )}
              <button className="btn btn-secondary fo-change" aria-expanded={picking === slot} onClick={() => setPicking(picking === slot ? null : slot)}>
                {picking === slot ? 'Close' : 'Change'}
              </button>
            </div>
          );
        })}
        {picking && <FontPicker key={picking} slot={picking} current={own?.[picking]} onPick={(font) => { onFont(picking, font); setPicking(null); }} />}
      </div>
    </section>
  );
}

/** Search Google Fonts, type any family name, or upload a font file. */
function FontPicker({ slot, current, onPick }: { slot: FontSlot; current?: CustomFont; onPick: (f: CustomFont) => void }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<FontCategory | 'All'>('All');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const q = query.trim().toLowerCase();
  const matches = GOOGLE_FONTS.filter((g) => (category === 'All' || g.category === category) && (!q || g.family.toLowerCase().includes(q)));
  const exact = GOOGLE_FONTS.some((g) => g.family.toLowerCase() === q);
  const typed = query.trim().replace(/\s+/g, ' ');

  const typedOption = typed.length > 1 && !exact ? (
          <li>
            <button className="fp-row" onClick={() => useGoogle(typed)} disabled={!!busy}>
              <span className="fp-name">Use “{typed}” from Google Fonts</span>
              {busy === typed ? <Loader2 size={16} className="spin" aria-hidden /> : <Plus size={16} strokeWidth={1.75} aria-hidden />}
            </button>
          </li>
  ) : null;

  async function useGoogle(family: string) {
    setBusy(family); setError(null);
    try {
      const weights = await loadGoogleFont(family);
      onPick({ source: 'google', family, weights });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'That font didn’t load. Check your connection and try again.');
    } finally { setBusy(null); }
  }
  async function upload(file: File | undefined) {
    if (!file) return;
    setBusy('upload'); setError(null);
    const read = await readFontFile(file);
    setBusy(null);
    if (read.ok) onPick(read.font); else setError(read.message);
  }

  return (
    <div className="fp" role="group" aria-label={slot === 'heading' ? 'Choose a heading font' : 'Choose a body font'}>
      <input className="input fp-search" type="search" placeholder="Search Google Fonts" value={query} autoFocus
        onChange={(e) => setQuery(e.target.value)} aria-label="Search Google Fonts" />
      <div className="fp-cats" role="radiogroup" aria-label="Kind of font">
        {(['All', ...FONT_CATEGORIES] as const).map((c) => (
          <button key={c} role="radio" aria-checked={category === c} className={`fp-cat${category === c ? ' is-on' : ''}`} onClick={() => setCategory(c)}>{c}</button>
        ))}
      </div>
      <ul className="fp-list">
        {matches.length === 0 && typedOption}
        {matches.slice(0, 40).map((g) => {
          const on = current?.source === 'google' && current.family === g.family;
          return (
            <li key={g.family}>
              <button className={`fp-row${on ? ' is-on' : ''}`} onClick={() => useGoogle(g.family)} disabled={!!busy} aria-pressed={on}>
                <span className="fp-name" style={{ fontFamily: previewFamily(g.family) }}>{g.family}</span>
                <span className="t-small t-muted fp-cat-name">{g.category}</span>
                {busy === g.family ? <Loader2 size={16} className="spin" aria-hidden /> : on ? <Check size={16} strokeWidth={1.75} aria-hidden /> : null}
              </button>
            </li>
          );
        })}
        {matches.length > 0 && typedOption}
        {matches.length === 0 && typed.length <= 1 && <li className="t-small t-muted fp-empty">No fonts of that kind match.</li>}
      </ul>
      {error && <p className="t-small fp-error" role="alert">{error}</p>}
      <div className="fp-foot">
        <button className="btn btn-secondary" onClick={() => fileRef.current?.click()} disabled={!!busy}>
          {busy === 'upload' ? <Loader2 size={16} className="spin" aria-hidden /> : <Download size={16} strokeWidth={1.75} aria-hidden style={{ transform: 'rotate(180deg)' }} />}
          Upload a font file
        </button>
        <span className="t-small t-muted">WOFF2, WOFF, TTF or OTF, up to 1 MB</span>
        <input ref={fileRef} type="file" accept={FONT_FILE_TYPES} hidden onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ''; }} />
      </div>
      <p className="t-small t-muted fp-note">Google fonts load from Google when the book opens. Uploaded fonts stay in this browser with the client.</p>
    </div>
  );
}

/** On the page while customising: the section's name, its layouts, and moving or hiding it. */
/** The picked section's tag on the page: which page is open in the panel, and quick moves. */
function SectionTools({ section, number, first, last, onMove, onHide, onClose }: {
  section: ResolvedSection; number: number; first: boolean; last: boolean;
  onMove: (by: -1 | 1) => void; onHide: () => void; onClose: () => void;
}) {
  return (
    <div className="st" role="group" aria-label={`${section.title}, open in Customise`}>
      <span className="st-dot" aria-hidden />
      <span className="st-name">Editing <span className="st-num">{two(number)}</span> {section.title}</span>
      <span className="st-hint">Layouts and settings in the panel</span>
      <div className="st-acts">
        <button className="st-icon" onClick={() => onMove(-1)} disabled={first} aria-label="Move up" title="Move up"><ArrowUp size={15} strokeWidth={1.75} aria-hidden /></button>
        <button className="st-icon" onClick={() => onMove(1)} disabled={last} aria-label="Move down" title="Move down"><ArrowDown size={15} strokeWidth={1.75} aria-hidden /></button>
        <button className="st-icon" onClick={onHide} aria-label="Hide section" title="Hide section"><EyeOff size={15} strokeWidth={1.75} aria-hidden /></button>
        <button className="st-icon" onClick={onClose} aria-label="Done with this section" title="Done"><X size={15} strokeWidth={1.75} aria-hidden /></button>
      </div>
    </div>
  );
}

/** Customise, Sections tab: every section in the book, in order, then the library to add more. */
function SectionList({ book, current, onJump, onMove, onToggle, onRemove, library }: {
  book: BookSection[]; current: string | null;
  onJump: (key: string) => void; onMove: (key: string, by: -1 | 1) => void;
  onToggle: (key: string, hidden: boolean) => void; onRemove: (key: string) => void; library: ReactNode;
}) {
  let n = 0;
  return (
    <section className="sl">
      <h2 className="t-heading">Sections</h2>
      <p className="t-small t-muted cc-note">Click words on the page to change them, or a block to move it. Hold Option (Alt) and click to move any single thing. Hidden sections stay here, out of the book.</p>
      <ol className="sl-list">
        {book.map((raw, i) => {
          const s = resolveSection(raw);
          if (!s.hidden) n += 1;
          return (
            <li key={s.key} className={`sl-row${s.hidden ? ' is-hidden' : ''}${current === s.key ? ' is-current' : ''}`}>
              <button className="sl-title" onClick={() => !s.hidden && onJump(s.key)} disabled={s.hidden}>
                <span className="bb-toc-num">{s.hidden ? '—' : String(n).padStart(2, '0')}</span>
                <span className="sl-name">{s.title}</span>
              </button>
              <button className="st-icon is-light" onClick={() => onMove(s.key, -1)} disabled={i === 0} aria-label={`Move ${s.title} up`}><ArrowUp size={15} strokeWidth={1.75} aria-hidden /></button>
              <button className="st-icon is-light" onClick={() => onMove(s.key, 1)} disabled={i === book.length - 1} aria-label={`Move ${s.title} down`}><ArrowDown size={15} strokeWidth={1.75} aria-hidden /></button>
              <button className="st-icon is-light" onClick={() => onToggle(s.key, !s.hidden)} aria-label={s.hidden ? `Show ${s.title}` : `Hide ${s.title}`} title={s.hidden ? 'Show' : 'Hide'}>
                {s.hidden ? <Eye size={15} strokeWidth={1.75} aria-hidden /> : <EyeOff size={15} strokeWidth={1.75} aria-hidden />}
              </button>
              <button className="st-icon is-light cc-remove" onClick={() => onRemove(s.key)} disabled={book.length < 2} aria-label={`Remove ${s.title}`} title="Remove"><Trash2 size={15} strokeWidth={1.75} aria-hidden /></button>
            </li>
          );
        })}
      </ol>
      <div className="bb-rule" />
      {library}
    </section>
  );
}

/** How far through the book the reader is, from 0 to 1. */
function useScrollProgress(ref: RefObject<HTMLElement | null>) {
  const [p, setP] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollHeight - el.clientHeight;
      setP(max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 0);
    };
    update();
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => { el.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, [ref]);
  return p;
}

/** How much the site shrinks while customising on a laptop: enough to sit beside the panel, with a thin frame round it. */
const PANEL_W = 440;
const FRAME = 8;
function useShrink() {
  const read = () => (typeof window === 'undefined' || window.innerWidth < 1024 ? 1 : (window.innerWidth - PANEL_W - FRAME * 3) / window.innerWidth);
  const [s, setS] = useState(read);
  useEffect(() => {
    const on = () => setS(read());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return Number(s.toFixed(4));
}

/** A small picture of what a section holds, for the index. Drawn in the client's colours and fonts. */
function IndexPreview({ type, client, pairing }: { type: SectionType; client: Client; pairing: Pairing }) {
  const primary = client.colours[0]?.hex ?? client.dark;
  const head = { fontFamily: pairing.heading.family, fontWeight: pairing.heading.weight };
  const logo = (h: number) => <LogoMark logo={client.logo} height={h} />;
  const box = (bg: string, children?: ReactNode, edge = false) => (
    <span className="ip" style={{ background: bg, boxShadow: edge ? 'inset 0 0 0 1px var(--line)' : undefined }}>{children}</span>
  );
  const light = client.logo.tone === 'light' ? client.dark : client.light;
  switch (type) {
    case 'introduction':
      return box(primary, <span className="ip-name" style={{ ...head, color: textOn(primary, client.light, client.dark) }}>{client.name}</span>);
    case 'logo':
      return box(light, logo(40), true);
    case 'misuse':
      return box(light, <span style={{ transform: 'scaleX(1.6) rotate(-8deg)', display: 'inline-flex' }}>{logo(30)}</span>, true);
    case 'colour':
      return (
        <span className="ip ip-row">
          {[...client.colours.map((k) => k.hex), client.light, client.dark].map((hex, i) => (
            <span key={i} style={{ flex: i === 0 ? 3 : 1, background: hex, boxShadow: hex === client.light ? 'inset 0 0 0 1px var(--line)' : undefined }} />
          ))}
        </span>
      );
    case 'typography':
      return box(client.light, <span style={{ ...head, fontSize: 44, lineHeight: 1, color: client.dark }}>Aa</span>, true);
    case 'motion':
      return box(client.light, (
        <svg viewBox="0 0 100 60" width="70%" aria-hidden><path d="M5 55 C 40 55, 45 5, 95 5" fill="none" stroke={primary} strokeWidth="3" /></svg>
      ), true);
    case 'statement':
      return box(client.dark, <span style={{ ...head, color: client.light, fontSize: 20, lineHeight: 1.1, padding: '0 14%' }}>“ ”</span>);
    case 'principles':
      return box(client.light, <span style={{ ...head, color: primary, fontSize: 22, letterSpacing: '0.1em' }}>01 02 03</span>, true);
    case 'voice':
      return box(client.light, <span style={{ ...head, color: client.dark, fontSize: 18 }}>Clear, <s style={{ opacity: 0.5 }}>cold</s></span>, true);
    case 'applications':
      return box(client.light, <span className="ip-card" style={{ background: client.dark }}><span style={{ background: primary }} /></span>, true);
    case 'accessibility':
      return box(client.dark, <span style={{ ...head, color: client.light, fontSize: 34 }}>Aa <span style={{ color: primary }}>Aa</span></span>);
    case 'grid':
      return box(client.light, <span className="ip-row" style={{ gap: 3, width: '70%', height: '60%' }}>{Array.from({ length: 6 }, (_, i) => <span key={i} style={{ flex: 1, background: primary, opacity: 0.25 }} />)}</span>, true);
    case 'iconography':
      return box(client.light, <span style={{ display: 'flex', gap: 10, color: client.dark }}><Heart size={24} strokeWidth={1.75} aria-hidden /><Star size={24} strokeWidth={1.75} aria-hidden /><Mail size={24} strokeWidth={1.75} aria-hidden /></span>, true);
    case 'pattern':
      return box(primary, <span style={{ display: 'flex', gap: 12, opacity: 0.35, transform: 'rotate(-12deg)' }}>{logo(18)}{logo(18)}{logo(18)}</span>);
    case 'stationery':
      return box(client.light, <span style={{ width: '34%', height: '78%', background: '#fff', boxShadow: '0 4px 12px rgba(0,0,0,0.12)', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}><span style={{ height: '12%', background: primary }} /></span>, true);
    case 'digital':
      return box(client.light, <span style={{ width: '72%', height: '66%', borderRadius: 6, overflow: 'hidden', boxShadow: '0 0 0 1px var(--line)', display: 'flex', flexDirection: 'column' }}><span style={{ height: '18%', background: client.light }} /><span style={{ flex: 1, background: primary }} /></span>, true);
    case 'assets':
      return box(client.light, <FileDown size={30} strokeWidth={1.5} color={client.dark} aria-hidden />, true);
    default:
      return box(client.light, <span className="ip-lines"><span /><span /><span /></span>, true);
  }
}

/** Each uploaded piece's size and dimensions, read once from the store, for the Assets list. */
function usePieceInfo(items: MediaItem[]): Record<string, string> {
  const [info, setInfo] = useState<Record<string, string>>({});
  const key = items.map((i) => `${i.id}:${i.media ?? ''}`).join('|');
  useEffect(() => {
    let alive = true;
    void (async () => {
      const next: Record<string, string> = {};
      for (const item of items) {
        if (!item.media) continue;
        const blob = await readMedia(item.media).catch(() => undefined);
        if (!blob) continue;
        let dims = '';
        if (blob.type.startsWith('image/')) {
          const bmp = await createImageBitmap(blob).catch(() => null);
          if (bmp) { dims = `${bmp.width} × ${bmp.height} px · `; bmp.close(); }
        }
        next[item.id] = `${dims}${sizeLabel(blob.size)}`;
      }
      if (alive) setInfo(next);
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return info;
}
