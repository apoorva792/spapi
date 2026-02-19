import { calculateLQS } from "../../../lib/lqs-calculator";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  const { listingData } = req.body;

  if (!listingData || typeof listingData !== "object") {
    return res.status(400).json({ error: "Missing or invalid listingData." });
  }

  try {
    const result = calculateLQS(listingData);
    return res.status(200).json(result);
  } catch (err) {
    console.error("[calculate-score] Error:", err);
    return res.status(500).json({ error: err.message || "Internal server error." });
  }
}
