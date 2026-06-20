import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { SiteHeader } from "@/components/fasal/SiteHeader";
import { SiteFooter } from "@/components/fasal/SiteFooter";
import { useCart } from "@/lib/cart-context";
import { placeOrder } from "@/lib/api/checkout.functions";
import { useSession } from "@/hooks/use-session";
import { toast } from "sonner";
import { Trash2, ShoppingBasket, ArrowRight, Minus, Plus } from "lucide-react";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [{ title: "Checkout — Fasal" }],
  }),
  component: CheckoutGuard,
});

function CheckoutGuard() {
  const session = useSession();
  const navigate = useNavigate();

  useEffect(() => {
    if (session === undefined) return;
    if (!session) {
      navigate({ to: "/login", search: { returnTo: "/checkout" } });
      return;
    }
    if (session.role !== "buyer") {
      navigate({ to: "/" });
    }
  }, [session, navigate]);

  if (!session) return null;
  if (session.role !== "buyer") return null;

  return <CheckoutPage />;
}

function CheckoutPage() {
  const { items, total, removeItem, updateItem, clearCart } = useCart();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", phone: "", address: "", city: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    setErrors((p) => ({ ...p, [name]: "" }));
  }

  function validate(): boolean {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = "Name is required";
    if (!form.phone.trim()) errs.phone = "Phone is required";
    else if (!/^\+?[0-9\s\-()]{7,20}$/.test(form.phone)) errs.phone = "Enter a valid phone number";
    if (!form.address.trim() || form.address.trim().length < 5) errs.address = "Full address is required";
    if (!form.city.trim()) errs.city = "City is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handlePlaceOrder() {
    if (items.length === 0) { toast.error("Your basket is empty."); return; }
    if (!validate()) return;
    setSubmitting(true);
    try {
      const result = await placeOrder({
        data: {
          items: items.map((i) => ({ cropId: i.crop.id, quantityKg: i.quantityKg })),
          city: form.city.trim(),
          address: form.address.trim(),
          phone: form.phone.trim(),
        },
      });
      clearCart();
      toast.success(`${result.orders.length} order(s) placed successfully!`);
      await navigate({ to: "/orders" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Order failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background relative">
        <SiteHeader />
        <section className="flex flex-col items-center justify-center py-32 text-center px-6 relative z-10">
          <ShoppingBasket className="h-16 w-16 text-muted-foreground/30 mb-4 animate-pulse" />
          <div className="font-display text-3xl text-gradient-green mb-2 font-bold">Your basket is empty</div>
          <p className="text-muted-foreground text-xs mb-8">Add some fresh crop harvests from the marketplace directory.</p>
          <Link to="/marketplace" className="inline-flex items-center gap-2 rounded-full bg-forest text-background px-6 py-3 text-xs font-bold uppercase tracking-widest hover:bg-forest-light hover:shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all duration-300">
            Browse marketplace <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative">
      <SiteHeader />
      
      {/* Background gradients */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-1/4 h-[500px] w-[500px] rounded-full bg-forest/3 blur-3xl" />
        <div className="absolute bottom-0 left-1/4 h-[500px] w-[500px] rounded-full bg-gold/2 blur-3xl" />
      </div>

      <div className="relative z-10">
        <section className="border-b border-emerald-950/20 bg-warm/10 backdrop-blur-md">
          <div className="mx-auto max-w-7xl px-6 py-10">
            <span className="inline-flex items-center gap-1.5 text-[9px] uppercase tracking-widest text-forest font-bold mb-1">
              <ShoppingBasket className="h-3.5 w-3.5" /> Order Checkout
            </span>
            <h1 className="mt-2 font-display text-4xl sm:text-5xl text-foreground font-bold tracking-tight">Your harvest basket</h1>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-10 grid lg:grid-cols-[1fr_420px] gap-8">
          <div className="space-y-6">
            <div className="glass-panel rounded-[2rem] overflow-hidden">
              <div className="p-6 border-b border-emerald-950/20 bg-emerald-950/10">
                <h2 className="font-display text-xl text-foreground font-semibold">Indexed harvests ({items.length})</h2>
              </div>
              <div className="divide-y divide-emerald-950/20">
                {items.map((item) => (
                  <div key={item.crop.id} className="p-5 flex items-center gap-4 hover:bg-emerald-950/5 transition duration-300">
                    <img src={item.crop.image} alt={item.crop.name} className="h-16 w-16 rounded-2xl object-cover shrink-0 border border-emerald-950/20" />
                    <div className="flex-1 min-w-0">
                      <div className="font-display text-lg text-foreground truncate">{item.crop.name}</div>
                      <div className="text-xs text-muted-foreground">by {item.crop.farmer} · ₹{item.crop.pricePerKg}/kg</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button onClick={() => updateItem(item.crop.id, item.quantityKg - 1)} className="h-8 w-8 rounded-full border border-forest/15 bg-emerald-950/20 text-forest grid place-items-center hover:bg-forest hover:text-background hover:border-transparent transition-all duration-200 cursor-pointer">
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-12 text-center text-xs font-mono font-bold text-foreground">{item.quantityKg} kg</span>
                      <button onClick={() => item.quantityKg < item.crop.quantityKg && updateItem(item.crop.id, item.quantityKg + 1)} disabled={item.quantityKg >= item.crop.quantityKg} className="h-8 w-8 rounded-full border border-forest/15 bg-emerald-950/20 text-forest grid place-items-center hover:bg-forest hover:text-background hover:border-transparent transition-all duration-200 disabled:opacity-40 cursor-pointer">
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="text-right shrink-0 min-w-[70px]">
                      <div className="font-display text-lg text-gradient-green font-bold">₹{item.crop.pricePerKg * item.quantityKg}</div>
                    </div>
                    <button onClick={() => removeItem(item.crop.id)} className="h-9 w-9 grid place-items-center rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition cursor-pointer">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-panel rounded-[2rem] p-6 md:p-8">
              <h2 className="font-display text-2xl text-foreground font-semibold mb-6 border-b border-emerald-950/20 pb-2">Logistics Delivery Details</h2>
              <div className="space-y-4">
                <Field label="Full name" name="name" value={form.name} onChange={handleChange} error={errors.name} placeholder="Priya Sharma" />
                <Field label="Phone number" name="phone" value={form.phone} onChange={handleChange} error={errors.phone} placeholder="+91 98765 43210" />
                <Field label="City" name="city" value={form.city} onChange={handleChange} error={errors.city} placeholder="Bengaluru" />
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Full address</label>
                  <textarea name="address" value={form.address} onChange={handleChange} rows={3} placeholder="Flat 12, Green Park, Indiranagar..." className={`w-full rounded-xl border px-4 py-3 text-xs resize-none focus:outline-none focus:ring-4 transition text-foreground bg-emerald-950/10 ${errors.address ? "border-destructive focus:ring-destructive/10" : "border-forest/10 focus:border-forest focus:ring-forest/5"}`} />
                  {errors.address && <p className="mt-1 text-xs text-destructive">{errors.address}</p>}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="glass-panel rounded-[2rem] p-6 sticky top-24 shadow-xl">
              <h2 className="font-display text-2xl text-foreground font-semibold mb-5 border-b border-emerald-950/20 pb-2">Order summary</h2>
              <div className="space-y-3 text-xs">
                {items.map((item) => (
                  <div key={item.crop.id} className="flex justify-between items-center text-muted-foreground">
                    <span>{item.crop.name} × {item.quantityKg} kg</span>
                    <span className="font-bold text-foreground">₹{item.crop.pricePerKg * item.quantityKg}</span>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-4 border-t border-emerald-950/20 flex justify-between items-end">
                <span className="font-display text-lg text-muted-foreground font-semibold">Total Price</span>
                <span className="font-display text-3xl text-gradient-green font-bold">₹{total}</span>
              </div>
              <div className="mt-3 text-[10px] text-muted-foreground">Refrigerated shipping rates calculated at dispatch.</div>
              <button onClick={handlePlaceOrder} disabled={submitting} className="mt-6 w-full rounded-xl bg-forest text-background py-3.5 text-xs font-bold uppercase tracking-widest hover:bg-forest-light hover:shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all duration-300 disabled:opacity-60 cursor-pointer">
                {submitting ? "Placing orders…" : "Place order"}
              </button>
              <p className="mt-3 text-[10px] text-center text-muted-foreground font-semibold">Payment collection handles at doorstep delivery.</p>
            </div>
          </div>
        </section>
        
        <SiteFooter />
      </div>
    </div>
  );
}

function Field({ label, name, value, onChange, error, placeholder }: {
  label: string; name: string; value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string; placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1.5">{label}</label>
      <input name={name} value={value} onChange={onChange} placeholder={placeholder}
        className={`w-full rounded-xl border px-4 py-3 text-xs text-foreground bg-emerald-950/10 focus:outline-none focus:ring-4 transition ${error ? "border-destructive focus:ring-destructive/10" : "border-forest/10 focus:border-forest focus:ring-forest/5"}`} />
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}
