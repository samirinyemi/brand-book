import { useEffect, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, Loader2, Radio, X } from 'lucide-react';
import type { Client } from '../lib/client';
import { liveUrl, makeLive, shareLink, stopLive, type LiveResult } from '../lib/share';

/** Long links can be cut short by some chat and email apps. */
const LONG = 8000;

/** The Share panel: a link the client opens to read the guide, view only. */
/** How the live link is doing: kept up to date by the brand book screen as you edit. */
export type LiveStatus = 'idle' | 'saving' | 'saved' | Exclude<LiveResult, { ok: true }>['reason'];

const LIVE_WORDS: Record<Exclude<LiveResult, { ok: true }>['reason'], string> = {
  off: 'Live links work once Brand Book is online with link storage switched on. Until then, use the link above.',
  offline: 'Couldn’t reach Brand Book. Check your connection; the link will catch up on your next change.',
  'too-big': 'This brand is too big for a live link. Try a smaller logo file.',
  gone: 'This live link has been taken down. Make a new one.',
  failed: 'Something went wrong. Try again in a moment.',
};

export function SharePanel({ client, onClose, onChange, liveStatus }: {
  client: Client; onClose: () => void; onChange: (c: Client) => void; liveStatus: LiveStatus;
}) {
  const [link, setLink] = useState<{ url: string; droppedFonts: string[] } | null>(null);
  const [copied, setCopied] = useState(false);
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let live = true;
    setLink(null);
    shareLink(client).then((l) => { if (live) setLink(l); });
    return () => { live = false; };
  }, [client]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [onClose]);

  async function copy(text = link?.url, which: 'link' | 'live' = 'link') {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      (which === 'live' ? liveField : field).current?.select();
      document.execCommand('copy');
    }
    if (which === 'live') { setLiveCopied(true); setTimeout(() => setLiveCopied(false), 1800); return; }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  // Live link: made on request, then kept up to date as the designer edits.
  const liveField = useRef<HTMLInputElement>(null);
  const [liveCopied, setLiveCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Exclude<LiveResult, { ok: true }>['reason'] | null>(null);
  async function startLive() {
    setBusy(true); setProblem(null);
    const r = await makeLive(client);
    setBusy(false);
    if (r.ok) onChange({ ...client, live: r.live });
    else setProblem(r.reason);
  }
  async function endLive() {
    setBusy(true); setProblem(null);
    const r = await stopLive(client);
    setBusy(false);
    // A link already gone is as good as taken down.
    if (r.ok || r.reason === 'gone') { const { live: _l, ...rest } = client; onChange(rest); }
    else setProblem(r.reason);
  }
  const shown = problem ?? (liveStatus !== 'idle' && liveStatus !== 'saving' && liveStatus !== 'saved' ? liveStatus : null);

  return (
    <div id="share" className="share-panel" role="dialog" aria-label="Share this guide">
      <div className="share-head">
        <h2 className="share-title">Share this guide</h2>
        <button className="btn-icon" aria-label="Close" onClick={onClose}><X size={18} strokeWidth={1.75} aria-hidden /></button>
      </div>
      <p className="share-text">
        Anyone with this link can read the guide and download its files. They can't change anything.
      </p>
      <div className="share-row">
        <input ref={field} className="share-field" readOnly value={link?.url ?? 'Making the link…'} aria-label="Share link" onFocus={(e) => e.currentTarget.select()} />
        <button className="btn btn-primary share-copy" onClick={() => copy()} disabled={!link}>
          {copied ? <Check size={16} strokeWidth={2} aria-hidden /> : <Copy size={16} strokeWidth={1.75} aria-hidden />}
          <span>{copied ? 'Copied' : 'Copy link'}</span>
        </button>
      </div>
      {link && (
        <a className="share-open" href={link.url} target="_blank" rel="noreferrer">
          <ExternalLink size={14} strokeWidth={1.75} aria-hidden />See it as your client will
        </a>
      )}
      <p className="share-note">
        The whole brand is inside this link, so nothing is stored on a server. Change the brand and you need a new link.
        {link && link.url.length > LONG && ' This logo makes a long link, which some chat apps cut short; if it doesn’t open, send the Brand site file from Assets instead.'}
        {link && link.droppedFonts.length > 0 && ` Fonts you uploaded (${link.droppedFonts.join(', ')}) don't travel in a link, so it shows the look's own fonts in their place.`}
      </p>

      <div className="share-live">
        <h3 className="share-sub"><Radio size={14} strokeWidth={1.75} aria-hidden />Live link</h3>
        {client.live ? (
          <>
            <p className="share-text">This link always shows the brand as it is now. Your changes reach it a moment after you make them.</p>
            <div className="share-row">
              <input ref={liveField} className="share-field" readOnly value={liveUrl(client.live.id)} aria-label="Live link" onFocus={(e) => e.currentTarget.select()} />
              <button className="btn btn-primary share-copy" onClick={() => copy(liveUrl(client.live!.id), 'live')}>
                {liveCopied ? <Check size={16} strokeWidth={2} aria-hidden /> : <Copy size={16} strokeWidth={1.75} aria-hidden />}
                <span>{liveCopied ? 'Copied' : 'Copy link'}</span>
              </button>
            </div>
            <div className="share-live-row">
              <span className="share-state-line" role="status">
                {liveStatus === 'saving' ? 'Updating…' : liveStatus === 'saved' ? 'Up to date' : shown ? '' : 'Up to date'}
              </span>
              <button className="btn btn-quiet" onClick={endLive} disabled={busy}>{busy ? <Loader2 size={14} className="spin" aria-hidden /> : null}Take the link down</button>
            </div>
          </>
        ) : (
          <>
            <p className="share-text">A link that stays the same and follows your edits, so your client always sees the latest. You can take it down at any time.</p>
            <button className="btn btn-secondary" onClick={startLive} disabled={busy}>
              {busy ? <Loader2 size={16} className="spin" aria-hidden /> : <Radio size={16} strokeWidth={1.75} aria-hidden />}Make a live link
            </button>
          </>
        )}
        {shown && <p className="share-note" role="alert">{LIVE_WORDS[shown]}</p>}
      </div>
    </div>
  );
}
