/*
 * The website, second version (docs/08-website-second-version.md): what a
 * visitor sees before signing in. One idea: the logo leads and everything
 * follows it. Pick another logo and the book, the field, the buttons and every
 * demo change with it. Every brand book page is drawn live by the real
 * templates, for made-up clients (src/lib/samples.ts).
 */
import { ArrowRight, Check, Plus } from 'lucide-react';
import { useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { LOG_IN_HREF, START_HREF } from '../lib/links';
import { naira, PRO_PRICE_NAIRA } from '../lib/plan';
import { FIELD_LOOKS, OWN_LOOK, SAMPLES } from '../lib/samples';
import { AddPage, GetFiles, LogoVersions, Looks, PickTemplate, ReadLogo, TryColour, TryFonts } from '../website/Demos';
import { Field } from '../website/Field';
import { goTo, gsap, MOTION_OK, SplitText, useGSAP, useSmoothScroll } from '../website/scroll';
import { Stage } from '../website/Stage';
import '../styles/landing.css';

const PARTS = [
  { id: 'book', name: 'Look inside' }, { id: 'how', name: 'How it works' },
  { id: 'price', name: 'Price' }, { id: 'questions', name: 'Questions' },
];

const STORY = [
  'The client loves the logo. Then they ask when they can have the brand book.',
  'So you open the last client’s file, swap in the new logo, and lay out the same pages all over again. Nobody pays you for those days.',
];

const FREE_GIVES = [
  'One client, with a full brand book',
  'All three templates, every colour and font pairing',
  'PDF and PNG downloads, with a small “Made with Brand Book”',
];
const PRO_GIVES = [
  'Every client you need',
  'Clean PDF and PNG downloads, with nothing of ours on them',
  'The Figma download: the logo’s versions and the colours as SVG files',
];

const QUESTIONS = [
  { q: 'What do I need to start?', a: 'The business name and the logo as an SVG file. Brand Book reads the colours from the logo, and you can change any of them.' },
  { q: 'Can I use a PNG or JPG logo?', a: 'Not today. It has to be an SVG, so the logo stays sharp at every size and Brand Book can read its colours. You can export one from Figma or Illustrator.' },
  { q: 'Will it look like a template?', a: 'You start from one of three, then change the colours, the names of the colours, and the fonts. No two logos give you the same book. Pick another logo at the top of this page to see it.' },
  { q: 'Does AI write any of it?', a: 'No. The layouts are designed and the words are fixed, so nothing on the page is made up about your client.' },
  { q: 'Does Pro renew by itself?', a: `No. It’s ${naira(PRO_PRICE_NAIRA)}, paid once, for one year. When the year ends you choose whether to pay again.` },
  { q: 'Can I come back and change a book?', a: 'Yes. Your clients are saved to your account. Open one, change what you need and download it again.' },
];

/** A link to a part of this page: it glides there and leaves the address alone. */
function PartLink({ id, children, className }: { id: string; children: string; className?: string }) {
  return (
    <a className={className} href={`#${id}`} onClick={(e: MouseEvent) => { e.preventDefault(); goTo(id); }}>{children}</a>
  );
}

function StartFree({ big }: { big?: boolean }) {
  return (
    <a className={`ws-btn${big ? ' is-big' : ''}`} href={START_HREF}>
      Start free{big && <ArrowRight size={20} strokeWidth={1.75} aria-hidden />}
    </a>
  );
}

export function Landing() {
  const [chosen, setChosen] = useState(0);
  const client = SAMPLES[chosen];
  const root = useRef<HTMLDivElement>(null);
  useSmoothScroll();

  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      // Opening: the promise rises line by line and the stage opens under it.
      SplitText.create('.ws-h1', {
        type: 'lines', mask: 'lines', linesClass: 'ws-line', autoSplit: true,
        onSplit: (s) => gsap.from(s.lines, { yPercent: 105, duration: 1.1, stagger: 0.1, ease: 'expo.out' }),
      });
      gsap.from('.ws-hero-side > *', { y: 24, opacity: 0, duration: 0.9, stagger: 0.08, delay: 0.25, ease: 'expo.out' });
      gsap.from('.ws-stage-stick', { clipPath: 'inset(0 0 100% 0)', duration: 1.3, delay: 0.15, ease: 'expo.inOut', clearProps: 'clipPath' });

      // The story lights up word by word, at the reader's own speed.
      gsap.fromTo('.ws-story span', { opacity: 0.22 }, {
        opacity: 1, stagger: 0.1, ease: 'none',
        scrollTrigger: { trigger: '.ws-story', start: 'top 72%', end: 'bottom 55%', scrub: 0.3 },
      });

      // The thin lines are drawn like construction lines as each part arrives.
      gsap.utils.toArray<HTMLElement>('.ws-rule').forEach((rule) => {
        gsap.from(rule, { scaleX: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: rule, start: 'top 92%' } });
      });
    });
    // The three books slide past each other, only where they stand side by side.
    gsap.matchMedia().add(`${MOTION_OK} and (min-width: 768px)`, () => {
      gsap.utils.toArray<HTMLElement>('.ws-look-pages').forEach((pages, i) => {
        const far = [-10, -30, -18][i];
        gsap.to(pages, {
          yPercent: far, ease: 'none',
          scrollTrigger: { trigger: '.ws-looks', start: 'top 45%', end: 'bottom top', scrub: true },
        });
      });
    });
  }, { scope: root });

  const brand = { '--brand': FIELD_LOOKS[chosen].brand } as CSSProperties;

  return (
    <div className="ws" ref={root} style={brand}>
      <a className="ws-skip" href="#main" onClick={(e) => { e.preventDefault(); goTo('main'); }}>Skip to the page</a>
      <header className="ws-bar">
        <div className="ws-frame ws-bar-in">
          <PartLink id="top" className="ws-mark">Brand Book</PartLink>
          <nav className="ws-bar-parts" aria-label="Parts of this page">
            {PARTS.map((p) => <PartLink key={p.id} id={p.id}>{p.name}</PartLink>)}
          </nav>
          <nav className="ws-bar-in-out" aria-label="Account">
            <a className="ws-plain" href={LOG_IN_HREF}>Log in</a>
            <StartFree />
          </nav>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <div className="ws-frame">
          <section id="top" className="ws-hero" aria-labelledby="ws-h1">
            <h1 id="ws-h1" className="ws-h1">Your client’s brand book, <br />done in minutes.</h1>
            <div className="ws-hero-side">
              <p className="ws-lead">
                Upload the logo they just approved and pick a template. You get an 11-page brand book
                in their colours and fonts, ready to send.
              </p>
              <div className="ws-ask">
                <StartFree big />
                <span>Free for your first client. No card.</span>
              </div>
            </div>
          </section>

          <Stage clients={SAMPLES} chosen={chosen} onChoose={setChosen} />
          <p className="ws-stage-note">Three made-up clients. Every page is real, drawn by Brand Book from the logo you pick.</p>

          <section className="ws-story" aria-label="Why Brand Book">
            {STORY.map((p) => <p key={p}>{p.split(' ').map((w, i) => <span key={i}>{w} </span>)}</p>)}
            <p className="is-answer">{'Brand Book lays them out for you.'.split(' ').map((w, i) => <span key={i}>{w} </span>)}</p>
          </section>

          <section id="how" className="ws-part" tabIndex={-1} aria-labelledby="ws-how">
            <i className="ws-rule" />
            <h2 id="ws-how" className="ws-h2">From approved logo to finished book in one sitting.</h2>
            <ol className="ws-steps">
              <li>
                <ReadLogo client={client} />
                <h3>Add the client</h3>
                <p>Type the business name and drop in the SVG logo. The colours come straight out of it.</p>
              </li>
              <li>
                <PickTemplate client={client} />
                <h3>Pick a template</h3>
                <p>See all three with your client’s own logo before you choose. You can switch later.</p>
              </li>
              <li>
                <GetFiles client={client} />
                <h3>Download and send</h3>
                <p>One PDF, or a picture of every page. Both ready to attach to the email they’re waiting for.</p>
              </li>
            </ol>
          </section>

          <section className="ws-part" aria-labelledby="ws-change">
            <i className="ws-rule" />
            <h2 id="ws-change" className="ws-h2">Change one thing. The whole book follows.</h2>
            <div className="ws-grid">
              <article className="ws-cell is-wide is-tint">
                <TryColour key={client.id} client={client} />
                <h3>Try another colour</h3>
                <p>Every page picks it up, and the words on it switch to light or dark so they stay easy to read.</p>
              </article>
              <article className="ws-cell">
                <TryFonts key={client.id} client={client} />
                <h3>Fonts that already get along</h3>
                <p>Four pairings for each template. Choose a voice and skip the hunt.</p>
              </article>
              <article className="ws-cell">
                <LogoVersions client={client} />
                <h3>One logo, four versions</h3>
                <p>All made from the one SVG. Pro downloads them as files that open in Figma.</p>
              </article>
              <article className="ws-cell is-wide is-tint">
                <AddPage client={client} />
                <h3>Add the page they ask for next</h3>
                <p>It arrives in the same look, with the page numbers already put right.</p>
              </article>
            </div>
          </section>

          <section className="ws-part ws-part-looks" aria-labelledby="ws-looks">
            <i className="ws-rule" />
            <h2 id="ws-looks" className="ws-h2">Same logo, three very different books.</h2>
            <Looks client={client} />
          </section>

          <section id="price" className="ws-part" tabIndex={-1} aria-labelledby="ws-price">
            <i className="ws-rule" />
            <h2 id="ws-price" className="ws-h2">Start free. Pay once when the work comes in.</h2>
            <div className="ws-plans">
              <article>
                <h3>Free</h3>
                <p className="ws-price">{naira(0)}</p>
                <p className="ws-price-note">For your first client.</p>
                <ul>{FREE_GIVES.map((g) => <li key={g}><Check size={20} strokeWidth={1.75} aria-hidden />{g}</li>)}</ul>
              </article>
              <article className="is-pro">
                <h3>Pro</h3>
                <p className="ws-price">{naira(PRO_PRICE_NAIRA)}</p>
                <p className="ws-price-note">Paid once, for one year. It doesn’t renew by itself.</p>
                <ul>{PRO_GIVES.map((g) => <li key={g}><Check size={20} strokeWidth={1.75} aria-hidden />{g}</li>)}</ul>
              </article>
            </div>
          </section>

          <section id="questions" className="ws-part ws-questions" tabIndex={-1} aria-labelledby="ws-questions">
            <i className="ws-rule" />
            <h2 id="ws-questions" className="ws-h2">Before you start.</h2>
            <div>
              {QUESTIONS.map(({ q, a }) => (
                <details key={q} name="questions">
                  <summary>{q}<Plus size={20} strokeWidth={1.75} aria-hidden /></summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="ws-close" aria-labelledby="ws-close">
            <Field look={OWN_LOOK} />
            <div className="ws-close-in">
              <h2 id="ws-close" className="ws-h2">Your client said yes to the logo. Send the book today.</h2>
              <StartFree big />
            </div>
          </section>
        </div>
      </main>

      <footer className="ws-frame ws-foot">
        <span className="ws-mark">Brand Book</span>
        <span>Brand books for freelance brand designers.</span>
        <nav aria-label="Footer">
          <a className="ws-plain" href={LOG_IN_HREF}>Log in</a>
          <a className="ws-plain" href={START_HREF}>Start free</a>
        </nav>
      </footer>
    </div>
  );
}
