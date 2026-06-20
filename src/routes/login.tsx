import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { SiteHeader } from "@/components/fasal/SiteHeader";
import { Sprout, Eye, EyeOff } from "lucide-react";
import { loginUser } from "@/lib/api/auth.functions";

// ---------------------------------------------------------------------------
// Route definition
// ---------------------------------------------------------------------------
export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — Fasal" },
      { name: "description", content: "Sign in to your Fasal account." },
    ],
  }),
  validateSearch: z.object({ returnTo: z.string().optional() }),
  component: LoginPage,
});

// ---------------------------------------------------------------------------
// Validation schema (mirrors server-side — client uses it for UX only)
// ---------------------------------------------------------------------------
const LoginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
function LoginPage() {
  const { returnTo } = Route.useSearch();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Partial<Record<"email" | "password", string>>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  function handleUsernameChange(e: React.ChangeEvent<HTMLInputElement>) {
    setUsername(e.target.value);
    if (errors.email) {
      setErrors((prev) => ({ ...prev, email: undefined }));
    }
    setServerError(null);
  }

  function handlePasswordChange(e: React.ChangeEvent<HTMLInputElement>) {
    setPassword(e.target.value);
    if (errors.password) {
      setErrors((prev) => ({ ...prev, password: undefined }));
    }
    setServerError(null);
  }

  async function handleSubmit(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();

    // Client-side validation (UX only — server validates independently)
    const result = LoginSchema.safeParse({ email: username, password });
    if (!result.success) {
      const fieldErrors: typeof errors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as "email" | "password";
        fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    setLoading(true);
    setServerError(null);

    try {
      await loginUser({ data: { email: username, password } });
      window.location.href = returnTo ?? "/marketplace";
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-cream">
      <SiteHeader />

      <section className="flex items-center justify-center px-6 py-20">
        <div className="w-full max-w-md">
          {/* Card */}
          <div className="bg-card border border-border rounded-3xl p-8 shadow-card">
            {/* Logo mark */}
            <div className="flex items-center gap-3 mb-8">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-forest text-cream">
                <Sprout className="h-5 w-5" />
              </span>
              <div>
                <div className="font-display text-2xl text-forest">Fasal</div>
                <div className="text-xs text-muted-foreground">Sign in to your account</div>
              </div>
            </div>

            {/* Server error */}
            {serverError && (
              <div className="mb-6 rounded-2xl bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">
                {serverError}
              </div>
            )}

            {/* Fields */}
            <div className="space-y-4">
              <label className="block">
                <span className="text-xs uppercase tracking-wider text-muted-foreground">
                  Email
                </span>
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={username}
                  onChange={handleUsernameChange}
                  placeholder="you@example.com"
                  className={`mt-1.5 w-full rounded-xl border px-4 py-3 text-sm focus:outline-none focus:ring-4 transition ${
                    errors.email
                      ? "border-destructive focus:border-destructive focus:ring-destructive/10"
                      : "border-border focus:border-forest focus:ring-forest/10"
                  }`}
                />
                {errors.email && <p className="mt-1 text-xs text-destructive">{errors.email}</p>}
              </label>

              <label className="block">
                <span className="text-xs uppercase tracking-wider text-muted-foreground">
                  Password
                </span>
                <div className="relative mt-1.5">
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={handlePasswordChange}
                    placeholder="••••••••"
                    className={`w-full rounded-xl border px-4 py-3 pr-11 text-sm focus:outline-none focus:ring-4 transition ${
                      errors.password
                        ? "border-destructive focus:border-destructive focus:ring-destructive/10"
                        : "border-border focus:border-forest focus:ring-forest/10"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs text-destructive">{errors.password}</p>
                )}
              </label>
            </div>

            {/* Submit */}
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="mt-6 w-full rounded-xl bg-forest text-cream py-3.5 text-sm font-medium hover:bg-forest/90 transition disabled:opacity-60"
            >
              {loading ? "Signing in…" : "Sign in"}
            </button>

            <p className="mt-6 text-center text-xs text-muted-foreground">
              New to Fasal?{" "}
              <Link to="/register" className="text-forest hover:underline">
                Create account
              </Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
