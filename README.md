# Resume Builder

A clean, professional resume editor with real-time preview and one-click PDF export. Built with Next.js, Tailwind CSS, and shadcn/ui.

## Features

- **Real-time preview** — see every change instantly as you type
- **ATS-ready template** — clean design that passes applicant tracking systems
- **PDF export** — download a print-ready A4 PDF with one click; long resumes flow onto extra pages
- **Saved in your browser** — your resume is kept in `localStorage`, so a refresh doesn't lose work
- **Bullet points** — start a line with `-` in a description to make it a bullet
- **Works on mobile** — switch between Edit and Preview on small screens
- **No account required** — free to use, nothing to sign up for

## Routes

| Route      | Description   |
| ---------- | ------------- |
| `/`        | Landing page  |
| `/builder` | Resume editor |

## Tech Stack

- [Next.js 16](https://nextjs.org) — framework
- [Tailwind CSS v4](https://tailwindcss.com) — styling
- [shadcn/ui](https://ui.shadcn.com) — UI components
- [Inter](https://fonts.google.com/specimen/Inter) — font
- [Lucide React](https://lucide.dev) — icons

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment variables

| Variable              | Purpose                                                                                                                                            |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_APP_URL` | Public URL of the site (e.g. `https://example.com`). Used for canonical URLs, Open Graph tags, `robots.txt` and `sitemap.xml`. Read at build time. |

If it isn't set, the app falls back to Vercel's `VERCEL_PROJECT_PRODUCTION_URL`, then to `http://localhost:3000`.

## Project Structure

```
app/
  page.tsx              # Landing page
  opengraph-image.tsx   # Generated social preview image
  builder/
    page.tsx            # Resume editor page
components/
  resume-builder/
    builder-shell.tsx   # Responsive editor/preview layout
    resume-editor.tsx   # Editor panel with tabbed sections
    resume-preview.tsx  # Live resume preview + PDF download
    sections/
      personal-info-section.tsx
      summary-section.tsx
      experience-section.tsx
      education-section.tsx
      skills-section.tsx
  ui/                   # shadcn/ui components
context/
  resume-context.tsx    # Resume state + localStorage persistence
lib/
  resume-reducer.ts     # State transitions, sample data, stored-data validation
  resume-format.ts      # Date, description and link formatting
  site.ts               # Site URL, name and shared metadata
types/
  resume.ts             # TypeScript types
```

## Scripts

```bash
npm run dev         # Start development server
npm run build       # Build for production
npm run lint        # Lint code
npm test            # Run unit tests
npm run format      # Format with Prettier
```
