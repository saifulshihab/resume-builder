import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { BuilderDemo } from "@/components/landing/builder-demo";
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
  GithubIcon,
  LayoutList,
  ServerOff,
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
        "Live A4 preview",
        "Custom sections with drag-and-drop reordering",
        "ATS-friendly PDF export",
        "Autosave in the browser",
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
    <div className="min-h-screen bg-white">
      <script
        type="application/ld+json"
        // Escape "<" so the JSON can never close the script tag early.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, "\\u003c") }}
      />
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b bg-white/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-2">
            <span className="bg-accent flex size-7 items-center justify-center rounded-md text-white">
              <FileText className="size-4" aria-hidden />
            </span>
            <span className="font-semibold tracking-tight">Resume Builder</span>
          </div>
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
        <div className="mb-5 inline-flex items-center gap-1.5 rounded-full border bg-gray-50 px-3 py-1 text-xs text-gray-500">
          <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
          Free &middot; No signup &middot; Open source
        </div>
        <h1 className="mb-4 text-5xl font-bold tracking-tight text-gray-900 md:text-6xl">
          Build your resume <br />
          <span className="text-gray-400">in minutes</span>
        </h1>
        <p className="mx-auto mb-8 max-w-lg text-lg text-gray-500">
          Fill in your details, arrange your sections the way you like, and watch a polished resume
          take shape as you type. Download it as a PDF when you&apos;re ready.
        </p>
        <Link href="/builder" className={buttonClass({ variant: "primary", size: "xl" })}>
          Start Building for Free
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      {/* Showcase */}
      {/* Decorative: inert keeps its inputs and buttons out of the tab order
          and the accessibility tree. */}
      <section className="mx-auto max-w-6xl px-6 pb-20 print:hidden" aria-hidden inert>
        <div
          className="overflow-hidden rounded-2xl border border-gray-200 shadow-2xl shadow-gray-200/80"
          style={{ height: 520 }}
        >
          {/* Browser chrome */}
          <div className="flex items-center gap-1.5 border-b bg-gray-50 px-4 py-2.5">
            <div className="h-3 w-3 rounded-full bg-red-400/90" />
            <div className="h-3 w-3 rounded-full bg-yellow-400/90" />
            <div className="h-3 w-3 rounded-full bg-green-400/90" />
            <div className="mx-auto min-w-0 flex-1 text-center">
              {/* The deployment's own address (see SITE_URL), so it follows domain changes. */}
              <span className="inline-block max-w-full truncate rounded-md border bg-white px-4 py-0.5 align-middle text-xs whitespace-nowrap text-gray-400 shadow-sm sm:px-10">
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
      <section className="border-t bg-gray-50 px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <p className="mb-3 text-center text-sm font-medium tracking-widest text-gray-400 uppercase">
            Everything you need
          </p>
          <h2 className="mx-auto mb-12 max-w-2xl text-center text-3xl font-bold tracking-tight text-balance text-gray-900">
            A resume builder that gets out of your way
          </h2>
          <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            <Feature
              icon={<Zap className="h-5 w-5" />}
              title="Live A4 preview"
              description="Every keystroke updates a true-to-size page, with guides that show exactly where each page ends."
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
              icon={<CloudCheck className="h-5 w-5" />}
              title="Saved as you type"
              description="Your work is saved automatically, so you can close the tab and pick up where you left off."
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

      {/* Privacy */}
      <section className="px-6 py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <span className="bg-accent-tint text-accent mb-4 flex size-11 items-center justify-center rounded-xl">
              <ShieldCheck className="size-6" aria-hidden />
            </span>
            <h2 className="mb-3 text-3xl font-bold tracking-tight text-gray-900">
              Private by design
            </h2>
            <p className="text-lg leading-relaxed text-gray-500">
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
              description="Its content is never uploaded. Your browser creates the PDF itself."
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
      <section className="border-t bg-gray-50 px-6 py-20" aria-labelledby="faq-heading">
        <div className="mx-auto max-w-3xl">
          <h2
            id="faq-heading"
            className="mb-8 text-center text-3xl font-bold tracking-tight text-gray-900"
          >
            Frequently asked questions
          </h2>
          <div className="divide-y rounded-xl border bg-white">
            {FAQS.map((faq) => (
              <details key={faq.question} className="group px-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium text-gray-900 [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <ChevronDown
                    className="size-4 shrink-0 text-gray-400 transition-transform group-open:rotate-180"
                    aria-hidden
                  />
                </summary>
                <p className="m-0 pb-4 text-sm leading-relaxed text-gray-500">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="border-t px-6 py-24 text-center">
        <h2 className="mb-3 text-4xl font-bold tracking-tight text-balance text-gray-900">
          Ready to land your next role?
        </h2>
        <p className="mb-8 text-gray-500">Takes less than 5 minutes. No account needed.</p>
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
          <span className="bg-accent flex size-6 items-center justify-center rounded-md text-white">
            <FileText className="size-3.5" aria-hidden />
          </span>
          <span className="text-ink font-semibold">{SITE_NAME}</span>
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
    <li className="flex gap-3 rounded-xl border bg-white p-4">
      <span className="text-accent mt-0.5 shrink-0">{icon}</span>
      <div>
        <p className="m-0 font-semibold text-gray-900">{title}</p>
        <p className="m-0 mt-1 text-sm leading-relaxed text-gray-500">{description}</p>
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
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border bg-white shadow-sm">
        {icon}
      </div>
      <h3 className="mb-2 font-semibold text-gray-900">{title}</h3>
      <p className="text-sm leading-relaxed text-gray-500">{description}</p>
    </div>
  );
}
