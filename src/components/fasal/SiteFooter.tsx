import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="border-t border-emerald-950/40 bg-warm/20 relative z-10">
      <div className="mx-auto max-w-7xl px-6 py-12 flex flex-col sm:flex-row items-center justify-between gap-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        <div className="font-display text-lg text-gradient-green">
          fasal<span className="text-forest">.io</span>
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-2 justify-center">
          <Link to="/privacy" className="hover:text-forest transition-colors duration-200">Privacy Policy</Link>
          <Link to="/terms" className="hover:text-forest transition-colors duration-200">Terms of Service</Link>
          <Link to="/about" className="hover:text-forest transition-colors duration-200">About Us</Link>
        </div>
        <div className="text-sage">© {new Date().getFullYear()} Fasal. Empowering Crop Intelligence.</div>
      </div>
    </footer>
  );
}
