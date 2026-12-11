import Link from "next/link";
import { FileText } from "lucide-react";
import type { ReactNode } from "react";
import { buttonClass } from "@/components/ui/button";

/** Centered message with actions, for the 404 and error pages. */
export function StatusPage({
  code,
  title,
  children,
  actions,
}: {
  code: string;
  title: string;
  children: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 py-16 text-center">
      <Link
        href="/"
        className="text-ink mb-10 flex items-center gap-2 no-underline"
        aria-label="Resume Builder home"
      >
        <span className="bg-accent flex size-8 items-center justify-center rounded-md text-white">
          <FileText className="size-4" aria-hidden />
        </span>
        <span className="font-semibold tracking-tight">Resume Builder</span>
      </Link>
      <p className="text-accent mb-2 text-sm font-semibold tracking-wide">{code}</p>
      <h1 className="text-ink mb-3 text-3xl font-bold tracking-tight">{title}</h1>
      <div className="text-muted mb-8 max-w-md">{children}</div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        {actions ?? (
          <>
            <Link href="/builder" className={buttonClass({ variant: "primary", size: "lg" })}>
              Open the builder
            </Link>
            <Link href="/" className={buttonClass({ variant: "secondary", size: "lg" })}>
              Go to home page
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
