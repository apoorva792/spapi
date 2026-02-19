import { connectToDatabase } from "./mongodb";
import { User } from "../models/User";

function normalizeEmail(email) {
  return String(email || "").toLowerCase().trim();
}

export async function findUserByEmail(email) {
  const normalized = normalizeEmail(email);
  if (!normalized) return null;
  await connectToDatabase();
  const doc = await User.findOne({ email: normalized }).lean();
  if (!doc) return null;
  return {
    id: String(doc._id),
    email: doc.email,
    passwordHash: doc.passwordHash,
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : doc.createdAt || null,
  };
}

export async function createUser({ email, passwordHash }) {
  const normalized = normalizeEmail(email);
  await connectToDatabase();
  const doc = await User.create({
    email: normalized,
    passwordHash,
  });
  return {
    id: String(doc._id),
    email: doc.email,
    passwordHash: doc.passwordHash,
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : doc.createdAt || null,
  };
}

