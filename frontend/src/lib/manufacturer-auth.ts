import { createHmac, pbkdf2Sync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "mp_manufacturer_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 8;
const PBKDF2_ITERATIONS = 210_000;

function getSessionSecret() {
  const secret = process.env.MANUFACTURER_SESSION_SECRET;
  if (!secret || secret.length < 32 || secret.includes("REPLACE_WITH")) {
    throw new Error("MANUFACTURER_SESSION_SECRET is not configured.");
  }
  return secret;
}

function safeEqual(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

function verifyPassword(password: string) {
  const encodedHash = process.env.MANUFACTURER_PASSWORD_HASH;
  if (!encodedHash) return false;

  const [saltHex, expectedHashHex] = encodedHash.split(":");
  if (!saltHex || !expectedHashHex || !/^[a-f0-9]{32}$/i.test(saltHex) || !/^[a-f0-9]{64}$/i.test(expectedHashHex)) {
    return false;
  }

  const actualHash = pbkdf2Sync(password, Buffer.from(saltHex, "hex"), PBKDF2_ITERATIONS, 32, "sha256");
  return safeEqual(actualHash.toString("hex"), expectedHashHex.toLowerCase());
}

export function verifyManufacturerCredentials(email: string, password: string) {
  const expectedEmail = process.env.MANUFACTURER_EMAIL;
  if (!expectedEmail || !safeEqual(email.trim().toLowerCase(), expectedEmail.trim().toLowerCase())) {
    return false;
  }
  return verifyPassword(password);
}

function signSession(expiry: number) {
  const payload = String(expiry);
  const signature = createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

function isValidSession(token: string | undefined) {
  if (!token) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature || !/^\d+$/.test(payload)) return false;

  const expectedSignature = createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
  if (!safeEqual(signature, expectedSignature)) return false;

  const expiry = Number(payload);
  return Number.isSafeInteger(expiry) && expiry > Math.floor(Date.now() / 1000);
}

export async function createManufacturerSession() {
  const expiry = Math.floor(Date.now() / 1000) + SESSION_DURATION_SECONDS;
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, signSession(expiry), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/manufacturer",
    maxAge: SESSION_DURATION_SECONDS,
  });
}

export async function clearManufacturerSession() {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/manufacturer",
    maxAge: 0,
  });
}

export async function isManufacturerAuthenticated() {
  const cookieStore = await cookies();
  return isValidSession(cookieStore.get(COOKIE_NAME)?.value);
}
