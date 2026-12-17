import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { WorksWith } from "@/components/landing/ai-assistants";
import { AI_TAILORING_ID, AiTailoringSection } from "@/components/landing/ai-tailoring";
import { BuilderDemo } from "@/components/landing/builder-demo";
import { HomeLink } from "@/components/landing/home-link";
import { TemplateGallery } from "@/components/landing/template-gallery";
import { FAQS } from "@/lib/faq";
import {
  AUTHOR_NAME,
  AUTHOR_URL,
  BASE_OPEN_GRAPH,
  REPO_URL,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
} from "@/lib/site";
import {
  ArrowRight,
  ChevronDown,
  CloudCheck,
  Download,
  FileText,
  Files,
  FolderOpen,
  GithubIcon,
  LayoutList,
  Palette,
  ServerOff,
  Sparkles,
  ShieldCheck,
  Smartphone,
  UserRoundX,
  Zap,
} from "lucide-react";

export const metadata: Metadata = {
  // `absolute` skips the layout's "%s | Resume Builder" template.
  title: { absolute: SITE_TITLE },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { ...BASE_OPEN_GRAPH, url: "/", title: SITE_TITLE, description: SITE_DESCRIPTION },
};

/** The navbar's in-page links. Each section has the id and `scroll-mt-16`, clearing the sticky header. */
const SECTION_LINKS = [
  { id: "features", label: "Features" },
  { id: "templates", label: "Templates" },
  { id: AI_TAILORING_ID, label: "AI tailoring" },
  { id: "faq", label: "FAQ" },
];

/**
 * Structured data for search engines: the site, the app (free, runs in the
 * browser), its author, and the FAQ shown on this page.
 */
const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      inLanguage: "en",
    },
    {
      "@type": "WebApplication",
      "@id": `${SITE_URL}/#app`,
      name: SITE_NAME,
      url: `${SITE_URL}/builder`,
      description: SITE_DESCRIPTION,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Any (web browser)",
      browserRequirements: "Requires JavaScript",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      featureList: [
        "Live preview on A4 or US Letter pages",
        "Templates with a choice of accent colour, font, spacing, text size and margins",
        "Custom sections with drag-and-drop reordering",
        "ATS-friendly PDF export",
        "Several resumes, with undo and redo",
        "Autosave in the browser",
        "Save and open resume files; JSON Resume import and export",
        "Tailoring to a job with your own AI assistant",
        "No sign-up",
      ],
      image: `${SITE_URL}/opengraph-image`,
      author: { "@id": `${SITE_URL}/#author` },
      codeRepository: REPO_URL,
    },
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#author`,
      name: AUTHOR_NAME,
      url: AUTHOR_URL,
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/#faq`,
      mainEntity: FAQS.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    },
  ],
};

