import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { SiteHeader } from "@/components/fasal/SiteHeader";
import { Sprout, Eye, EyeOff } from "lucide-react";
import { registerUser, RegisterInputSchema } from "@/lib/api/auth.functions";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create account — Fasal" },
      { name: "description", content: "Join Fasal as a buyer or farmer." },
    ],
  }),
  component: RegisterPage,
});

type RegisterForm = z.infer<typeof RegisterInputSchema>;

function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState<RegisterForm>({
    name: "",
    email: "",
    password: "",
    role: "buyer",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof RegisterForm, string>>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    setErrors((p) => ({ ...p, [name]: undefined }));
    setServerError(null);
  }

  async function handleSubmit(e: React.MouseEvent) {
    e.preventDefault();
    const result = RegisterInputSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: typeof errors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof RegisterForm;
        fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }
    setLoading(true);
    setServerError(null);
    try {
      await registerUser({ data: result.data });
      await navigate({ to: form.role === "farmer" ? "/dashboard" : "/marketplace" });
      window.location.reload();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-cream">
      <SiteHeader />

      <section className="flex items-center justify-center px-6 py-20">
        <div className="w-full max-w-md">
          <div className="bg-card border border-border rounded-3xl p-8 shadow-card">
            <div className="flex items-center gap-3 mb-8">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-forest text-cream">
                <Sprout className="h-5 w-5" />
              </span>
              <div>
                <div className="font-display text-2xl text-forest">Fasal</div>
                <div className="text-xs text-muted-foreground">Create your account</div>
              </div>
            </div>

            {serverError && (
              <div className="mb-6 rounded-2xl bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">
                {serverError}
              </div>
            )}

            {/* Role toggle */}
            <div className="flex gap-2 p-1 bg-warm rounded-2xl mb-6">
              {(["buyer", "farmer"] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setForm((p) => ({ ...p, role: r }))}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-medium capitalize transition ${
                    form.role === r
                      ? "bg-forest text-cream shadow-sm"
                      : "text-foreground/60 hover:text-forest"
                  }`}
                >
                  {r === "buyer" ? "🛒 I'm a Buyer" : "🌾 I'm a Farmer"}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              <label className="block">
                <span className="text-xs uppercase tracking-wider text-muted-foreground">
                  Full name
                </span>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Priya Sharma"
                  className={`mt-1.5 w-full rounded-xl border px-4 py-3 text-sm focus:outline-none focus:ring-4 transition ${
                    errors.name
                      ? "border-destructive focus:ring-destructive/10"
                      : "border-border focus:border-forest focus:ring-forest/10"
                  }`}
                />
                {errors.name && <p className="mt-1 text-xs text-destructive">{errors.name}</p>}
              </label>

              <label className="block">
                <span className="text-xs uppercase tracking-wider text-muted-foreground">
                  Email
                </span>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className={`mt-1.5 w-full rounded-xl border px-4 py-3 text-sm focus:outline-none focus:ring-4 transition ${
                    errors.email
                      ? "border-destructive focus:ring-destructive/10"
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
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Min. 8 characters"
                    className={`w-full rounded-xl border px-4 py-3 pr-11 text-sm focus:outline-none focus:ring-4 transition ${
                      errors.password
                        ? "border-destructive focus:ring-destructive/10"
                        : "border-border focus:border-forest focus:ring-forest/10"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs text-destructive">{errors.password}</p>
                )}
              </label>
            </div>

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="mt-6 w-full rounded-xl bg-forest text-cream py-3.5 text-sm font-medium hover:bg-forest/90 transition disabled:opacity-60"
            >
              {loading ? "Creating account…" : "Create account"}
            </button>

            <p className="mt-6 text-center text-xs text-muted-foreground">
              Already have an account?{" "}
              <Link to="/login" className="text-forest hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
