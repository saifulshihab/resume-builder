import type { Metadata } from "next";
import { BuilderShell } from "@/components/resume-builder/builder-shell";
import { ImportFromLink } from "@/components/resume-builder/import-link";
import { ResumeProvider } from "@/context/resume-context";
import { BASE_OPEN_GRAPH } from "@/lib/site";

const title = "Resume Editor";
const description =
  "Edit your resume with live preview. Fill in your details and download a professional PDF instantly.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/builder" },
  openGraph: { ...BASE_OPEN_GRAPH, url: "/builder", description },
  twitter: { card: "summary_large_image", description },
  // Kept out of search results via this meta tag. robots.txt must not block
  // /builder, or crawlers would never see it.
  robots: { index: false, follow: true },
};

export default function BuilderPage() {
  return (
    <ResumeProvider>
      <BuilderShell />
      {/* Here rather than in the shell, which the landing page's demo reuses. */}
      <ImportFromLink />
    </ResumeProvider>
  );
}
