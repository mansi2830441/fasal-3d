/**
 * security-headers.server.ts
 *
 * Injects security HTTP response headers on every response.
 * Covers the OWASP recommended baseline for modern web apps.
 */

export function withSecurityHeaders(response: Response): Response {
  const headers = new Headers(response.headers);

  // ------------------------------------------------------------------
  // Content-Security-Policy
  // ------------------------------------------------------------------
  // Tighten 'unsafe-inline' for scripts once you add nonce support.
  // The Google Fonts pair (googleapis.com + gstatic.com) is required
  // for the Fraunces & DM Sans fonts loaded in __root.tsx.
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'", // tighten with nonce after launch
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: blob:", // blob: needed for crop image previews
    "connect-src 'self' https://api.anthropic.com",
    "frame-ancestors 'none'", // equivalent to X-Frame-Options: DENY
    "base-uri 'self'",
    "form-action 'self'",
    "upgrade-insecure-requests",
  ].join("; ");

  headers.set("Content-Security-Policy", csp);

  // ------------------------------------------------------------------
  // Framing — belt-and-suspenders with frame-ancestors above
  // ------------------------------------------------------------------
  headers.set("X-Frame-Options", "DENY");

  // ------------------------------------------------------------------
  // MIME sniffing — prevent browsers from guessing content types
  // ------------------------------------------------------------------
  headers.set("X-Content-Type-Options", "nosniff");

  // ------------------------------------------------------------------
  // Referrer — don't leak full URLs to third-party origins
  // ------------------------------------------------------------------
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  // ------------------------------------------------------------------
  // Permissions — deny sensor/media APIs unless the app needs them
  // Crop Doctor uses camera upload (file input), not getUserMedia,
  // so camera permission here refers to the getUserMedia API.
  // ------------------------------------------------------------------
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()");

  // ------------------------------------------------------------------
  // HSTS — production only (Cloudflare handles TLS in prod)
  // ------------------------------------------------------------------
  if (process.env.NODE_ENV === "production") {
    headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
  }

  // ------------------------------------------------------------------
  // Remove fingerprinting headers
  // ------------------------------------------------------------------
  headers.delete("X-Powered-By");
  headers.delete("Server");

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
