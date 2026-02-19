import {
  MARKETPLACE_MAP,
  getAccessToken,
  getRegionEndpoint,
  handleSpApiError,
} from "../../../lib/sp-api";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  const { feedId, marketplace } = req.body;

  if (!feedId || typeof feedId !== "string") {
    return res.status(400).json({ error: "Missing or invalid feedId." });
  }

  if (!marketplace || !MARKETPLACE_MAP[marketplace]) {
    return res.status(400).json({
      error: `Invalid marketplace. Supported: ${Object.keys(MARKETPLACE_MAP).join(", ")}`,
    });
  }

  try {
    const accessToken = await getAccessToken();
    const endpoint = getRegionEndpoint(marketplace);

    const url = `https://${endpoint}/feeds/2021-06-30/feeds/${encodeURIComponent(feedId)}`;

    const apiRes = await fetch(url, {
      method: "GET",
      headers: {
        "x-amz-access-token": accessToken,
        "User-Agent": "CatalogViewer/1.0",
      },
    });

    if (handleSpApiError(apiRes, res)) return;

    if (!apiRes.ok) {
      const text = await apiRes.text();
      return res.status(apiRes.status).json({ error: `Amazon API error (${apiRes.status}): ${text}` });
    }

    const feedData = await apiRes.json();

    // If feed is DONE and has a result document, fetch its URL too
    if (feedData.processingStatus === "DONE" && feedData.resultFeedDocumentId) {
      const docUrl = `https://${endpoint}/feeds/2021-06-30/documents/${encodeURIComponent(feedData.resultFeedDocumentId)}`;
      const docRes = await fetch(docUrl, {
        method: "GET",
        headers: {
          "x-amz-access-token": accessToken,
          "User-Agent": "CatalogViewer/1.0",
        },
      });
      if (docRes.ok) {
        const docData = await docRes.json();
        feedData.resultDocumentUrl = docData.url;
      }
    }

    return res.status(200).json(feedData);
  } catch (err) {
    console.error("Feed status error:", err);
    return res.status(500).json({ error: err.message || "Internal server error." });
  }
}
