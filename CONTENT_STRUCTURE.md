# ShikshaSaathi — Content Structure

> Status: **Karnataka State Board, Class 6, 2026-27** (switched from CBSE on 2026-12-04).
> The chapter list (§5) is checked against the official KTBS 2026-27 textbooks. Lesson guides must still pass the Curriculum Verification Step (§6) before they are published.

---

## 1. Principles

1. **Content is data, not code.** Every lesson, activity and question is a JSON file validated against a schema. Screens never contain educational text.
2. **Original writing only.** We write our own explanations aligned to learning outcomes. We never copy textbook passages, exercises or illustrations.
3. **Practical over generic.** "Explain fractions" is rejected by review. "Fold a roti/paper circle into 4 equal parts; hold up one part and ask: 'what part of the whole is this?'" is accepted.
4. **Affordable materials.** Chalk, slate, paper, leaves, stones, bottle caps, seeds, string, sticks, newspaper, local objects.
5. **Three languages.** Every teacher-facing and student-facing string has `en`, `kn` (Kannada) and `hi` (Hindi) fields. Kannada and Hindi are optional while drafting and required before publishing; the app falls back to English when one is missing and says so.
6. **Traceable.** Every topic records its curriculum source and who verified it.
7. **Honest labelling.** Unverified content shows a visible "Sample — not yet verified" badge in the app.

---

## 2. Hierarchy

```
Grade (6) · Board (Karnataka State Board, 2026-27)
 └─ Subject (3)                maths · science · social-science
     └─ Chapter                every chapter of the official KTBS textbook (chapters.json)
         └─ Topic (lesson guide, 0+ per chapter)  e.g. science/magnets → sci-ch04
         ├─ meta.json          ids, titles, verification, version
         ├─ preparation.json   Teacher Preparation Centre
         ├─ scenes.json        Visual Teaching Studio scene lessons
         ├─ activities.json    Classroom Activity Centre
         ├─ assessments.json   questions, quizzes, tests, worksheets, answer keys
         └─ misconceptions.json  shared by preparation, assessments and insights
```

### File location
```
src/content/data/
├─ subjects.json      board, subjects, textbook per subject
├─ chapters.json      all 46 chapters (number, book part, section, title, summary)
├─ animations.json    animated explainers: captions per step and on-screen labels (EN/KN/HI)
└─ subjects/
   ├─ maths/<topic-slug>/*.json
   ├─ science/<topic-slug>/*.json
   └─ social-science/<topic-slug>/*.json
```
`src/content/registry.ts` imports each file statically (Metro bundler needs static imports). A future "downloadable content pack" would use the same schema, read from the file system instead.

---

## 3. ID scheme

Stable, readable, never reused:

| Item | Pattern | Example |
|---|---|---|
| Subject | `<subject>` | `science` |
| Chapter | `<subj>-ch<nn>` (must match its number) | `sci-ch04` |
| Topic | `<subj>-<slug>` | `sci-magnets` |
| Learning objective | `<topic>-lo<n>` | `sci-magnets-lo2` |
| Misconception | `<topic>-mc<n>` | `sci-magnets-mc1` |
| Scene lesson | `<topic>-sl<n>` | `sci-magnets-sl1` |
| Activity | `<topic>-act<n>` | `sci-magnets-act3` |
| Question | `<topic>-q<nn>` | `sci-magnets-q07` |
| Option | `<question>-<a..d>` | `sci-magnets-q07-b` |
| Assessment | `<topic>-as<n>` | `sci-magnets-as1` |
| Media | `<topic>-m<n>` | `sci-magnets-m1` |

SQLite stores these IDs, so **an ID never changes meaning**. If a question is rewritten substantially, it gets a new ID.

---

## 4. Schema per file (summary)

`LocalizedText = { en: string; kn?: string; hi?: string }`

### chapters.json
```ts
{
  academicYear: "2026-27",
  sourceNote: string,            // where the list was checked, and what is not yet checked
  translationsVerified: boolean, // Kannada/Hindi titles checked by a teacher?
  chapters: {
    id, subjectId, number, part: 1 | 2,
    section?: "history" | "civics" | "geography",   // required for Social Science
    title: LocalizedText, summary: LocalizedText
  }[]
}
```

