import { createMiddleware } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";

if (typeof window !== "undefined") {
  throw new Error("[csrf.server] This module can only be imported in server context.");
}

export function verifyCsrf() {
  // In development, skip strict CSRF enforcement to avoid false blocks
  if (process.env.NODE_ENV !== "production") return;

  const request = getRequest();
  if (!["POST", "PUT", "DELETE", "PATCH"].includes(request.method)) return;

  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const host = request.headers.get("host") || request.headers.get("x-forwarded-host");

  if (!host) throw new Response("Bad Request: Missing Host header", { status: 400 });

  if (origin) {
    try {
      const originUrl = new URL(origin);
      if (originUrl.host !== host) {
        throw new Response("Forbidden: CSRF Origin verification failed", { status: 403 });
      }
    } catch {
      throw new Response("Forbidden: Invalid Origin header", { status: 403 });
    }
  } else if (referer) {
    try {
      const refererUrl = new URL(referer);
      if (refererUrl.host !== host) {
        throw new Response("Forbidden: CSRF Referer verification failed", { status: 403 });
      }
    } catch {
      throw new Response("Forbidden: Invalid Referer header", { status: 403 });
    }
  }
  // In production: if neither origin nor referer, block
  // In dev: already returned early above
}

export const csrfMiddleware = createMiddleware().server(async ({ next }) => {
  verifyCsrf();
  return next();
});
