import process from "node:process";

// ---------------------------------------------------------------------------
// 🔒 Browser leak guard
// If this module is ever accidentally imported at module level of a route
// or component, it will throw during SSR — a loud crash, not a silent leak.
// ---------------------------------------------------------------------------
if (typeof window !== "undefined") {
  throw new Error(
    "[config.server] Imported in a browser context — this file contains server secrets " +
      "and must only be imported inside createServerFn handlers or .server.ts modules.",
  );
}

// Server-only config. The .server.ts suffix prevents Vite from bundling
// this file into the client — values here never reach the browser.
//
// On Cloudflare Workers, env binds at REQUEST time. Module-scope reads
// (e.g. `const x = process.env.X`) resolve to undefined — always read
// process.env INSIDE a function or handler.
//
// When to use which env-access pattern:
//   - .server.ts module (this file): server-only helpers reused across handlers.
//   - inline process.env inside a createServerFn handler: one-off reads not reused elsewhere.
//   - import.meta.env.VITE_FOO: PUBLIC config only (analytics IDs, public URLs).
//     NEVER put secrets here — they ship to the browser.

export function getServerConfig() {
  return {
    nodeEnv: process.env.NODE_ENV,

    // -----------------------------------------------------------------------
    // API keys — store in .dev.vars (local) and Cloudflare secrets (prod).
    // NEVER hardcode values. NEVER use the VITE_ prefix for secrets.
    // -----------------------------------------------------------------------
    // geminiApiKey: process.env.GEMINI_API_KEY,
    // stripeSecretKey: process.env.STRIPE_SECRET_KEY,
    // databaseUrl: process.env.DATABASE_URL,
  };
}
