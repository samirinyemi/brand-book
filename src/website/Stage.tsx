/*
 * The stage: a real brand book on a field printed with the client's mark.
 * Scrolling turns its pages; choosing another logo changes the book, the field
 * and the whole website's colour. The book's place is a timeline from 0 (cover)
 * to 10 (last page), so scrolling and the page list drive the same thing.
 */
import { useEffect, useRef, useState } from 'react';
import { fitLogo, LogoMark } from '../components/book';
import type { Client } from '../lib/client';
import { FIELD_LOOKS } from '../lib/samples';
import { getTemplate } from '../templates';
import { Field, type Origin } from './Field';
import { RealPage } from './RealPage';
import { BAR, gsap, MOTION_OK, ScrollTrigger, scrollToY, useGSAP } from './scroll';

export function Stage({ clients, chosen, onChoose }: {
  clients: Client[]; chosen: number; onChoose: (index: number) => void;
}) {
  const client = clients[chosen];
  const pages = getTemplate(client.templateId).pages;
  const last = pages.length - 1;
  const root = useRef<HTMLDivElement>(null);
  const stick = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const [origin, setOrigin] = useState<Origin>();
  const book = useRef<{ tl: gsap.core.Timeline; st?: ScrollTrigger } | null>(null);

  useGSAP(() => {
    const leaves = gsap.utils.toArray<HTMLElement>('.ws-leaf');
    const shades = gsap.utils.toArray<HTMLElement>('.ws-shade');
    const show = (t: number) => {
      // Only the page in view and the one under it are drawn.
      const top = Math.min(last, Math.floor(t + 0.001));
      leaves.forEach((leaf, i) => { leaf.style.visibility = i === top || i === top + 1 ? 'visible' : 'hidden'; });
      setActive(Math.min(last, Math.round(t - 0.05)));
    };
    const tl = gsap.timeline({ paused: true, onUpdate: () => show(tl.time()) });
    for (let i = 0; i < last; i++) {
      const at = i + 0.2;
      tl.fromTo(leaves[i], { rotateY: 0 }, { rotateY: -90, duration: 0.65, ease: 'power1.in' }, at)
        .fromTo(shades[i], { opacity: 0 }, { opacity: 0.35, duration: 0.65, ease: 'power1.in', immediateRender: false }, at)
        .fromTo(shades[i + 1], { opacity: 0.4 }, { opacity: 0, duration: 0.65, ease: 'power2.out', immediateRender: false }, at);
    }
    tl.set({}, {}, last);
    show(0);
    book.current = { tl };

    gsap.matchMedia().add(MOTION_OK, () => {
      const st = ScrollTrigger.create({
        trigger: root.current, start: `top ${BAR}`, scrub: 0.4, animation: tl,
        end: () => `+=${root.current!.offsetHeight - stick.current!.offsetHeight}`,
      });
      book.current = { tl, st };
      return () => { book.current = { tl }; };
    });
  }, { scope: root });

  const open = (i: number) => {
    const b = book.current;
    if (!b) return;
    if (b.st) scrollToY(b.st.start + (i / last) * (b.st.end - b.st.start) + 1);
    else b.tl.time(i, false);
  };

  // On small screens the page names are a row that slides sideways: keep the open one in view.
  useEffect(() => {
    const row = list.current;
    const item = row?.children[active] as HTMLElement | undefined;
    if (row && item && row.scrollWidth > row.clientWidth) {
      row.scrollTo({ left: item.offsetLeft - (row.clientWidth - item.offsetWidth) / 2, behavior: 'smooth' });
    }
  }, [active]);

  return (
    <section id="book" className="ws-stage" ref={root} tabIndex={-1} aria-label="A real brand book, page by page">
      <div className="ws-stage-stick" ref={stick}>
        <Field look={FIELD_LOOKS[chosen]} origin={origin} />
        <div className="ws-logos" role="group" aria-label="Pick a logo">
          <p className="ws-panel ws-logos-say">Pick a logo. Everything follows it.</p>
          {clients.map((c, i) => (
            <button key={c.id} type="button" className="ws-logo" aria-pressed={i === chosen} aria-label={c.name}
              onClick={(e) => {
                const field = stick.current!.getBoundingClientRect();
                const b = e.currentTarget.getBoundingClientRect();
                setOrigin({
                  x: (b.left + b.width / 2 - field.left) / field.width,
                  y: (b.top + b.height / 2 - field.top) / field.height,
                });
                onChoose(i);
              }}>
              <LogoMark logo={c.logo} {...fitLogo(c.logo, 104, 34)} />
            </button>
          ))}
        </div>
        <div className="ws-book">
          {pages.map((p, i) => (
            <div key={i} className="ws-leaf" style={{ zIndex: pages.length - i }}>
              <RealPage client={client} pageId={p.id} />
              <span className="ws-shade" />
            </div>
          ))}
        </div>
        <ol className="ws-panel ws-names" ref={list} aria-label="Pages">
          {pages.map((p, i) => (
            <li key={p.id}>
              <button type="button" aria-current={i === active ? 'page' : undefined} onClick={() => open(i)}>{p.title}</button>
            </li>
          ))}
        </ol>
      </div>
      {/* The room the page turns take while the stage stays in view. */}
      <div className="ws-stage-room" aria-hidden />
    </section>
  );
}
