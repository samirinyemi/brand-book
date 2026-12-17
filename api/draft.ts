/**
 * POST /api/draft: drafts the brand book's words from a few sentences.
 *
 * Runs on Vercel next to the app and calls a Claude model through the Vercel
 * AI Gateway, which signs in on its own on Vercel (OIDC): there is no key in
 * the code or in the browser.
 *
 * Off until AI_DRAFT_ENABLED=1 is set in the project's settings on Vercel,
 * so nothing can spend money before a spending limit is in place.
 */
import { generateText, Output } from 'ai';
import { DRAFT_SYSTEM, draftPrompt, draftRequestSchema, draftSchema } from '../src/lib/draft-schema.js';

declare const process: { env: Record<string, string | undefined> };

const MODEL = 'anthropic/claude-sonnet-5.5';

export async function POST(request: Request): Promise<Response> {
  if (process.env.AI_DRAFT_ENABLED !== '1') {
    return Response.json({ error: 'off' }, { status: 503 });
  }
  const length = Number(request.headers.get('content-length') ?? 0);
  if (length > 8000) return Response.json({ error: 'too-big' }, { status: 413 });

  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: 'bad-request' }, { status: 400 }); }
  const parsed = draftRequestSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: 'bad-request' }, { status: 400 });

  try {
    const { output } = await generateText({
      model: MODEL,
      system: DRAFT_SYSTEM,
      prompt: draftPrompt(parsed.data),
      output: Output.object({ schema: draftSchema }),
    });
    return Response.json(output);
  } catch (err) {
    console.error('draft failed', err);
    return Response.json({ error: 'failed' }, { status: 502 });
  }
}
