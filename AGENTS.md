<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Resume Builder — agent guide

A client-side resume editor (Next.js 16 App Router, React 19, Tailwind CSS 4, Base UI, dnd-kit). There is no
backend: the resume lives in `localStorage`, and "Download PDF" is the browser's print dialog.

## Commands

```bash
npm run dev            # dev server on :3000
npm run build          # production build (also type-checks)
npm run lint           # ESLint
npm test               # Vitest unit tests (lib/*.test.ts)
npm run format         # Prettier (format:check in CI)
```

Before calling a change done, run `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run format:check`
and `npm run build`. For UI or print changes, also look at the result in a real browser; for print changes,
check the generated PDF (see "PDF output").

## Where things live

- `lib/sections.ts` — section types and their fields. **Single source of truth**: editor forms, blank
  entries and stored-data validation are generated from it.
- `lib/resume-reducer.ts` — state transitions, sample/empty resumes, `parseResume` (validation + migration).
- `context/resume-context.tsx` — provider: `useResume()` (the open resume) and `useResumeLibrary()` (all resumes).
- `lib/resume-storage.ts` — `localStorage` layout: one key per resume plus the open one's id; migrates the old
  single-resume keys. `lib/resume-library.ts` — reducer for the list of resumes and the open one's history.
  Open tabs follow each other's saves through the `storage` event (`SAVED_ELSEWHERE`, in the provider); a tab
  never writes back content it just received, or the tabs would echo each other's saves.
- `lib/resume-history.ts` — undo/redo around `resumeReducer`. Every dispatched action is undoable; text edits
  to the same field are grouped by `editGroup`. Restoring saved data uses `RESET`, which isn't an undo step.
- `lib/resume-file.ts` — "Save as file" / "Open file" (own format = the stored shape); `lib/json-resume.ts` —
  JSON Resume import/export. Opened files always go through `parseResume`.
- `lib/resume-link.ts` — a resume packed into a builder link (`/builder#import=…`, deflated + base64url, after
  `#` so it never reaches the server), e.g. from an AI assistant. `resume-builder/import-link.tsx` asks, then
  adds it as a new resume or, if the user picks one, replaces that resume's content as an undo step.
- `lib/tailoring.ts` — tailoring a resume to a job with the user's own AI: the rules, a format guide generated from
  `SECTION_DEFS`, the copy/paste prompt and the reader for the AI's answer (`resume-builder/tailor-dialog.tsx`).
  The MCP server reuses the rules; keep them truthfulness-first.
- `app/mcp/route.ts`, `lib/mcp/` — the MCP server (`mcp-handler` v2, `@modelcontextprotocol/server` v2, zod 4):
  server instructions, the `tailor_resume` and `build_resume` prompts (`BUILDING_RULES`: an interview for users
  with no resume, their answers the only facts) and the `show_resume` tool, whose input schema is generated from
  `SECTION_DEFS` (`lib/mcp/resume-schema.ts`). Its reply lists likely mistakes from `lib/resume-checks.ts`.
  Two more tools: `convert_json_resume` (JSON Resume to our format) and `save_resume_file` (the resume as an
  embedded file). Stateless; it must never store or log resumes. Links use the request's origin, so a preview
  deployment links to its own builder.
- `lib/mcp/preview-view.ts`, `lib/mcp/resume-html.ts` — the in-chat preview card (MCP Apps). The view is one
  self-contained HTML document with a small hand-written protocol script (no bundle, no network requests, so
  hosts need no CSP exceptions); the resume HTML is built and escaped on the server and sent in the tool
  result's `_meta`, which the model doesn't see. `lib/resume-entries.ts` maps sections onto entries for both
  the printable resume and this card. `preview-view.test.ts` runs the script against a fake host.
- `components/resume-builder/` — builder UI: shell and header, `editor/` (the left panel: Content tab), `design/`
  (Design tab: template, accent, font, spacing, paper, with thumbnails) and `preview/`.
- `components/resume-builder/preview/resume-document.tsx` — the printable resume. Its templates are entries
  in `LOOKS` (classes and a few layout switches); `lib/templates.ts` lists them for the Design tab.
- `components/ui/` — the design system (see below).
- `lib/site.ts` — site URL, name, SEO copy, author and repo links. `lib/faq.ts` — FAQ content.
- `docs/ideas.md` — the feature backlog: numbered checklist items, each with an effort guess and the
  constraints to respect. The maintainer decides on them one at a time; don't start an unticked idea unless
  asked. When one ships, tick it; when it's dropped or postponed, add a note under it.
- `app/globals.css` — design tokens and print rules.

## Conventions

**UI components.** There is no shadcn. `components/ui/` holds our own components: native elements for simple
controls (button, input, checkbox) and Base UI (`@base-ui/react`) for widgets that need focus management
(dialog, menu, tooltip, collapsible). Reuse them; style links as buttons with `buttonClass()`.

**Styling.** Use the semantic tokens from `globals.css` (`text-ink`, `text-muted`, `bg-canvas`, `border-line`,
`bg-accent`, …), not raw colors. Exception: the resume paper uses fixed hex colors so print output is stable.
Do not change Tailwind's default text-size scale; the printed resume depends on it.

**Adding a section type.** Add the item type to `SectionItemMap` in `types/resume.ts`, its definition and
fields to `SECTION_DEFS` in `lib/sections.ts`, an icon in `editor/section-icons.tsx`, and its rendering in
`resume-document.tsx`. Add reducer/parse tests.

**Reducer purity.** React may run reducers twice. Never generate ids or read time inside the reducer; the
caller creates ids with `newId()` and passes them in the action payload.

