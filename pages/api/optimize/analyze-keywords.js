import { analyzeKeywords } from "../../../lib/keyword-analyzer";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  const { keywords, listingContent } = req.body;

  if (!keywords || !Array.isArray(keywords)) {
    return res.status(400).json({ error: "Missing or invalid keywords array." });
  }

  try {
    const result = analyzeKeywords(keywords, listingContent || {});
    return res.status(200).json(result);
  } catch (err) {
    console.error("[analyze-keywords] Error:", err);
    return res.status(500).json({ error: err.message || "Internal server error." });
  }
}
