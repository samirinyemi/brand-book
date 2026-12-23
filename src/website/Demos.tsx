/*
 * The small working pieces of the website. Each one is the product doing its
 * job on the chosen client: real colours read from the logo, real templates,
 * real pairings and real logo versions.
 */
import { FileImage, FileText, Upload } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { fitLogo, LogoMark } from '../components/book';
import type { Client } from '../lib/client';
import { slug } from '../lib/files';
import { findSymbol } from '../lib/logo-versions';
import { getTemplate, templates } from '../templates';
import { RealPage } from './RealPage';
import { gsap, MOTION_OK, useGSAP } from './scroll';

const inTemplate = (client: Client, id: string): Client => {
  const t = getTemplate(id);
  return { ...client, templateId: t.id, pairingId: t.pairings[0].id };
};

/** Step 1: guide lines find the logo's edges, then its colours come out of it. */
export function ReadLogo({ client }: { client: Client }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.timeline({ defaults: { ease: 'expo.out' }, scrollTrigger: { trigger: root.current, start: 'top 78%' } })
        .from('.ws-guide-x', { scaleX: 0, duration: 0.9, stagger: 0.08 })
        .from('.ws-guide-y', { scaleY: 0, duration: 0.9, stagger: 0.08 }, '<')
        .from('.ws-read li', { y: -92, scale: 0.3, opacity: 0, duration: 0.8, stagger: 0.09 }, '<0.35');
    });
  }, { scope: root, dependencies: [client.id], revertOnUpdate: true });
  return (
    <div className="ws-demo ws-demo-read" ref={root}>
      <div className="ws-guides">
        <LogoMark logo={client.logo} {...fitLogo(client.logo, 220, 74)} />
        <i className="ws-guide-x" /><i className="ws-guide-x is-end" /><i className="ws-guide-y" /><i className="ws-guide-y is-end" />
      </div>
      <p className="ws-file"><Upload size={16} strokeWidth={1.75} aria-hidden />{client.logo.fileName}</p>
      <ul className="ws-read" aria-label="Colours read from the logo">
        {client.colours.map((c) => <li key={c.hex}><i style={{ background: c.hex }} /><code>{c.hex}</code></li>)}
      </ul>
    </div>
  );
}

/** Step 2: the same client's cover in each template. */
export function PickTemplate({ client }: { client: Client }) {
  const [id, setId] = useState('index');
  const root = useRef<HTMLDivElement>(null);
  const mine = useMemo(() => inTemplate(client, id), [client, id]);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.from('.ws-pick-page', { clipPath: 'inset(0 0 100% 0)', duration: 0.7, ease: 'expo.out', clearProps: 'clipPath' });
    });
  }, { scope: root, dependencies: [id], revertOnUpdate: true });
  return (
    <div className="ws-demo ws-demo-pick" ref={root}>
      <div className="ws-page ws-pick-page"><RealPage client={mine} pageId="cover" /></div>
      <div className="ws-tabs" role="group" aria-label="Template">
        {templates.map((t) => <button key={t.id} type="button" aria-pressed={t.id === id} onClick={() => setId(t.id)}>{t.name}</button>)}
      </div>
    </div>
  );
}

/** Step 3: the files a designer gets, by their real names. */
export function GetFiles({ client }: { client: Client }) {
  const root = useRef<HTMLDivElement>(null);
  const name = slug(client.name);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.from('.ws-out > *', {
        yPercent: 60, rotate: 0, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'expo.out',
        scrollTrigger: { trigger: root.current, start: 'top 78%' },
      });
    });
  }, { scope: root });
  return (
    <div className="ws-demo ws-demo-files" ref={root}>
      <div className="ws-out">
        {['business-card', 'colours', 'cover'].map((id) => <div key={id} className="ws-page"><RealPage client={client} pageId={id} /></div>)}
      </div>
      <ul className="ws-files" aria-label="Files">
        <li><FileText size={18} strokeWidth={1.75} aria-hidden /><span>{name}</span><span className="ws-file-end">-brand-book.pdf</span></li>
        <li><FileImage size={18} strokeWidth={1.75} aria-hidden /><span>{name}</span><span className="ws-file-end">-brand-book-png.zip</span></li>
      </ul>
    </div>
  );
}

