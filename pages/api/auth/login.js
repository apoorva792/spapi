import bcrypt from "bcryptjs";
import { findUserByEmail } from "../../../lib/user-store";
import { createSessionCookie } from "../../../lib/auth";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { email, password } = req.body || {};
  if (!email || !password || typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ error: "Email and password are required" });
  }

  try {
    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const cookie = createSessionCookie(user);
    res.setHeader("Set-Cookie", cookie);
    return res.status(200).json({ id: user.id, email: user.email });
  } catch (err) {
    console.error("[auth/login] Error:", err);
    return res.status(500).json({ error: "Failed to log in" });
  }
}

