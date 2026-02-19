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

  const { sku, marketplace } = req.body;

  if (!sku || typeof sku !== "string" || !sku.trim()) {
    return res.status(400).json({ error: "Missing or invalid SKU." });
  }

  if (!marketplace || !MARKETPLACE_MAP[marketplace]) {
    return res.status(400).json({
      error: `Invalid marketplace. Supported: ${Object.keys(MARKETPLACE_MAP).join(", ")}`,
    });
  }

  const sellerId = process.env.AMAZON_SELLER_ID;
  if (!sellerId) {
    return res.status(500).json({ error: "AMAZON_SELLER_ID is not configured." });
  }

  try {
    const accessToken = await getAccessToken();
    const endpoint = getRegionEndpoint(marketplace);
    const marketplaceId = getMarketplaceId(marketplace);

    const params = new URLSearchParams({
      marketplaceIds: marketplaceId,
      includedData: "issues,attributes,summaries,offers,fulfillmentAvailability",
    });

    const url = `https://${endpoint}/listings/2021-08-01/items/${encodeURIComponent(sellerId)}/${encodeURIComponent(sku.trim())}?${params.toString()}`;

    const apiRes = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "x-amz-access-token": accessToken,
        "User-Agent": "CatalogViewer/1.0",
      },
    });

    if (handleSpApiError(apiRes, res)) return;

    if (apiRes.status === 404) {
      return res.status(404).json({ error: `Listing not found for SKU "${sku.trim()}".` });
    }

    if (!apiRes.ok) {
      const text = await apiRes.text();
      return res.status(apiRes.status).json({ error: `Amazon API error (${apiRes.status}): ${text}` });
    }

    const data = await apiRes.json();
    return res.status(200).json(data);
  } catch (err) {
    console.error("Get listing item error:", err);
    return res.status(500).json({ error: err.message || "Internal server error." });
  }
}
