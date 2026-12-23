/*
 * Home, for a visitor who isn't signed in (docs/07-website.md). The page reads
 * like a book: a contents list and an open spread first, then one chapter for
 * each part of a real brand book, then how it works and the price.
 * Every brand book page here is drawn live by the real templates, for made-up
 * clients (src/lib/samples.ts): never a picture. "Start free" opens Sign up,
 * "Log in" opens Log in.
 */
import { useEffect, useState, type ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { BookPage, fitLogo, LogoMark, PageFrame } from '../components/book';
import type { Client } from '../lib/client';
import { naira, PRO_PRICE_NAIRA } from '../lib/plan';
import { SAMPLES } from '../lib/samples';
import { getTemplate } from '../templates';

export const START_HREF = '#/start';
export const LOG_IN_HREF = '#/log-in';

/** The made-up client the whole page follows, in Index: its page numbers match the chapters. */
const CLIENT = SAMPLES.find((c) => c.templateId === 'index') ?? SAMPLES[0];
const TEMPLATE = getTemplate(CLIENT.templateId);
const PAGE = TEMPLATE.tokens.page;
const TOTAL = TEMPLATE.pages.length;

/** The same client in another template, with that template's first font pairing. */
const inTemplate = (client: Client, templateId: string): Client =>
  ({ ...client, templateId, pairingId: getTemplate(templateId).pairings[0].id });

/** One real page of a sample client's brand book, drawn by its template. */
function RealPage({ client = CLIENT, pageId }: { client?: Client; pageId: string }) {
  const template = getTemplate(client.templateId);
  const pairing = template.pairings.find((p) => p.id === client.pairingId) ?? template.pairings[0];
  const index = Math.max(0, template.pages.findIndex((p) => p.id === pageId));
  const page = template.pages[index];
  const book = template.pages.map((p) => ({ title: p.title, section: p.section }));
  return (
    <div className="ld-page">
      <PageFrame width={template.tokens.page.width} height={template.tokens.page.height}
        label={`${page.title} page from ${client.name}’s brand book, in the ${template.name} template`}>
        <BookPage template={template} client={client} pairing={pairing}>
          <page.Page client={client} pairing={pairing} number={index + 1} total={template.pages.length} section={page.section} book={book} />
        </BookPage>
      </PageFrame>
    </div>
  );
}

function StartFree() {
  return (
    <div className="ld-ask">
      <a className="ld-start" href={START_HREF}>Start free<ArrowRight size={18} strokeWidth={1.75} aria-hidden /></a>
      <span className="ld-note">Free for your first client. No card.</span>
    </div>
  );
}

/** The left page of the first spread: the only thing the designer brings. */
function LogoPage() {
  const size = fitLogo(CLIENT.logo, PAGE.width * 0.52, PAGE.height * 0.3);
  return (
    <div className="ld-page ld-logo-page">
      <PageFrame width={PAGE.width} height={PAGE.height} label={`The ${CLIENT.name} logo, as uploaded`}>
        <div className="ld-logo-sheet" style={{ width: PAGE.width, height: PAGE.height }}>
          <LogoMark logo={CLIENT.logo} width={size.width} height={size.height} />
        </div>
      </PageFrame>
      <span className="ld-code ld-logo-file">{CLIENT.logo.fileName}</span>
    </div>
  );
}

/** The spreads after the first one, two pages at a time: 2–3, 4–5, and so on. */
const SPREADS: string[][] = [];
for (let i = 1; i < TOTAL; i += 2) SPREADS.push(TEMPLATE.pages.slice(i, i + 2).map((p) => p.id));

/** An open book the visitor can turn. It never turns by itself. */
function OpenBook() {
  const [at, setAt] = useState(0);
  const [turned, setTurned] = useState(false);
  const last = at === SPREADS.length;
  const turn = (to: number) => { setTurned(true); setAt(to); };
  const first = at * 2;
  return (
    <div className="ld-book">
      <div className="ld-stage">
        <div key={at} className={`ld-spread ${turned ? 'is-turned' : 'is-opening'}`}>
          {at === 0
            ? <><LogoPage /><RealPage pageId="cover" /></>
            : SPREADS[at - 1].map((id) => <RealPage key={id} pageId={id} />)}
        </div>
      </div>
      <div className="ld-turn">
        <span className="ld-turn-label" aria-live="polite">
          {at === 0 ? 'The logo, and the cover it became' : `Pages ${first}–${first + SPREADS[at - 1].length - 1} of ${TOTAL}`}
        </span>
        <button type="button" className="ld-word" aria-disabled={at === 0} onClick={() => { if (at > 0) turn(at - 1); }}>Back</button>
        <button type="button" className="ld-word" onClick={() => turn(last ? 0 : at + 1)}>{last ? 'Start again' : 'Turn the page'}</button>
      </div>
    </div>
  );
}

interface Chapter {
  id: string; name: string; title: string; text: string;
  /** Two pages of the book, in the order they are shown. */
  pages: [string, string];
  /** Side by side as a spread, or one page large and the other small. */
  layout: 'spread' | 'large-first' | 'large-last';
}

const CHAPTERS: Chapter[] = [
  { id: 'logo', name: 'The logo', layout: 'spread', pages: ['logo', 'construction'],
    title: 'Every version of the logo, from the one file you upload.',
    text: 'Full colour, and one colour for light, dark and coloured backgrounds. The next page draws how the logo is built.' },
  { id: 'rules', name: 'The rules', layout: 'large-first', pages: ['misuse', 'clear-space'],
    title: 'The rules clients break, already written down.',
    text: 'How much room the logo needs, how small it can go, and six ways to get it wrong.' },
  { id: 'colours', name: 'The colours', layout: 'large-last', pages: ['colours', 'colour-use'],
    title: 'The colours come straight out of the logo.',
    text: 'Brand Book reads them from the SVG and works out which words can be read on which colour. Change any of them.' },
  { id: 'type', name: 'The type', layout: 'spread', pages: ['typography', 'type-sizes'],
    title: 'Two fonts that already get on.',
    text: 'Every template comes with four pairs. Choose one and the whole book changes with it.' },
  { id: 'in-use', name: 'In use', layout: 'spread', pages: ['business-card', 'social'],
    title: 'Show the client where it all goes.',
    text: 'A business card and two social posts, made with their logo, colours and fonts.' },
];

/** "2–3": where a chapter's two pages sit in the book, read from the template's own list. */
function pageRange(pages: string[]): string {
  const n = pages.map((id) => TEMPLATE.pages.findIndex((p) => p.id === id) + 1);
  return `${Math.min(...n)}–${Math.max(...n)}`;
}

const CONTENTS = [
  ...CHAPTERS.map((c) => ({ id: c.id, name: c.name, pages: pageRange(c.pages) })),
  { id: 'how-it-works', name: 'How it works', pages: '' },
  { id: 'price', name: 'What it costs', pages: '' },
];

const STEPS = [
  { title: 'Add the client', text: 'Type the business name and drop in the SVG logo.' },
  { title: 'Pick a template', text: 'See your client in all three. Change any colour or font.' },
  { title: 'Download and send', text: 'A PDF, or a PNG of every page.' },
];

const LOOKS = [
  { id: 'studio', text: 'Quiet and classic, with a serif.' },
  { id: 'index', text: 'Big numbers and a strict grid.' },
  { id: 'marquee', text: 'Dark and loud.' },
].map((l) => ({ ...l, name: getTemplate(l.id).name, client: inTemplate(CLIENT, l.id) }));

/** A part of the page: a thin dark line, its name on the left, its big line on the right. */
function Part({ id, name, pages, title, text, big, children, ask }: {
  id: string; name: string; pages?: string; title: string; text?: string; big?: boolean; children?: ReactNode; ask?: boolean;
}) {
  return (
    <section id={id} className="ld-part" aria-labelledby={`${id}-title`}>
      <div className="ld-part-head">
        <div className="ld-part-name">{name}{pages && <span className="ld-code">Pages {pages}</span>}</div>
        <div className="ld-part-words">
          <h2 id={`${id}-title`} className={big ? 'ld-h2 ld-h2-big' : 'ld-h2'}>{title}</h2>
          {text && <p className="ld-lead">{text}</p>}
          {ask && <StartFree />}
        </div>
      </div>
      {children}
    </section>
  );
}

export function Landing() {
  // Home draws after the account is checked, so a link to a chapter has to be followed by hand.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (CONTENTS.some((c) => c.id === id)) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    <div className="ld">
      <header className="ld-bar">
        <div className="ld-wrap">
          <span className="ld-mark">Brand Book</span>
          <nav className="ld-bar-actions" aria-label="Account">
            <a className="ld-word" href={LOG_IN_HREF}>Log in</a>
            <a className="ld-start-small" href={START_HREF}>Start free</a>
          </nav>
        </div>
      </header>

      <main className="ld-wrap">
        <section className="ld-hero" aria-labelledby="ld-title">
          <div className="ld-hero-words">
            <h1 id="ld-title" className="ld-h1">Your client’s<br />brand book,<br />done in minutes.</h1>
            <StartFree />
          </div>
          <nav className="ld-contents" aria-label="Contents">
            <p>Every page below was made by Brand Book, for a client we made up.</p>
            <ul>
              {CONTENTS.map((c) => (
                <li key={c.id}><a href={`#${c.id}`}>{c.name}{c.pages && <> <span className="ld-code"><span className="sr-only">pages </span>{c.pages}</span></>}</a></li>
              ))}
            </ul>
          </nav>
          <OpenBook />
        </section>

        {CHAPTERS.map((c) => (
          <Part key={c.id} id={c.id} name={c.name} pages={pageRange(c.pages)} title={c.title} text={c.text}>
            <div className={`ld-pages ld-pages-${c.layout}`}>
              {c.pages.map((id) => <RealPage key={id} pageId={id} />)}
            </div>
          </Part>
        ))}

        <Part id="how-it-works" name="How it works" title="You bring the logo. The pages lay themselves out.">
          <ol className="ld-three ld-steps">
            {STEPS.map((s, i) => (
              <li key={s.title}><span className="ld-code" aria-hidden>{i + 1}</span><h3 className="ld-h3">{s.title}</h3><p>{s.text}</p></li>
            ))}
          </ol>
          <ul className="ld-three ld-looks" aria-label="The three templates">
            {LOOKS.map((l) => (
              <li key={l.id}><RealPage client={l.client} pageId="cover" /><h3 className="ld-h3">{l.name}</h3><p>{l.text}</p></li>
            ))}
          </ul>
        </Part>

        <Part id="price" name="What it costs" title="Nothing for the first client. One payment for the rest.">
          <div className="ld-plans">
            <div className="ld-plan">
              <h3 className="ld-h3">Free</h3>
              <p className="ld-price">{naira(0)}</p>
              <p>One client, all three templates, PDF and PNG downloads. Each page has a small “Made with Brand Book”.</p>
            </div>
            <div className="ld-plan">
              <h3 className="ld-h3"><span className="ld-pro">Pro</span></h3>
              <p className="ld-price">{naira(PRO_PRICE_NAIRA)}</p>
              <p>As many clients as you like, clean downloads, and the logo files as SVG for Figma. Paid once, for one year. It doesn’t renew by itself.</p>
            </div>
          </div>
        </Part>

        <Part id="start" name="Your turn" big ask title="Your client said yes to the logo. Send the brand book today." />
      </main>

      <footer className="ld-foot">
        <div className="ld-wrap">
          <span>Brand Book, for freelance brand designers.</span>
          <a className="ld-word" href={LOG_IN_HREF}>Log in</a>
        </div>
      </footer>
    </div>
  );
}