const TRY_COLOURS = [
  { name: 'Blue', hex: '#2B4BD0' }, { name: 'Marigold', hex: '#F2B62B' }, { name: 'Pink', hex: '#F3A9C4' },
  { name: 'Plum', hex: '#5A2347' }, { name: 'Mint', hex: '#A9DDC3' },
];

/** Change the first colour and two real pages follow, words included. */
export function TryColour({ client }: { client: Client }) {
  const [hex, setHex] = useState<string | null>(null);
  const own = client.colours[0].hex;
  const now = hex ?? own;
  const mine = useMemo<Client>(
    () => ({ ...client, colours: client.colours.map((c, i) => (i === 0 ? { ...c, hex: now } : c)) }),
    [client, now],
  );
  return (
    <div className="ws-try">
      <div className="ws-try-pages">
        <div className="ws-page"><RealPage client={mine} pageId="colours" /></div>
        <div className="ws-page"><RealPage client={mine} pageId="social" /></div>
      </div>
      <div className="ws-swatches" role="group" aria-label="Primary colour">
        {[{ name: 'The logo’s own colour', hex: own }, ...TRY_COLOURS].map((c) => (
          <button key={c.name} type="button" aria-label={c.name} aria-pressed={now === c.hex} style={{ background: c.hex }} onClick={() => setHex(c.hex)} />
        ))}
        <code>{now}</code>
      </div>
    </div>
  );
}

export function TryFonts({ client }: { client: Client }) {
  const pairings = getTemplate(client.templateId).pairings;
  const [index, setIndex] = useState(1);
  const mine = useMemo(() => ({ ...client, pairingId: pairings[index].id }), [client, pairings, index]);
  return (
    <div className="ws-fonts">
      <div className="ws-page"><RealPage client={mine} pageId="typography" /></div>
      <div className="ws-font-list" role="group" aria-label="Font pairing">
        {pairings.map((p, i) => (
          <button key={p.id} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>
            <span style={{ fontFamily: p.heading.family, fontWeight: p.heading.weight }}>{p.heading.name}</span>
            <span style={{ fontFamily: p.body.family }}>{p.body.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function LogoVersions({ client }: { client: Client }) {
  const symbol = useMemo(() => findSymbol(client.logo) ?? client.logo, [client]);
  const size = fitLogo(client.logo, 150, 48);
  return (
    <ul className="ws-versions">
      <li><LogoMark logo={client.logo} {...size} /><span>Full colour</span></li>
      <li><LogoMark logo={client.logo} {...size} colour="#18181B" /><span>Black</span></li>
      <li className="is-dark"><LogoMark logo={client.logo} {...size} colour="#FFFFFF" /><span>White</span></li>
      <li className="is-brand"><LogoMark logo={symbol} {...fitLogo(symbol, 60, 60)} colour="#FFFFFF" /><span>Icon</span></li>
    </ul>
  );
}

const EXTRA = [
  { id: 'letterhead', name: 'Letterhead' }, { id: 'email-signature', name: 'Email signature' }, { id: 'logo-on-colour', name: 'Logo on colour' },
];

export function AddPage({ client }: { client: Client }) {
  const [id, setId] = useState('letterhead');
  return (
    <div className="ws-add">
      <div className="ws-page"><RealPage client={client} pageId={id} /></div>
      <div className="ws-tabs" role="group" aria-label="Page to add">
        {EXTRA.map((p) => <button key={p.id} type="button" aria-pressed={p.id === id} onClick={() => setId(p.id)}>{p.name}</button>)}
      </div>
    </div>
  );
}

/** The same client in all three templates, side by side. */
export function Looks({ client }: { client: Client }) {
  const books = useMemo(() => templates.map((t) => inTemplate(client, t.id)), [client]);
  return (
    <ul className="ws-looks">
      {books.map((c, i) => (
        <li key={templates[i].id}>
          <div className="ws-look-window">
            <div className="ws-look-pages">
              {['cover', 'logo', 'typography', 'business-card'].map((id) => <div key={id} className="ws-page"><RealPage client={c} pageId={id} /></div>)}
            </div>
          </div>
          <h3>{templates[i].name}</h3>
          <p>{templates[i].description}</p>
        </li>
      ))}
    </ul>
  );
}
