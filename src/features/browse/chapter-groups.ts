import type { Chapter, ChapterSection } from '@/content';

export type ChapterGroup = {
  /** Stable key, e.g. "1-history". */
  key: string;
  part: 1 | 2;
  section?: ChapterSection;
  chapters: Chapter[];
};

/**
 * Splits a subject's chapters (already in textbook order) into the groups a teacher
 * sees in the book: Part 1 / Part 2, and for Social Science also History, Civics and
 * Geography. A new group starts whenever the part or the section changes.
 */
export function groupChapters(chapters: Chapter[]): ChapterGroup[] {
  const groups: ChapterGroup[] = [];
  for (const chapter of chapters) {
    const last = groups[groups.length - 1];
    if (last && last.part === chapter.part && last.section === chapter.section) {
      last.chapters.push(chapter);
    } else {
      groups.push({
        key: `${chapter.part}-${chapter.section ?? 'all'}`,
        part: chapter.part,
        section: chapter.section,
        chapters: [chapter],
      });
    }
  }
  return groups;
}
