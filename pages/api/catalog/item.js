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

  const { asin, marketplace } = req.body;

  if (!asin || typeof asin !== "string") {
    return res.status(400).json({ error: "Missing or invalid ASIN." });
  }

  const cleanAsin = asin.trim().toUpperCase();
  if (!/^[A-Z0-9]{10}$/.test(cleanAsin)) {
    return res.status(400).json({
      error: "Invalid ASIN format. Expected 10-character alphanumeric ASIN (e.g. B08N5WRWNW).",
    });
  }

  if (!marketplace || !MARKETPLACE_MAP[marketplace]) {
    return res.status(400).json({
      error: `Invalid marketplace. Supported: ${Object.keys(MARKETPLACE_MAP).join(", ")}`,
    });
  }

  try {
    const accessToken = await getAccessToken();
    const marketplaceId = getMarketplaceId(marketplace);
    const endpoint = getRegionEndpoint(marketplace);

    const includedData = [
      "summaries",
      "attributes",
      "identifiers",
      "images",
      "salesRanks",
      "relationships",
      "productTypes",
      "dimensions",
    ].join(",");

    const params = new URLSearchParams({
      marketplaceIds: marketplaceId,
      includedData: includedData,
    });

    const url = `https://${endpoint}/catalog/2022-04-01/items/${encodeURIComponent(cleanAsin)}?${params.toString()}`;

    const catalogRes = await fetch(url, {
      method: "GET",
      headers: {
        "x-amz-access-token": accessToken,
        "Content-Type": "application/json",
        "User-Agent": "CatalogViewer/1.0",
      },
    });

    if (catalogRes.status === 404) {
      return res.status(404).json({
        error: `Product not found. ASIN "${cleanAsin}" does not exist in the ${marketplace} marketplace.`,
      });
    }

    if (handleSpApiError(catalogRes, res)) return;

    if (!catalogRes.ok) {
      const text = await catalogRes.text();
      return res.status(catalogRes.status).json({
        error: `Amazon API error (${catalogRes.status}): ${text}`,
      });
    }

    const data = await catalogRes.json();
    return res.status(200).json(data);
  } catch (err) {
    console.error("Catalog API error:", err);
    return res.status(500).json({
      error: err.message || "Internal server error while fetching catalog data.",
    });
  }
}
