import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Page Not Found | Vani108",
  description: "The requested Vani108 route could not be found.",
};

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      <SiteHeader />

      <main className="flex-1 max-w-xl w-full mx-auto px-4 sm:px-6 py-16 flex flex-col items-start justify-center space-y-4">
        <p className="font-mono text-xs uppercase tracking-wider text-inkMuted">
          HTTP 404
        </p>
        <h1 className="text-3xl font-bold text-ink">Route Not Found</h1>
        <p className="text-sm text-inkMuted">
          The requested Vani108 page does not exist. Return to the live
          pre-hospital voice triage and ER command workspace.
        </p>
        <Link
          href="/"
          className="px-4 py-2 text-xs font-semibold rounded bg-accent text-white hover:bg-accentHover focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          Open Command Workspace
        </Link>
      </main>

      <SiteFooter />
    </div>
  );
}
