/**
 * users.server.ts — Persistent user store with bcrypt-style hashing via crypto.
 * The .server.ts suffix ensures this never ships to the browser bundle.
 */

if (typeof window !== "undefined") {
  throw new Error("[users.server] Imported in browser context.");
}

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import type { Session } from "./auth.server";

export type StoredUser = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Session["role"];
};

const USERS_FILE_PATH = path.join(process.cwd(), "src", "lib", "db", "users.json");

// Simple PBKDF2 password hashing (no bcrypt dependency needed)
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, "sha512").toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const attempt = crypto.pbkdf2Sync(password, salt, 10000, 64, "sha512").toString("hex");
  return crypto.timingSafeEqual(Buffer.from(attempt), Buffer.from(hash));
}

// Seeded demo users fallback
const SEED_USERS: StoredUser[] = [
  {
    id: "u_001",
    name: "Ravi Kumar",
    email: "ravi@fasal.in",
    passwordHash: hashPassword("demo1234"),
    role: "farmer",
  },
  {
    id: "u_002",
    name: "Priya Sharma",
    email: "priya@fasal.in",
    passwordHash: hashPassword("demo1234"),
    role: "buyer",
  },
];

function loadUsers(): StoredUser[] {
  try {
    if (fs.existsSync(USERS_FILE_PATH)) {
      const data = fs.readFileSync(USERS_FILE_PATH, "utf-8");
      return JSON.parse(data);
    }
  } catch (err) {
    console.error("Error reading users.json, falling back to seed:", err);
  }

  // Seed demo users if file does not exist
  try {
    const dir = path.dirname(USERS_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(USERS_FILE_PATH, JSON.stringify(SEED_USERS, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing seeded users to users.json:", err);
  }
  return SEED_USERS;
}

const users: StoredUser[] = loadUsers();

export function getUserByEmail(email: string): StoredUser | undefined {
  return users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export function getUserById(id: string): StoredUser | undefined {
  return users.find((u) => u.id === id);
}

export function createUser(
  name: string,
  email: string,
  password: string,
  role: Session["role"],
): StoredUser {
  const user: StoredUser = {
    id: `u_${Date.now()}`,
    name,
    email,
    passwordHash: hashPassword(password),
    role,
  };
  users.push(user);
  
  try {
    fs.writeFileSync(USERS_FILE_PATH, JSON.stringify(users, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing users to users.json:", err);
  }
  
  return user;
}
