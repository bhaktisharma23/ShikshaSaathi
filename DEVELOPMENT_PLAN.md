# ShikshaSaathi — Development Plan

> Status: **APPROVED 2026-11-20** (all recommendations D1–D11 accepted). Phases 1–4 complete. **2026-12-04: switched to Karnataka State Board (D12–D15)**. First three animations built (Phase 5, part 1) — awaiting review.

Each phase ends with: `npx tsc --noEmit` ✅ · `npx expo lint` ✅ · unit tests ✅ · the phase's manual checklist on a real Android phone ✅ · a short explanation of what was built and why.

---

## 0. Decisions pending approval

| # | Decision | Recommendation |
|---|---|---|
| D1 | UI language | English + Hindi UI from day one (toggle in More) |
| D2 | Result recording detail | Offer quick tally **and** roll-number grid; no student names (optional initials) |
| D3 | Starter template files | Delete template screens/components we don't reuse (it's all in git history) rather than running `reset-project` |
| D4 | Theme | Light theme only for MVP (better in sunlight and on projectors); dark later |
| D5 | Orientation | App portrait; classroom routes rotate to landscape (`app.json` → `default` + per-screen locks) |
| D6 | Content validation library | Add `zod` |
| D7 | Worksheets | On-screen + PDF export/share (`expo-print` + `expo-sharing`) in Phase 7 |
| D8 | Lottie | Defer; use our SVG + Reanimated scene engine |
| D9 | Reference topic | Build `sci-magnets` fully first |
| D10 | Fonts | Bundle Noto Sans + Noto Sans Devanagari |
| D11 | Provisional topic list | Approve as *planning placeholders*, pending verification — **replaced by D12** |
| D12 | Board (2026-12-04) | **Karnataka State Board only**, Class 6, KTBS 2026-27 textbooks. Replaces CBSE. |
| D13 | Languages (2026-12-04) | English + **Kannada** + Hindi (Kannada added; Hindi kept as Karnataka's third language) |
| D14 | Subjects (2026-12-04) | Maths, Science, Social Science only. Every textbook chapter is listed; full lesson guides are written gradually, subject by subject. |
| D15 | Animations (2026-12-04) | In-app animated explainers (offline, original) for the important topics of each subject, built in Phase 5 — not video links. |

---

## Phase 0 — Architecture & curriculum verification (no code)
- Approve the four documents and decisions D1–D11.
- **In parallel (you):** start Gate 1 verification for the 10 provisional topics against current NCERT/CBSE sources. Replace any topic that doesn't match.
- **Exit:** approved docs; verified (or replaced) topic list for at least the reference topic.

## Phase 1 — Foundation & design system
- Remove starter template screens/assets that we won't use (with your approval).
- Update `app.json`: name, brand colours (splash/adaptive icon background), orientation setting.
- Design tokens in `src/constants/theme.ts`; fonts.
- UI kit: `Text`, `Button`, `IconButton`, `Card`, `Screen`, `ListRow`, `Badge`, `EmptyState`, `ErrorState`, `Loading`, `Segmented`, `Stepper`.
- i18n: `en.ts`, `hi.ts`, `useT()`.
- Navigation skeleton: 4 tabs + stacks + classroom routes, each showing a proper empty state (no fake content).
- Test setup: `jest-expo`, React Native Testing Library.
- **Test:** every tab and back button works; text scaling at 130 %; Hindi labels render; tests run.
- **Change from plan:** `expo-sqlite` was installed in Phase 1 (not 3) so the language choice is saved with its key-value store. The database tables still arrive in Phase 3.
- **Outcome:** tsc ✅ · lint ✅ · 30 Jest tests ✅ (incl. router navigation test) · expo-doctor 20/20 ✅ · Android bundle export ✅ · manual device checklist ⏳ (needs your phone).

## Phase 2 — Content system + reference topic
- Install `zod`. Write schemas in `src/content/schema/` → TypeScript types inferred from them.
- `registry.ts`, `repository.ts`, `scripts/validate-content.ts`.
- Author the reference topic (`sci-magnets`, marked **Sample**) — at least preparation, misconceptions and assessments.
- Screens: Home (subjects), Subject (topic list + verification badge), Topic Hub.
- Other 9 topics appear as "Content in preparation" (honest empty state), not fake data.
- **Test:** validation script catches deliberately broken files; Home → Subject → Topic in 2 taps.
- **Changes from plan:** validation runs as a Jest test (`npm run validate-content`) instead of a separate `scripts/validate-content.ts`, so it shares the app's path aliases and needs no extra tooling. The other 9 topics are *not* listed by name (their names are unverified); subjects without content show "In preparation" instead. Topic Hub tool rows show real content counts and a "Coming soon" badge until their screens are built.
- **Outcome:** tsc ✅ · lint ✅ · 48 Jest tests ✅ (content validation, broken-content detection, 2-tap navigation) · Android bundle export ✅ · `sci-magnets`: 0 validation errors, 1 draft warning (Hindi translations pending) · manual device checklist ⏳.

## Phase 3 — Database & classes
- Install `expo-sqlite`, `expo-file-system`.
- `SQLiteProvider` + migration runner (`PRAGMA user_version`) + `001_initial`.
- Repositories: classrooms, notes, bookmarks, recent items, teaching log, media.
- Classes tab: list, add/edit, delete (with undo); kv-store settings.
- Dev-only self-test screen.
- **Test:** fresh install creates DB; kill app and reopen → data persists; migration runs once only.
- **Changes from plan:**
  - `expo-file-system` and the media repository are deferred to Phase 5, when real media first exists (no unused dependency).
  - Added `expo-crypto` for UUIDs.
  - Our own `DatabaseProvider` (calling `openDatabaseAsync`) instead of `<SQLiteProvider>`, so repositories depend on a 5-method `Database` interface that Jest backs with Node's built-in SQLite — tests run the real SQL, constraints and migrations.
  - Delete uses a confirmation dialog instead of an undo banner; deletion is soft, so data stays recoverable (`restoreClassroom`).
  - Bonus: Home now shows "Continue where you left off" (recent topics), which uses the new database immediately.
- **Outcome:** tsc ✅ · lint ✅ · 91 Jest tests ✅ (migrations incl. upgrade/rollback/newer-DB refusal, DB constraints, all repositories, full Classes flow) · expo-doctor 20/20 ✅ · Android bundle export ✅ · on-device self-test screen added (More → Developer) · manual device checklist ⏳.

## Phase 4 — Teacher Preparation Centre
- Prepare screen: collapsible sections (overview, objectives, prerequisites, duration, materials, introduction, step-by-step, examples, demonstrations, questions to ask, misconceptions, alternative methods, remedial).
- Teacher notes per section, bookmarks, "Mark as taught" → teaching log, Recent on Home.
- **Test:** long content scrolls smoothly; notes persist; airplane mode works.
- **Notes:** objectives/prerequisites stay on the Topic Hub (not repeated in Prepare). Added a Safety section. Closed sections don't render their content (keeps long plans fast on low-end phones). "Mark as taught" has class choice, Today/Yesterday/typed date (future dates refused), First teaching/Revision (auto-suggested when the class was already taught). Saved topics appear on Home. Teach stack now anchored on Home (`unstable_settings.anchor`) so screens opened directly still have a sensible back button.
- **Outcome:** tsc ✅ · lint ✅ · 110 Jest tests ✅ (dates, teaching log with class names, full Prepare/notes/bookmark/mark-taught flows) · Android bundle export ✅ · manual device checklist ⏳.

## Karnataka State Board switch (2026-12-04)
- Board: CBSE → Karnataka State Board. All 46 chapters of the KTBS 2026-27 Class 6 Maths (10), Science (12) and Social Science (24) books, checked against the official PDFs; grouped by book part and (SS) History/Civics/Geography.
- New chapter screen; a chapter with one lesson guide opens it directly (still 2 taps from Home). Chapters without a guide say so honestly.
- Kannada UI (`kn.ts`, every string), Noto Sans Kannada font, automatic Kannada font detection in `Text`/`TextField`, `kn` in all content; validator warns about missing Kannada like Hindi.
- English and Hindi language subjects removed (D14). `sci-magnets` linked to Science chapter 4.
- **Open items:** teacher check of Kannada/Hindi chapter titles and summaries; Kannada translation of the full Magnets lesson; review of the Kannada UI wording.
- **Outcome:** tsc ✅ · lint ✅ · 126 Jest tests ✅ (chapter counts and titles, chapter validation, Kannada dictionary, navigation) · Android bundle export ✅ · manual device checklist ⏳.

## Phase 5 — Visual Teaching Studio
- Install `react-native-svg`, `expo-speech`, `expo-audio`, `expo-video`, `expo-screen-orientation` (+ keep-awake after verification).
- Scene engine: timeline runner, element renderers, step actions.
- Player: play/pause/replay/previous/next, caption bar, narration toggle (with voice detection), full-screen landscape presentation.
- Video player route that appears **only** for registered, existing media.
- Author scene lesson(s) for the reference topic.
- Animated explainers for the important topics of each subject (D15), starting with one per subject for review.
- **Part 1 done (2026-12-04):** `react-native-svg` added (in Expo Go). Step-based player (Previous / Next / Start again, step dots, caption read by TalkBack, respects the phone's reduce-motion setting). Three scenes, 6 steps each: Maths Ch 7 Fractions (halves, quarters, 2/4 = 1/2, number line, unequal parts), Science Ch 4 Exploring Magnets (poles, pins, attract, repel, hanging magnet, compass), Social Science Ch 10 Globe and Maps (rotation, tilted axis, latitudes, longitudes + finding a place, globe → map, parts of a map). Captions and labels in `animations.json` (EN/KN/HI, translations not yet teacher-checked). Reachable from the chapter list ("Animation" badge), chapter screen and the topic hub's "Teach visually" row.
- **Outcome (part 1):** tsc ✅ · lint ✅ · 146 Jest tests ✅ (scene/content agreement, translations, player controls, every step of every scene with and without reduced motion, navigation) · Android bundle export ✅ · on-device check ⏳ (smoothness on a low-end phone; long Kannada labels in the globe scene).
- **Still to do in Phase 5:** narration (`expo-speech`), full-screen landscape presentation, more animations per subject.
- **Test:** 60 fps target on low-end phone; narration with and without Kannada/Hindi voice; rotation in and out of presentation.

## Phase 6 — Classroom Activity Centre
- Renderer per type: oral prompt deck, group activity card + timer, matching board, quiz, visual puzzle, demonstration steps, shared-device turn-taking.
- Activities for the reference topic.
- **Test:** each type works with large touch targets; timer survives screen lock.

## Phase 7 — Assessment Centre
- Question bank views, answer keys with explanations, difficulty filters.
- Runners: oral quiz (teacher reads, reveals answer), interactive quiz, topic test, worksheet view (+ PDF if D7 approved).
- Start flow: choose class, date, students present, recording mode.
- Recorders: quick tally (steppers + option counts), roll-number grid, shared-device auto-record.
- Save session → `question_outcomes` / `option_counts` / `student_responses` in one transaction. Summary screen.
- **Test:** tally sums validated (correct ≤ attempted ≤ present); interrupted session resumes; discard works.

## Phase 8 — Teaching Insights
- `src/domain/analytics/` pure functions + unit tests with hand-calculated fixtures.
- Screens: overview per class, topic insight (question accuracy, common wrong answers, learning gaps, trend, history), remedial recommendations from content.
- "Not enough data yet" states for every metric under threshold.
- **Test:** record known data by hand → dashboard shows exactly the expected numbers; zero data shows empty states, never zeros pretending to be results.

## Phase 9 — Remaining content + data safety
- Author the other 9 topics (after verification), one subject at a time.
- Backup export/import (JSON via share sheet).
- Storage & downloads screen (only lists real media).
- About Content screen: verification status and sources per topic.

## Phase 10 — Hardening & release
- Accessibility pass (TalkBack labels, contrast, 48 dp targets, font scaling).
- Performance pass on low-end device; APK size check.
- `npx expo-doctor`; EAS preview build (`npx eas-cli@latest build --profile preview --platform android`) → installable APK.
- Field test with 2–3 teachers; fix issues.

## Later (not in MVP)
Cloud sync, more grades/topics, downloadable content packs, Lottie animations, dark theme, teacher community sharing.

---

## Build-environment note
All planned modules are documented as Expo Go-compatible in SDK 58 (re-checked at install time), so you can test on your phone via Expo Go for most phases. If a module turns out to need native code outside Expo Go, we switch to a development build (`npx expo run:android` or `eas build --profile development`) and I'll explain why at that point.
