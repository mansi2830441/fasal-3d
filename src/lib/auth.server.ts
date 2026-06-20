/**
 * auth.server.ts — server-only auth helpers.
 * The .server.ts suffix tells Vite/TanStack to tree-shake this from
 * the client bundle. Never import this at module level in a route or
 * component file — only inside createServerFn handlers or beforeLoad.
 */

// Runtime guard: crash loudly if this file ever lands in the browser.
if (typeof window !== "undefined") {
  throw new Error(
    "[auth.server] This module was imported in a browser context. " +
      "Move the import inside a createServerFn handler or beforeLoad.",
  );
}

import { getRequest } from "@tanstack/react-start/server";
import crypto from "node:crypto";
import "./users.server";

// ---------------------------------------------------------------------------
// Session shape
// ---------------------------------------------------------------------------
export type Session = {
  userId: string;
  name: string;
  role: "farmer" | "buyer" | "admin";
};

// ---------------------------------------------------------------------------
// Session Secret Management
// ---------------------------------------------------------------------------
function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "CRITICAL SECURITY ERROR: SESSION_SECRET environment variable must be defined in production!",
      );
    } else {
      console.warn("WARNING: SESSION_SECRET is not set. Using a fallback dev secret key.");
      return "dev_fallback_session_secret_key_123456789";
    }
  }
  return secret;
}

// ---------------------------------------------------------------------------
// Cryptographic Signing Helpers
// ---------------------------------------------------------------------------
export function signSession(session: Session): string {
  const payload = Buffer.from(JSON.stringify(session)).toString("base64");
  const hmac = crypto.createHmac("sha256", getSessionSecret());
  hmac.update(payload);
  const signature = hmac.digest("hex");
  return `${payload}.${signature}`;
}

export function verifyAndParseSession(cookieValue: string): Session | null {
  try {
    const [payload, signature] = cookieValue.split(".");
    if (!payload || !signature) return null;

    const hmac = crypto.createHmac("sha256", getSessionSecret());
    hmac.update(payload);
    const expectedSignature = hmac.digest("hex");

    const signatureBuffer = Buffer.from(signature);
    const expectedSignatureBuffer = Buffer.from(expectedSignature);

    if (
      signatureBuffer.length === expectedSignatureBuffer.length &&
      crypto.timingSafeEqual(signatureBuffer, expectedSignatureBuffer)
    ) {
      const decodedJson = Buffer.from(payload, "base64").toString("utf8");
      const parsed = JSON.parse(decodedJson) as Partial<Session>;
      if (
        typeof parsed.userId === "string" &&
        typeof parsed.name === "string" &&
        (parsed.role === "farmer" || parsed.role === "buyer" || parsed.role === "admin")
      ) {
        return parsed as Session;
      }
    }
    return null;
  } catch (err) {
    console.error("Session verification failed:", err);
    return null;
  }
}

// ---------------------------------------------------------------------------
// Session parsing
// ---------------------------------------------------------------------------
function parseSessionCookie(cookieHeader: string | null): Session | null {
  if (!cookieHeader) return null;
  const match = cookieHeader.match(/(?:^|;\s*)session=([^;]+)/);
  if (!match) return null;

  try {
    const raw = decodeURIComponent(match[1]);
    return verifyAndParseSession(raw);
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// getSession — reads the current request's session (null = not logged in)
// ---------------------------------------------------------------------------
export async function getSession(): Promise<Session | null> {
  const request = getRequest();
  return parseSessionCookie(request.headers.get("cookie"));
}
