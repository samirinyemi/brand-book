import { memo } from 'react';
import { BookPage, PageFrame } from '../components/book';
import type { Client } from '../lib/client';
import { getTemplate } from '../templates';

/** One real page of a sample client's brand book, drawn by its template: never a picture. */
export const RealPage = memo(function RealPage({ client, pageId }: { client: Client; pageId: string }) {
  const template = getTemplate(client.templateId);
  const pairing = template.pairings.find((p) => p.id === client.pairingId) ?? template.pairings[0];
  // Ready-made layouts (Letterhead and the rest) come after the template's own pages.
  const all = [...template.pages, ...template.layouts.filter((l) => l.id === pageId)];
  const index = Math.max(0, all.findIndex((p) => p.id === pageId));
  const page = all[index];
  const book = all.map((p) => ({ title: p.title, section: p.section }));
  return (
    <PageFrame width={template.tokens.page.width} height={template.tokens.page.height}
      label={`${page.title} page from ${client.name}’s brand book, in the ${template.name} template`}>
      <BookPage template={template} client={client} pairing={pairing}>
        <page.Page client={client} pairing={pairing} number={index + 1} total={all.length} section={page.section} book={book} />
      </BookPage>
    </PageFrame>
  );
});
