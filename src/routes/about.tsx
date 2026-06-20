import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/fasal/SiteHeader";
import { SiteFooter } from "@/components/fasal/SiteFooter";
import {
  Sprout,
  Heart,
  Mail,
  ArrowRight,
  TrendingUp,
  Leaf,
  ShieldAlert,
  Sparkles,
  FileText,
  Calendar,
} from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Fasal | Smart Agriculture Marketplace" },
      {
        name: "description",
        content: "Connecting farmers directly with buyers through technology. Learn about Fasal's mission, vision, and roadmap.",
      },
      { property: "og:title", content: "About Fasal | Smart Agriculture Marketplace" },
      {
        property: "og:description",
        content: "Empowering growers and buyers with direct marketplace access and AI tools.",
      },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="min-h-screen bg-cream">
      <SiteHeader />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-border bg-warm/40">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:py-28 text-center relative z-10">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-forest text-cream mb-6 animate-pulse">
            <Sprout className="h-7 w-7" />
          </span>
          <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl text-forest font-semibold tracking-tight">
            Fasal <span className="inline-block">🌾</span>
          </h1>
          <p className="mt-6 font-display text-xl sm:text-2xl lg:text-3xl text-rust italic max-w-3xl mx-auto">
            "Connecting farmers directly with buyers through technology."
          </p>
          <p className="mt-6 text-base sm:text-lg text-foreground/75 max-w-2xl mx-auto leading-relaxed">
            Fasal helps farmers sell produce, track orders, receive AI-powered insights, and reduce dependence on middlemen.
          </p>
        </div>
        <div className="absolute -z-10 top-1/2 -left-32 h-80 w-80 rounded-full bg-sage/30 blur-3xl" />
        <div className="absolute -z-10 -top-20 right-1/4 h-80 w-80 rounded-full bg-gold/15 blur-3xl" />
      </section>

      {/* VISION & MISSION */}
      <section className="mx-auto max-w-7xl px-6 py-16 grid md:grid-cols-2 gap-8 items-stretch">
        <div className="bg-card border border-border rounded-[2rem] p-8 flex flex-col justify-between hover:shadow-card transition duration-300">
          <div>
            <div className="h-10 w-10 rounded-2xl bg-forest/10 text-forest grid place-items-center mb-5">
              <Heart className="h-5 w-5" />
            </div>
            <h2 className="font-display text-3xl text-forest mb-4">Our Vision</h2>
            <p className="text-base text-foreground/75 leading-relaxed">
              Build a transparent digital agricultural marketplace where farmers earn more and buyers get fresher produce.
            </p>
          </div>
        </div>

        <div className="bg-card border border-border rounded-[2rem] p-8 flex flex-col justify-between hover:shadow-card transition duration-300">
          <div>
            <div className="h-10 w-10 rounded-2xl bg-rust/10 text-rust grid place-items-center mb-5">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <h2 className="font-display text-3xl text-forest mb-4">Why We Built Fasal</h2>
            <p className="text-sm text-foreground/75 mb-3 leading-relaxed">
              Many farmers struggle with:
            </p>
            <ul className="space-y-2 mb-4 text-sm text-foreground/75">
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-rust" />
                Middlemen exploiting price margins
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-rust" />
                Price uncertainty and lack of market data
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-rust" />
                Limited direct access to quality buyers
              </li>
            </ul>
            <p className="text-sm text-foreground/75 leading-relaxed border-t border-border/60 pt-3">
              Fasal aims to simplify selling and decision-making using technology, restoring equity back to the hands of farmers.
            </p>
          </div>
        </div>
      </section>

      {/* WHAT WE OFFER */}
      <section className="bg-warm/30 border-y border-border py-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="max-w-3xl mb-12">
            <span className="text-xs uppercase tracking-[0.2em] text-rust font-medium">Feature Highlights</span>
            <h2 className="mt-2 font-display text-4xl text-forest">What Fasal Offers</h2>
            <p className="mt-2 text-foreground/70">A comprehensive suite of tools built for modern agricultural ecosystems.</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[
              {
                title: "Farmer Marketplace",
                desc: "A direct marketplace connecting growers with wholesale and retail buyers.",
                icon: Sprout,
              },
              {
                title: "Crop Listings",
                desc: "Detailed crop posts with images, category tags, harvest times, and locations.",
                icon: Leaf,
              },
              {
                title: "Order Management",
                desc: "Real-time state tracking from placed to harvested, dispatched, and delivered.",
                icon: FileText,
              },
              {
                title: "AI Price Advisor",
                desc: "Intelligent pricing recommendations calculated from mandi market data.",
                icon: Sparkles,
              },
              {
                title: "Crop Doctor",
                desc: "Fast leaf-scan diagnosis powered by AI to identify diseases and recommend treatments.",
                icon: Heart,
              },
              {
                title: "Harvest Window Insights",
                desc: "AI-predicted ideal harvesting days calculated from location weather forecasts.",
                icon: Calendar,
              },
              {
                title: "Analytics Dashboard",
                desc: "Beautiful visual metrics monitoring sales volumes, repeat buyer ratios, and monthly revenue.",
                icon: TrendingUp,
              },
            ].map((f) => (
              <div key={f.title} className="bg-card border border-border rounded-3xl p-6 hover:shadow-card transition duration-300">
                <div className="h-10 w-10 rounded-2xl bg-forest/10 text-forest grid place-items-center mb-4">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-xl text-forest mb-2">{f.title}</h3>
                <p className="text-xs text-foreground/70 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ROADMAP */}
      <section className="mx-auto max-w-3xl px-6 py-20">
        <div className="text-center mb-12">
          <span className="text-xs uppercase tracking-[0.2em] text-rust font-medium">Coming Soon</span>
          <h2 className="mt-2 font-display text-4xl text-forest">Future Roadmap</h2>
          <p className="mt-2 text-sm text-muted-foreground">What we are building for the next release.</p>
        </div>

        <div className="relative border-l border-border pl-6 space-y-8">
          {[
            { t: "Real Payment Integration", d: "Secure checkout via gateways for instantaneous farmer settlements." },
            { t: "Real-Time Weather", d: "Integration of API providers for up-to-the-minute field weather indicators." },
            { t: "Mobile App", d: "Dedicated iOS & Android apps for on-the-field listing updates and push alerts." },
            { t: "Logistics Tracking", d: "Frictionless carrier route updates with GPS delivery location mappings." },
            { t: "Multi-Language Support", d: "Access to translations in regional languages for accessibility." },
            { t: "Larger Crop Library", d: "Seeding of wider catalog items tailored to multiple soils and seasons." },
          ].map((item, idx) => (
            <div key={idx} className="relative">
              <span className="absolute -left-[31px] top-1.5 h-4 w-4 rounded-full border-2 border-forest bg-cream grid place-items-center">
                <span className="h-1.5 w-1.5 rounded-full bg-forest" />
              </span>
              <h3 className="font-display text-lg text-forest font-semibold">{item.t}</h3>
              <p className="text-sm text-foreground/70 mt-1">{item.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CONTACT */}
      <section className="mx-auto max-w-7xl px-6 pb-24">
        <div className="bg-forest text-cream rounded-[2.5rem] p-8 sm:p-12 lg:p-16 relative overflow-hidden text-center max-w-4xl mx-auto">
          <div className="relative z-10 space-y-6">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gold/25 text-gold-light mx-auto">
              <Mail className="h-5 w-5" />
            </span>
            <h2 className="font-display text-4xl text-cream">Get in Touch</h2>
            <p className="text-cream/80 max-w-md mx-auto text-sm">
              Have questions, feedback, or looking to collaborate? We would love to hear from you.
            </p>
            <div className="pt-2">
              <a
                href="mailto:mansisharatkumar910@gmail.com"
                className="inline-flex items-center gap-2 rounded-full bg-gold text-foreground px-6 py-3 text-sm font-medium hover:bg-gold-light transition cursor-pointer"
              >
                mansisharatkumar910@gmail.com
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
          <div className="absolute -right-20 -bottom-20 h-64 w-64 rounded-full bg-gold/10 blur-3xl" />
          <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-cream/5 blur-3xl" />
        </div>
      </section>

      {/* FOOTER */}
      <SiteFooter />
    </div>
  );
}
