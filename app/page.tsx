import type { Metadata } from "next";
import Link from "next/link";
import { ResumeEditor } from "@/components/resume-builder/resume-editor";
import { ResumePreview } from "@/components/resume-builder/resume-preview";
import { ResumeProvider } from "@/context/resume-context";
import { BASE_OPEN_GRAPH, SITE_DESCRIPTION, SITE_TITLE } from "@/lib/site";
import { ArrowRight, Download, FileText, Zap } from "lucide-react";

export const metadata: Metadata = {
  // `absolute` skips the layout's "%s | Resume Builder" template.
  title: { absolute: SITE_TITLE },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { ...BASE_OPEN_GRAPH, url: "/", title: SITE_TITLE, description: SITE_DESCRIPTION },
};

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b bg-white/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            <span className="font-semibold tracking-tight">Resume Builder</span>
          </div>
          <Link
            href="/builder"
            className="inline-flex items-center gap-1.5 rounded-lg bg-black px-4 py-1.5 text-sm font-medium text-white transition-opacity hover:opacity-80"
          >
            Start Building
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 pt-20 pb-10 text-center">
        <div className="mb-5 inline-flex items-center gap-1.5 rounded-full border bg-gray-50 px-3 py-1 text-xs text-gray-500">
          <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
          Free &middot; No signup required
        </div>
        <h1 className="mb-4 text-5xl font-bold tracking-tight text-gray-900 md:text-6xl">
          Build your Resume
          <br />
          <span className="text-gray-400">in minutes</span>
        </h1>
        <p className="mx-auto mb-8 max-w-lg text-lg text-gray-500">
          A clean, professional resume editor with real-time preview. Type on the left, see your
          polished resume on the right — download as PDF when ready.
        </p>
        <Link
          href="/builder"
          className="inline-flex items-center gap-2 rounded-xl bg-black px-7 py-3.5 font-semibold text-white transition-opacity hover:opacity-80"
        >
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
            <div className="mx-auto flex-1 text-center">
              <span className="inline-block rounded-md border bg-white px-10 py-0.5 text-xs text-gray-400 shadow-sm">
                resumebuilder.app/builder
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
              <ResumeProvider persist={false}>
                <div className="flex overflow-hidden" style={{ height: "100vh" }}>
                  <div className="w-[420px] shrink-0 overflow-hidden">
                    <ResumeEditor />
                  </div>
                  <div className="min-w-0 flex-1 overflow-hidden">
                    <ResumePreview />
                  </div>
                </div>
              </ResumeProvider>
            </div>
            {/* Bottom fade */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white to-transparent" />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t bg-gray-50 px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <p className="mb-12 text-center text-sm font-medium tracking-widest text-gray-400 uppercase">
            Everything you need
          </p>
          <div className="grid gap-8 md:grid-cols-3">
            <Feature
              icon={<Zap className="h-5 w-5" />}
              title="Real-time preview"
              description="Every keystroke updates your resume instantly. No refresh, no waiting — what you type is what you get."
            />
            <Feature
              icon={<FileText className="h-5 w-5" />}
              title="ATS-ready template"
              description="Clean, recruiter-approved design that passes applicant tracking systems and looks great in any inbox."
            />
            <Feature
              icon={<Download className="h-5 w-5" />}
              title="One-click PDF export"
              description="Download a crisp, print-ready PDF the moment your resume is ready. No watermarks, no limits."
            />
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="px-6 py-24 text-center">
        <h2 className="mb-3 text-4xl font-bold tracking-tight text-gray-900">
          Ready to land your next role?
        </h2>
        <p className="mb-8 text-gray-500">Takes less than 5 minutes. No account needed.</p>
        <Link
          href="/builder"
          className="inline-flex items-center gap-2 rounded-xl bg-black px-7 py-3.5 font-semibold text-white transition-opacity hover:opacity-80"
        >
          Build My Resume
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </div>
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
