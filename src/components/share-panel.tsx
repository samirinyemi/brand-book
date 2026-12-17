import { useEffect, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, X } from 'lucide-react';
import type { Client } from '../lib/client';
import { shareLink } from '../lib/share';

/** Long links can be cut short by some chat and email apps. */
const LONG = 8000;

/** The Share panel: a link the client opens to read the guide, view only. */
export function SharePanel({ client, onClose }: { client: Client; onClose: () => void }) {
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

  async function copy() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link.url);
    } catch {
      field.current?.select();
      document.execCommand('copy');
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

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
        <button className="btn btn-primary share-copy" onClick={copy} disabled={!link}>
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
        The whole brand is inside the link, so nothing is stored on a server. Change the brand and you need a new link.
        {link && link.url.length > LONG && ' This logo makes a long link, which some chat apps cut short; if it doesn’t open, send the Brand site file from Assets instead.'}
        {link && link.droppedFonts.length > 0 && ` Fonts you uploaded (${link.droppedFonts.join(', ')}) don't travel in a link, so it shows the look's own fonts in their place.`}
      </p>
    </div>
  );
}
