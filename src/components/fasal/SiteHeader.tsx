import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { ShoppingBasket, Sprout, LogOut, User, Menu, X } from "lucide-react";
import { logoutUser } from "@/lib/api/auth.functions";
import { useSession } from "@/hooks/use-session";
import { useCart } from "@/lib/cart-context";
import { toast } from "sonner";
import { useState } from "react";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/marketplace", label: "Marketplace" },
  { to: "/orders", label: "Orders" },
  { to: "/analytics", label: "Analytics" },
  { to: "/dashboard", label: "Studio" },
  { to: "/about", label: "About" },
] as const;

export function SiteHeader() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const session = useSession();
  const { count } = useCart();
  const [loggingOut, setLoggingOut] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isBuyer = session?.role === "buyer";
  const isFarmer = session?.role === "farmer" || session?.role === "admin";

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logoutUser();
      toast.success("Signed out successfully.");
      window.location.href = "/";
    } catch {
      toast.error("Logout failed. Please try again.");
      setLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 glass-panel border-b border-emerald-950/30">
      <div className="mx-auto max-w-7xl px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-forest text-cream animate-glow">
            <Sprout className="h-4 w-4 text-background" />
          </span>
          <span className="font-display text-2xl font-bold tracking-tight text-gradient-green">
            fasal<span className="text-forest">.io</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1.5">
          {NAV.map((n) => {
            // Hide Studio from buyers, hide Orders from farmers on nav (they see it differently)
            if (n.to === "/dashboard" && !isFarmer) return null;
            if (n.to === "/analytics" && !isFarmer) return null;
            const active = pathname === n.to;
            return (
              <Link
                key={n.to}
                to={n.to}
                className={`px-4 py-2 rounded-full text-xs font-medium uppercase tracking-wider transition-all duration-200 ${
                  active
                    ? "bg-forest/20 text-forest border border-forest/30 shadow-[0_0_15px_rgba(16,185,129,0.15)]"
                    : "text-muted-foreground hover:text-foreground hover:bg-emerald-950/20"
                }`}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          {/* Basket — only for buyers */}
          {isBuyer && (
            <Link
              to="/checkout"
              className="hidden sm:inline-flex items-center gap-2 rounded-full border border-forest/20 bg-emerald-950/20 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-forest hover:bg-forest hover:text-cream hover:border-transparent transition-all duration-300"
            >
              <ShoppingBasket className="h-3.5 w-3.5" />
              Basket
              {count > 0 && (
                <span className="rounded-full bg-forest/20 text-forest px-2 py-0.5 text-xs font-bold animate-pulse">
                  {count}
                </span>
              )}
            </Link>
          )}

          {session ? (
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-emerald-950/60 bg-emerald-950/10 px-3.5 py-2 text-xs text-muted-foreground">
                <User className="h-3.5 w-3.5 text-forest" />
                {session.name}
                <span className="ml-1 rounded-full bg-forest/10 border border-forest/20 px-2 py-0.5 text-[9px] uppercase tracking-widest text-forest font-bold">
                  {session.role}
                </span>
              </span>
              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="inline-flex items-center gap-1.5 rounded-full border border-destructive/20 bg-destructive/5 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-destructive/80 hover:bg-destructive hover:text-cream hover:border-transparent transition-all duration-300 disabled:opacity-60 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{loggingOut ? "Signing out…" : "Sign out"}</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/register"
                className="hidden sm:inline-flex items-center rounded-full border border-forest/20 bg-emerald-950/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-forest hover:bg-forest hover:text-cream hover:border-transparent transition-all duration-300"
              >
                Sign up
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center rounded-full bg-forest text-cream px-4 py-2 text-xs font-semibold uppercase tracking-wider hover:bg-forest-light hover:shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all duration-300"
              >
                Sign in
              </Link>
            </div>
          )}

          {/* Hamburger Menu Button */}
          <button
            onClick={() => setMobileMenuOpen((o) => !o)}
            className="md:hidden p-2 rounded-full border border-forest/20 bg-emerald-950/20 text-forest hover:bg-forest/10 hover:text-cream transition cursor-pointer"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation tray */}
      {mobileMenuOpen && (
        <nav className="md:hidden border-b border-emerald-950/30 glass-panel px-6 py-4 flex flex-col gap-2 animate-in fade-in slide-in-from-top-2 duration-200">
          {NAV.map((n) => {
            if (n.to === "/dashboard" && !isFarmer) return null;
            if (n.to === "/analytics" && !isFarmer) return null;
            const active = pathname === n.to;
            return (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-4 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors ${
                  active
                    ? "bg-forest/20 text-forest border border-forest/30"
                    : "text-muted-foreground hover:text-foreground hover:bg-emerald-950/10"
                }`}
              >
                {n.label}
              </Link>
            );
          })}
          {!session && (
            <div className="flex flex-col gap-2 pt-3 border-t border-emerald-950/30 mt-2">
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center rounded-xl border border-forest/20 bg-emerald-950/10 py-2.5 text-xs font-semibold uppercase tracking-wider text-forest hover:bg-forest hover:text-cream transition"
              >
                Sign up
              </Link>
            </div>
          )}
        </nav>
      )}
    </header>
  );
}