### animations.json
```ts
{
  translationsVerified: boolean,   // Kannada/Hindi captions checked by a teacher?
  animations: {
    id: "<chapterId>-anim<n>",      // e.g. "sci-ch04-anim1"
    chapterId, scene: "fractions" | "magnets" | "globe-map",
    title: LocalizedText, summary: LocalizedText,
    steps: { caption: LocalizedText }[],          // count must equal the scene's stepCount
    labels: Record<string, LocalizedText>         // every key the scene draws (e.g. "equator")
  }[]
}
```
The moving pictures are code in `src/features/animations/scenes/`; every word shown is in this file, so it can be translated and checked like any other content. A test fails if the steps or labels in the JSON do not match the scene code.

### meta.json
```ts
{
  id, subjectId, chapterId, grade: 6, order,
  title: LocalizedText, summary: LocalizedText,
  contentVersion: "0.1.0",
  status: "draft" | "curriculum_verified" | "pedagogy_reviewed" | "published",
  isSample: boolean,
  curriculum: {
    framework: "Karnataka State Board",
    source: string,          // e.g. "KTBS 2026-27, 6th English Science Part 1"
    chapterRef: string,      // chapter number/title as printed
    learningOutcomeRefs: string[],
    verifiedBy?: string, verifiedOn?: string, notes?: string
  },
  objectives: { id, text: LocalizedText, bloomLevel }[],
  prerequisites: LocalizedText[],
  suggestedDurationMinutes: number,
  periods: number
}
```

### preparation.json (Teacher Preparation Centre)
```ts
{
  overview: LocalizedText,
  materials: { name: LocalizedText, lowCostAlternative?: LocalizedText, quantity?: string }[],
  introduction: { hook: LocalizedText, script: LocalizedText, durationMinutes }[],
  teachingSteps: {
    order, title: LocalizedText, durationMinutes,
    teacherDoes: LocalizedText, studentsDo: LocalizedText,
    sayThis?: LocalizedText,          // sample teacher talk
    boardWork?: LocalizedText,        // what to write/draw on board
    checkForUnderstanding?: LocalizedText,
    objectiveIds: string[]
  }[],
  realLifeExamples: LocalizedText[],
  demonstrations: { title, materials, steps: LocalizedText[], safetyNote? }[],
  questionsToAsk: { text: LocalizedText, level: "recall"|"understand"|"apply"|"think", expectedAnswer?: LocalizedText }[],
  misconceptionIds: string[],
  alternativeMethods: { title, whenToUse: LocalizedText, description: LocalizedText }[],
  remedial: { forObjectiveId, strategy: LocalizedText, quickActivity?: LocalizedText }[]
}
```

### misconceptions.json
```ts
{ id, statement: LocalizedText, whyStudentsThinkThis: LocalizedText,
  howToSpot: LocalizedText, howToCorrect: LocalizedText, objectiveIds: string[] }[]
```

### scenes.json (Visual Teaching Studio)
```ts
{
  id, title: LocalizedText, durationSeconds,
  scenes: {
    id, background?: string,
    elements: { id, kind: "rect"|"circle"|"line"|"path"|"text"|"image"|"arrow", props }[],
    steps: { action: "appear"|"hide"|"move"|"highlight"|"split"|"color"|"label"|"wait",
             target: string, params?, durationMs,
             caption?: LocalizedText }[]
  }[],
  mediaIds?: string[]      // only real, registered media
}
```

### activities.json (Classroom Activity Centre)
```ts
{
  id, type: "oral" | "group" | "matching" | "quiz" | "puzzle" | "demonstration" | "shared_device",
  title, instructions: LocalizedText, durationMinutes, groupSize?, materials?,
  objectiveIds, payload   // type-specific (pairs for matching, grid for puzzle, prompts for oral …)
}[]
```

### assessments.json (Assessment Centre)
```ts
{
  questions: {
    id, type: "mcq"|"true_false"|"short_answer"|"oral"|"match",
    prompt: LocalizedText, options?: { id, text: LocalizedText, misconceptionId?: string }[],
    correctOptionId?, modelAnswer?: LocalizedText,
    explanation: LocalizedText,       // why the correct answer is correct
    difficulty: "easy"|"medium"|"hard", marks, objectiveIds: string[]
  }[],
  assessments: {
    id, kind: "oral_quiz"|"interactive_quiz"|"topic_test"|"worksheet",
    title, questionIds: string[], timeMinutes?, instructions?
  }[]
}
```
Every wrong MCQ option should link to a `misconceptionId` where possible. **This link is what lets Insights recommend a specific remedial step.**

