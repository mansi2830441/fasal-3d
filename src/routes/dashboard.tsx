import { createFileRoute, redirect, useNavigate, useRouter } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { SiteHeader } from "@/components/fasal/SiteHeader";
import {
  Sparkles,
  TrendingUp,
  TrendingDown,
  Minus,
  Plus,
  Trash2,
  IndianRupee,
  Package,
  ShoppingBag,
  CloudSun,
  Leaf,
  Upload,
  ArrowRight,
  Pencil,
  Check,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import {
  getPriceAdvice,
  PriceAdvisorInputSchema,
  type PriceAdvisorResult,
} from "@/lib/api/price-advisor.functions";
import { diagnoseCrop, type CropDiagnosisResult } from "@/lib/api/crop-doctor.functions";
import { getMarketplaceCrops, deleteListing, createListing, updateListing } from "@/lib/api/marketplace.functions";
import { toast } from "sonner";
import { useSession } from "@/hooks/use-session";
import type { Crop } from "@/lib/fasal-data";
import { z } from "zod";
import { db } from "@/lib/db";
import type { Order, OrderStatus } from "@/lib/fasal-orders";
import { getSessionFn } from "@/lib/api/auth.functions";
import { createServerFn } from "@tanstack/react-start";

// ---------------------------------------------------------------------------
// Server Functions defined directly in route file to respect file constraints
// ---------------------------------------------------------------------------
export const getFarmerOrders = createServerFn({ method: "GET" }).handler(async () => {
  const session = await getSessionFn();
  if (!session) throw new Error("Unauthorized");

  const allOrders = await db.getOrders();
  // Filter orders where the farmer matches the logged-in farmer's name
  return allOrders.filter((o) => o.farmer.toLowerCase().startsWith(session.name.toLowerCase()));
});

export const updateFarmerOrderStatus = createServerFn({ method: "POST" })
  .validator(z.object({ orderId: z.string(), status: z.string() }))
  .handler(async ({ data }) => {
    return db.updateOrderStatus(data.orderId, data.status as OrderStatus);
  });

export const getWeatherForecast = createServerFn({ method: "GET" })
  .validator(z.object({ location: z.string() }))
  .handler(async ({ data }) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return {
        summary: "Best harvest window: Mon–Tue before Wed showers.",
        days: [
          { d: "Mon", t: 28, ok: true },
          { d: "Tue", t: 30, ok: true },
          { d: "Wed", t: 27, ok: false },
          { d: "Thu", t: 25, ok: false },
          { d: "Fri", t: 29, ok: true },
        ],
      };
    }

    const payload = {
      contents: [
        {
          parts: [
            {
              text:
                `Generate a 5-day weather forecast for the location: "${data.location}". ` +
                `Determine if each day is suitable for harvesting (no heavy rain, moderate temperature). ` +
                `Respond with a single JSON object containing: ` +
                `'days' (an array of exactly 5 objects, each with 'd' (string, e.g. Mon, Tue), 't' (number, temperature in Celsius), 'ok' (boolean, suitable for harvesting)), ` +
                `and 'summary' (string, recommending the best harvest window based on the weather). ` +
                `Return ONLY the raw JSON object, no markdown blocks, no other text.`,
            },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: "application/json",
      },
    };

    let response;
    let responseBody;

    // Try gemini-1.5-flash first
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
      response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        responseBody = await response.json();
      }
    } catch (e) {
      console.warn("Gemini 1.5 Flash weather forecast failed, trying 2.5 Flash...", e);
    }

    // Fallback to gemini-2.5-flash
    if (!responseBody) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
        response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error("Gemini API call failed");
        responseBody = await response.json();
      } catch (err) {
        console.error("Gemini Weather Error:", err);
        return {
          summary: "Best harvest window: Mon–Tue before Wed showers.",
          days: [
            { d: "Mon", t: 28, ok: true },
            { d: "Tue", t: 30, ok: true },
            { d: "Wed", t: 27, ok: false },
            { d: "Thu", t: 25, ok: false },
            { d: "Fri", t: 29, ok: true },
          ],
        };
      }
    }

    try {
      const rawText = responseBody.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) throw new Error("Empty weather response");

      let cleanText = rawText.trim();
      const jsonMatch = cleanText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        cleanText = jsonMatch[0];
      }

      return JSON.parse(cleanText) as {
        summary: string;
        days: { d: string; t: number; ok: boolean }[];
      };
    } catch (err) {
      console.error("Failed to parse weather JSON:", err);
      return {
        summary: "Best harvest window: Mon–Tue before Wed showers.",
        days: [
          { d: "Mon", t: 28, ok: true },
          { d: "Tue", t: 30, ok: true },
          { d: "Wed", t: 27, ok: false },
          { d: "Thu", t: 25, ok: false },
          { d: "Fri", t: 29, ok: true },
        ],
      };
    }
  });

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Farmer Studio — Fasal" },
      {
        name: "description",
        content: "List your crops, see live revenue, and get AI-suggested pricing.",
      },
    ],
  }),
  component: DashboardGuard,
});

