import type { AddedPage, Client } from './client';
import type { PageDef, Template } from '../templates/types';

export interface BookPageDef extends PageDef {
  /** Unique in this book: the template page's id, or "added-" and the added page's id. */
  key: string;
  added?: AddedPage;
}

export const addedKey = (a: AddedPage) => `added-${a.id}`;

/**
 * The book in order: the template's pages, with each added page placed right
 * after the page it was added from. A page added later from the same place goes
 * straight after that place too, so it always lands next to the page you were on.
 */
export function bookPages(template: Template, client: Client): BookPageDef[] {
  const out: BookPageDef[] = template.pages.map((p) => ({ ...p, key: p.id }));
  for (const a of client.added ?? []) {
    const layout = template.layouts.find((l) => l.id === a.layout);
    if (!layout) continue;
    const page: BookPageDef = { ...layout, key: addedKey(a), added: a };
    const at = out.findIndex((p) => p.key === a.after);
    out.splice(at === -1 ? out.length : at + 1, 0, page);
  }
  return out;
}
