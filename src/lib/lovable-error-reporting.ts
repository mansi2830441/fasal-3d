type LovableErrorOptions = {
  mechanism?: "manual" | "onerror" | "unhandledrejection" | "react_error_boundary";
  handled?: boolean;
  severity?: "error" | "warning" | "info";
};

type LovableEvents = {
  captureException?: (
    error: unknown,
    context?: Record<string, unknown>,
    options?: LovableErrorOptions,
  ) => void;
};

declare global {
  interface Window {
    __lovableEvents?: LovableEvents;
  }
}

// ---------------------------------------------------------------------------
// 🔒 Strip dynamic segments before sending paths to third-party telemetry.
// Order IDs (FSL-xxxxx), UUIDs, and numeric IDs are replaced with
// placeholders so user-specific data never reaches Lovable's servers.
// ---------------------------------------------------------------------------
function sanitizePathname(path: string): string {
  return path
    .replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, ":uuid")
    .replace(/FSL-\d+/gi, ":orderId")
    .replace(/\/\d+/g, "/:id");
}

export function reportLovableError(error: unknown, context: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  window.__lovableEvents?.captureException?.(
    error,
    {
      source: "react_error_boundary",
      // ✅ Sanitized — no order IDs, UUIDs, or numeric IDs reach telemetry
      route: sanitizePathname(window.location.pathname),
      ...context,
    },
    {
      mechanism: "react_error_boundary",
      handled: false,
      severity: "error",
    },
  );
}
