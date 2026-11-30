import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Privacy Policy | Vani108",
  description:
    "Privacy Policy for Vani108 explaining browser-native speech processing, local clinical handover state, and optional ABHA consent export.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      <SiteHeader />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="space-y-2 border-b border-borderSubtle pb-4">
          <p className="text-xs font-mono uppercase tracking-wider text-inkMuted">
            Legal Documentation
          </p>
          <h1 className="text-2xl font-bold text-ink">Privacy Policy</h1>
          <p className="text-xs text-inkMuted">
            Effective Date: 2026 | Status: Prototype Clinical Documentation [DRAFT]
          </p>
        </div>

        <section className="space-y-2 text-sm text-ink leading-relaxed">
          <h2 className="text-base font-semibold">1. Local Browser Speech Processing</h2>
          <p className="text-inkMuted">
            Vani108 uses the browser-native Web Speech API (SpeechRecognition and
            SpeechSynthesis) by default. Spoken audio is processed by your browser
            speech engine without requiring external Vani108 cloud servers or API
            keys. When optional third-party ASR keys (OpenAI or Sarvam AI) are
            configured by a deployment operator, audio transcripts may be routed
            to those configured providers.
          </p>
        </section>

        <section className="space-y-2 text-sm text-ink leading-relaxed">
          <h2 className="text-base font-semibold">2. Clinical Handover State and Tab Sync</h2>
          <p className="text-inkMuted">
            Structured ATMIST fields, Shock Index calculations, ER checklist items,
            and chronological timeline logs are held in browser memory and shared
            across open tabs on the same device using the browser BroadcastChannel
            API. Vani108 does not persist patient records to an external database
            in its default zero-key configuration.
          </p>
        </section>

        <section className="space-y-2 text-sm text-ink leading-relaxed">
          <h2 className="text-base font-semibold">3. ABHA Health ID and Consent Export</h2>
          <p className="text-inkMuted">
            Entering a 14-digit ABHA Health ID and checking the verbal consent box
            is optional. When exported, the handover summary is generated locally
            in your browser as a plain text download or printable sheet. [DRAFT:
            Production ABDM / NHA integration requires formal Health Information
            Provider certification and audited consent artifacts.]
          </p>
        </section>

        <section className="space-y-2 text-sm text-ink leading-relaxed">
          <h2 className="text-base font-semibold">4. Offline SMS Fallback</h2>
          <p className="text-inkMuted">
            In zero-secret mode, toggling the 4G Dead-Zone Offline SMS Fallback
            simulates packet compression (under 160 characters) and local delivery
            to the ER board without transmitting real carrier SMS messages.
            [DRAFT: Production Twilio or MSG91 gateway integration requires DLT
            registration and healthcare data processing agreements.]
          </p>
        </section>

        <section className="space-y-2 text-sm text-ink leading-relaxed">
          <h2 className="text-base font-semibold">5. Contact</h2>
          <p className="text-inkMuted">
            For privacy questions regarding Vani108, write to{" "}
            <a
              href="mailto:charanshaiva08@gmail.com"
              className="text-accent underline underline-offset-2"
            >
              charanshaiva08@gmail.com
            </a>
            .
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
