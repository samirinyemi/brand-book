/*
 * Home, for a visitor who isn't signed in (docs/04: "What it does, a sample
 * page, Start free, Log in"). Every brand book page shown here is drawn live by
 * the real templates, for made-up clients (src/lib/samples.ts): never a
 * screenshot. "Start free" opens Sign up, "Log in" opens Log in.
 *
 * The argument, top to bottom: the promise, then proof (real pages), then the
 * doubts (time, "looks AI-made", price), then the ask.
 */
import { ArrowRight } from 'lucide-react';
import { BookPage, PageFrame } from '../components/book';
import type { Client } from '../lib/client';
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

export function Landing() {
  const [coffee, , bakery] = SAMPLES;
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
      </main>
    </div>
  );
}
