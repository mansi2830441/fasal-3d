import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { SiteHeader } from "@/components/fasal/SiteHeader";
import { SiteFooter } from "@/components/fasal/SiteFooter";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { TrendingUp, IndianRupee, ShoppingBag, Users, Sparkles } from "lucide-react";
import { getAnalytics } from "@/lib/api/analytics.functions";
import { useSession } from "@/hooks/use-session";

function AnalyticsSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <section className="border-b border-emerald-950/30 bg-warm/10">
        <div className="mx-auto max-w-7xl px-6 py-10 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-3">
            <div className="h-4 w-24 bg-emerald-950/30 rounded animate-pulse"></div>
            <div className="h-10 sm:h-12 w-64 bg-emerald-950/30 rounded mt-2 animate-pulse"></div>
            <div className="h-5 w-48 bg-emerald-950/20 rounded mt-2 animate-pulse"></div>
          </div>
          <div className="h-8 w-40 bg-emerald-950/30 rounded-full animate-pulse"></div>
        </div>
      </section>

      {/* Skeletons for metric cards */}
      <section className="mx-auto max-w-7xl px-6 py-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="glass-panel rounded-[2rem] p-5 animate-pulse">
            <div className="flex items-center justify-between">
              <div className="h-4 w-24 bg-emerald-950/25 rounded"></div>
              <div className="h-4 w-4 bg-emerald-950/25 rounded"></div>
            </div>
            <div className="h-8 w-20 bg-emerald-950/25 rounded mt-3"></div>
            <div className="h-4 w-32 bg-emerald-950/15 rounded mt-2"></div>
          </div>
        ))}
      </section>

      {/* Skeletons for revenue trend and channel mix */}
      <section className="mx-auto max-w-7xl px-6 pb-10 grid lg:grid-cols-[1.4fr_1fr] gap-6">
        {/* Revenue chart skeleton */}
        <div className="glass-panel rounded-[2rem] p-6 animate-pulse">
          <div className="flex items-center justify-between mb-4">
            <div className="space-y-2">
              <div className="h-6 w-36 bg-emerald-950/25 rounded"></div>
              <div className="h-4 w-24 bg-emerald-950/15 rounded"></div>
            </div>
            <div className="h-6 w-20 bg-emerald-950/25 rounded-full"></div>
          </div>
          <div className="h-72 bg-emerald-950/10 rounded-2xl"></div>
        </div>

        {/* Channel mix skeleton */}
        <div className="glass-panel rounded-[2rem] p-6 animate-pulse">
          <div className="h-6 w-32 bg-emerald-950/25 rounded"></div>
          <div className="h-4 w-28 bg-emerald-950/15 rounded mt-1"></div>
          <div className="h-64 bg-emerald-950/10 rounded-2xl mt-4"></div>
          <div className="h-5 w-48 bg-emerald-950/15 rounded mt-4 mx-auto"></div>
        </div>
      </section>

      {/* Skeletons for top crops chart and AI insights */}
      <section className="mx-auto max-w-7xl px-6 pb-16 grid lg:grid-cols-[1.4fr_1fr] gap-6">
        {/* Top crops chart skeleton */}
        <div className="glass-panel rounded-[2rem] p-6 animate-pulse">
          <div className="h-6 w-44 bg-emerald-950/25 rounded animate-pulse"></div>
          <div className="h-4 w-28 bg-emerald-950/15 rounded mt-1 animate-pulse"></div>
          <div className="h-72 bg-emerald-950/10 rounded-2xl mt-4"></div>
        </div>

        {/* AI insights skeleton */}
        <div className="glass-panel border-forest/20 rounded-[2rem] p-6 relative overflow-hidden animate-pulse">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 bg-emerald-950/30 rounded-2xl"></div>
            <div className="h-6 w-24 bg-emerald-950/30 rounded"></div>
          </div>
          <div className="mt-5 space-y-4">
            {Array.from({ length: 2 }).map((_, idx) => (
              <div key={idx} className="bg-emerald-950/10 border border-emerald-950/15 rounded-2xl p-4">
                <div className="h-5 w-32 bg-emerald-950/25 rounded"></div>
                <div className="h-4 w-full bg-emerald-950/15 rounded mt-2"></div>
                <div className="h-4 w-4/5 bg-emerald-950/15 rounded mt-1.5"></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export const Route = createFileRoute("/analytics")({
  staleTime: 0,
  gcTime: 0,
  // 🔒 AUTH GUARD — farmers and admins only
  loader: async () => {
    return { analytics: await getAnalytics() };
  },
  pendingComponent: AnalyticsSkeleton,
  head: () => ({
    meta: [
      { title: "Analytics — Fasal" },
      { name: "description", content: "Revenue, orders, and crop performance at a glance." },
      { property: "og:title", content: "Analytics — Fasal" },
      { property: "og:description", content: "Revenue, orders, and crop performance at a glance." },
    ],
  }),
  component: AnalyticsGuard,
});

const COLORS = ["#10b981", "#fbbf24"];

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  revenue: IndianRupee,
  orders: ShoppingBag,
  repeat: Users,
  avg_basket: TrendingUp,
};

function AnalyticsGuard() {
  const session = useSession();
  const navigate = useNavigate();

  useEffect(() => {
    if (session === undefined) return;
    if (!session) {
      navigate({ to: "/login", search: { returnTo: "/analytics" } });
      return;
    }
    if (session.role !== "farmer" && session.role !== "admin") {
      navigate({ to: "/" });
    }
  }, [session, navigate]);

  if (!session) return null;
  if (session.role !== "farmer" && session.role !== "admin") return null;

  return <AnalyticsPage />;
}

function AnalyticsPage() {
  const { analytics } = Route.useLoaderData();

  return (
    <div className="min-h-screen bg-background relative">
      {/* Background gradients */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-1/4 h-[500px] w-[500px] rounded-full bg-forest/3 blur-3xl" />
        <div className="absolute bottom-0 left-1/4 h-[500px] w-[500px] rounded-full bg-gold/2 blur-3xl" />
      </div>

      <div className="relative z-10">
        <SiteHeader />

        <section className="border-b border-emerald-950/20 bg-warm/10 backdrop-blur-md">
          <div className="mx-auto max-w-7xl px-6 py-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[9px] uppercase tracking-widest text-forest font-bold mb-1">
                <TrendingUp className="h-3.5 w-3.5" /> Commerce Metrics
              </span>
              <h1 className="mt-2 font-display text-4xl sm:text-5xl text-foreground font-bold tracking-tight">Harvest insights</h1>
              <p className="mt-1 text-xs text-muted-foreground">How your produce is moving this season.</p>
            </div>
            <div className="inline-flex rounded-full bg-emerald-950/20 border border-forest/10 p-1 text-xs font-bold uppercase tracking-widest text-forest">
              {["7d", "30d", "Season"].map((r, i) => (
                <button
                  key={r}
                  className={`px-4 py-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    i === 1 ? "bg-forest text-background shadow-[0_0_15px_rgba(16,185,129,0.25)]" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {analytics.stats.map((s) => {
            const IconComponent = ICON_MAP[s.key] || TrendingUp;
            return (
              <div key={s.label} className="glass-panel rounded-[2rem] p-5">
                <div className="flex items-center justify-between">
                  <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold font-mono">
                    {s.label}
                  </div>
                  <IconComponent className="h-4 w-4 text-forest" />
                </div>
                <div className="mt-3 font-display text-3xl text-gradient-green font-bold">{s.value}</div>
                <div className="mt-1 text-[10px] text-muted-foreground">{s.sub}</div>
              </div>
            );
          })}
        </section>

        <section className="mx-auto max-w-7xl px-6 pb-10 grid lg:grid-cols-[1.4fr_1fr] gap-6">
          <div className="glass-panel rounded-[2rem] p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-display text-xl text-foreground font-semibold">Revenue trend</h2>
                <p className="text-xs text-muted-foreground">Historical APMC sales runrate</p>
              </div>
              <span className="text-[10px] rounded-full border border-forest/20 bg-forest/10 text-forest px-3 py-1 font-bold uppercase tracking-widest">+38% YoY</span>
            </div>
            <div className="h-72">
              <ResponsiveContainer>
                <AreaChart data={analytics.revenueTrend} margin={{ left: -10, right: 8, top: 8 }}>
                  <defs>
                    <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(16, 185, 129, 0.08)" strokeDasharray="3 6" vertical={false} />
                  <XAxis
                    dataKey="m"
                    stroke="var(--muted-foreground)"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="var(--muted-foreground)"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "#09120c",
                      border: "1px solid rgba(16, 185, 129, 0.15)",
                      borderRadius: 16,
                      fontSize: 12,
                      color: "#fff",
                    }}
                    formatter={(v: number) => [`₹${v.toLocaleString()}`, "Revenue"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="r"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fill="url(#rev)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-panel rounded-[2rem] p-6">
            <h2 className="font-display text-xl text-foreground font-semibold">Channel mix</h2>
            <p className="text-xs text-muted-foreground mb-4">Retail buyers vs bulk wholesale contracts</p>
            <div className="h-64 mt-2">
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={analytics.channelMix}
                    dataKey="value"
                    innerRadius={60}
                    outerRadius={92}
                    paddingAngle={4}
                  >
                    {analytics.channelMix.map((_, i) => (
                      <Cell key={i} fill={COLORS[i]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "#09120c",
                      border: "1px solid rgba(16, 185, 129, 0.15)",
                      borderRadius: 16,
                      fontSize: 12,
                      color: "#fff",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center justify-center gap-5 text-xs font-semibold uppercase tracking-wider mt-4">
              {analytics.channelMix.map((s, i) => (
                <div key={s.name} className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full" style={{ background: COLORS[i] }} />
                  <span className="text-muted-foreground">{s.name}</span>
                  <span className="text-forest font-bold">{s.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 pb-16 grid lg:grid-cols-[1.4fr_1fr] gap-6">
          <div className="glass-panel rounded-[2rem] p-6">
            <h2 className="font-display text-xl text-foreground font-semibold mb-4">Top crops by volume</h2>
            <p className="text-xs text-muted-foreground mb-4">Yield distribution (kg sold this month)</p>
            <div className="h-72 mt-4">
              <ResponsiveContainer>
                <BarChart data={analytics.topCrops}>
                  <CartesianGrid stroke="rgba(16, 185, 129, 0.08)" strokeDasharray="3 6" vertical={false} />
                  <XAxis
                    dataKey="name"
                    stroke="var(--muted-foreground)"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="var(--muted-foreground)"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "#09120c",
                      border: "1px solid rgba(16, 185, 129, 0.15)",
                      borderRadius: 16,
                      fontSize: 12,
                      color: "#fff",
                    }}
                  />
                  <Bar dataKey="kg" fill="#fbbf24" radius={[10, 10, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-panel rounded-[2rem] p-6 relative overflow-hidden border border-forest/20 shadow-2xl">
            <div className="flex items-center gap-2 mb-4 pb-4 border-b border-emerald-950/30">
              <span className="inline-flex h-9 w-9 rounded-2xl bg-gold/10 border border-gold/20 grid place-items-center">
                <Sparkles className="h-4 w-4 text-gold" />
              </span>
              <div className="font-display text-lg text-foreground font-semibold">AI Insights</div>
            </div>
            <ul className="space-y-4 text-xs text-muted-foreground font-medium leading-relaxed">
              {analytics.aiInsights.map((insight, idx) => (
                <li key={idx} className="rounded-2xl bg-emerald-950/10 border border-forest/10 p-4">
                  <div className="font-display text-base text-gold font-bold mb-1">{insight.title}</div>
                  {insight.text}
                </li>
              ))}
            </ul>
            <div className="absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-gold/5 blur-3xl pointer-events-none" />
          </div>
        </section>
        
        <SiteFooter />
      </div>
    </div>
  );
}
