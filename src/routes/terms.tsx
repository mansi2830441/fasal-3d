import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/fasal/SiteHeader";
import { SiteFooter } from "@/components/fasal/SiteFooter";
import { Scale, CheckCircle2, AlertTriangle, HelpCircle } from "lucide-react";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service | Fasal — Smart Agriculture" },
      {
        name: "description",
        content: "Read Fasal's terms of service to understand user roles, marketplace rules, and AI advisory disclaimers.",
      },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <div className="min-h-screen bg-cream flex flex-col justify-between">
      <div>
        <SiteHeader />

        <section className="border-b border-border bg-warm/40 py-12">
          <div className="mx-auto max-w-3xl px-6">
            <span className="text-xs uppercase tracking-[0.2em] text-rust font-medium">Legal</span>
            <h1 className="mt-2 font-display text-4xl text-forest">Terms of Service</h1>
            <p className="mt-2 text-foreground/70">Last updated: June 13, 2026</p>
          </div>
        </section>

        <main className="mx-auto max-w-3xl px-6 py-16 space-y-12">
          <section className="space-y-4">
            <h2 className="font-display text-2xl text-forest flex items-center gap-2">
              <Scale className="h-5 w-5 text-rust" /> 1. Agreement to Terms
            </h2>
            <p className="text-sm text-foreground/75 leading-relaxed">
              By accessing and using Fasal, you agree to be bound by these Terms of Service. If you do not agree, please refrain from registering accounts or using the agricultural marketplace services.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-display text-2xl text-forest flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-rust" /> 2. Marketplace Operations
            </h2>
            <p className="text-sm text-foreground/75 leading-relaxed">
              Fasal provides a direct peer-to-peer platform connecting farmers with produce buyers.
            </p>
            <ul className="list-disc list-inside text-sm text-foreground/75 space-y-2 pl-2">
              <li><strong>Farmers:</strong> Must provide accurate crop quantities, categories, prices, and locations. Listing updates are committed immediately.</li>
              <li><strong>Buyers:</strong> Must finalize orders in good faith. Submitting checkouts decrements local stock quantities.</li>
              <li><strong>Offline Settlement:</strong> All transactions are settled offline on delivery (Cash on Delivery / peer-to-peer transfer) for this release.</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="font-display text-2xl text-forest flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-rust" /> 3. AI Features Disclaimer
            </h2>
            <p className="text-sm text-foreground/75 leading-relaxed">
              Fasal provides intelligent AI calculations (AI Price Advisor, Crop Doctor, and Harvest Window predictions) using AI APIs.
            </p>
            <p className="text-sm text-foreground/75 leading-relaxed font-semibold text-rust">
              All AI outputs, leaf disease diagnoses, and harvest suitability forecasts are estimates. We do not guarantee crop wellness, weather certainty, or specific market prices. Always use professional farming judgment.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-display text-2xl text-forest flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-rust" /> 4. Disclaimers and Liability
            </h2>
            <p className="text-sm text-foreground/75 leading-relaxed">
              Fasal is provided on an "as-is" basis. We are not liable for any crop damage, lost revenue, logistic delays, or transactions completed through the platform.
            </p>
          </section>

          <section className="border-t border-border pt-8 text-sm text-muted-foreground">
            For legal inquiries, contact <a href="mailto:mansisharatkumar910@gmail.com" className="text-rust hover:underline">mansisharatkumar910@gmail.com</a>.
          </section>
        </main>
      </div>

      <SiteFooter />
    </div>
  );
}
