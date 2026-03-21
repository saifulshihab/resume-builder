import { ResumeEditor } from "@/components/resume_builder/resume_editor";
import { ResumePreview } from "@/components/resume_builder/resume_preview";
import { ResumeProvider } from "@/context/resume_context";

export default function HomePage() {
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
