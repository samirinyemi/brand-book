/*
 * Home, for a visitor who isn't signed in (docs/04: "What it does, a sample
 * page, Start free, Log in"). Every brand book page shown here is drawn live by
 * the real templates, for made-up clients (src/lib/samples.ts): never a
 * screenshot. "Start free" opens Sign up, "Log in" opens Log in.
 *
 * The argument, top to bottom: the promise, then proof (real pages), then the
 * doubts (time, "looks AI-made", price), then the ask.
 */
import { ArrowRight, Check } from 'lucide-react';
import { BookPage, PageFrame } from '../components/book';
import type { Client } from '../lib/client';
import { naira, PRO_PRICE_NAIRA } from '../lib/plan';
import { SAMPLES } from '../lib/samples';
import { getTemplate } from '../templates';

export const START_HREF = '#/start';
export const LOG_IN_HREF = '#/log-in';

/** One real page of a sample client's brand book, drawn by its template. */
function RealPage({ client, pageId, label }: { client: Client; pageId: string; label?: string }) {
  const template = getTemplate(client.templateId);
  const pairing = template.pairings.find((p) => p.id === client.pairingId) ?? template.pairings[0];
  const index = Math.max(0, template.pages.findIndex((p) => p.id === pageId));
  const page = template.pages[index];
  const book = template.pages.map((p) => ({ title: p.title, section: p.section }));
  return (
    <PageFrame width={template.tokens.page.width} height={template.tokens.page.height}
      label={label ?? `${page.title} page from ${client.name}'s brand book, in the ${template.name} template`}>
      <BookPage template={template} client={client} pairing={pairing}>
        <page.Page client={client} pairing={pairing} number={index + 1} total={template.pages.length} section={page.section} book={book} />
      </BookPage>
    </PageFrame>
  );
}

function StartFree({ size }: { size?: 'sm' }) {
  return (
    <a className={`btn btn-primary${size === 'sm' ? ' btn-sm' : ''}`} href={START_HREF}>
      Start free{size !== 'sm' && <ArrowRight size={18} strokeWidth={1.75} aria-hidden />}
    </a>
  );
}

const STEPS = [
  { title: 'Add the client', text: 'Type the business name and drop in the SVG logo. Brand Book reads the colours from it.' },
  { title: 'Pick a template', text: 'Studio, Index or Marquee. Change the colours, typography and font pairing, and every page follows.' },
  { title: 'Download and send', text: 'A PDF, or a PNG of every page, and the logo in full colour, black, white and as an icon.' },
];

const FREE_GIVES = [
  'One client, with a full brand book',
  'All three templates, every colour and font pairing',
  'PDF and PNG downloads, with a small “Made with Brand Book”',
];
const PRO_GIVES = [
  'Every client you need',
  'Clean PDF and PNG downloads, with no “Made with Brand Book”',
  'The Figma download: the logo’s versions and colours as SVG files',
];

/** The pages shown in "Inside every book", in book order. */
const SHOWN_PAGES = ['logo', 'construction', 'clear-space', 'misuse', 'colours', 'typography', 'type-sizes', 'business-card', 'social'];

