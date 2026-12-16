import { indexManual } from './index-manual';
import { studio } from './studio';
import type { Template } from './types';

/** Every template that is ready. Template 3 joins this list. */
export const templates: Template[] = [studio, indexManual];

export function getTemplate(id: string): Template {
  return templates.find((t) => t.id === id) ?? templates[0];
}