**Saved data is user data.** Resumes in `localStorage` must keep loading after every release. If a resume's
shape changes, convert the old shape in `parseResume` and add a migration test (see the v1 → v2 migration);
every stored resume and opened file goes through it. If the storage layout changes, bump the key prefix in
`lib/resume-storage.ts` and migrate the old keys in `loadLibrary`, removing them only after the new copy is
saved (see the single-resume → v3 migration). Never drop fields users may have filled in.

**Drag and drop.** Use `SortableList` / `useSortableItem` / `DragHandle` from `editor/sortable.tsx`. Only the
handle starts a drag; keep the "Move up/down" menu actions as the keyboard/non-drag alternative.

## PDF output (print) — invariants

These fixed real bugs; don't undo them.

- `@page { margin: 0 }`. Browsers draw their own date/URL headers and footers inside the page margin; with no
  margin they can't. Page margins come from padding on the paper, repeated on every page with
  `box-decoration-break: clone`.
- **Fonts must be static files** (`@fontsource/*`, never `@fontsource-variable/*`, loaded with `next/font/local`
  in `app/fonts.ts`). Chrome embeds variable
  fonts as Type 3 glyphs, which viewers render with missing strokes and ATS parsers can't read. Check with
  `pdffonts file.pdf`: expect `CID TrueType`, never `Type 3`.
- Inter is loaded as two static subsets: basic Latin (`--font-inter`, preloaded) and extended Latin
  (`--font-inter-ext`, ł ş č ő…, loaded only when needed via `unicode-range`). `--font-inter-ext` must come
  **first** in `--font-sans` and keep `adjustFontFallback: false`; otherwise inter's Arial fallback renders
  those letters (and Arial ends up in the PDF). The optional resume fonts (`FONTS` in `lib/styles.ts`) follow
  the same pattern, aren't preloaded, and are listed ext-first in their stacks in `lib/styles.ts`.
- Style options reach the templates as CSS variables on the paper (`--accent`, `--space`, `--gap-*`) with
  fallbacks equal to each template's own values, so the defaults print exactly as the template was designed.
- Text size scales the content with CSS `zoom` on a wrapper inside the paper (never Tailwind's text scale).
  The preview's page-break pushes are in paper pixels, so `globals.css` divides them by `--text-scale`.
- Margins are the paper's padding (`--margin-x`, `--margin-y`); the top/bottom margin is also the
  pagination geometry's `padding`, so both come from the same `MARGINS` entry.
- Paper size: `globals.css` sets `@page { size: A4 }`; for US Letter the paper renders its own later
  `@page` rule. The paper's width and the pagination geometry come from the same `PAPERS` entry.
- A section heading is one element (text + bottom border) and is wrapped with its first entry in a
  `break-inside-avoid` block, so a heading is never stranded at the bottom of a page. Entries are
  `break-inside-avoid`.
- Templates change only classes and layout switches inside the shared structure: same paper padding,
  same `data-keep` blocks, and rows built from `h2`, `p`, `li` and `.flex` (pagination splits an over-tall
  block between those). After changing a template, print each one and compare with the preview.
- The preview scales the paper with CSS `zoom` (an inline style; print CSS resets it with `!important`).
- The preview shows separate sheets and breaks pages like print does (`lib/pagination.ts`,
  `preview/use-pagination.ts`): it measures each `data-keep` block and pushes one that would cross a page
  edge to the next sheet, via `data-push` + `--push` (top padding, screen-only CSS). A block taller than a
  page starts on a fresh page and splits between its rows, as Chrome does. Print ignores all of this, so
  any new unbreakable block must get both `break-inside-avoid` and `data-keep`. If you change page geometry
  or break rules, compare the preview's page breaks with a real PDF (page count, first entry on each page).

To check a PDF: run `npm run build && npx next start`, print `/builder` with headless Chrome (puppeteer-core
`page.pdf({ preferCSSPageSize: true, displayHeaderFooter: true })`), then inspect with `pdfinfo`, `pdffonts`
and `pdftotext`.

## SEO

- Never hard-code the domain. Use `SITE_URL` (from `NEXT_PUBLIC_APP_URL`, else Vercel's production URL, else
  localhost).
- Next.js merges metadata shallowly: a page that sets `openGraph` must spread `BASE_OPEN_GRAPH`.
- The landing page must have exactly one `<h1>` and no sample-resume text in its server HTML. The builder demo
  is rendered client-only (`components/landing/builder-demo.tsx`) for that reason.
- The visible FAQ and the `FAQPage` JSON-LD both come from `lib/faq.ts`; keep them in sync by editing only
  that file.
- `/builder` is `noindex` and must stay crawlable (not disallowed in `robots.txt`) so crawlers see that tag.

## Next.js 16 notes seen in this repo

- `error.tsx` receives `retry` (stable since 16.3; `unstable_retry` no longer exists, so don't use it) and `reset`;
  prefer `retry`.
- dnd-kit's `DndContext` needs a stable `id` (`useId()`) to avoid hydration mismatches.
- Metadata files (`icon.svg`, `apple-icon.png`, `opengraph-image.tsx`, `manifest.ts`, `robots.ts`,
  `sitemap.ts`) live in `app/`.
- The dev server (Turbopack + Tailwind) can keep serving old CSS after `app/globals.css` is saved in place
  (truncate, then write), and caches that result in `.next/dev` across restarts. Saving by writing a temp
  file and renaming it over the original is picked up. If CSS changes don't show: stop the dev server,
  `rm -rf .next/dev`, start it again.

## Environment

See `.env.example`. `NEXT_PUBLIC_APP_URL` and `GOOGLE_SITE_VERIFICATION` are read at build time. Never commit
`.env` files.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
