/*
 * Choose template: after New client, every template that is ready, each with
 * the client's logo, name and colours already in it, so the designer picks the
 * look by seeing their own client in it.
 */
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BookPage, PageFrame } from '../components/book';
import type { Client } from '../lib/client';
import { templates } from '../templates';
import type { Template } from '../templates/types';

export function ChooseTemplateScreen({ client, onBack, onPick }: {
  client: Client;
  onBack: () => void;
  onPick: (template: Template) => void;
}) {
  // Drawing every template's pages takes a moment: show the note first.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let second = 0;
    const first = requestAnimationFrame(() => { second = requestAnimationFrame(() => setReady(true)); });
    return () => { cancelAnimationFrame(first); cancelAnimationFrame(second); };
  }, []);

  return (
    <div className="ct">
      <div className="ct-inner">
        <button type="button" className="btn btn-quiet btn-sm ct-back" onClick={onBack}>
          <ArrowLeft size={16} strokeWidth={1.75} aria-hidden /> Back to {client.name}
        </button>
        <header className="ct-head">
          <h1 className="t-title">Choose template</h1>
          <p className="t-small t-muted">Each one is a full brand book. You can switch later and keep everything you change.</p>
        </header>
        {!ready && <p className="ct-loading t-small t-muted" role="status">Putting your logo in each template…</p>}
        <ul className="ct-grid" aria-busy={!ready}>
          {templates.map((t) => {
            const pairing = t.pairings[0];
            const draft = { ...client, templateId: t.id, pairingId: pairing.id };
            const book = t.pages.map((p) => ({ title: p.title, section: p.section }));
            const shown = [t.pages[0], t.pages[1]].filter(Boolean);
            return (
              <li key={t.id}>
                <button type="button" className={`ct-card${ready ? '' : ' is-ghost'}`} onClick={() => onPick(t)} disabled={!ready}
                  aria-label={`Use ${t.name}: ${t.description}`}>
                  <span className="ct-pages" aria-hidden>
                    {shown.map((p, i) => (
                      <span key={p.id} className={`ct-page${i === 0 ? ' is-cover' : ''}`}>
                        {ready && (
                          <PageFrame width={t.tokens.page.width} height={t.tokens.page.height}>
                            <BookPage template={t} client={draft} pairing={pairing}>
                              <p.Page client={draft} pairing={pairing} number={i + 1} total={t.pages.length} section={p.section} book={book} />
                            </BookPage>
                          </PageFrame>
                        )}
                      </span>
                    ))}
                  </span>
                  <span className="ct-text">
                    <span className="ct-name">
                      <strong>{t.name}</strong>
                      <span className="t-small t-muted">{t.pages.length} pages · {pairing.heading.name} and {pairing.body.name}</span>
                    </span>
                    <span className="t-small t-muted">{t.description}</span>
                  </span>
                  <span className="ct-use">Use {t.name} <ArrowRight size={16} strokeWidth={1.75} aria-hidden /></span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
