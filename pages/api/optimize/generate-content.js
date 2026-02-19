import { generateOptimizedListing } from "../../../lib/gemini-client";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  const {
    currentTitle,
    currentBullets,
    currentDescription,
    existingKeywords = [],
    missingKeywords = [],
    productType,
  } = req.body;

  try {
    const result = await generateOptimizedListing({
      currentTitle: currentTitle || "",
      currentBullets: currentBullets || [],
      currentDescription: currentDescription || "",
      existingKeywords: Array.isArray(existingKeywords) ? existingKeywords : [],
      missingKeywords: Array.isArray(missingKeywords) ? missingKeywords : [],
      productType: productType || "PRODUCT",
    });
    return res.status(200).json(result);
  } catch (err) {
    console.error("[generate-content] Error:", err);
    return res.status(500).json({
      error: err.message || "Failed to generate optimized content.",
    });
  }
}
