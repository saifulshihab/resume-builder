# Feature ideas

Possible features, to be decided one by one. Tick an item when it ships; add a note under it when we decide
to drop or postpone it.

Effort in brackets: S = a day or less, M = a few days, L = a week or more (rough guesses). Suggested order:
1 and 2, then 3, then 4 and 5, then 7 and 9.

## Protect users' work

- [x] **1. Export and import as a file** (S). "Save as file" and "Open file" in the header menu, since a
      resume lives only in browser storage today.
  - Run imported files through `parseResume` so they're validated and migrated like stored data.
  - Also read and write the [JSON Resume](https://jsonresume.org) format; put fields that don't map onto our
    sections in a custom section rather than dropping them.
  - Shipped: "Save as file", "Open file…" and "Export as JSON Resume" in the header menu (`lib/resume-file.ts`,
    `lib/json-resume.ts`). The JSON Resume export writes custom sections and education details as extra
    properties (`customSections`, education `summary`/`highlights`/`location`), which the schema allows.
- [x] **2. Undo and redo** (S). Keep a history of `resumeReducer` states; group rapid typing into one step;
      Ctrl/Cmd+Z and Shift+Ctrl/Cmd+Z plus header buttons.
  - Shipped: `lib/resume-history.ts`, header buttons and shortcuts (also Ctrl+Y). History lives in memory
    only, so it's lost on reload; "Load sample", "Clear all" and "Open file" can now be undone.
- [x] **3. Several resumes** (M). List, create, duplicate, rename and delete, so people can tailor one per job.
  - Changes the saved shape: bump `STORAGE_KEY`, read the old key, convert in `parseResume`, add a migration
    test (see AGENTS.md).
  - Shipped: a resume menu in the header (switch, new, duplicate, rename, delete). Storage moved to one key
    per resume (`lib/resume-storage.ts`), so tabs editing different resumes don't overwrite each other; the
    old single-resume key is migrated to "My resume". Undo history is kept per resume for the visit.

## Layout and styling

- [x] **4. Two or three templates** (M–L). For example classic (current), compact and modern.
  - Single-column so applicant tracking systems (ATS) can read them; keep the print rules in AGENTS.md.
  - Shipped: Classic, Compact and Modern, picked from the preview toolbar and saved per resume (`template`
    in the resume data; older data loads as Classic). Modern's navy accent is fixed until idea 5.
- [ ] **5. Style options** (M). Accent colour for the resume, font, spacing density, A4 or US Letter.
  - Fonts must be static (fixed-weight) files, never variable fonts, or the PDF breaks.
- [ ] **6. Fit to one page** (M). Tighten spacing automatically to fit one page.
  - Done already: the preview shows separate pages, breaks them like the PDF and shows the page count
    (`lib/pagination.ts`). Fitting can reuse `paginate()` to test spacing settings.

## Help with content (all on the user's device)

- [ ] **7. Resume checker** (M). Flag missing email, overlapping or out-of-order dates, overlong bullets,
      mixed tense, no current job, empty sections.
- [ ] **8. Writing hints** (S–M). Action-verb suggestions, nudges to add numbers, character counts on the
      summary.
- [ ] **9. Match against a job posting** (M). Paste a job description and see which keywords the resume
      covers or misses; simple text comparison, no AI.
- [ ] **10. Optional AI rewriting with the user's own API key** (M). The browser calls the AI provider
      directly: no backend, no AI cost for us.
  - Store the key only on the user's device and tell them where it goes.

## Sharing

- [ ] **11. More export formats** (S–M). Plain text for job application forms, Markdown, and Word (.docx)
      for portals that require it.
- [ ] **12. Share by link** (M). Compress the resume into the URL after `#`, which browsers don't send to the
      server.
  - Long resumes make long links; opening a link must not overwrite the viewer's own resume without asking.
- [ ] **13. Cover letter builder** (L). Reuses the personal details and resume style.
- [ ] **14. Import from LinkedIn** (M). Read LinkedIn's "download your data" ZIP of CSV files (PDF import is
      much harder to get right).

## Polish

- [ ] **15. Date format and "Present" label options** (S). "Mar 2022" or "03/2022"; custom wording for current
      roles.
- [ ] **16. Headings in other languages, right-to-left support** (M).
- [ ] **17. Optional photo** (S–M). Common in Europe; only on templates where ATS readability doesn't matter.
- [ ] **18. Works offline, installable app** (S). The manifest exists; needs a service worker.
- [ ] **19. Keep open tabs in sync** (S). Listen for storage changes so two tabs don't overwrite each other.

## Needs a backend (changes the product)

These break the "no account, your data stays on your device" promise. Hold off unless the product changes
direction.

- [ ] **20. Accounts and cloud sync** (L).
- [ ] **21. Hosted public resume page** (L).
- [ ] **22. View analytics** (M).