export default function LandingPage() {
  return (
    <div className="bg-canvas min-h-screen">
      <script
        type="application/ld+json"
        // Escape "<" so the JSON can never close the script tag early.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, "\\u003c") }}
      />
      {/* Navbar */}
      <header className="bg-canvas/90 sticky top-0 z-50 border-b backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <HomeLink className="text-ink hover:text-accent flex items-center gap-2 rounded-md no-underline transition-colors">
            <span className="bg-accent flex size-7 items-center justify-center rounded-md text-white">
              <FileText className="size-4" aria-hidden />
            </span>
            <span className="font-semibold tracking-tight">Resume Builder</span>
          </HomeLink>
          <nav aria-label="On this page" className="hidden md:block">
            <ul className="m-0 flex list-none items-center gap-1 p-0">
              {SECTION_LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    className="text-muted hover:bg-hover hover:text-ink rounded-md px-3 py-1.5 text-sm font-medium no-underline transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-2">
            <ExternalLink
              href={REPO_URL}
              aria-label="View source on GitHub"
              className="text-muted hover:bg-hover hover:text-ink flex size-9 items-center justify-center rounded-lg transition-colors"
            >
              <GithubIcon className="size-5" aria-hidden />
            </ExternalLink>
            <Link href="/builder" className={buttonClass({ variant: "primary", size: "sm" })}>
              Start Building
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 pt-20 pb-10 text-center">
        <div className="mb-5 flex flex-wrap items-center justify-center gap-2">
          <span className="bg-sidebar text-muted inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs">
            <span className="bg-success h-1.5 w-1.5 rounded-full" />
            Free &middot; No signup &middot; Open source
          </span>
          <a
            href={`#${AI_TAILORING_ID}`}
            className="border-accent-tint bg-accent-tint/60 text-accent hover:bg-accent-tint inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium no-underline transition-colors"
          >
            <Sparkles className="size-3.5" aria-hidden />
            New: tailor it to any job with your AI assistant
            <ArrowRight className="size-3" aria-hidden />
          </a>
        </div>
        <h1 className="text-ink mb-4 text-5xl font-bold tracking-tight md:text-6xl">
          Build your resume <br />
          <span className="text-faint">in minutes</span>
        </h1>
        <p className="text-muted mx-auto mb-8 max-w-lg text-lg">
          Fill in your details, arrange your sections the way you like, and watch a polished resume
          take shape as you type. Download it as a PDF when you&apos;re ready.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href="/builder" className={buttonClass({ variant: "primary", size: "xl" })}>
            Start Building for Free
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href={`#${AI_TAILORING_ID}`}
            className={buttonClass({ variant: "secondary", size: "xl" })}
          >
            <Sparkles className="h-4 w-4" aria-hidden />
            Tailor with your AI
          </a>
        </div>
        <WorksWith className="mt-6 justify-center" />
      </section>

      {/* Showcase */}
      {/* Decorative: inert keeps its inputs and buttons out of the tab order
          and the accessibility tree. */}
      <section className="mx-auto max-w-6xl px-6 pb-20 print:hidden" aria-hidden inert>
        <div
          className="border-line shadow-line/80 overflow-hidden rounded-2xl border shadow-2xl"
          style={{ height: 520 }}
        >
          {/* Browser chrome */}
          <div className="bg-sidebar flex items-center gap-1.5 border-b px-4 py-2.5">
            <div className="h-3 w-3 rounded-full bg-red-400/90" />
            <div className="h-3 w-3 rounded-full bg-yellow-400/90" />
            <div className="h-3 w-3 rounded-full bg-green-400/90" />
            <div className="mx-auto min-w-0 flex-1 text-center">
              {/* The deployment's own address (see SITE_URL), so it follows domain changes. */}
              <span className="bg-canvas text-faint inline-block max-w-full truncate rounded-md border px-4 py-0.5 align-middle text-xs whitespace-nowrap shadow-sm sm:px-10">
                {new URL(SITE_URL).host}/builder
              </span>
            </div>
          </div>

          {/* Scaled editor */}
          <div className="relative overflow-hidden" style={{ height: 483 }}>
            <div
              className="pointer-events-none origin-top-left"
              style={{
                transform: "scale(0.63)",
                width: `${100 / 0.63}%`,
                height: `${100 / 0.63}%`,
              }}
            >
              <BuilderDemo />
            </div>
            {/* Bottom fade */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white to-transparent" />
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-sidebar scroll-mt-16 border-t px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <p className="text-muted mb-3 text-center text-sm font-medium tracking-widest uppercase">
            Everything you need
          </p>
          <h2 className="text-ink mx-auto mb-12 max-w-2xl text-center text-3xl font-bold tracking-tight text-balance">
            A resume builder that gets out of your way
          </h2>
          <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            <Feature
              icon={<Zap className="h-5 w-5" />}
              title="Live, true-to-size preview"
              description="Every keystroke updates an A4 or US Letter page, with guides that show exactly where each page ends."
            />
            <Feature
              icon={<Palette className="h-5 w-5" />}
              title="Templates and styles"
              description="Pick Classic, Compact or Modern, then choose the accent colour, font, spacing, text size and margins."
            />
            <Feature
              icon={<LayoutList className="h-5 w-5" />}
              title="Your sections, your order"
              description="Add experience, projects, certifications, languages or sections of your own. Rename, hide and drag them into place."
            />
            <Feature
              icon={<Download className="h-5 w-5" />}
              title="Clean PDF export"
              description="Real, selectable text that applicant tracking systems can read, in a layout recruiters can scan. No watermarks, no limits."
            />
            <Feature
              icon={<Files className="h-5 w-5" />}
              title="A resume for every job"
              description="Keep several resumes side by side. Duplicate one to tailor it for a role, and undo any change you regret."
            />
            <Feature
              icon={<CloudCheck className="h-5 w-5" />}
              title="Saved as you type"
              description="Your work is saved automatically, so you can close the tab and pick up where you left off."
            />
            <Feature
              icon={<FolderOpen className="h-5 w-5" />}
              title="Yours to keep"
              description="Save a copy as a file and open it on another device, or bring your data in and out as JSON Resume."
            />
            <Feature
              icon={<Smartphone className="h-5 w-5" />}
              title="Works on any device"
              description="Edit on a laptop or a phone. The preview scales to fit your screen without changing the layout."
            />
            <Feature
              icon={<FileText className="h-5 w-5" />}
              title="Bullet points made easy"
              description="Start a line with a dash and it becomes a bullet. Duplicate entries and reuse what you've written."
            />
          </div>
        </div>
      </section>

      {/* Templates */}
      <section id="templates" className="scroll-mt-16 border-t px-6 py-20 print:hidden">
        <div className="mx-auto max-w-6xl">
          <p className="text-muted mb-3 text-center text-sm font-medium tracking-widest uppercase">
            Templates
          </p>
          <h2 className="text-ink mx-auto mb-4 max-w-2xl text-center text-3xl font-bold tracking-tight text-balance">
            Pick a look, change it any time
          </h2>
          <p className="text-muted mx-auto mb-12 max-w-xl text-center text-lg leading-relaxed">
            Every template is a single column of real text that applicant tracking systems can read.
            Switch between them in the Design tab without retyping a thing.
          </p>
          <TemplateGallery />
        </div>
      </section>

      <AiTailoringSection />

      {/* Privacy */}
      <section className="px-6 py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <span className="bg-accent-tint text-accent mb-4 flex size-11 items-center justify-center rounded-xl">
              <ShieldCheck className="size-6" aria-hidden />
            </span>
            <h2 className="text-ink mb-3 text-3xl font-bold tracking-tight">Private by design</h2>
            <p className="text-muted text-lg leading-relaxed">
              A resume is full of personal details. Resume Builder has no accounts and no database:
              what you type is stored only in your own browser.
            </p>
          </div>
          <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-3 lg:grid-cols-1">
            <PrivacyPoint
              icon={<UserRoundX className="size-5" aria-hidden />}
              title="No sign-up"
              description="No email, no password, no account to delete later."
            />
            <PrivacyPoint
              icon={<ServerOff className="size-5" aria-hidden />}
              title="Your resume stays on your device"
              description="Its content is never uploaded, and your browser creates the PDF itself. If you tailor it with an AI, it goes only to the AI you choose; our connector passes it on without storing it."
            />
            <PrivacyPoint
              icon={<GithubIcon className="size-5" aria-hidden />}
              title="Open source"
              description={
                <>
                  Don&apos;t just take our word for it —{" "}
                  <ExternalLink
                    href={REPO_URL}
                    className="text-accent hover:text-accent-strong font-medium underline underline-offset-2"
                  >
                    read the code on GitHub
                  </ExternalLink>
                  .
                </>
              }
            />
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section
        id="faq"
        className="bg-sidebar scroll-mt-16 border-t px-6 py-20"
        aria-labelledby="faq-heading"
      >
        <div className="mx-auto max-w-3xl">
          <h2
            id="faq-heading"
            className="text-ink mb-8 text-center text-3xl font-bold tracking-tight"
          >
            Frequently asked questions
          </h2>
          <div className="bg-canvas divide-y rounded-xl border">
            {FAQS.map((faq) => (
              <details key={faq.question} className="group px-5">
                <summary className="text-ink flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <ChevronDown
                    className="text-faint size-4 shrink-0 transition-transform group-open:rotate-180"
                    aria-hidden
                  />
                </summary>
                <p className="text-muted m-0 pb-4 text-sm leading-relaxed">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="border-t px-6 py-24 text-center">
        <h2 className="text-ink mb-3 text-4xl font-bold tracking-tight text-balance">
          Ready to land your next role?
        </h2>
        <p className="text-muted mb-8">No account needed. Your resume stays in your browser.</p>
        <Link href="/builder" className={buttonClass({ variant: "primary", size: "xl" })}>
          Build My Resume
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      <SiteFooter />
    </div>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="text-muted mx-auto flex max-w-6xl flex-col items-center gap-4 px-6 py-8 text-sm sm:flex-row sm:justify-between">
        <div className="flex items-center gap-2">
          <HomeLink className="text-ink hover:text-accent flex items-center gap-2 rounded-md no-underline transition-colors">
            <span className="bg-accent flex size-6 items-center justify-center rounded-md text-white">
              <FileText className="size-3.5" aria-hidden />
            </span>
            <span className="font-semibold">{SITE_NAME}</span>
          </HomeLink>
          <span aria-hidden>&middot;</span>
          <span>Free &amp; open source</span>
        </div>
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-6">
          <p className="m-0">
            Developed by{" "}
            <ExternalLink href={AUTHOR_URL} className="text-ink hover:text-accent font-medium">
              {AUTHOR_NAME}
            </ExternalLink>
          </p>
          <ExternalLink
            href={REPO_URL}
            className={buttonClass({ variant: "secondary", size: "sm" })}
          >
            <GithubIcon className="size-4" aria-hidden />
            View on GitHub
          </ExternalLink>
        </div>
      </div>
    </footer>
  );
}

function PrivacyPoint({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: React.ReactNode;
}) {
  return (
    <li className="bg-canvas flex gap-3 rounded-xl border p-4">
      <span className="text-accent mt-0.5 shrink-0">{icon}</span>
      <div>
        <p className="text-ink m-0 font-semibold">{title}</p>
        <p className="text-muted m-0 mt-1 text-sm leading-relaxed">{description}</p>
      </div>
    </li>
  );
}

function ExternalLink({
  href,
  className,
  children,
  "aria-label": ariaLabel,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
  "aria-label"?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      aria-label={ariaLabel}
    >
      {children}
    </a>
  );
}

function Feature({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div>
      <div className="bg-canvas mb-4 flex h-10 w-10 items-center justify-center rounded-xl border shadow-sm">
        {icon}
      </div>
      <h3 className="text-ink mb-2 font-semibold">{title}</h3>
      <p className="text-muted text-sm leading-relaxed">{description}</p>
    </div>
  );
}