export function Landing() {
  const [coffee, lagoon, bakery] = SAMPLES;
  return (
    <div className="ld">
      <header className="ld-bar">
        <a className="ld-mark" href="#top" aria-label="Brand Book, top of the page">Brand Book</a>
        <nav className="ld-bar-actions" aria-label="Account">
          <a className="btn btn-quiet btn-sm" href={LOG_IN_HREF}>Log in</a>
          <StartFree size="sm" />
        </nav>
      </header>

      <main id="top">
        {/* 1. The promise, one proof, one action. */}
        <section className="ld-hero" aria-labelledby="ld-hero-title">
          <div className="ld-hero-text">
            <span className="t-label t-muted">For freelance brand designers</span>
            <h1 id="ld-hero-title" className="ld-display">Your client’s brand book, done in minutes.</h1>
            <p className="ld-lede">
              Upload the logo your client just approved. Pick a template. Download an 11-page brand book
              and every logo file, in their colours and fonts, ready to send under your name.
            </p>
            <div className="ld-hero-ask">
              <StartFree />
              <span className="t-small t-muted">Free for your first client. No card.</span>
            </div>
          </div>
          <div className="ld-hero-pages" aria-label="Two pages from real brand books made with Brand Book">
            <div className="ld-hero-back"><RealPage client={bakery} pageId="colours" /></div>
            <div className="ld-hero-front"><RealPage client={coffee} pageId="cover" /></div>
          </div>
        </section>

        {/* 2. Proof that it's quick: three steps, and the three real looks to pick from. */}
        <section className="ld-how" aria-labelledby="ld-how-title">
          <div className="ld-how-text">
            <span className="t-label t-muted">How it works</span>
            <h2 id="ld-how-title" className="ld-h2">From approved logo to finished kit in one sitting.</h2>
            <ol className="ld-steps">
              {STEPS.map((step, i) => (
                <li key={step.title}>
                  <span className="ld-step-n" aria-hidden>{String(i + 1).padStart(2, '0')}</span>
                  <span className="ld-step-text"><strong>{step.title}</strong><span className="t-muted">{step.text}</span></span>
                </li>
              ))}
            </ol>
          </div>
          <ul className="ld-looks" aria-label="The three templates">
            {SAMPLES.map((client) => {
              const t = getTemplate(client.templateId);
              return (
                <li key={client.id}>
                  <div className="ld-page"><RealPage client={client} pageId="cover" /></div>
                  <span className="ld-look-name"><strong>{t.name}</strong><span className="t-small t-muted">{t.description}</span></span>
                </li>
              );
            })}
          </ul>
        </section>

        {/* 3. Proof that it looks like their own work: the pages themselves. */}
        <section className="ld-pages" aria-labelledby="ld-pages-title">
          <div className="ld-pages-inner">
            <div className="ld-pages-head">
              <span className="t-label ld-on-dark-muted">Inside every book</span>
              <h2 id="ld-pages-title" className="ld-h2">Every page a client expects, in their colours and type.</h2>
              <p className="ld-on-dark-muted ld-pages-lede">
                Fixed layouts on a 12-column grid, filled with your client’s own logo, colours and fonts.
                No stock mockups and no AI-written words. These are {lagoon.name}’s pages, a made-up client.
              </p>
            </div>
            <ul className="ld-pages-grid">
              {SHOWN_PAGES.map((id) => {
                const t = getTemplate(lagoon.templateId);
                const n = t.pages.findIndex((p) => p.id === id);
                return (
                  <li key={id}>
                    <div className="ld-page ld-page-dark"><RealPage client={lagoon} pageId={id} /></div>
                    <span className="t-label ld-on-dark-muted">{String(n + 1).padStart(2, '0')} · {t.pages[n].title}</span>
                  </li>
                );
              })}
            </ul>
            <p className="ld-pages-more ld-on-dark-muted">
              Plus Letterhead, Email signature and Logo on colour, one click away, and the logo in full colour, black, white and as an icon.
            </p>
          </div>
        </section>

        {/* 4. The price doubt: free to start, Pro in naira, paid once. */}
        <section className="ld-plans" aria-labelledby="ld-plans-title">
          <div className="ld-plans-head">
            <span className="t-label t-muted">Free and Pro</span>
            <h2 id="ld-plans-title" className="ld-h2">Start free. Go Pro when the work comes in.</h2>
            <p className="ld-lede">
              Your first client’s brand book costs nothing. Pro is one payment in naira, on Paystack’s own page,
              and it doesn’t renew by itself.
            </p>
            <div className="ld-hero-ask">
              <StartFree />
            </div>
          </div>
          <div className="ld-plan-cards">
            <article className="ld-plan" aria-labelledby="ld-free-name">
              <span id="ld-free-name" className="ld-chip ld-chip-free">Free</span>
              <p className="ld-price">{naira(0)}</p>
              <p className="t-small t-muted ld-price-note">For your first client.</p>
              <ul className="ld-plan-list">
                {FREE_GIVES.map((g) => <li key={g}><Check size={18} strokeWidth={1.75} aria-hidden />{g}</li>)}
              </ul>
            </article>
            <article className="ld-plan ld-plan-pro" aria-labelledby="ld-pro-name">
              <span id="ld-pro-name" className="ld-chip">Pro</span>
              <p className="ld-price">{naira(PRO_PRICE_NAIRA)}</p>
              <p className="t-small t-muted ld-price-note">Paid once, for one year. It doesn’t renew by itself.</p>
              <ul className="ld-plan-list">
                {PRO_GIVES.map((g) => <li key={g}><Check size={18} strokeWidth={1.75} aria-hidden />{g}</li>)}
              </ul>
            </article>
          </div>
        </section>

        {/* 5. The ask again, for whoever read this far. */}
        <section className="ld-close" aria-labelledby="ld-close-title">
          <div className="ld-close-card">
            <div className="ld-close-text">
              <h2 id="ld-close-title" className="ld-h2">Your client said yes to the logo. Send the brand book today.</h2>
              <div className="ld-hero-ask">
                <StartFree />
                <span className="t-small t-muted">Already have an account? <a className="ld-link" href={LOG_IN_HREF}>Log in</a></span>
              </div>
            </div>
            <div className="ld-close-page"><RealPage client={bakery} pageId="business-card" /></div>
          </div>
        </section>
      </main>

      <footer className="ld-foot">
        <span className="ld-mark">Brand Book</span>
        <span className="t-small t-muted">Brand books and logo files for freelance brand designers. Pro is paid in naira.</span>
        <nav className="ld-foot-links" aria-label="Account">
          <a className="ld-link" href={LOG_IN_HREF}>Log in</a>
          <a className="ld-link" href={START_HREF}>Start free</a>
        </nav>
      </footer>
    </div>
  );
}
