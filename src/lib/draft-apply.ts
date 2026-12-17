/**
 * The app's side of "Draft the words": ask the server for a draft, and put the
 * words into the book. Drafted sections carry a mark until the designer says
 * they look right, so nothing the AI wrote goes out unread.
 */
import type { Client } from './client';
import type { Pairing } from '../templates/types';
import { bookOf, newSection, type BookSection, type SectionType } from './sections';
import { draftSchema, INTRO_SECTIONS, type Draft, type DraftRequest } from './draft-schema';

/** The mark on a drafted section, kept with its words. */
export const DRAFTED = 'drafted';

export type DraftResult =
  | { ok: true; draft: Draft }
  | { ok: false; reason: 'off' | 'offline' | 'failed' | 'busy' };

export async function requestDraft(client: Client, pairing: Pairing, about: string): Promise<DraftResult> {
  const body: DraftRequest = {
    name: client.name.slice(0, 80),
    about: about.trim().slice(0, 1500),
    colours: client.colours.slice(0, 8).map((c) => ({ name: c.name.slice(0, 40), hex: c.hex })),
    fonts: { heading: (client.fonts?.heading?.family ?? pairing.heading.name).slice(0, 60), body: (client.fonts?.body?.family ?? pairing.body.name).slice(0, 60) },
  };
  let res: Response;
  try {
    res = await fetch('/api/draft', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  } catch {
    return { ok: false, reason: 'offline' };
  }
  // 404: no server here (the local preview); 503: switched off on the server.
  if (res.status === 404 || res.status === 503) return { ok: false, reason: 'off' };
  if (res.status === 429) return { ok: false, reason: 'busy' };
  if (!res.ok) return { ok: false, reason: 'failed' };
  // A host with no AI function may answer with the app's own page instead.
  if (!(res.headers.get('content-type') ?? '').includes('json')) return { ok: false, reason: 'off' };
  const parsed = draftSchema.safeParse(await res.json().catch(() => null));
  return parsed.success ? { ok: true, draft: parsed.data } : { ok: false, reason: 'failed' };
}

/** Words for one section kind, from the draft. */
function wordsFor(type: SectionType, d: Draft): Record<string, string> {
  const intro: Record<string, string> = (INTRO_SECTIONS as readonly string[]).includes(type) ? { intro: d.intros[type as (typeof INTRO_SECTIONS)[number]] } : {};
  switch (type) {
    case 'statement': return { statement: d.statement };
    case 'principles': return { ...intro, ...d.principles };
    case 'voice': return { ...intro, ...d.voice };
    case 'typography': return { ...intro, 'sample-head': d.typography.head, 'sample-lead': d.typography.lead, 'sample-quote': d.typography.quote };
    case 'digital': return { ...intro, headline: d.headline };
    default: return intro;
  }
}

/**
 * Puts the draft into the book. The words sections (statement, principles,
 * voice) are added after the opening when the book doesn't have them. Moved
 * and resized items keep their places.
 */
export function applyDraft(client: Client, defaults: SectionType[], d: Draft): Client {
  let book: BookSection[] = bookOf(client, defaults).map((s) => ({ ...s }));
  const missing = (['statement', 'principles', 'voice'] as const).filter((t) => !book.some((s) => s.type === t));
  if (missing.length) {
    const at = book.findIndex((s) => s.type === 'introduction') + 1;
    const added: BookSection[] = [];
    for (const t of missing) added.push(newSection(t, [...book, ...added]));
    book = [...book.slice(0, at), ...added, ...book.slice(at)];
  }
  book = book.map((s) => {
    const words = wordsFor(s.type, d);
    if (!Object.keys(words).length) return s;
    return { ...s, text: { ...s.text, ...words, [DRAFTED]: '1' } };
  });
  return { ...client, book };
}

/** The designer has read a drafted section: take the mark off. */
export function confirmDraft(client: Client, defaults: SectionType[], key: string): Client {
  return {
    ...client,
    book: bookOf(client, defaults).map((s) => {
      if (s.key !== key || !s.text?.[DRAFTED]) return s;
      const text = { ...s.text };
      delete text[DRAFTED];
      return { ...s, text };
    }),
  };
}
