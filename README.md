# Resume Builder

A clean, professional resume editor with real-time preview and one-click PDF export. Built with Next.js, Tailwind CSS, and shadcn/ui.

## Features

- **Real-time preview** — see every change instantly as you type
- **ATS-ready template** — clean design that passes applicant tracking systems
- **PDF export** — download a print-ready PDF with one click
- **No account required** — free to use, nothing to sign up for

## Routes

| Route | Description |
|-------|-------------|
| `/` | Landing page |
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

## Project Structure

```
app/
  page.tsx              # Landing page
  builder/
    page.tsx            # Resume editor page
components/
  resume-builder/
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
  resume_context.tsx    # Resume state management
types/
  resume.ts             # TypeScript types
```

## Scripts

```bash
npm run dev         # Start development server
npm run build       # Build for production
npm run lint        # Lint code
npm run format      # Format with Prettier
```
