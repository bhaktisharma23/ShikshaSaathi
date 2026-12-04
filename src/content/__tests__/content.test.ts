/**
 * Content validation — run with `npm run validate-content` (also part of `npm test`).
 *
 * 1. The real bundled content must load and have zero validation errors.
 * 2. Deliberately broken copies must be caught, proving the validator works.
 */
import { buildContentStore, formatIssues, validateContent, type Chapter, type TopicContent } from '@/content';
import { rawAnimations, rawChapters, rawSubjects, rawTopics } from '@/content/registry';
import { AnimationsFile, ChaptersFile, SubjectsFile, TopicContent as TopicSchema } from '@/content/schema';
import { countMissingTranslations } from '@/content/validate';

const subjectsFile = SubjectsFile.parse(rawSubjects);
const chaptersFile = ChaptersFile.parse(rawChapters);
const chapters = chaptersFile.chapters;
const realTopics = rawTopics.map((t) => TopicSchema.parse(t));
const magnets = realTopics.find((t) => t.meta.id === 'sci-magnets')!;

/** Deep copy so each test can break its own version safely. */
const copy = (topic: TopicContent): TopicContent => JSON.parse(JSON.stringify(topic));
const errorsFor = (topic: TopicContent) =>
  validateContent(subjectsFile, [topic], chapters).filter((issue) => issue.severity === 'error');
const chapterErrors = (list: Chapter[]) =>
  formatIssues(validateContent(subjectsFile, [], list).filter((issue) => issue.severity === 'error'));

describe('bundled content', () => {
  it('passes schema checks and loads into the store', () => {
    const store = buildContentStore(rawSubjects, rawChapters, rawTopics, rawAnimations);
    expect(store.board.academicYear).toBe('2026-27');
    expect(store.subjects.map((s) => s.id)).toEqual(['maths', 'science', 'social-science']);
    expect(store.getTopicsForSubject('science').map((t) => t.id)).toContain('sci-magnets');
    expect(store.getTopic('does-not-exist')).toBeUndefined();
  });

  it('has no validation errors', () => {
    const errors = validateContent(subjectsFile, realTopics, chapters).filter((i) => i.severity === 'error');
    if (errors.length > 0) throw new Error(`\n${formatIssues(errors)}`);
  });

  it('prints remaining draft warnings (informational)', () => {
    const warnings = validateContent(subjectsFile, realTopics, chapters).filter((i) => i.severity === 'warning');
    // Not a failure: drafts may have warnings (e.g. missing Hindi). They become errors on publish.
    if (warnings.length > 0) console.info(`Draft warnings:\n${formatIssues(warnings)}`);
    expect(Array.isArray(warnings)).toBe(true);
  });

  it('marks every unpublished topic as sample', () => {
    for (const topic of realTopics) {
      if (topic.meta.status !== 'published') expect(topic.meta.isSample).toBe(true);
    }
  });
});

describe('validator catches broken content', () => {
  it('unknown learning objective in a question', () => {
    const broken = copy(magnets);
    broken.assessments!.questions[0].objectiveIds = ['sci-magnets-lo99'];
    expect(formatIssues(errorsFor(broken))).toMatch(/Unknown learning objective "sci-magnets-lo99"/);
  });

  it('correct answer that is not one of the options', () => {
    const broken = copy(magnets);
    const question = broken.assessments!.questions.find((q) => q.type === 'mcq')!;
    if (question.type === 'mcq' || question.type === 'true_false') question.correctOptionId = 'nope';
    expect(formatIssues(errorsFor(broken))).toMatch(/"nope" is not one of the options/);
  });

  it('correct option linked to a misconception', () => {
    const broken = copy(magnets);
    const question = broken.assessments!.questions[0];
    if (question.type === 'mcq' || question.type === 'true_false') {
      question.options.find((o) => o.id === question.correctOptionId)!.misconceptionId = 'sci-magnets-mc1';
    }
    expect(formatIssues(errorsFor(broken))).toMatch(/correct option cannot be linked/);
  });

  it('duplicate IDs', () => {
    const broken = copy(magnets);
    broken.assessments!.questions[1].id = broken.assessments!.questions[0].id;
    expect(formatIssues(errorsFor(broken))).toMatch(/Duplicate ID "sci-magnets-q01"/);
  });

  it('assessment pointing at a missing question', () => {
    const broken = copy(magnets);
    broken.assessments!.assessments[0].questionIds.push('sci-magnets-q99');
    expect(formatIssues(errorsFor(broken))).toMatch(/Unknown question "sci-magnets-q99"/);
  });

  it('topic ID with the wrong subject prefix', () => {
    const broken = copy(magnets);
    broken.meta.id = 'math-magnets';
    expect(formatIssues(errorsFor(broken))).toMatch(/must start with "sci-"/);
  });

  it('publishing without curriculum verification', () => {
    const broken = copy(magnets);
    broken.meta.status = 'published';
    broken.meta.isSample = false;
    broken.meta.curriculum.chapterRef = '';
    const text = formatIssues(errorsFor(broken));
    expect(text).toMatch(/verifiedBy/);
    expect(text).toMatch(/verifiedOn/);
    expect(text).toMatch(/chapterRef/);
    // Draft warnings such as missing Kannada become errors once published.
    expect(text).toMatch(/no Kannada translation/);
  });

  it('draft topic not marked as sample', () => {
    const broken = copy(magnets);
    broken.meta.isSample = false;
    expect(formatIssues(errorsFor(broken))).toMatch(/must be marked as sample/);
  });

  it('schema rejects a misspelled key', () => {
    const raw = JSON.parse(JSON.stringify(rawTopics[0]));
    raw.meta.objectivs = raw.meta.objectives;
    expect(() => buildContentStore(rawSubjects, rawChapters, [raw])).toThrow(/objectivs/);
  });
});

