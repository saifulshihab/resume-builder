import type { Metadata } from "next";
import { ResumeEditor } from "@/components/resume-builder/resume-editor";
import { ResumePreview } from "@/components/resume-builder/resume-preview";
import { ResumeProvider } from "@/context/resume-context";

export const metadata: Metadata = {
  title: "Resume Editor",
  description:
    "Edit your resume with live preview. Fill in your details and download a professional PDF instantly.",
  alternates: { canonical: "/builder" },
  openGraph: { url: "/builder" },
  robots: { index: false, follow: false },
};

export default function BuilderPage() {
  return (
    <ResumeProvider>
      <div className="flex h-screen overflow-hidden">
        <div className="w-[420px] shrink-0 overflow-hidden">
          <ResumeEditor />
        </div>
        <div className="min-w-0 flex-1 overflow-hidden">
          <ResumePreview />
        </div>
      </div>
    </ResumeProvider>
  );
}
