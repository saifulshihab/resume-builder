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
  - Shipped: Classic, Compact and Modern, picked in the Design tab and saved per resume (`template`
    in the resume data; older data loads as Classic). Modern's navy accent is fixed until idea 5.
- [x] **5. Style options** (M). Accent colour for the resume, font, spacing density, A4 or US Letter.
  - Fonts must be static (fixed-weight) files, never variable fonts, or the PDF breaks.
  - Shipped: Design tab options for accent colour (6 presets or the template's own),
    font (Inter, Roboto, Open Sans, IBM Plex Sans, Carlito as a Calibri look-alike, Source Serif), spacing
    (tight / normal / relaxed) and A4 or US Letter. Saved per resume; the defaults print exactly as before.
    Later added text size (small / normal / large) and margins (narrow / normal / wide). Idea 6 can try
    combinations of spacing, text size and margins with `paginate()`.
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
- [x] **11. Tailor to a job with the user's own AI assistant** (L). People connect Claude or ChatGPT to the
      app, paste a job description and get a tailored copy of their resume that opens in the builder.
      Their assistant does the writing: no AI cost for us, no API key.
  - **Remote MCP server** at `/mcp`, a stateless Next.js route handler (`mcp-handler` v2 +
    `@modelcontextprotocol/server` v2 + zod; check the current APIs first). It stores and logs nothing.
    - A `tailor_resume` prompt and the server instructions carry the tailoring rules: never invent employers,
      dates, degrees or numbers; reword, reorder and pick bullets; reuse the posting's keywords only where
      they're true; hide unrelated sections instead of deleting them.
    - A `show_resume` tool takes the tailored resume in our format. Generate its input schema from
      `SECTION_DEFS` (single source of truth, dates as `YYYY-MM`, ids optional), validate the input with
      `parseResume`, cap its size, and return a builder link.
  - **Link**: `/builder#import=<data>`, the resume JSON compressed with `CompressionStream("deflate")`
    (its checksum catches a link the AI copied wrong) and base64url-encoded. The part after `#` never
    reaches our server. Opening it asks first, then adds a **new** resume (`createResume` with content)
    and clears the hash; it never overwrites one. The same encoder can serve idea 13 (share by link).
  - **In-chat preview** (MCP Apps, `@modelcontextprotocol/ext-apps`): a `ui://` resource shows the resume
    and an "Open in Resume Builder" button (`app.openLink`), so the AI never retypes the long link.
    First try reusing `resume-document.tsx` by serving a Next page as the widget (`<base href>` + CSP
    `resourceDomains`); fall back to a single-file bundle if the sandbox blocks it. Check ChatGPT's current
    MCP Apps support. Without it, the text reply includes the link.
  - **Fallback without a connector**: a "Tailor with AI…" dialog in the builder. It copies a prompt (the rules,
    the job description and the resume JSON) for any chatbot, takes the pasted answer (JSON in a code
    block) through `parseResume`, and shows how to add the connector. Keep the rules in one module shared
    with the MCP prompt.
  - The resume goes to the user's AI provider by their choice, and through our server only while the
    link is built. Say so in the FAQ (`lib/faq.ts`) and the dialog.
  - Suggested order: link + import first (useful alone), then the copy/paste dialog, then the MCP server,
    then the preview. Test locally with MCP Inspector and the ext-apps basic host. A real Claude or
    ChatGPT connector needs a public URL (Vercel preview or a tunnel).
  - Decided: the tailored resume keeps the source file's template and style; pasted text or a PDF gets the
    defaults. The AI changes the design only when asked.
  - Step 1 shipped: builder links (`lib/resume-link.ts`, `resumeLinkUrl` for the server) and the "Add the
    resume from this link?" dialog (`resume-builder/import-link.tsx`). Opening a link adds a new resume.
  - Step 2 shipped: "Tailor to a job with AI…" in the header menu (`resume-builder/tailor-dialog.tsx`,
    `lib/tailoring.ts`).
  - Step 3 shipped: the MCP server at `/mcp` (`app/mcp/route.ts`, `lib/mcp/`) with `show_resume` and the
    `tailor_resume` prompt, the connector address in the "Tailor" dialog, and an FAQ entry. Tested end to end
    with Claude on a Vercel preview (2026-12-17): it tailored a resume and the link opened it in the builder.
  - Step 4 shipped: the in-chat preview card (`lib/mcp/preview-view.ts`, `lib/mcp/resume-html.ts`). It is a
    self-contained view with a hand-written protocol script rather than the `ext-apps` App bundle, so there is
    no build step and no CSP exception; `X-Frame-Options` needed no change because hosts render the view's
    HTML themselves rather than framing this site.
  - Shipped (PR #2): all four steps. Tested end to end in Claude on a Vercel preview (2026-12-17): it tailored a
    resume, the preview card showed it, and the card's button opened it in the builder. ChatGPT not tried yet.

## Sharing

- [ ] **12. More export formats** (S–M). Plain text for job application forms, Markdown, and Word (.docx)
      for portals that require it.
- [ ] **13. Share by link** (M). Compress the resume into the URL after `#`, which browsers don't send to the
      server.
  - Long resumes make long links; opening a link must not overwrite the viewer's own resume without asking.
- [ ] **14. Cover letter builder** (L). Reuses the personal details and resume style.
- [ ] **15. Import from LinkedIn** (M). Read LinkedIn's "download your data" ZIP of CSV files (PDF import is
      much harder to get right).

## Polish

- [ ] **16. Date format and "Present" label options** (S). "Mar 2022" or "03/2022"; custom wording for current
      roles.
- [ ] **17. Headings in other languages, right-to-left support** (M).
- [ ] **18. Optional photo** (S–M). Common in Europe; only on templates where ATS readability doesn't matter.
- [ ] **19. Works offline, installable app** (S). The manifest exists; needs a service worker.
- [x] **20. Keep open tabs in sync** (S). Listen for storage changes so two tabs don't overwrite each other.
  - Shipped: `ResumeProvider` listens for the `storage` event. Another tab's save updates the list and, for the
    open resume, its content; the undo history is reset when the content changed, so undo can't bring back the
    replaced version. A resume deleted elsewhere is dropped (the open one switches to the most recently edited
    of the rest). Which resume is open stays per tab.

## AI assistant connector (MCP server)

Website actions the MCP server can't do yet (reviewed 2026-12-18). Today it has one tool, `show_resume`: the AI
sends a whole resume and gets a link that adds it as a new resume. The server stores nothing, and resumes
live only in the browser, so the AI can't read or change saved resumes. Getting that would take idea 21 or a
browser extension. Keep the server stateless.

- [x] **24. JSON Resume in the MCP server** (S). Let `show_resume` accept a JSON Resume (or add a convert
      tool), reusing `fromJsonResume` / `toJsonResume` from `lib/json-resume.ts`. Today the AI has to convert
      it to our format itself.
  - Shipped: a `convert_json_resume` tool. It returns the resume in our format (default template and style) for
    the AI to tailor and send to `show_resume`; the server instructions tell the AI to use it for JSON Resume files.
- [x] **25. Check a resume from chat** (S). A tool that runs the resume through `parseResume` and reports what's
      wrong or would be dropped (bad dates, unknown sections, fields that don't fit) before a link is made.
      Idea 7's checks could run here too.
  - Shipped: no separate tool. `show_resume`'s reply (and its `problems` output) lists likely mistakes from
    `lib/resume-checks.ts`: no name or email, an end date before the start date, a current job with an end date,
    a built-in section twice, a visible empty section. The AI fixes them and calls again. Idea 7 can reuse the
    checks; each issue carries its section and entry ids.
- [ ] **26. Resume as a file from chat** (S). Return the resume as a downloadable file in our format or JSON
      Resume (an MCP embedded resource), reusing `serializeResume` / `resumeFileName` from
      `lib/resume-file.ts`. Today the AI can only write the JSON out as text, and nothing checks it.
  - Built as a `save_resume_file` tool (embedded resource, `audience: ["user"]`), to test first: we don't know
    whether Claude or ChatGPT offers an embedded file as a download. If they don't, drop the tool; the link plus
    "Save as file" in the builder covers it.
- [x] **27. Update an existing resume from a link** (M). A link that replaces a resume's content instead of
      adding a new one, e.g. after tailoring the same resume again.
  - Changes a rule from idea 11 (a link never overwrites a resume). Ask first, and make the replacement one
    undo step.
  - Needs a way to say which resume to update: saved files don't carry the library id today. Without one, let
    the user pick in the import dialog.
  - Shipped: the link dialog asks "Open it as: a new resume (default) / a replacement" with a list of the
    user's resumes, preselecting one with the link's name (a re-tailored copy), else the open one. Replacing
    opens that resume and loads the content as one undo step (`replaceResume` in the provider); its name stays.
    The AI doesn't need to know any ids. The MCP reply, the preview card and the FAQ say so.
- [ ] **28. PDF from the server** (L). An MCP tool that returns the PDF, made with headless Chrome in a
      serverless function.
  - Heavy (Chromium on Vercel, cold starts). The PDF rules in AGENTS.md must hold there too: static fonts,
    `@page` margin 0, check with `pdffonts`. Generate the PDF in memory and keep nothing.
  - Postponed (2026-12-21) until idea 26 is tried in Claude: a PDF attached to the AI's reply reaches the user
    the same way as 26's file. If Claude doesn't offer that file as a download, a PDF tool won't work either.

- [x] **29. Build a resume from scratch in chat** (S). Today the AI refuses when the user has no resume. Let it
      interview the user instead and open the result with `show_resume`, using only their answers.
  - Shipped: a `build_resume` prompt (optional target job), and the same rules in the server instructions
    (`BUILDING_RULES`): a few questions at a time, no invented facts or numbers, unknown dates left empty, no
    date of birth, photo, ID numbers or street address. Wording that assumed a tailored resume (the
    `show_resume` reply, the preview card) is now neutral. The FAQ has a question about it.

## Needs a backend (changes the product)

These break the "no account, your data stays on your device" promise. Hold off unless the product changes
direction.

- [ ] **21. Accounts and cloud sync** (L).
- [ ] **22. Hosted public resume page** (L).
- [ ] **23. View analytics** (M).