describe('countMissingTranslations()', () => {
  const sample = { a: { en: 'x', kn: 'ಕ' }, b: [{ en: 'y', hi: 'य' }, { en: 'z' }] };
  it('counts LocalizedText objects without Hindi', () => {
    expect(countMissingTranslations(sample, 'hi')).toBe(2);
  });
  it('counts LocalizedText objects without Kannada', () => {
    expect(countMissingTranslations(sample, 'kn')).toBe(2);
  });
});

describe('Karnataka State Board chapters', () => {
  const store = buildContentStore(rawSubjects, rawChapters, rawTopics);

  it('lists every chapter of the 2026-27 KTBS Class 6 textbooks', () => {
    // Counts checked against the official KTBS 2026-27 English-medium PDFs.
    expect(store.getChaptersForSubject('maths')).toHaveLength(10);
    expect(store.getChaptersForSubject('science')).toHaveLength(12);
    expect(store.getChaptersForSubject('social-science')).toHaveLength(24);
  });

  it('keeps textbook titles and parts exactly as printed', () => {
    expect(store.getChapter('math-ch10')?.title.en).toBe('The Other Side of Zero');
    expect(store.getChapter('sci-ch12')?.title.en).toBe('Beyond Earth');
    expect(store.getChapter('sst-ch14')?.title.en).toBe('Vijayanagara Empire and Bahamani Kingdom');
    expect(store.getChapter('math-ch06')?.part).toBe(2);
    expect(store.getChapter('sci-ch06')?.part).toBe(1);
    expect(store.getChapter('sst-ch12')?.part).toBe(2);
  });

  it('has Kannada and Hindi titles and summaries for every chapter', () => {
    for (const chapter of store.chapters) {
      expect(countMissingTranslations(chapter, 'kn')).toBe(0);
      expect(countMissingTranslations(chapter, 'hi')).toBe(0);
    }
  });

  it('links the Magnets lesson guide to Science chapter 4', () => {
    expect(store.getTopicsForChapter('sci-ch04').map((t) => t.id)).toEqual(['sci-magnets']);
  });

  it('catches a gap in chapter numbers', () => {
    expect(chapterErrors(chapters.filter((c) => c.id !== 'math-ch03'))).toMatch(/maths: expected chapter 3, found 4/);
  });

  it('catches a chapter ID that does not match its number', () => {
    const broken = chapters.map((c) => (c.id === 'sci-ch02' ? { ...c, id: 'sci-ch20' } : c));
    expect(chapterErrors(broken)).toMatch(/must have ID "sci-ch02"/);
  });

  it('catches a Social Science chapter without a section', () => {
    const broken = chapters.map((c) => (c.id === 'sst-ch01' ? { ...c, section: undefined } : c));
    expect(chapterErrors(broken)).toMatch(/need a section/);
  });

  it('catches an animation linked to an unknown chapter', () => {
    const animations = AnimationsFile.parse(rawAnimations).animations;
    const broken = animations.map((a, i) => (i === 0 ? { ...a, chapterId: 'math-ch99' } : a));
    const text = formatIssues(validateContent(subjectsFile, [], chapters, broken).filter((i) => i.severity === 'error'));
    expect(text).toMatch(/Unknown chapter "math-ch99"/);
    expect(text).toMatch(/must start with "math-ch99-anim"/);
  });

  it('catches a topic linked to an unknown chapter', () => {
    const broken = copy(magnets);
    broken.meta.chapterId = 'sci-ch99';
    expect(formatIssues(errorsFor(broken))).toMatch(/Unknown chapter "sci-ch99"/);
  });
});
