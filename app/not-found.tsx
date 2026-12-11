import type { Metadata } from "next";
import { StatusPage } from "@/components/status-page";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <StatusPage code="404" title="Page not found">
      <p className="m-0">
        The page you&apos;re looking for doesn&apos;t exist or has moved. Your saved resume is safe
        in the builder.
      </p>
    </StatusPage>
  );
}
