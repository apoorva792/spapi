import bcrypt from "bcryptjs";
import { findUserByEmail, createUser } from "../../../lib/user-store";
import { createSessionCookie } from "../../../lib/auth";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { email, password } = req.body || {};
  if (!email || !password || typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const trimmedEmail = email.trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmedEmail)) {
    return res.status(400).json({ error: "Invalid email address" });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: "Password must be at least 8 characters" });
  }

  try {
    const existing = await findUserByEmail(trimmedEmail);
    if (existing) {
      return res.status(409).json({ error: "An account with this email already exists" });
    }

    const hash = await bcrypt.hash(password, 10);
    const user = await createUser({ email: trimmedEmail, passwordHash: hash });
    const cookie = createSessionCookie(user);

    res.setHeader("Set-Cookie", cookie);
    return res.status(201).json({ id: user.id, email: user.email });
  } catch (err) {
    console.error("[auth/signup] Error:", err);
    const message = err.message || "Failed to create account";
    return res.status(500).json({ error: message });
  }
}

