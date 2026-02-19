import {
  MARKETPLACE_MAP,
  getAccessToken,
  getRegionEndpoint,
  getMarketplaceId,
  handleSpApiError,
} from "../../../lib/sp-api";

const LANGUAGE_TAG_MAP = {
  US: "en_US", CA: "en_CA", MX: "es_MX", UK: "en_GB", DE: "de_DE",
  FR: "fr_FR", IT: "it_IT", ES: "es_ES", IN: "en_IN", JP: "ja_JP", AU: "en_AU",
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  const { sku, marketplace, productType, patches } = req.body;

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

  if (!patches || !Array.isArray(patches) || patches.length === 0) {
    return res.status(400).json({ error: "Missing or invalid patches array." });
  }

  const sellerId = process.env.AMAZON_SELLER_ID;
  if (!sellerId) {
    return res.status(500).json({ error: "AMAZON_SELLER_ID is not configured." });
  }

  try {
    const accessToken = await getAccessToken();
    const endpoint = getRegionEndpoint(marketplace);
    const marketplaceId = getMarketplaceId(marketplace);

    const langTag = LANGUAGE_TAG_MAP[marketplace] || "en_US";
    const mktId = getMarketplaceId(marketplace);
    const formattedPatches = patches.map((p) => {
      const attrPath = p.path?.startsWith("/attributes/") ? p.path : `/attributes/${p.path || ""}`;
      const isPreformatted = Array.isArray(p.value) && p.value.length > 0 && typeof p.value[0] === "object" && "value" in p.value[0];
      let value;
      if (isPreformatted) {
        value = p.value.map((v) => ({ ...v, language_tag: v.language_tag || langTag }));
      } else {
        const valObj = { value: p.value };
        if (p.lang !== false) valObj.language_tag = langTag;
        if (p.mktId) valObj.marketplace_id = mktId;
        value = [valObj];
      }
      return { op: p.op || "replace", path: attrPath, value };
    }).filter((p) => p.path);

    const params = new URLSearchParams({ marketplaceIds: marketplaceId });
    const url = `https://${endpoint}/listings/2021-08-01/items/${encodeURIComponent(sellerId)}/${encodeURIComponent(sku.trim())}?${params.toString()}`;

    const body = { productType, patches: formattedPatches };

    const apiRes = await fetch(url, {
      method: "PATCH",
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
    console.error("Update listing error:", err);
    return res.status(500).json({ error: err.message || "Internal server error." });
  }
}
