import type { Crop } from "@/lib/fasal-data";
import { MapPin, Plus, ShoppingBasket } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { useSession } from "@/hooks/use-session";
import { toast } from "sonner";

export function CropCard({
  crop,
  onCheckoutSuccess,
}: {
  crop: Crop;
  onCheckoutSuccess?: () => void;
}) {
  const { addItem, items } = useCart();
  const session = useSession();

  const inCart = items.find((i) => i.crop.id === crop.id);
  const isFarmer = session?.role === "farmer" || session?.role === "admin";

  const handleAdd = () => {
    if (!session) {
      toast.error("Please sign in to add items to your basket.");
      return;
    }
    if (isFarmer) {
      toast.error("Farmers cannot buy from the marketplace.");
      return;
    }

    // Default quantity: 1 kg retail, 50 kg wholesale
    const qty = crop.saleType === "wholesale" ? 50 : 1;
    if (crop.quantityKg < qty) {
      toast.error(`Only ${crop.quantityKg} kg available.`);
      return;
    }
    addItem(crop, qty);
    toast.success(`${crop.name} added to basket!`);
    onCheckoutSuccess?.();
  };

  return (
    <article className="group glass-card rounded-[2rem] overflow-hidden transition-all duration-500">
      <div className="relative aspect-[4/3] overflow-hidden bg-warm/40">
        <img
          src={crop.image}
          alt={crop.name}
          loading="lazy"
          className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out brightness-[0.95] group-hover:brightness-[1.05]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-60" />
        
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {crop.organic && (
            <span className="rounded-full border border-forest/30 bg-emerald-950/70 backdrop-blur px-2.5 py-1 text-[9px] font-bold text-forest uppercase tracking-widest">
              Organic
            </span>
          )}
        </div>
        <span
          className={`absolute top-3 right-3 rounded-full border px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest backdrop-blur ${
            crop.saleType === "wholesale" 
              ? "border-forest/30 bg-emerald-950/70 text-forest" 
              : "border-gold/30 bg-amber-950/70 text-gold"
          }`}
        >
          {crop.saleType}
        </span>
      </div>

      <div className="p-6 relative">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div>
            <h3 className="font-display text-2xl text-foreground leading-tight tracking-tight group-hover:text-forest transition-colors duration-300">
              {crop.name}
            </h3>
            <p className="text-[11px] text-muted-foreground mt-1">
              Cultivated by <span className="text-foreground/80 font-semibold">{crop.farmer}</span>
            </p>
          </div>
          <div className="text-right shrink-0">
            <div className="font-display text-2xl text-gradient-green font-bold leading-none">
              ₹{crop.pricePerKg}
            </div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-wider mt-1">per kg</div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 mt-2 border-t border-emerald-950/20">
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 text-forest" />
            {crop.location}
          </span>
          {!isFarmer && (
            <button
              onClick={handleAdd}
              disabled={crop.quantityKg === 0}
              className={`inline-flex items-center gap-1.5 rounded-full px-4.5 py-2 text-[10px] font-bold uppercase tracking-widest transition-all duration-300 disabled:opacity-40 cursor-pointer ${
                inCart
                  ? "bg-gold/10 text-gold border border-gold/30 hover:bg-gold hover:text-background hover:border-transparent"
                  : "bg-forest text-background hover:bg-forest-light hover:shadow-[0_0_15px_rgba(16,185,129,0.35)]"
              }`}
            >
              {inCart ? (
                <>
                  <ShoppingBasket className="h-3.5 w-3.5" /> In basket
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" /> Add to cart
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
