import { indexManual } from './index-manual';
import { marquee } from './marquee';
import { studio } from './studio';
import type { Template } from './types';

/** Every template that is ready, in the order Choose template shows them. */
export const templates: Template[] = [studio, indexManual, marquee];

export function getTemplate(id: string): Template {
  return templates.find((t) => t.id === id) ?? templates[0];
}
