import { ResumeEditor } from "@/components/resume-builder/resume-editor";
import { ResumePreview } from "@/components/resume-builder/resume-preview";
import { ResumeProvider } from "@/context/resume-context";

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
