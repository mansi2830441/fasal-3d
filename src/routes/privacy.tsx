import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/fasal/SiteHeader";
import { SiteFooter } from "@/components/fasal/SiteFooter";
import { ShieldCheck, Eye, Database, Lock } from "lucide-react";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy | Fasal — Smart Agriculture" },
      {
        name: "description",
        content: "Read Fasal's privacy policy to learn how we protect your personal account, listing, and crop diagnosis data.",
      },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <div className="min-h-screen bg-cream flex flex-col justify-between">
      <div>
        <SiteHeader />

        <section className="border-b border-border bg-warm/40 py-12">
          <div className="mx-auto max-w-3xl px-6">
            <span className="text-xs uppercase tracking-[0.2em] text-rust font-medium">Legal</span>
            <h1 className="mt-2 font-display text-4xl text-forest">Privacy Policy</h1>
            <p className="mt-2 text-foreground/70">Last updated: June 13, 2026</p>
          </div>
        </section>

        <main className="mx-auto max-w-3xl px-6 py-16 space-y-12">
          <section className="space-y-4">
            <h2 className="font-display text-2xl text-forest flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-rust" /> 1. Introduction
            </h2>
            <p className="text-sm text-foreground/75 leading-relaxed">
              At Fasal, we are dedicated to protecting your privacy and ensuring a safe digital environment for both agricultural producers and crop buyers. This Privacy Policy outlines how we collect, process, and safeguard your personal details and transactional records.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-display text-2xl text-forest flex items-center gap-2">
              <Eye className="h-5 w-5 text-rust" /> 2. Information We Collect
            </h2>
            <p className="text-sm text-foreground/75 leading-relaxed">
              To operate the marketplace and support intelligent agricultural forecasting tools, we collect the following types of information:
            </p>
            <ul className="list-disc list-inside text-sm text-foreground/75 space-y-2 pl-2">
              <li><strong>Account Credentials:</strong> Username, role selection (Farmer or Buyer), and encrypted passwords.</li>
              <li><strong>Listing Profiles:</strong> Crop names, price per kilogram, stock availability, category classifications, and farm locations.</li>
              <li><strong>Orders & Shipments:</strong> Purchase quantities, transaction totals, buyer names, transit details, and contact numbers.</li>
              <li><strong>AI Diagnosis Images:</strong> Leaf photos uploaded to the Crop Doctor for plant pathology identification.</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="font-display text-2xl text-forest flex items-center gap-2">
              <Database className="h-5 w-5 text-rust" /> 3. Data Processing and AI Usage
            </h2>
            <p className="text-sm text-foreground/75 leading-relaxed font-medium">
              We leverage modern API tools to support farmers:
            </p>
            <p className="text-sm text-foreground/75 leading-relaxed">
              Uploaded leaf assets are sent to the Gemini API securely for processing. These assets are analyzed in real-time to generate treatment suggestions and are not compiled to train underlying public AI models.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-display text-2xl text-forest flex items-center gap-2">
              <Lock className="h-5 w-5 text-rust" /> 4. Data Security and Exclusions
            </h2>
            <p className="text-sm text-foreground/75 leading-relaxed">
              All user, crop, and order parameters are stored locally within our secure JSON persistence layer. We use industry-standard hashing functions to protect passwords. We do not sell, trade, or distribute your account details to third-party marketing entities.
            </p>
          </section>

          <section className="border-t border-border pt-8 text-sm text-muted-foreground">
            If you have questions about this policy, email us at <a href="mailto:mansisharatkumar910@gmail.com" className="text-rust hover:underline">mansisharatkumar910@gmail.com</a>.
          </section>
        </main>
      </div>

      <SiteFooter />
    </div>
  );
}