// Auth guard runs client-side to avoid Vinxi SSR context crash
function DashboardGuard() {
  const session = useSession();
  const navigate = useNavigate();

  useEffect(() => {
    if (session === undefined) return;
    if (!session) {
      navigate({ to: "/login", search: { returnTo: "/dashboard" } });
      return;
    }
    if (session.role !== "farmer" && session.role !== "admin") {
      navigate({ to: "/" });
    }
  }, [session, navigate]);

  if (!session) return null;
  if (session.role !== "farmer" && session.role !== "admin") return null;

  return <Dashboard />;
}

function Dashboard() {
  const session = useSession();
  const farmerName = session?.name ?? "Farmer";
  const router = useRouter();

  const [crop, setCrop] = useState("Tomatoes");
  const [qty, setQty] = useState(50);
  const [advice, setAdvice] = useState<PriceAdvisorResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [inputErrors, setInputErrors] = useState<{ crop?: string; qtyKg?: string }>({});
  const [serverError, setServerError] = useState<string | null>(null);
  
  const [listings, setListings] = useState<Crop[]>([]);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  
  // Add Crop Modal State
  const [newCropOpen, setNewCropOpen] = useState(false);
  const [newCropName, setNewCropName] = useState("");
  const [newCropQty, setNewCropQty] = useState(50);
  const [newCropPrice, setNewCropPrice] = useState(40);
  const [newCropCategory, setNewCropCategory] = useState<Crop["category"]>("vegetable");
  const [newCropSaleType, setNewCropSaleType] = useState<Crop["saleType"]>("retail");
  const [newCropLocation, setNewCropLocation] = useState("Kolar, KA");
  const [newCropError, setNewCropError] = useState<string | null>(null);

  // Edit Crop Modal State
  const [editingCrop, setEditingCrop] = useState<Crop | null>(null);
  const [editCropName, setEditCropName] = useState("");
  const [editCropQty, setEditCropQty] = useState(50);
  const [editCropPrice, setEditCropPrice] = useState(40);
  const [editCropCategory, setEditCropCategory] = useState<Crop["category"]>("vegetable");
  const [editCropSaleType, setEditCropSaleType] = useState<Crop["saleType"]>("retail");
  const [editCropLocation, setEditCropLocation] = useState("Kolar, KA");
  const [editCropError, setEditCropError] = useState<string | null>(null);

  // Farmer Orders State
  const [farmerOrders, setFarmerOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  // Weather Forecast State
  const [weatherData, setWeatherData] = useState<{
    summary: string;
    days: { d: string; t: number; ok: boolean }[];
  }>({
    summary: "Loading weather window...",
    days: [],
  });
  const [weatherLoading, setWeatherLoading] = useState(false);

  // ---------------------------------------------------------------------------
  // Data Fetching Effects
  // ---------------------------------------------------------------------------
  const fetchListings = () => {
    setListingsLoading(true);
    getMarketplaceCrops().then((crops) => {
      // Filter listings so the farmer only sees their own crops
      setListings(crops.filter((c) => c.farmer.toLowerCase() === farmerName.toLowerCase()));
      setListingsLoading(false);
    });
  };

  const fetchOrders = () => {
    setOrdersLoading(true);
    getFarmerOrders()
      .then(setFarmerOrders)
      .catch((err) => console.error("Error loading orders:", err))
      .finally(() => setOrdersLoading(false));
  };

  const fetchWeather = (loc: string) => {
    setWeatherLoading(true);
    getWeatherForecast({ data: { location: loc } })
      .then(setWeatherData)
      .catch((err) => {
        console.error("Error loading weather forecast:", err);
        setWeatherData({
          summary: "Best harvest window: Mon–Tue before Wed showers.",
          days: [
            { d: "Mon", t: 28, ok: true },
            { d: "Tue", t: 30, ok: true },
            { d: "Wed", t: 27, ok: false },
            { d: "Thu", t: 25, ok: false },
            { d: "Fri", t: 29, ok: true },
          ],
        });
      })
      .finally(() => setWeatherLoading(false));
  };

  useEffect(() => {
    fetchListings();
    fetchOrders();
    fetchWeather("Kolar, KA");
  }, [farmerName]);

  // ---------------------------------------------------------------------------
  // Action Handlers
  // ---------------------------------------------------------------------------
  const handleDelete = async (cropId: string) => {
    if (!confirm("Remove this listing from the marketplace?")) return;
    setDeletingId(cropId);
    try {
      await deleteListing({ data: { cropId } });
      setListings((prev) => prev.filter((c) => c.id !== cropId));
      toast.success("Listing removed.");
      router.invalidate();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete listing.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleCreateListing = async () => {
    if (!newCropName.trim()) {
      setNewCropError("Please enter a crop name.");
      return;
    }
    if (newCropQty <= 0) {
      setNewCropError("Quantity must be at least 1 kg.");
      return;
    }
    if (newCropPrice <= 0) {
      setNewCropError("Price must be at least ₹1 per kg.");
      return;
    }

    setNewCropError(null);

    try {
      const created = await createListing({
        data: {
          name: newCropName.trim(),
          qtyKg: newCropQty,
          pricePerKg: newCropPrice,
          category: newCropCategory,
          saleType: newCropSaleType,
          location: newCropLocation.trim() || "Kolar, KA",
        },
      });

      setListings((prev) => [created, ...prev]);
      setNewCropOpen(false);
      setNewCropName("");
      setNewCropQty(50);
      setNewCropPrice(40);
      setNewCropCategory("vegetable");
      setNewCropSaleType("retail");
      setNewCropLocation("Kolar, KA");
      toast.success("New listing added.");
      router.invalidate();
    } catch (err) {
      setNewCropError(err instanceof Error ? err.message : "Unable to add listing.");
    }
  };

  const handleOpenEdit = (crop: Crop) => {
    setEditingCrop(crop);
    setEditCropName(crop.name);
    setEditCropQty(crop.quantityKg);
    setEditCropPrice(crop.pricePerKg);
    setEditCropCategory(crop.category);
    setEditCropSaleType(crop.saleType);
    setEditCropLocation(crop.location);
    setEditCropError(null);
  };

  const handleUpdateListing = async () => {
    if (!editingCrop) return;
    if (!editCropName.trim()) {
      setEditCropError("Please enter a crop name.");
      return;
    }
    if (editCropQty <= 0) {
      setEditCropError("Quantity must be at least 1 kg.");
      return;
    }
    if (editCropPrice <= 0) {
      setEditCropError("Price must be at least ₹1 per kg.");
      return;
    }

    setEditCropError(null);

    try {
      const updated = await updateListing({
        data: {
          id: editingCrop.id,
          name: editCropName.trim(),
          qtyKg: editCropQty,
          pricePerKg: editCropPrice,
          category: editCropCategory,
          saleType: editCropSaleType,
          location: editCropLocation.trim() || "Kolar, KA",
        },
      });

      if (updated) {
        setListings((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
        setEditingCrop(null);
        toast.success("Listing updated successfully.");
        router.invalidate();
      }
    } catch (err) {
      setEditCropError(err instanceof Error ? err.message : "Unable to update listing.");
    }
  };

  const handleTransitionOrder = async (orderId: string, currentStatus: string) => {
    let nextStatus: string | null = null;
    if (currentStatus === "placed") nextStatus = "accepted";
    else if (currentStatus === "accepted") nextStatus = "harvested";
    else if (currentStatus === "harvested") nextStatus = "dispatched";
    else if (currentStatus === "dispatched") nextStatus = "delivered";

    if (!nextStatus) return;

    try {
      const success = await updateFarmerOrderStatus({
        data: { orderId, status: nextStatus },
      });
      if (success) {
        setFarmerOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus as any } : o))
        );
        toast.success(`Order status updated to "${nextStatus}"`);
        router.invalidate();
      } else {
        toast.error("Failed to update order status.");
      }
    } catch (err) {
      toast.error("Error updating status.");
    }
  };

  const runAdvice = async () => {
    const parsed = PriceAdvisorInputSchema.safeParse({ crop, qtyKg: qty });
    if (!parsed.success) {
      const errs: typeof inputErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as "crop" | "qtyKg";
        errs[key] = issue.message;
      }
      setInputErrors(errs);
      return;
    }
    setInputErrors({});
    setServerError(null);
    setLoading(true);
    try {
      const result = await getPriceAdvice({
        data: { crop: parsed.data.crop, qtyKg: parsed.data.qtyKg },
      });
      setAdvice(result);
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const TrendIcon =
    advice?.trend === "rising" ? TrendingUp : advice?.trend === "falling" ? TrendingDown : Minus;
  const trendColor =
    advice?.trend === "rising"
      ? "text-forest"
      : advice?.trend === "falling"
        ? "text-rust"
        : "text-muted-foreground";

  // Calculate dynamic stats
  const totalRevenueThisMonth = farmerOrders
    .filter((o) => o.status === "delivered")
    .reduce((sum, o) => sum + o.total, 0);

  const stats = [
    {
      label: "Revenue (Delivered)",
      value: `₹${totalRevenueThisMonth.toLocaleString("en-IN")}`,
      icon: IndianRupee,
      sub: "Completed orders",
    },
    {
      label: "Active listings",
      value: String(listings.length),
      icon: Package,
      sub: "Live on market",
    },
    {
      label: "Total Orders",
      value: String(farmerOrders.length),
      icon: ShoppingBag,
      sub: `${farmerOrders.filter((o) => o.status !== "delivered").length} active`,
    },
  ];

  const mapStatusLabel = (s: string): string => {
    const maps: Record<string, string> = {
      placed: "Placed",
      accepted: "Accepted",
      harvested: "Harvested",
      dispatched: "Dispatched",
      delivered: "Delivered",
    };
    return maps[s] || s;
  };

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
          <div className="mx-auto max-w-7xl px-6 py-10">
            <span className="inline-flex items-center gap-1.5 text-[9px] uppercase tracking-widest text-forest font-bold mb-1">
              <Package className="h-3.5 w-3.5" /> Farmer Studio Registry
            </span>
            <h1 className="mt-2 font-display text-4xl sm:text-5xl text-foreground font-bold tracking-tight">
              Namaste, {farmerName} 🌾
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">Your real-time harvest and commerce metrics.</p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-8 grid lg:grid-cols-3 gap-6">
          {stats.map((s) => (
            <div
              key={s.label}
              className="glass-panel rounded-[2rem] p-6 flex items-start justify-between hover:-translate-y-0.5 transition duration-300"
            >
              <div>
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold font-mono">
                  {s.label}
                </div>
                <div className="mt-3 font-display text-4xl text-gradient-green font-bold">{s.value}</div>
                <div className="mt-1 text-[10px] text-muted-foreground">{s.sub}</div>
              </div>
              <div className="h-12 w-12 rounded-2xl bg-emerald-950/20 border border-forest/15 grid place-items-center text-forest">
                <s.icon className="h-5 w-5" />
              </div>
            </div>
          ))}
        </section>

        <section className="mx-auto max-w-7xl px-6 pb-16 grid lg:grid-cols-[1.3fr_1fr] gap-6">
          <div className="space-y-6">
            {/* LISTINGS */}
            <div className="glass-panel rounded-[2rem] overflow-hidden">
              <div className="p-6 flex items-center justify-between border-b border-emerald-950/20 bg-emerald-950/10">
                <div>
                  <h2 className="font-display text-xl text-foreground font-semibold">Active listings</h2>
                  <p className="text-[10px] text-muted-foreground">Synchronized on the public marketplace</p>
                </div>
                <button
                  onClick={() => setNewCropOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-forest text-background px-4 py-2.5 text-[10px] font-bold uppercase tracking-widest hover:bg-forest-light hover:shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all duration-300 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  New crop
                </button>
              </div>
              <div className="divide-y divide-emerald-950/20">
                {listingsLoading ? (
                  Array.from({ length: 3 }).map((_, idx) => (
                    <div key={idx} className="p-5 flex items-center gap-4 animate-pulse">
                      <div className="h-16 w-16 bg-emerald-950/15 rounded-2xl shrink-0"></div>
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="h-5 w-36 bg-emerald-950/25 rounded"></div>
                        <div className="h-4 w-48 bg-emerald-950/15 rounded"></div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="h-5 w-14 bg-emerald-950/25 rounded ml-auto"></div>
                        <div className="h-3 w-10 bg-emerald-950/15 rounded mt-1 ml-auto"></div>
                      </div>
                      <div className="flex gap-1.5">
                        <div className="h-9 w-9 bg-emerald-950/20 rounded-full"></div>
                        <div className="h-9 w-9 bg-emerald-950/20 rounded-full"></div>
                      </div>
                    </div>
                  ))
                ) : listings.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground text-xs font-semibold">
                    No active listings. Register your first crop yield.
                  </div>
                ) : (
                  listings.map((c) => (
                    <div key={c.id} className="p-5 flex items-center gap-4 hover:bg-emerald-950/5 transition duration-300">
                      <img
                        src={c.image}
                        alt={c.name}
                        className="h-16 w-16 rounded-2xl object-cover border border-emerald-950/20"
                        loading="lazy"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="font-display text-lg text-foreground flex items-center gap-2">
                          {c.name}
                          {c.quantityKg < (c.saleType === "wholesale" ? 200 : 20) && (
                            <span className="text-[9px] font-sans font-bold bg-amber-950/60 border border-gold/30 text-gold px-2 py-0.5 rounded-full animate-pulse uppercase tracking-wider">
                              Low Stock
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-muted-foreground mt-1">
                          {c.quantityKg} kg · {c.location} · <span className="capitalize text-forest font-bold">{c.saleType}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-display text-xl text-gradient-green font-bold">₹{c.pricePerKg}</div>
                        <div className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">per kg</div>
                      </div>
                      <div className="flex gap-1.5 ml-2">
                        <button
                          onClick={() => handleOpenEdit(c)}
                          className="h-9 w-9 grid place-items-center rounded-full border border-forest/10 bg-emerald-950/20 text-muted-foreground hover:text-forest hover:bg-forest/10 transition cursor-pointer"
                          aria-label="Edit listing"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(c.id)}
                          disabled={deletingId === c.id}
                          className="h-9 w-9 grid place-items-center rounded-full border border-destructive/10 bg-destructive/5 text-muted-foreground hover:bg-destructive hover:text-white transition disabled:opacity-40 cursor-pointer"
                          aria-label="Delete listing"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* MANAGE ORDERS */}
            <div className="glass-panel rounded-[2rem] overflow-hidden">
              <div className="p-6 border-b border-emerald-950/20 bg-emerald-950/10">
                <h2 className="font-display text-xl text-foreground font-semibold">Active buyer orders</h2>
                <p className="text-[10px] text-muted-foreground">Monitor and transition cold-chain dispatch workflows</p>
              </div>
              <div className="divide-y divide-emerald-950/20">
                {ordersLoading ? (
                  Array.from({ length: 3 }).map((_, idx) => (
                    <div key={idx} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 animate-pulse">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2">
                          <div className="h-5 w-32 bg-emerald-950/25 rounded"></div>
                          <div className="h-4.5 w-16 bg-emerald-950/20 rounded-full"></div>
                        </div>
                        <div className="h-4 w-72 bg-emerald-950/15 rounded"></div>
                        <div className="h-4 w-60 bg-emerald-950/15 rounded mt-1"></div>
                      </div>
                      <div className="h-8 w-36 bg-emerald-950/25 rounded-full shrink-0"></div>
                    </div>
                  ))
                ) : farmerOrders.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground text-xs font-semibold">
                    No active buyer orders logged for your crops yet.
                  </div>
                ) : (
                  farmerOrders.map((o) => (
                    <div key={o.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-emerald-950/5 transition duration-300">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-display text-lg text-foreground font-semibold">{o.crop}</span>
                          <span className="text-[9px] bg-emerald-950/30 border border-forest/15 text-forest px-2 py-0.5 rounded-full font-mono">
                            ID: {o.id}
                          </span>
                        </div>
                        <div className="text-[11px] text-muted-foreground mt-1.5">
                          Buyer: <span className="text-foreground/80 font-bold">{o.buyer}</span> · Qty: {o.qtyKg} kg · Total: <span className="text-forest font-semibold">₹{o.total}</span>
                        </div>
                        <div className="text-[11px] text-muted-foreground mt-0.5">
                          Logistics Destination: {o.city} · Status: <span className="font-semibold text-gold uppercase tracking-wider text-[10px]">{mapStatusLabel(o.status)}</span>
                        </div>
                      </div>
                      {o.status !== "delivered" && (
                        <button
                          onClick={() => handleTransitionOrder(o.id, o.status)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-forest text-background px-4.5 py-2 text-[10px] font-bold uppercase tracking-widest hover:bg-forest-light hover:shadow-[0_0_15px_rgba(16,185,129,0.25)] transition-all duration-300 cursor-pointer self-start md:self-auto"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Move to "{mapStatusLabel(
                            o.status === "placed"
                              ? "accepted"
                              : o.status === "accepted"
                                ? "harvested"
                                : o.status === "harvested"
                                  ? "dispatched"
                                  : "delivered"
                          )}"
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* SIDE PANEL */}
          <div className="space-y-6">
            {/* AI ADVISOR */}
            <div className="glass-panel rounded-[2rem] p-6 relative overflow-hidden border border-forest/20 shadow-2xl">
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-2 pb-4 border-b border-emerald-950/30">
                  <span className="inline-flex h-9 w-9 rounded-xl bg-gold/10 border border-gold/20 grid place-items-center">
                    <Sparkles className="h-4 w-4 text-gold" />
                  </span>
                  <div>
                    <div className="font-display text-lg text-foreground font-semibold">AI Price Advisor</div>
                    <div className="text-[9px] text-muted-foreground uppercase tracking-widest font-bold">Crop Economics Engine</div>
                  </div>
                </div>

                <div className="mt-5 space-y-4">
                  <label className="block">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Select crop species</span>
                    <input
                      value={crop}
                      onChange={(e) => {
                        setCrop(e.target.value);
                        if (inputErrors.crop) setInputErrors((p) => ({ ...p, crop: undefined }));
                      }}
                      maxLength={80}
                      className={`mt-1.5 w-full rounded-xl bg-emerald-950/10 border px-4 py-3 text-xs text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-forest focus:ring-4 focus:ring-forest/5 transition ${inputErrors.crop ? "border-red-400" : "border-forest/10"}`}
                    />
                    {inputErrors.crop && (
                      <p className="mt-1 text-xs text-red-300">{inputErrors.crop}</p>
                    )}
                  </label>
                  <label className="block">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                      Yield Volume (kg)
                    </span>
                    <input
                      type="number"
                      value={qty}
                      min={1}
                      max={100000}
                      onChange={(e) => {
                        setQty(Number(e.target.value));
                        if (inputErrors.qtyKg) setInputErrors((p) => ({ ...p, qtyKg: undefined }));
                      }}
                      className={`mt-1.5 w-full rounded-xl bg-emerald-950/10 border px-4 py-3 text-xs text-foreground focus:outline-none focus:border-forest focus:ring-4 focus:ring-forest/5 transition ${inputErrors.qtyKg ? "border-red-400" : "border-forest/10"}`}
                    />
                    {inputErrors.qtyKg && (
                      <p className="mt-1 text-xs text-red-300">{inputErrors.qtyKg}</p>
                    )}
                  </label>
                  {serverError && (
                    <p className="rounded-xl bg-red-500/10 border border-red-500/20 px-3 py-2 text-xs text-red-300">
                      {serverError}
                    </p>
                  )}
                  <button
                    onClick={runAdvice}
                    disabled={loading}
                    className="w-full rounded-xl bg-gold text-background py-3.5 text-xs font-bold uppercase tracking-widest hover:bg-gold-light hover:shadow-[0_0_15px_rgba(251,191,36,0.25)] transition duration-300 disabled:opacity-60 cursor-pointer"
                  >
                    {loading ? "Analyzing mandi indices…" : "Get suggested price"}
                  </button>
                </div>

                {advice && (
                  <div className="mt-5 rounded-2xl bg-emerald-950/20 border border-forest/15 p-5 animate-in fade-in zoom-in duration-300">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-[9px] uppercase tracking-widest text-muted-foreground font-bold">Suggested Target Price</div>
                        <div className="font-display text-4xl text-gold font-bold mt-1">
                          ₹{advice.suggested}
                          <span className="text-xs text-muted-foreground font-sans font-normal">/kg</span>
                        </div>
                      </div>
                      <div
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[9px] font-bold uppercase tracking-widest backdrop-blur bg-emerald-950/10 border-forest/15 ${trendColor}`}
                      >
                        <TrendIcon className="h-3.5 w-3.5" />
                        {advice.trend}
                      </div>
                    </div>
                    <div className="mt-4 flex items-center gap-4 text-[10px] text-muted-foreground font-semibold">
                      <span>
                        Market Range:{" "}
                        <strong className="text-foreground">
                          ₹{advice.min}–₹{advice.max}
                        </strong>
                      </span>
                    </div>
                    <div className="mt-4 pt-4 border-t border-emerald-950/25 text-xs text-muted-foreground space-y-1.5 font-medium leading-relaxed">
                      <div>🕐 {advice.bestTime}</div>
                      <div>💡 {advice.tip}</div>
                    </div>
                  </div>
                )}
              </div>
              <div className="absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-gold/5 blur-3xl pointer-events-none" />
            </div>

          {/* DYNAMIC WEATHER CARD */}
          <div className="bg-card border border-border rounded-3xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <span className="inline-flex h-9 w-9 rounded-2xl bg-warm grid place-items-center text-forest">
                <CloudSun className="h-5 w-5" />
              </span>
              <div>
                <div className="font-display text-lg text-forest">Harvest window</div>
                <div className="text-xs text-muted-foreground">Dynamic prediction (Kolar)</div>
              </div>
            </div>
            {weatherLoading ? (
              <div className="animate-pulse space-y-4">
                <div className="grid grid-cols-5 gap-2">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <div key={idx} className="rounded-2xl p-2.5 bg-muted/30 text-center h-20 flex flex-col justify-between">
                      <div className="h-3 w-8 bg-muted/40 rounded mx-auto"></div>
                      <div className="h-5 w-10 bg-muted/45 rounded mx-auto mt-1"></div>
                      <div className="h-2.5 w-6 bg-muted/30 rounded mx-auto mt-0.5"></div>
                    </div>
                  ))}
                </div>
                <div className="h-4 bg-muted/35 rounded w-3/4"></div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-5 gap-2">
                  {weatherData.days.map((x, idx) => (
                    <div
                      key={idx}
                      className={`rounded-2xl p-2.5 text-center ${x.ok ? "bg-forest text-cream" : "bg-warm/60 text-foreground/60"}`}
                    >
                      <div className="text-[10px] uppercase tracking-wider opacity-80">{x.d}</div>
                      <div className="font-display text-lg mt-1">{x.t}°</div>
                      <div className="text-[9px] mt-0.5">{x.ok ? "Good" : "Rain"}</div>
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-sm text-foreground/75 font-medium">
                  {weatherData.summary}
                </p>
              </>
            )}
          </div>
        </div>
      </section>

      {/* MORE AI WIDGETS */}
      <section className="mx-auto max-w-7xl px-6 pb-20 grid lg:grid-cols-2 gap-6">
        <DemandForecastCard topCropName={listings[0]?.name || "Tomatoes"} loading={listingsLoading} />
        <CropDoctorCard />
      </section>

      {/* ADD NEW CROP MODAL */}
      {newCropOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md space-y-4">
            <h2 className="text-2xl font-display text-forest">Add New Crop</h2>

            {newCropError && (
              <div className="text-red-600 text-xs bg-red-50 p-2.5 rounded-xl border border-red-100">
                {newCropError}
              </div>
            )}

            <div className="space-y-3 text-sm">
              <label className="block">
                <span className="text-xs uppercase tracking-wider text-muted-foreground">Crop Name</span>
                <input
                  value={newCropName}
                  onChange={(e) => setNewCropName(e.target.value)}
                  placeholder="e.g. Vine Tomatoes, Basmati Rice"
                  className="w-full border rounded-xl p-3 mt-1 focus:ring-2 focus:ring-forest/30 outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs uppercase tracking-wider text-muted-foreground">Quantity (kg)</span>
                  <input
                    type="number"
                    value={newCropQty}
                    onChange={(e) => setNewCropQty(Number(e.target.value))}
                    className="w-full border rounded-xl p-3 mt-1 focus:ring-2 focus:ring-forest/30 outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs uppercase tracking-wider text-muted-foreground">Price per kg (₹)</span>
                  <input
                    type="number"
                    value={newCropPrice}
                    onChange={(e) => setNewCropPrice(Number(e.target.value))}
                    className="w-full border rounded-xl p-3 mt-1 focus:ring-2 focus:ring-forest/30 outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs uppercase tracking-wider text-muted-foreground">Category</span>
                  <select
                    value={newCropCategory}
                    onChange={(e) => setNewCropCategory(e.target.value as any)}
                    className="w-full border rounded-xl p-3 mt-1 bg-white focus:ring-2 focus:ring-forest/30 outline-none"
                  >
                    <option value="vegetable">Vegetable</option>
                    <option value="fruit">Fruit</option>
                    <option value="grain">Grain</option>
                    <option value="spice">Spice</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs uppercase tracking-wider text-muted-foreground">Sale Type</span>
                  <select
                    value={newCropSaleType}
                    onChange={(e) => setNewCropSaleType(e.target.value as any)}
                    className="w-full border rounded-xl p-3 mt-1 bg-white focus:ring-2 focus:ring-forest/30 outline-none"
                  >
                    <option value="retail">Retail</option>
                    <option value="wholesale">Wholesale</option>
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="text-xs uppercase tracking-wider text-muted-foreground">Location</span>
                <input
                  value={newCropLocation}
                  onChange={(e) => setNewCropLocation(e.target.value)}
                  placeholder="e.g. Kolar, KA"
                  className="w-full border rounded-xl p-3 mt-1 focus:ring-2 focus:ring-forest/30 outline-none"
                />
              </label>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={handleCreateListing}
                className="flex-1 bg-forest text-white rounded-xl p-3 font-medium hover:bg-forest-mid transition cursor-pointer"
              >
                Save Crop
              </button>
              <button
                onClick={() => setNewCropOpen(false)}
                className="flex-1 bg-gray-100 text-foreground rounded-xl p-3 font-medium hover:bg-gray-200 transition cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT CROP MODAL */}
      {editingCrop && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md space-y-4">
            <h2 className="text-2xl font-display text-forest">Edit Crop Listing</h2>

            {editCropError && (
              <div className="text-red-600 text-xs bg-red-50 p-2.5 rounded-xl border border-red-100">
                {editCropError}
              </div>
            )}

            <div className="space-y-3 text-sm">
              <label className="block">
                <span className="text-xs uppercase tracking-wider text-muted-foreground">Crop Name</span>
                <input
                  value={editCropName}
                  onChange={(e) => setEditCropName(e.target.value)}
                  className="w-full border rounded-xl p-3 mt-1 focus:ring-2 focus:ring-forest/30 outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs uppercase tracking-wider text-muted-foreground">Quantity (kg)</span>
                  <input
                    type="number"
                    value={editCropQty}
                    onChange={(e) => setEditCropQty(Number(e.target.value))}
                    className="w-full border rounded-xl p-3 mt-1 focus:ring-2 focus:ring-forest/30 outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs uppercase tracking-wider text-muted-foreground">Price per kg (₹)</span>
                  <input
                    type="number"
                    value={editCropPrice}
                    onChange={(e) => setEditCropPrice(Number(e.target.value))}
                    className="w-full border rounded-xl p-3 mt-1 focus:ring-2 focus:ring-forest/30 outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs uppercase tracking-wider text-muted-foreground">Category</span>
                  <select
                    value={editCropCategory}
                    onChange={(e) => setEditCropCategory(e.target.value as any)}
                    className="w-full border rounded-xl p-3 mt-1 bg-white focus:ring-2 focus:ring-forest/30 outline-none"
                  >
                    <option value="vegetable">Vegetable</option>
                    <option value="fruit">Fruit</option>
                    <option value="grain">Grain</option>
                    <option value="spice">Spice</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs uppercase tracking-wider text-muted-foreground">Sale Type</span>
                  <select
                    value={editCropSaleType}
                    onChange={(e) => setEditCropSaleType(e.target.value as any)}
                    className="w-full border rounded-xl p-3 mt-1 bg-white focus:ring-2 focus:ring-forest/30 outline-none"
                  >
                    <option value="retail">Retail</option>
                    <option value="wholesale">Wholesale</option>
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="text-xs uppercase tracking-wider text-muted-foreground">Location</span>
                <input
                  value={editCropLocation}
                  onChange={(e) => setEditCropLocation(e.target.value)}
                  className="w-full border rounded-xl p-3 mt-1 focus:ring-2 focus:ring-forest/30 outline-none"
                />
              </label>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={handleUpdateListing}
                className="flex-1 bg-forest text-white rounded-xl p-3 font-medium hover:bg-forest-mid transition cursor-pointer"
              >
                Save Changes
              </button>
              <button
                onClick={() => setEditingCrop(null)}
                className="flex-1 bg-gray-100 text-foreground rounded-xl p-3 font-medium hover:bg-gray-200 transition cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

function DemandForecastCard({ topCropName, loading }: { topCropName: string; loading?: boolean }) {
  const bars = [40, 52, 48, 65, 78, 92, 84];
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  return (
    <div className="bg-card border border-border rounded-3xl p-6">
      <div className="flex items-center gap-2">
        <span className="inline-flex h-9 w-9 rounded-2xl bg-warm grid place-items-center text-forest">
          <TrendingUp className="h-4 w-4" />
        </span>
        <div>
          <div className="font-display text-lg text-forest flex items-center gap-2">
            Demand forecast <span className="text-[10px] uppercase tracking-wider bg-warm px-2 py-0.5 rounded-full text-muted-foreground font-sans font-medium">Demo</span>
          </div>
          {loading ? (
            <div className="h-3.5 w-28 bg-muted/30 rounded mt-1.5 animate-pulse"></div>
          ) : (
            <div className="text-xs text-muted-foreground">Next 7 days · {topCropName}</div>
          )}
        </div>
      </div>
      {loading ? (
        <div className="mt-5 flex items-end gap-2 h-32 animate-pulse">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="flex-1 flex flex-col items-center justify-end h-full gap-1.5">
              <div className="w-full rounded-t-lg bg-muted/30" style={{ height: `${[30, 45, 35, 55, 70, 85, 75][i]}%` }} />
              <div className="h-3 w-4 bg-muted/20 rounded"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-5 flex items-end gap-2 h-32">
          {bars.map((b, i) => (
            <div key={i} className="flex-1 flex flex-col items-center justify-end h-full gap-1.5">
              <div
                className={`w-full rounded-t-lg ${i >= 4 ? "bg-forest" : "bg-warm"}`}
                style={{ height: `${b}%` }}
              />
              <span className="text-[10px] text-muted-foreground">{days[i]}</span>
            </div>
          ))}
        </div>
      )}
      {loading ? (
        <div className="space-y-2 mt-4 animate-pulse">
          <div className="h-4 bg-muted/30 rounded w-full"></div>
          <div className="h-4 bg-muted/20 rounded w-1/3 mt-2"></div>
        </div>
      ) : (
        <>
          <p className="mt-4 text-sm text-foreground/75">
            Spike expected Fri–Sun. Hold <strong className="text-forest">25 kg</strong> for weekend
            retail.
          </p>
          <Link
            to="/analytics"
            className="mt-3 inline-flex items-center gap-1 text-sm text-rust hover:underline font-medium"
          >
            See full forecast <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </>
      )}
    </div>
  );
}

function CropDoctorCard() {
  const [diagnosis, setDiagnosis] = useState<CropDiagnosisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setDiagnosis(null);
    if (file.size > 5 * 1024 * 1024) {
      setError("File is too large. Max size is 5 MB.");
      return;
    }
    if (file.type !== "image/jpeg" && file.type !== "image/png") {
      setError("Only JPG and PNG images are supported.");
      return;
    }
    setLoading(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64Data = reader.result as string;
      setPreview(base64Data);
      try {
        const result = await diagnoseCrop({ data: { image: base64Data } });
        setDiagnosis(result);
        toast.success("Crop diagnosed successfully!");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Diagnosis failed. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    reader.onerror = () => {
      setError("Failed to read file.");
      setLoading(false);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="bg-card border border-border rounded-3xl p-6">
      <div className="flex items-center gap-2">
        <span className="inline-flex h-9 w-9 rounded-2xl bg-warm grid place-items-center text-forest">
          <Leaf className="h-4 w-4" />
        </span>
        <div>
          <div className="font-display text-lg text-forest">Crop doctor</div>
          <div className="text-xs text-muted-foreground">Snap a leaf, get a diagnosis</div>
        </div>
      </div>
      {preview && (
        <div className="mt-4 relative rounded-2xl overflow-hidden border border-border">
          <img src={preview} alt="Uploaded leaf" className={`w-full h-40 object-cover ${loading ? "animate-pulse" : ""}`} />
          {loading && (
            <div className="absolute inset-0 bg-forest/20 pointer-events-none" />
          )}
        </div>
      )}
      <label className={`${preview ? "mt-3" : "mt-5"} block cursor-pointer`}>
        <div className="rounded-2xl border-2 border-dashed border-border bg-warm/40 p-6 text-center hover:border-forest transition">
          <Upload className="h-6 w-6 mx-auto text-forest" />
          <div className="mt-2 text-sm font-medium text-forest">
            {preview ? "Upload a different photo" : "Upload leaf photo"}
          </div>
          <div className="text-xs text-muted-foreground">JPG or PNG, &lt; 5 MB</div>
        </div>
        <input
          type="file"
          accept="image/jpeg,image/png"
          onChange={handleFileChange}
          disabled={loading}
          className="hidden"
        />
      </label>
      {error && (
        <div className="mt-3 rounded-2xl bg-destructive/10 border border-destructive/20 px-4 py-3 text-xs text-destructive">
          {error}
        </div>
      )}
      {loading ? (
        <div className="mt-4 rounded-2xl bg-warm/40 p-3 text-xs space-y-3 animate-pulse">
          <div className="flex items-center gap-2">
            <span className="text-base">🩺</span>
            <div className="h-4 bg-muted/40 rounded w-2/3"></div>
          </div>
          <div className="space-y-1.5">
            <div className="h-3.5 bg-muted/30 rounded w-full"></div>
            <div className="h-3.5 bg-muted/30 rounded w-5/6"></div>
          </div>
          <div className="pt-2 border-t border-border/40 space-y-1.5">
            <div className="flex items-center gap-1.5">
              <span className="text-base">💡</span>
              <div className="h-3.5 bg-muted/45 rounded w-1/4"></div>
            </div>
            <div className="h-3.5 bg-muted/30 rounded w-11/12"></div>
            <div className="h-3.5 bg-muted/30 rounded w-3/4"></div>
          </div>
        </div>
      ) : diagnosis ? (
        <div className="mt-4 rounded-2xl bg-warm/40 p-3 text-xs text-foreground/75 space-y-1">
          <div className="font-bold text-forest">
            🩺 {diagnosis.cropType} — {diagnosis.diseaseName} ({(diagnosis.confidence * 100).toFixed(0)}% confidence)
          </div>
          <div>
            <strong>Diagnosis:</strong> {diagnosis.diagnosis}
          </div>
          <div className="mt-1 pt-1 border-t border-border/40">
            💡 <strong>Treatment:</strong> {diagnosis.recommendation}
          </div>
        </div>
      ) : !preview ? (
        <div className="mt-4 rounded-2xl bg-warm/40 p-3 text-xs text-foreground/75">
          💡 Last scan: <strong>Early blight</strong> on tomato — copper spray recommended within 48 h.
        </div>
      ) : null}
    </div>
  );
}