---

## 5. Syllabus — Karnataka State Board, Class 6, 2026-27

Source: official textbook PDFs from the Karnataka Textbook Society, https://textbooks.karnataka.gov.in/ (English-medium books, downloaded and checked 2026-12-04).

| Subject | Book (KTBS 2026-27) | Chapters | Parts |
|---|---|---|---|
| Mathematics | *Ganita Prakash* — KTBS edition of the NCERT book | 10 | Part 1: 1–5 · Part 2: 6–10 |
| Science | *Curiosity* — KTBS edition of the NCERT book | 12 | Part 1: 1–6 · Part 2: 7–12 |
| Social Science | Karnataka state textbook (History, Civics, Geography) | 24 | Part 1: 1–11 · Part 2: 12–24 |

The full list with titles is in `src/content/data/chapters.json`; the tests check the counts and several titles exactly.

**Still to check (teacher):** the Kannada-medium books use an older Kannada font encoding that cannot be read as text, so the Kannada (and Hindi) chapter titles and all summaries were written for this app. `translationsVerified` stays `false` until a teacher compares them with the Kannada-medium books; until then the app shows a notice on chapter screens in Kannada and Hindi.

**Lesson guides written so far:** `sci-magnets` → Science chapter 4 "Exploring Magnets" (draft, English + Hindi; Kannada for title, summary, objectives and prerequisites).

---

## 6. Curriculum verification step (mandatory before publishing)

Each topic moves through these statuses in `meta.json`:

```
draft ──► curriculum_verified ──► pedagogy_reviewed ──► published
```

| Gate | Who | Checks | Evidence recorded |
|---|---|---|---|
| **1. Curriculum verification** | You + ideally a practising Class 6 teacher | Topic matches the **current** KTBS Class 6 textbook for the academic year; chapter title and number correct; learning outcomes mapped | `curriculum.source`, `chapterRef`, `learningOutcomeRefs`, `verifiedBy`, `verifiedOn` |
| **2. Content accuracy** | Subject teacher | Facts, answers, explanations correct; Kannada and Hindi language correct | review notes |
| **3. Pedagogy review** | Experienced teacher | Steps are practical, timed, use cheap materials; misconceptions realistic | review notes |
| **4. Publish** | You | Validation script passes; `isSample` set to `false` | `status: "published"` |

Sources to check (official only): the KTBS textbooks for the current year on textbooks.karnataka.gov.in (English- and Kannada-medium), and DSERT Karnataka syllabus / learning-outcome documents (dsert.karnataka.gov.in).

**Enforcement:**
- `scripts/validate-content.ts` fails if `status` is `published` and any verification field is empty.
- The app shows a **"Sample — not yet verified"** badge on every topic whose `status` is below `published`, and the About Content screen lists each topic's verification status and source.

---

## 7. Authoring workflow

1. Copy the topic template folder.
2. Fill `meta.json` and get **Gate 1** done *before* writing the rest. If a topic doesn't exist in current books, replace it now.
3. Write preparation → misconceptions → assessments → activities → scenes (scenes last, since they visualise the misconceptions).
4. Run `validate-content`.
5. Preview in the app (sample badge visible).
6. Gates 2–3 → publish.

One fully worked topic (proposed: `sci-magnets` or `math-fractions`) is built first in Phase 2 as the **reference topic** that defines quality for the other nine.

---

## 8. Content quality checklist (per topic)

- [ ] At least 3 learning objectives, each covered by ≥ 2 questions
- [ ] Every teaching step has teacher action, student action and duration
- [ ] Every material has a low-cost alternative where relevant
- [ ] ≥ 3 misconceptions, each linked to at least one MCQ distractor
- [ ] ≥ 2 alternative methods and a remedial strategy for every objective
- [ ] ≥ 1 scene lesson with captions on every step
- [ ] ≥ 4 activities across at least 3 types
- [ ] Question bank ≥ 15 questions, mixed difficulty, each with explanation
- [ ] Assessments: 1 oral quiz, 1 interactive quiz, 1 topic test, 1 worksheet
- [ ] No copied textbook text or images
