# Resume Builder

A clean, professional resume editor with real-time preview and one-click PDF export. Built with Next.js, Tailwind CSS, and shadcn/ui.

## Features

- **Real-time preview** — see every change instantly on a true-to-size A4 page, with page-break guides
- **Dynamic sections** — add Summary, Experience, Education, Skills, Projects, Certifications, Languages or any number of custom sections; rename or hide them
- **Drag to reorder** — reorder sections and the entries inside them by mouse, touch or keyboard
- **ATS-ready template** — clean design that passes applicant tracking systems
- **PDF export** — download a print-ready A4 PDF with one click; long resumes flow onto extra pages
- **Saved in your browser** — your resume is kept in `localStorage`, so a refresh doesn't lose work
- **Bullet points** — start a line with `-` in a description to make it a bullet
- **Works on mobile** — switch between Edit and Preview on small screens
- **No account required** — free to use, nothing to sign up for
- **Tailor to a job with your own AI** — copy a prompt into any AI chat, or connect Claude, ChatGPT or another
  assistant to the MCP server at `/mcp`; the tailored resume opens via a link, as a new resume or in place of
  one you pick. Through the connector, the AI can also build a resume from scratch by interviewing you

## Routes

| Route      | Description   |
| ---------- | ------------- |
| `/`        | Landing page  |
| `/builder` | Resume editor |
| `/mcp`     | MCP server    |

## AI connector (MCP)

`/mcp` is a stateless [MCP](https://modelcontextprotocol.io) server (`app/mcp/route.ts`, `lib/mcp/`). Add
`https://<your-domain>/mcp` as a custom connector in Claude, ChatGPT or another MCP client, then ask it to tailor
your resume to a job posting. The assistant does the writing with its own model; the server only gives it the
tailoring rules and the resume format, and its `show_resume` tool turns the result into a builder link. The
resume is packed after the link's `#`, so it never reaches the server when the link is opened, and the server
stores and logs nothing. With no resume to start from, the assistant can build one by interviewing the user, using only their
answers. Two prompts, `tailor_resume` and `build_resume`, are included for clients that show prompts. In hosts that
support [MCP Apps](https://modelcontextprotocol.io/extensions/apps/build) (Claude, ChatGPT, VS Code…), the tool
also shows a preview card of the resume with an "Open in Resume Builder" button, so the AI never has
to retype the link. `show_resume`'s reply also lists likely mistakes (dates in the wrong order, empty sections…)
for the AI to fix. Two more tools: `convert_json_resume` reads a JSON Resume, and `save_resume_file` hands the
resume back as a file.

To try it locally: `npx @modelcontextprotocol/inspector --cli http://localhost:3000/mcp --transport http --method tools/list`.

## Tech Stack

- [Next.js 16](https://nextjs.org) — framework
- [Tailwind CSS v4](https://tailwindcss.com) — styling
- [Base UI](https://base-ui.com) — accessible unstyled primitives (dialog, menu, tooltip, collapsible), styled in `components/ui`
- [dnd-kit](https://dndkit.com) — drag-and-drop reordering
- [Inter](https://rsms.me/inter/) via `@fontsource/inter` — font, self-hosted as static files so PDFs embed real TrueType fonts
- [Lucide React](https://lucide.dev) — icons

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment variables

Copy `.env.example` to `.env.local` and adjust the values:

```bash
cp .env.example .env.local
```

| Variable                   | Purpose                                                                                                                                            |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_APP_URL`      | Public URL of the site (e.g. `https://example.com`). Used for canonical URLs, Open Graph tags, `robots.txt` and `sitemap.xml`. Read at build time. |
| `GOOGLE_SITE_VERIFICATION` | Optional. Google Search Console verification code; adds the `google-site-verification` meta tag. Read at build time.                               |

If `NEXT_PUBLIC_APP_URL` isn't set, the app falls back to Vercel's `VERCEL_PROJECT_PRODUCTION_URL`, then to `http://localhost:3000`.

## SEO and production

- **Metadata:** titles, descriptions and keywords live in `lib/site.ts`; every page has a canonical URL and
  Open Graph/Twitter tags with a generated preview image. The builder is `noindex`.
- **Structured data:** the landing page publishes JSON-LD (`WebSite`, `WebApplication`, `Person`, `FAQPage`).
  The FAQ text comes from `lib/faq.ts`, so the visible FAQ and the structured data always match.
- **Crawling:** `robots.txt` and `sitemap.xml` are generated from `SITE_URL`.
- **Icons:** favicon, SVG icon, Apple touch icon and a web app manifest (`app/manifest.ts`).
- **Security headers:** set in `next.config.ts` (no `X-Powered-By`).
- **Error pages:** custom 404 (`app/not-found.tsx`) and error boundary (`app/error.tsx`).

After deploying, submit `https://<your-domain>/sitemap.xml` in Google Search Console and check the landing
page with the [Rich Results Test](https://search.google.com/test/rich-results).

## Project Structure

```
app/
  page.tsx                # Landing page (+ JSON-LD structured data)
  opengraph-image.tsx     # Generated social preview image
  manifest.ts             # Web app manifest
  icon.svg, favicon.ico, apple-icon.png  # App icons
  not-found.tsx, error.tsx               # 404 and error pages
  robots.ts, sitemap.ts   # Crawler files
  globals.css             # Design tokens + print rules
  builder/
    page.tsx              # Resume editor page
  mcp/
    route.ts              # MCP server for AI assistants
components/
  landing/
    builder-demo.tsx      # Live builder demo, rendered only in the browser
  status-page.tsx         # Layout for the 404 and error pages
  resume-builder/
    builder-shell.tsx     # Top bar + responsive editor/preview layout
    builder-header.tsx    # Save status, actions, Download PDF
    editor/
      editor-panel.tsx    # Personal details + sortable sections + "Add section"
      section-card.tsx    # One section: heading, show/hide, menu, content
      list-section-editor.tsx # Sortable entries inside a section
      item-fields.tsx     # Entry form generated from field definitions
      sortable.tsx        # dnd-kit wrapper (mouse, touch, keyboard)
    preview/
      preview-pane.tsx    # Scales the A4 page to fit the pane
      resume-document.tsx # The printable resume
  ui/                     # Design-system components over Base UI
context/
  resume-context.tsx      # Resume state + localStorage persistence
lib/
  sections.ts             # Section types and their fields (single source of truth)
  resume-reducer.ts       # State transitions, sample data, validation + v1 migration
  resume-format.ts        # Date, description and link formatting
  print.ts                # "Download PDF" (browser print)
  site.ts                 # Site URL, name, SEO copy and shared metadata
  faq.ts                  # FAQ shown on the landing page and in JSON-LD
  resume-link.ts          # A resume packed into a /builder#import=… link
  tailoring.ts            # Tailoring rules, format guide, copy/paste prompt
  mcp/                    # MCP server: tools, prompt, resume schema
types/
  resume.ts               # TypeScript types
```

### Adding a section type

Add its item type to `types/resume.ts` (`SectionItemMap`), its definition and fields to `SECTION_DEFS` in
`lib/sections.ts`, an icon in `editor/section-icons.tsx`, and how it renders in `preview/resume-document.tsx`.
The editor form, empty entries and stored-data validation are generated from the field definitions.

## Scripts

```bash
npm run dev         # Start development server
npm run build       # Build for production
npm run lint        # Lint code
npm test            # Run unit tests
npm run format      # Format with Prettier
```
