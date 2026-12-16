import { studio } from './studio';
import type { Template } from './types';

/** Every template that is ready. Templates 2 and 3 join this list. */
export const templates: Template[] = [studio];

export function getTemplate(id: string): Template {
  return templates.find((t) => t.id === id) ?? templates[0];
}
