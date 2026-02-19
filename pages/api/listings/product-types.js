import {
  MARKETPLACE_MAP,
  getAccessToken,
  getRegionEndpoint,
  getMarketplaceId,
  handleSpApiError,
} from "../../../lib/sp-api";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  const { keywords, marketplace } = req.body;

  if (!keywords || typeof keywords !== "string" || !keywords.trim()) {
    return res.status(400).json({ error: "Missing or invalid keywords." });
  }

  if (!marketplace || !MARKETPLACE_MAP[marketplace]) {
    return res.status(400).json({
      error: `Invalid marketplace. Supported: ${Object.keys(MARKETPLACE_MAP).join(", ")}`,
    });
  }

  try {
    const accessToken = await getAccessToken();
    const endpoint = getRegionEndpoint(marketplace);
    const marketplaceId = getMarketplaceId(marketplace);

    const params = new URLSearchParams({
      keywords: keywords.trim(),
      marketplaceIds: marketplaceId,
    });

    const url = `https://${endpoint}/definitions/2020-09-01/productTypes?${params.toString()}`;

    const apiRes = await fetch(url, {
      method: "GET",
      headers: {
        "x-amz-access-token": accessToken,
        "Content-Type": "application/json",
        "User-Agent": "CatalogViewer/1.0",
      },
    });

    if (handleSpApiError(apiRes, res)) return;

    if (!apiRes.ok) {
      const text = await apiRes.text();
      return res.status(apiRes.status).json({
        error: `Amazon API error (${apiRes.status}): ${text}`,
      });
    }

    const data = await apiRes.json();
    return res.status(200).json(data);
  } catch (err) {
    console.error("Product types search error:", err);
    return res.status(500).json({
      error: err.message || "Internal server error.",
    });
  }
}
