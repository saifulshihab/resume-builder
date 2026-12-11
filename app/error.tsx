"use client"; // Error boundaries must be Client Components.

import Link from "next/link";
import { useEffect } from "react";
import { StatusPage } from "@/components/status-page";
import { Button, buttonClass } from "@/components/ui/button";

/** Catches unexpected rendering errors anywhere below the root layout. */
export default function Error({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusPage
      code="Error"
      title="Something went wrong"
      actions={
        <>
          <Button variant="primary" size="lg" onClick={() => unstable_retry()}>
            Try again
          </Button>
          <Link href="/" className={buttonClass({ variant: "secondary", size: "lg" })}>
            Go to home page
          </Link>
        </>
      }
    >
      <p className="m-0">
        An unexpected error stopped this page from loading. Your resume is saved in this browser as
        you type, so your work should still be there when you try again.
      </p>
    </StatusPage>
  );
}
