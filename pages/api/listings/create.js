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

  const { sku, marketplace, productType, attributes, requirements, mode } = req.body;

  if (!sku || typeof sku !== "string" || !sku.trim()) {
    return res.status(400).json({ error: "Missing or invalid SKU." });
  }

  if (!marketplace || !MARKETPLACE_MAP[marketplace]) {
    return res.status(400).json({
      error: `Invalid marketplace. Supported: ${Object.keys(MARKETPLACE_MAP).join(", ")}`,
    });
  }

  if (!productType || typeof productType !== "string") {
    return res.status(400).json({ error: "Missing or invalid productType." });
  }

  if (!attributes || typeof attributes !== "object" || Object.keys(attributes).length === 0) {
    return res.status(400).json({ error: "Missing or empty attributes. At least one attribute must be provided." });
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
      issueLocale: "en_US",
    });
    if (mode === "VALIDATION_PREVIEW") {
      params.set("mode", "VALIDATION_PREVIEW");
    }

    const url = `https://${endpoint}/listings/2021-08-01/items/${encodeURIComponent(sellerId)}/${encodeURIComponent(sku.trim())}?${params.toString()}`;

    const body = {
      productType,
      requirements: requirements || "LISTING",
      attributes,
    };

    console.log("[CreateListing] Sending payload:", JSON.stringify(body, null, 2).substring(0, 2000));

    const apiRes = await fetch(url, {
      method: "PUT",
      headers: {
        "x-amz-access-token": accessToken,
        "Content-Type": "application/json",
        "User-Agent": "CatalogViewer/1.0",
      },
      body: JSON.stringify(body),
    });

    if (handleSpApiError(apiRes, res)) return;

    const data = await apiRes.json();

    if (!apiRes.ok) {
      return res.status(apiRes.status).json({
        error: `Amazon Listings API error (${apiRes.status})`,
        details: data,
      });
    }

    return res.status(200).json(data);
  } catch (err) {
    console.error("Create listing error:", err);
    return res.status(500).json({
      error: err.message || "Internal server error.",
    });
  }
}
