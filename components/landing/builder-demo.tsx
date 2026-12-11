"use client";

import dynamic from "next/dynamic";

/*
 * The live builder, shown scaled down on the landing page.
 *
 * It renders only in the browser (ssr: false), for two reasons:
 * - SEO: the server HTML would otherwise contain the sample resume (a second
 *   <h1>, "Alex Johnson", fake job history) as if it were the page's content.
 * - Speed: the builder's code (drag and drop, menus, dialogs) loads as a
 *   separate chunk after the page is interactive, instead of up front.
 */
const Demo = dynamic(
  async () => {
    const [{ ResumeProvider }, { BuilderShell }] = await Promise.all([
      import("@/context/resume-context"),
      import("@/components/resume-builder/builder-shell"),
    ]);
    return function BuilderDemo() {
      return (
        <ResumeProvider persist={false}>
          <BuilderShell />
        </ResumeProvider>
      );
    };
  },
  // Same background as the builder, so the space is filled while it loads.
  { ssr: false, loading: () => <div className="bg-sidebar h-full w-full" /> }
);

export function BuilderDemo() {
  return <Demo />;
}
