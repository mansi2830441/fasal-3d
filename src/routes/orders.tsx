import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { SiteHeader } from "@/components/fasal/SiteHeader";
import { ORDER_STEPS, type Order, type OrderStatus } from "@/lib/fasal-orders";
import {
  Check, Truck, Package, Sprout, MapPin, Phone, Search, Copy, MessageCircle,
} from "lucide-react";
import { getOrders } from "@/lib/api/orders.functions";
import { useSession } from "@/hooks/use-session";
import { toast } from "sonner";

export const Route = createFileRoute("/orders")({
  head: () => ({
    meta: [
      { title: "Track your orders — Fasal" },
      { name: "description", content: "Live tracking from farm to doorstep." },
    ],
  }),
  component: OrdersGuard,
});

function OrdersGuard() {
  const session = useSession();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[] | null>(null);

  useEffect(() => {
    if (session === undefined) return;
    if (!session) {
      navigate({ to: "/login", search: { returnTo: "/orders" } });
      return;
    }
    getOrders().then(setOrders).catch(() => setOrders([]));
  }, [session, navigate]);

  if (!session || orders === null) {
    return (
      <div className="min-h-screen bg-cream animate-pulse">
        <SiteHeader />
        <section className="border-b border-border bg-warm/40">
          <div className="mx-auto max-w-7xl px-6 py-10">
            <span className="text-xs uppercase tracking-[0.2em] text-rust font-medium">Tracking</span>
            <h1 className="mt-2 font-display text-4xl sm:text-5xl text-forest">Your orders</h1>
            <p className="mt-2 text-foreground/70">Follow each harvest from the farm to your door.</p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-10 grid lg:grid-cols-[360px_1fr] gap-6">
          {/* Sidebar skeleton */}
          <aside className="bg-card border border-border rounded-3xl p-4 h-fit">
            <div className="h-10 w-full bg-muted/40 rounded-full mb-3"></div>
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="p-3 rounded-2xl border border-border bg-warm/20">
                  <div className="flex items-center justify-between">
                    <div className="h-5 w-24 bg-muted/40 rounded"></div>
                    <div className="h-4 w-16 bg-muted/40 rounded-full"></div>
                  </div>
                  <div className="mt-2.5 flex justify-between">
                    <div className="h-3.5 w-32 bg-muted/30 rounded"></div>
                    <div className="h-3.5 w-10 bg-muted/30 rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          </aside>

          {/* Tracking Detail skeleton */}
          <div className="space-y-6">
            <div className="bg-card border border-border rounded-3xl p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="h-4 w-24 bg-muted/30 rounded"></div>
                  <div className="h-8 w-48 bg-muted/40 rounded mt-2"></div>
                  <div className="h-5 w-56 bg-muted/30 rounded mt-2"></div>
                </div>
                <div className="text-right">
                  <div className="h-4 w-12 bg-muted/30 rounded ml-auto"></div>
                  <div className="h-7 w-32 bg-muted/40 rounded mt-1 ml-auto"></div>
                  <div className="h-4 w-20 bg-muted/30 rounded mt-1 ml-auto"></div>
                </div>
              </div>

              {/* Step indicator skeleton */}
              <div className="mt-8 relative space-y-6">
                <div className="absolute left-[18px] top-2 bottom-2 w-0.5 bg-border" />
                {Array.from({ length: 5 }).map((_, idx) => (
                  <div key={idx} className="relative pl-12">
                    <div className="absolute left-0 top-0 h-9 w-9 rounded-full bg-muted/40 border border-border"></div>
                    <div className="h-5 w-24 bg-muted/40 rounded"></div>
                    <div className="h-4 w-48 bg-muted/30 rounded mt-1.5"></div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="bg-muted/10 border border-border rounded-3xl p-6 h-64"></div>
              <div className="bg-card border border-border rounded-3xl p-6 h-64"></div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return <OrdersPage orders={orders} />;
}

const STATUS_LABEL: Record<OrderStatus, string> = {
  placed: "Placed",
  accepted: "Accepted",
  harvested: "Harvested",
  dispatched: "Dispatched",
  delivered: "Delivered",
};

const STATUS_TONE: Record<OrderStatus, string> = {
  placed: "bg-warm text-forest",
  accepted: "bg-gold/20 text-rust",
  harvested: "bg-forest/10 text-forest",
  dispatched: "bg-rust/15 text-rust",
  delivered: "bg-forest text-cream",
};

function stepIndex(s: OrderStatus) {
  return ORDER_STEPS.findIndex((x) => x.key === s);
}

function OrdersPage({ orders }: { orders: Order[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(orders[0]?.id || null);
  const [query, setQuery] = useState("");

  const filtered = orders.filter(
    (o) =>
      o.id.toLowerCase().includes(query.toLowerCase()) ||
      o.crop.toLowerCase().includes(query.toLowerCase()),
  );

  const selected = orders.find((o) => o.id === selectedId) || filtered[0] || orders[0];

  if (orders.length === 0) {
    return (
      <div className="min-h-screen bg-cream">
        <SiteHeader />
        <section className="border-b border-border bg-warm/40">
          <div className="mx-auto max-w-7xl px-6 py-10">
            <span className="text-xs uppercase tracking-[0.2em] text-rust font-medium">Tracking</span>
            <h1 className="mt-2 font-display text-4xl sm:text-5xl text-forest">Your orders</h1>
          </div>
        </section>
        <div className="mx-auto max-w-7xl px-6 py-20 text-center text-muted-foreground">
          <div className="font-display text-2xl text-forest mb-2">No orders yet</div>
          <p>Go to the Marketplace to buy fresh crops directly from farmers.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <SiteHeader />
      <section className="border-b border-border bg-warm/40">
        <div className="mx-auto max-w-7xl px-6 py-10">
          <span className="text-xs uppercase tracking-[0.2em] text-rust font-medium">Tracking</span>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl text-forest">Your orders</h1>
          <p className="mt-2 text-foreground/70">Follow each harvest from the farm to your door.</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-10 grid lg:grid-cols-[360px_1fr] gap-6">
        <aside className="bg-card border border-border rounded-3xl p-4 h-fit">
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search order ID or crop"
              className="w-full pl-9 pr-3 py-2.5 rounded-full bg-warm/60 text-sm focus:outline-none focus:ring-2 focus:ring-forest/30" />
          </div>
          <div className="space-y-2">
            {filtered.map((o) => (
              <button key={o.id} onClick={() => setSelectedId(o.id)}
                className={`w-full text-left p-3 rounded-2xl border transition ${selected && selected.id === o.id ? "border-forest bg-warm/60" : "border-transparent hover:bg-warm/40"}`}>
                <div className="flex items-center justify-between">
                  <div className="font-display text-base text-forest">{o.crop}</div>
                  <span className={`text-[10px] uppercase tracking-wider rounded-full px-2 py-0.5 ${STATUS_TONE[o.status]}`}>
                    {STATUS_LABEL[o.status]}
                  </span>
                </div>
                <div className="mt-1 text-xs text-muted-foreground flex justify-between">
                  <span>{o.id} · {o.qtyKg} kg</span>
                  <span>₹{o.total}</span>
                </div>
              </button>
            ))}
            {filtered.length === 0 && <div className="text-sm text-muted-foreground p-4 text-center">No orders match.</div>}
          </div>
        </aside>

        {selected ? <TrackingDetail order={selected} /> : (
          <div className="bg-card border border-border rounded-3xl p-8 text-center text-muted-foreground">
            <div className="font-display text-2xl text-forest mb-2">No active orders</div>
            <p>Go to the Marketplace to buy fresh crops directly from farmers.</p>
          </div>
        )}
      </section>
    </div>
  );
}

function TrackingDetail({ order }: { order: Order }) {
  const idx = stepIndex(order.status);
  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-3xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-wider text-muted-foreground">{order.id}</div>
            <h2 className="font-display text-3xl text-forest mt-1">{order.crop}</h2>
            <div className="text-sm text-foreground/70 mt-1">{order.qtyKg} kg · From {order.farmer}</div>
          </div>
          <div className="text-right">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">ETA</div>
            <div className="font-display text-2xl text-forest">{order.eta}</div>
            <div className="text-xs text-foreground/60">₹{order.total} total</div>
          </div>
        </div>

        <ol className="mt-8 relative">
          <div className="absolute left-[18px] top-2 bottom-2 w-0.5 bg-border" />
          <div className="absolute left-[18px] top-2 w-0.5 bg-forest transition-all" style={{ height: `${(idx / (ORDER_STEPS.length - 1)) * 100}%` }} />
          {ORDER_STEPS.map((step, i) => {
            const done = i <= idx;
            const current = i === idx;
            const Icon = i === 0 ? Package : i === 1 ? Sprout : i === ORDER_STEPS.length - 1 ? Check : Truck;
            return (
              <li key={step.key} className="relative pl-12 pb-6 last:pb-0">
                <span className={`absolute left-0 top-0 h-9 w-9 rounded-full grid place-items-center border-2 transition ${done ? "bg-forest border-forest text-cream" : "bg-card border-border text-muted-foreground"} ${current ? "ring-4 ring-forest/15" : ""}`}>
                  <Icon className="h-4 w-4" />
                </span>
                <div className={`font-display text-lg ${done ? "text-forest" : "text-foreground/50"}`}>{step.label}</div>
                <div className="text-xs text-muted-foreground">{step.hint}</div>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="grid sm:grid-cols-2 gap-6">
        <div className="bg-forest text-cream rounded-3xl p-6 relative overflow-hidden">
          <div className="text-xs uppercase tracking-wider text-cream/70">Live route</div>
          <div className="font-display text-xl mt-1">{order.farmer.split("·")[1]?.trim() ?? "Farm"} → {order.city}</div>
          <div className="relative mt-5 h-40 rounded-2xl bg-cream/10 border border-cream/15 overflow-hidden">
            <svg viewBox="0 0 400 160" className="absolute inset-0 w-full h-full">
              <path d="M20,130 C 120,20 240,150 380,30" stroke="hsl(var(--gold) / 0.4)" strokeWidth="2" strokeDasharray="4 6" fill="none" />
              <path d="M20,130 C 120,20 240,150 380,30" stroke="var(--gold)" strokeWidth="3" fill="none" strokeDasharray="600" strokeDashoffset={600 - (idx / (ORDER_STEPS.length - 1)) * 600} />
              <circle cx="20" cy="130" r="6" fill="var(--gold)" />
              <circle cx="380" cy="30" r="6" fill="var(--cream)" />
            </svg>
            <div className="absolute left-2 bottom-2 text-[10px] uppercase tracking-wider text-cream/80">Farm</div>
            <div className="absolute right-2 top-2 text-[10px] uppercase tracking-wider text-cream/80">You</div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-sm text-cream/80"><MapPin className="h-4 w-4" /> Updated 2 min ago</div>
          <div className="absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-gold/15 blur-3xl" />
        </div>

        <div className="bg-card border border-border rounded-3xl p-6">
          <div className="text-xs uppercase tracking-wider text-muted-foreground">Delivery partner</div>
          {order.driver ? (
            <>
              <div className="mt-3 flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-warm grid place-items-center font-display text-forest text-lg">{order.driver.name[0]}</div>
                <div>
                  <div className="font-display text-lg text-forest">{order.driver.name}</div>
                  <div className="text-xs text-muted-foreground">{order.driver.vehicle}</div>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={() => { navigator.clipboard.writeText(order.driver!.phone); toast.success("Phone number copied!"); }}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm hover:border-forest transition">
                  <Copy className="h-4 w-4" /> Copy number
                </button>
                <a href={`https://wa.me/${order.driver.phone.replace(/[^0-9]/g, "")}`} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-forest text-cream px-4 py-2 text-sm hover:bg-forest-mid transition">
                  <MessageCircle className="h-4 w-4" /> WhatsApp
                </a>
              </div>
            </>
          ) : (
            <div className="mt-3 text-sm text-foreground/60">Driver assigned once order is dispatched.</div>
          )}
          <div className="mt-6 pt-4 border-t border-border space-y-2 text-sm">
            <Row k="Placed" v={order.placedAt} />
            <Row k="Quantity" v={`${order.qtyKg} kg`} />
            <Row k="Total" v={`₹${order.total}`} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{k}</span>
      <span className="text-foreground">{v}</span>
    </div>
  );
}
