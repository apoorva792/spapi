import jwt from "jsonwebtoken";
import { parse } from "cookie";
import { findUserByEmail } from "./user-store";

const TOKEN_COOKIE = "auth_token";
const TOKEN_MAX_AGE_DAYS = 7;

function getSecret() {
  return process.env.AUTH_SECRET || "dev-secret-change-me";
}

export function createSessionCookie(user) {
  const payload = { id: user.id, email: user.email };
  const token = jwt.sign(payload, getSecret(), {
    expiresIn: `${TOKEN_MAX_AGE_DAYS}d`,
  });
  const maxAge = TOKEN_MAX_AGE_DAYS * 24 * 60 * 60;
  const cookie = `${TOKEN_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}`;
  return cookie;
}

export function clearSessionCookie() {
  return `${TOKEN_COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax`;
}

export async function getUserFromRequest(req) {
  try {
    const hdr = req.headers.cookie || "";
    if (!hdr) return null;
    const cookies = parse(hdr);
    const token = cookies[TOKEN_COOKIE];
    if (!token) return null;
    const decoded = jwt.verify(token, getSecret());
    if (!decoded?.email) return null;
    const user = await findUserByEmail(decoded.email);
    if (!user) return null;
    return { id: user.id, email: user.email };
  } catch {
    return null;
  }
}

