import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: {
    default: "Resume Builder — Build your resume in minutes",
    template: "%s | Resume Builder",
  },
  description:
    "A free, professional resume editor with real-time preview and one-click PDF export. No signup required.",
  keywords: [
    "resume builder",
    "cv builder",
    "free resume maker",
    "resume editor",
    "pdf resume",
    "professional resume",
    "ATS resume",
    "online resume builder",
  ],
  authors: [{ name: "Resume Builder" }],
  openGraph: {
    type: "website",
    siteName: "Resume Builder",
    title: "Resume Builder — Build your resume in minutes",
    description:
      "A free, professional resume editor with real-time preview and one-click PDF export. No signup required.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Resume Builder — Build your resume in minutes",
    description:
      "A free, professional resume editor with real-time preview and one-click PDF export. No signup required.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="h-full overflow-hidden">{children}</body>
      <Analytics />
    </html>
  );
}
