import { createServerFn } from "@tanstack/react-start";
import { deleteCookie, setCookie } from "@tanstack/react-start/server";
import { z } from "zod";

export const getSessionFn = createServerFn({ method: "GET" }).handler(async () => {
  const { getSession } = await import("../auth.server");
  return getSession();
});

// ─── Login ────────────────────────────────────────────────────────────────────

export const loginUser = createServerFn({ method: "POST" })
  .validator(
    z.object({
      email: z.string().email("Enter a valid email"),
      password: z.string().min(8, "Password must be at least 8 characters"),
    }),
  )
  .handler(async ({ data }) => {
    const { signSession } = await import("../auth.server");
    const { getUserByEmail, verifyPassword } = await import("../users.server");

    const user = getUserByEmail(data.email);
    if (!user || !verifyPassword(data.password, user.passwordHash)) {
      throw new Error("Invalid email or password.");
    }

    const session = { userId: user.id, name: user.name, role: user.role };
    const signedToken = signSession(session);
    setCookie("session", signedToken, {
      path: "/",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 30 * 24 * 60 * 60,
    });
    return { success: true, session };
  });

// ─── Register ─────────────────────────────────────────────────────────────────

export const RegisterInputSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["buyer", "farmer"]),
});

export const registerUser = createServerFn({ method: "POST" })
  .validator(RegisterInputSchema)
  .handler(async ({ data }) => {
    const { signSession } = await import("../auth.server");
    const { createUser, getUserByEmail } = await import("../users.server");

    if (getUserByEmail(data.email)) {
      throw new Error("An account with this email already exists.");
    }

    const user = createUser(data.name, data.email, data.password, data.role);
    const session = { userId: user.id, name: user.name, role: user.role };
    const signedToken = signSession(session);
    setCookie("session", signedToken, {
      path: "/",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 30 * 24 * 60 * 60,
    });
    return { success: true, session };
  });

// ─── Logout ───────────────────────────────────────────────────────────────────

export const logoutUser = createServerFn({ method: "POST" }).handler(async () => {
  deleteCookie("session", { path: "/" });
  return { success: true };
});

export type { Session } from "../auth.server";
