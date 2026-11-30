import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Terms of Service | Vani108",
  description:
    "Terms of Service for Vani108 pre-hospital voice triage and ER pre-arrival coordination software.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      <SiteHeader />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="space-y-2 border-b border-borderSubtle pb-4">
          <p className="text-xs font-mono uppercase tracking-wider text-inkMuted">
            Legal Documentation
          </p>
          <h1 className="text-2xl font-bold text-ink">Terms of Service</h1>
          <p className="text-xs text-inkMuted">
            Effective Date: 2026 | Status: Hackathon Prototype Terms [DRAFT]
          </p>
        </div>

        <section className="space-y-2 text-sm text-ink leading-relaxed">
          <h2 className="text-base font-semibold">1. Clinical Decision Support Disclaimer</h2>
          <p className="text-inkMuted">
            Vani108 is a pre-hospital communication and deterministic triage
            aid built for emergency medical technicians (EMTs) and receiving ER
            teams. Deterministic Shock Index and triage classifications assist
            rapid pre-arrival preparation and do not replace licensed clinical
            judgment, physical examination, or local 108 emergency protocols.
          </p>
        </section>

        <section className="space-y-2 text-sm text-ink leading-relaxed">
          <h2 className="text-base font-semibold">2. Closed-Loop Verification Responsibility</h2>
          <p className="text-inkMuted">
            Operators must listen to the closed-loop audio read-back and verify
            extracted ATMIST values before confirming a handover. Unmentioned
            clinical fields remain marked as Not reported so receiving teams
            never rely on inferred values.
          </p>
        </section>

        <section className="space-y-2 text-sm text-ink leading-relaxed">
          <h2 className="text-base font-semibold">3. Availability and Optional Integrations</h2>
          <p className="text-inkMuted">
            The core browser voice engine and offline SMS packet encoder operate
            without external API keys. [DRAFT: Service-level availability,
            hospital SLA commitments, and telecom SMS delivery guarantees apply
            only under formal state 108 PPP or hospital deployment agreements.]
          </p>
        </section>

        <section className="space-y-2 text-sm text-ink leading-relaxed">
          <h2 className="text-base font-semibold">4. Limitation of Liability [DRAFT]</h2>
          <p className="text-inkMuted">
            [DRAFT: Provided as-is for demonstration and pilot evaluation during
            the Build for Bharat hackathon. Commercial or clinical production
            deployment requires formal regulatory, medical device, and legal
            review.]
          </p>
        </section>

        <div className="pt-2">
          <Link
            href="/"
            className="inline-block px-4 py-2 text-xs font-semibold rounded bg-accent text-white hover:bg-accentHover"
          >
            Return to Command Workspace
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
