/*
 * Real-world documents the brand is applied to, drawn at their real size: an A4
 * letter and an email with its signature. Each template places them in its own
 * page, frame and notes (the Letterhead and Email signature layouts). Their
 * colours and fonts come from the book's variables, so they take the template's
 * look and the client's brand. Sizes here are the documents' own: an A4 sheet in
 * millimetres, an email at the width email apps show.
 */
import type { CSSProperties } from 'react';
import { fitLogo, LogoMark } from './book';
import type { Client } from '../lib/client';
import type { Pairing } from '../templates/types';

const v = (name: string) => `var(--bb-${name})`;
export const mmToPx = (mm: number) => (mm * 96) / 25.4;
export const webName = (name: string) => `${name.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'brand'}.com`;

/** A4 portrait, with 20 mm margins. */
export const LETTER = { widthMm: 210, heightMm: 297, marginMm: 20, logoWidthMm: 40, logoHeightMm: 16, bodyPt: 10.5 };
const ptToPx = (pt: number) => (pt * 96) / 72;

function longDate(): string {
  return new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** A light logo would vanish on white paper, so it goes Dark there. */
const paperInk = (client: Client) => (client.logo.tone === 'light' ? 'var(--bb-dark)' : undefined);

export function Letter({ client, pairing }: { client: Client; pairing: Pairing }) {
  const w = mmToPx(LETTER.widthMm);
  const h = mmToPx(LETTER.heightMm);
  const pad = mmToPx(LETTER.marginMm);
  const body = ptToPx(LETTER.bodyPt);
  const small = body * 0.8;
  const site = webName(client.name);
  const para: CSSProperties = { margin: 0 };
  return (
    <div style={{
      width: w, height: h, background: v('light'), color: v('dark'), padding: pad,
      display: 'flex', flexDirection: 'column', fontFamily: v('body'), fontSize: body, lineHeight: `${body * 1.5}px`,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: pad }}>
        <LogoMark logo={client.logo} {...fitLogo(client.logo, mmToPx(LETTER.logoWidthMm), mmToPx(LETTER.logoHeightMm))} colour={paperInk(client)} />
        <div style={{ textAlign: 'right', fontSize: small, lineHeight: `${small * 1.5}px`, color: v('muted') }}>
          <div style={{ color: v('dark'), fontWeight: v('body-strong') as unknown as number }}>{client.name}</div>
          <div>Street address</div>
          <div>City, Country</div>
        </div>
      </div>
      <div style={{ marginTop: pad * 1.2 }}>
        <div>{longDate()}</div>
        <div style={{ marginTop: body * 1.5 }}>Name Surname<br />Company<br />Street address<br />City</div>
      </div>
      <div style={{ marginTop: pad * 0.8, display: 'flex', flexDirection: 'column', gap: body, maxWidth: w - 2 * pad - mmToPx(20) }}>
        <div style={{ fontFamily: v('head'), fontWeight: v('head-weight') as unknown as number, fontSize: body * 1.6, lineHeight: `${body * 2}px` }}>
          The subject of the letter
        </div>
        <p style={para}>Dear Name,</p>
        <p style={para}>This is how a letter from {client.name} looks. The logo sits at the top left with room around it, the address sits at the top right, and the letter itself is set in {pairing.body.name} at {LETTER.bodyPt} pt, so it reads easily on paper and on screen.</p>
        <p style={para}>Keep letters to one page where you can. A second page leaves out the logo and the address, and keeps the footer.</p>
        <p style={para}>Kind regards,</p>
        <p style={{ ...para, marginTop: body }}>Name Surname<br /><span style={{ color: v('muted') }}>Job title</span></p>
      </div>
      <div style={{ flex: 1 }} />
      <div style={{
        borderTop: `2px solid ${v('primary')}`, paddingTop: small, display: 'flex', justifyContent: 'space-between',
        fontSize: small, lineHeight: `${small * 1.5}px`, color: v('muted'),
      }}>
        <span>+234 800 000 0000</span>
        <span>hello@{site}</span>
        <span style={{ color: v('primary-ink') }}>{site}</span>
      </div>
    </div>
  );
}

/** Email apps show messages about this wide, and most can't load a brand's own fonts. */
export const EMAIL = { width: 600, height: 400, logoWidth: 120, logoHeight: 40, safeFont: 'Arial, Helvetica, sans-serif' };

export function EmailMessage({ client }: { client: Client }) {
  const site = webName(client.name);
  const muted = v('muted');
  const row: CSSProperties = { display: 'flex', gap: 12, padding: '10px 24px', borderBottom: `1px solid ${v('rule')}`, fontSize: 13, lineHeight: '18px' };
  return (
    <div style={{ width: EMAIL.width, height: EMAIL.height, background: '#FFFFFF', color: '#1F1F1F', fontFamily: EMAIL.safeFont }}>
      <div style={row}><span style={{ color: muted, width: 56 }}>To</span><span>name@company.com</span></div>
      <div style={row}><span style={{ color: muted, width: 56 }}>Subject</span><span>Following up on our call</span></div>
      <div style={{ padding: '20px 24px 28px', fontSize: 14, lineHeight: '22px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <span>Hi Name,</span>
        <span>Thanks for your time today. I’ve put the next steps below and I’ll send the files by Friday.</span>
        <span>Best,</span>
        <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div>
            <div style={{ fontSize: 15, lineHeight: '20px', fontWeight: 700 }}>Name Surname</div>
            <div style={{ fontSize: 13, lineHeight: '18px', color: '#5F5F5F' }}>Job title, {client.name}</div>
          </div>
          <div style={{ width: 40, height: 2, background: v('primary') }} />
          <LogoMark logo={client.logo} {...fitLogo(client.logo, EMAIL.logoWidth, EMAIL.logoHeight)} colour={paperInk(client)} />
          <div style={{ fontSize: 12, lineHeight: '18px', color: '#5F5F5F' }}>
            +234 800 000 0000 · hello@{site} · <span style={{ color: v('primary-ink') }}>{site}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
