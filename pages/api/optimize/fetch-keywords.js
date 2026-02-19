import { reverseAsinV2, getGeo, getGeoFallbackInfo } from "../../../lib/sellerapp-api";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  const { asin, marketplace } = req.body;

  if (!asin || typeof asin !== "string" || !asin.trim()) {
    return res.status(400).json({ error: "Missing or invalid ASIN." });
  }

  if (!marketplace) {
    return res.status(400).json({ error: "Missing marketplace." });
  }

  try {
    const geo = getGeo(marketplace);
    const data = await reverseAsinV2(asin.trim(), geo, {
      pagenumber: 1,
      results_count: 50,
    });

    const keywords =
      data?.keyword_list ??
      data?.keywords ??
      data?.data ??
      data?.result ??
      (Array.isArray(data) ? data : []);
    const list = Array.isArray(keywords) ? keywords : [];

    const geoFallback = getGeoFallbackInfo(marketplace);
    return res.status(200).json({
      keywords: list,
      total: list.length,
      geoFallback: geoFallback || undefined,
    });
  } catch (err) {
    console.error("[fetch-keywords] Error:", err);
    return res.status(500).json({
      error: err.message || "Failed to fetch keywords from SellerApp.",
    });
  }
}
