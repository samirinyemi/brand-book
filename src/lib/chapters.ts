import type { ResolvedSection, SectionType } from './sections';

/**
 * Chapters group the book's sections for the side menu: Logo holds the logo,
 * its family and the wrong ways; Colour holds the palette, contrast and data
 * colours; and so on. A chapter follows the book's own order, so moving a
 * section moves it in the menu too.
 */
export type ChapterId = 'introduction' | 'logo' | 'colour' | 'type' | 'graphics' | 'imagery' | 'voice' | 'applications' | 'downloads';

export const CHAPTERS: Record<ChapterId, { title: string; line: string }> = {
  introduction: { title: 'Introduction', line: 'Who the brand is and what it stands for.' },
  logo: { title: 'Logo', line: 'The mark, its versions, and how to use it well.' },
  colour: { title: 'Colour', line: 'The palette, how much of each, and which colours read together.' },
  type: { title: 'Typography', line: 'The typefaces and how they are set.' },
  graphics: { title: 'Graphics and motion', line: 'The grid, icons, patterns and how things move.' },
  imagery: { title: 'Imagery', line: 'The pictures that belong to the brand.' },
  voice: { title: 'Voice', line: 'How the brand sounds when it speaks.' },
  applications: { title: 'Applications', line: 'The brand at work, from cards to screens.' },
  downloads: { title: 'Downloads', line: 'Every file, ready to use.' },
};

/** The chapter each kind belongs to. A blank section, or People and history, joins the chapter before it. */
const CHAPTER_OF: Partial<Record<SectionType, ChapterId>> = {
  introduction: 'introduction', foundations: 'introduction', statement: 'introduction', principles: 'introduction',
  logo: 'logo', family: 'logo', misuse: 'logo',
  colour: 'colour', accessibility: 'colour', datacolour: 'colour',
  typography: 'type',
  grid: 'graphics', iconography: 'graphics', pattern: 'graphics', motion: 'graphics',
  imagery: 'imagery',
  voice: 'voice',
  applications: 'applications', stationery: 'applications', digital: 'applications', social: 'applications',
  physical: 'applications', email: 'applications', slides: 'applications', gallery: 'applications',
  assets: 'downloads',
};

/** The chapter a kind of section belongs to, or none for a blank section or People and history. */
export function chapterIdOf(type: SectionType): ChapterId | undefined {
  return CHAPTER_OF[type];
}

export interface Chapter {
  /** Unique in the book: the key of its first section. */
  key: string;
  id: ChapterId;
  title: string;
  line: string;
  /** 1, 2, 3… in the book's order. */
  number: number;
  sections: ResolvedSection[];
}

/** The book's sections in chapters, in order. Sections of one chapter that sit apart in the book make two runs of it. */
export function chaptersOf(sections: ResolvedSection[]): Chapter[] {
  const out: Chapter[] = [];
  for (const s of sections) {
    const last = out[out.length - 1];
    const id = CHAPTER_OF[s.type] ?? last?.id ?? 'introduction';
    if (last && last.id === id) { last.sections.push(s); continue; }
    out.push({ key: s.key, id, ...CHAPTERS[id], number: out.length + 1, sections: [s] });
  }
  return out;
}

/** The chapter a section sits in. */
export function chapterOfSection(chapters: Chapter[], key: string | undefined): Chapter | undefined {
  return chapters.find((c) => c.sections.some((s) => s.key === key));
}

export const chapterDomId = (key: string) => `chapter-${key}`;
