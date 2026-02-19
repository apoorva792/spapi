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

  const { marketplace, feedDocumentId } = req.body;

  if (!marketplace || !MARKETPLACE_MAP[marketplace]) {
    return res.status(400).json({
      error: `Invalid marketplace. Supported: ${Object.keys(MARKETPLACE_MAP).join(", ")}`,
    });
  }

  if (!feedDocumentId || typeof feedDocumentId !== "string") {
    return res.status(400).json({ error: "Missing or invalid feedDocumentId." });
  }

  try {
    const accessToken = await getAccessToken();
    const endpoint = getRegionEndpoint(marketplace);
    const marketplaceId = getMarketplaceId(marketplace);

    const url = `https://${endpoint}/feeds/2021-06-30/feeds`;

    const apiRes = await fetch(url, {
      method: "POST",
      headers: {
        "x-amz-access-token": accessToken,
        "Content-Type": "application/json",
        Accept: "application/json",
        "User-Agent": "CatalogViewer/1.0",
      },
      body: JSON.stringify({
        feedType: "JSON_LISTINGS_FEED",
        marketplaceIds: [marketplaceId],
        inputFeedDocumentId: feedDocumentId,
        feedOptions: {},
      }),
    });

    if (handleSpApiError(apiRes, res)) return;

    if (!apiRes.ok) {
      const text = await apiRes.text();
      return res.status(apiRes.status).json({ error: `Amazon API error (${apiRes.status}): ${text}` });
    }

    const data = await apiRes.json();
    return res.status(200).json(data);
  } catch (err) {
    console.error("Feed submit error:", err);
    return res.status(500).json({ error: err.message || "Internal server error." });
  }
}
