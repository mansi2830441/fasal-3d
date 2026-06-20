import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { SiteHeader } from "@/components/fasal/SiteHeader";
import { SiteFooter } from "@/components/fasal/SiteFooter";
import { CropCard } from "@/components/fasal/CropCard";
import { CATEGORIES } from "@/lib/fasal-data";
import { Search, SlidersHorizontal, Database } from "lucide-react";
import { getMarketplaceCrops } from "@/lib/api/marketplace.functions";

function CropCardSkeleton() {
  return (
    <article className="animate-pulse glass-card rounded-[2rem] overflow-hidden">
      <div className="aspect-[4/3] bg-emerald-950/15 relative">
        <div className="absolute top-3 left-3 h-5 w-16 bg-emerald-950/30 rounded-full"></div>
        <div className="absolute top-3 right-3 h-5 w-16 bg-emerald-950/30 rounded-full"></div>
      </div>
      <div className="p-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="h-6 w-32 bg-emerald-950/25 rounded"></div>
          <div className="h-6 w-16 bg-emerald-950/25 rounded"></div>
        </div>
        <div className="h-4 w-24 bg-emerald-950/15 rounded"></div>
        <div className="flex items-center justify-between pt-3 border-t border-emerald-950/10">
          <div className="h-4 w-20 bg-emerald-950/15 rounded"></div>
          <div className="h-8 w-16 bg-emerald-950/25 rounded-full"></div>
        </div>
      </div>
    </article>
  );
}

function MarketplaceSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <section className="border-b border-emerald-950/30 bg-warm/10">
        <div className="mx-auto max-w-7xl px-6 py-12 lg:py-16">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div className="space-y-3">
              <div className="h-4 w-24 bg-emerald-950/30 rounded animate-pulse"></div>
              <div className="h-10 sm:h-12 w-64 sm:w-96 bg-emerald-950/30 rounded animate-pulse"></div>
              <div className="h-5 w-48 bg-emerald-950/20 rounded animate-pulse"></div>
            </div>
            <div className="h-11 w-40 bg-emerald-950/30 rounded-full self-start animate-pulse"></div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="h-12 flex-1 bg-emerald-950/20 rounded-full animate-pulse"></div>
          <div className="h-12 w-28 bg-emerald-950/20 rounded-full animate-pulse"></div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 mb-8">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="h-10 w-28 shrink-0 bg-emerald-950/20 rounded-full animate-pulse"></div>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, idx) => (
            <CropCardSkeleton key={idx} />
          ))}
        </div>
      </section>
    </div>
  );
}

export const Route = createFileRoute("/marketplace")({
  staleTime: 0,
  gcTime: 0,
  loader: async () => {
    return { crops: await getMarketplaceCrops() };
  },
  pendingComponent: MarketplaceSkeleton,
  head: () => ({
    meta: [
      { title: "Marketplace — Fasal" },
      {
        name: "description",
        content: "Browse fresh produce from Indian farmers. Filter by category, mode, and region.",
      },
      { property: "og:title", content: "Fasal Marketplace" },
      { property: "og:description", content: "Direct-from-farm crops, retail and wholesale." },
    ],
  }),
  component: Marketplace,
});

function Marketplace() {
  const { crops } = Route.useLoaderData();
  const router = useRouter();
  const [mode, setMode] = useState<"retail" | "wholesale">("retail");
  const [category, setCategory] = useState<string>("all");
  const [query, setQuery] = useState("");

  const filteredCrops = useMemo(() => {
    return crops
      .filter((c) => c.saleType === mode)
      .filter((c) => category === "all" || c.category === category)
      .filter(
        (c) =>
          c.name.toLowerCase().includes(query.toLowerCase()) ||
          c.farmer.toLowerCase().includes(query.toLowerCase()),
      );
  }, [crops, mode, category, query]);

  return (
    <div className="min-h-screen bg-background relative">
      {/* Background gradients */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-1/4 h-[500px] w-[500px] rounded-full bg-forest/5 blur-3xl" />
        <div className="absolute bottom-0 left-1/4 h-[500px] w-[500px] rounded-full bg-gold/3 blur-3xl" />
      </div>

      <div className="relative z-10">
        <SiteHeader />

        <section className="border-b border-emerald-950/20 bg-warm/10 backdrop-blur-md">
          <div className="mx-auto max-w-7xl px-6 py-12 lg:py-16">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[9px] uppercase tracking-widest text-forest font-bold mb-2">
                  <Database className="h-3.5 w-3.5" /> Market Directory
                </span>
                <h1 className="mt-2 font-display text-4xl sm:text-5xl text-foreground font-bold tracking-tight text-balance">
                  Direct Harvest Registry
                </h1>
                <p className="mt-2 text-xs text-muted-foreground">
                  {filteredCrops.length} verified listings ready for cold-chain dispatch
                </p>
              </div>

              <div className="flex items-center gap-1 bg-emerald-950/20 rounded-full border border-forest/10 p-1 self-start">
                {(["retail", "wholesale"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    className={`px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-300 cursor-pointer ${
                      mode === m
                        ? "bg-forest text-background shadow-[0_0_15px_rgba(16,185,129,0.25)]"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-10">
          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search crop genetics, regions, or farmer registry..."
                className="w-full rounded-full bg-emerald-950/10 border border-forest/10 pl-11 pr-5 py-3.5 text-xs font-semibold placeholder:text-muted-foreground/60 focus:outline-none focus:border-forest focus:ring-4 focus:ring-forest/5 transition-all duration-300 text-foreground"
              />
            </div>
            <button className="inline-flex items-center gap-2 rounded-full border border-forest/10 bg-emerald-950/10 px-5 py-3 text-xs font-bold uppercase tracking-widest text-forest hover:bg-forest hover:text-background hover:border-transparent transition-all duration-300 cursor-pointer">
              <SlidersHorizontal className="h-4 w-4" /> Filters
            </button>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 mb-8 -mx-2 px-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                className={`shrink-0 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[10px] font-bold uppercase tracking-widest border transition-all duration-300 cursor-pointer ${
                  category === cat.id
                    ? "bg-forest text-background border-transparent shadow-[0_0_15px_rgba(16,185,129,0.2)]"
                    : "bg-emerald-950/10 text-muted-foreground border-forest/10 hover:border-forest/30"
                }`}
              >
                <span>{cat.emoji}</span> {cat.label}
              </button>
            ))}
          </div>

          {filteredCrops.length === 0 ? (
            <div className="text-center py-24 text-muted-foreground glass-panel rounded-[2rem] border border-emerald-950/30">
              <div className="font-display text-2xl text-forest mb-2">No listings indexed</div>
              <p className="text-xs">Adjust registry filters or query terms.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredCrops.map((c) => (
                <CropCard key={c.id} crop={c} onCheckoutSuccess={() => router.invalidate()} />
              ))}
            </div>
          )}
        </section>
        
        <SiteFooter />
      </div>
    </div>
  );
}
