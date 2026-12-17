import { useState } from 'react';
import { Loader2, RotateCcw, Sparkles } from 'lucide-react';
import type { Client } from '../lib/client';
import type { Pairing } from '../templates/types';
import type { Draft } from '../lib/draft-schema';
import { requestDraft } from '../lib/draft-apply';

const MESSAGES = {
  off: 'Drafting with AI is not switched on here yet. It works once Brand Book is live with AI turned on.',
  offline: "Couldn't reach Brand Book. Check your connection and try again.",
  failed: "The draft didn't come through. Try again, or write the words on the page.",
  busy: 'Too many drafts at once. Wait a minute and try again.',
} as const;

/** "Draft the words": a few sentences in, every section's words out, each marked for checking. */
export function DraftWords({ client, pairing, onDraft, onUndo }: {
  client: Client; pairing: Pairing;
  onDraft: (d: Draft) => void;
  /** Put the whole book back as it was before the draft. */
  onUndo: (before: Client) => void;
}) {
  const [about, setAbout] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [before, setBefore] = useState<Client | null>(null);
  const ready = about.trim().length >= 10;

  async function draft() {
    if (!ready || busy) return;
    setBusy(true);
    setMessage(null);
    const result = await requestDraft(client, pairing, about);
    setBusy(false);
    if (!result.ok) { setMessage(MESSAGES[result.reason]); return; }
    // A copy of the book from before the AI touched it, so one click puts it all back.
    setBefore(client);
    onDraft(result.draft);
    setMessage('Done. Each drafted section is marked "Drafted, check it" until you say it looks right.');
  }

  return (
    <div className="dw-draft">
      <label className="t-label t-muted" htmlFor="draft-about">Draft the words</label>
      <textarea id="draft-about" className="dw-draft-field" rows={4} maxLength={1500} value={about}
        placeholder={`Tell us about ${client.name} in a few sentences: what it does, who it's for, how it should feel.`}
        onChange={(e) => setAbout(e.target.value)} />
      <div className="dw-draft-row">
        <button className="btn btn-primary" onClick={draft} disabled={!ready || busy}>
          {busy ? <Loader2 size={16} strokeWidth={1.75} className="spin" aria-hidden /> : <Sparkles size={16} strokeWidth={1.75} aria-hidden />}
          {busy ? 'Drafting…' : 'Draft the words'}
        </button>
        {before && !busy && (
          <button className="btn btn-quiet" onClick={() => { onUndo(before); setBefore(null); setMessage('Put back as it was before the draft.'); }}>
            <RotateCcw size={16} strokeWidth={1.75} aria-hidden />Undo the draft
          </button>
        )}
      </div>
      <span className="t-small t-muted" role="status" aria-live="polite">
        {message ?? 'AI writes the statement, principles, tone of voice and the line under every section. You check each one.'}
      </span>
    </div>
  );
}
