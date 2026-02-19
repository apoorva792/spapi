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

  const { productType, marketplace, requirements } = req.body;

  if (!productType || typeof productType !== "string") {
    return res.status(400).json({ error: "Missing or invalid productType." });
  }

  if (!marketplace || !MARKETPLACE_MAP[marketplace]) {
    return res.status(400).json({
      error: `Invalid marketplace. Supported: ${Object.keys(MARKETPLACE_MAP).join(", ")}`,
    });
  }

  const sellerId = process.env.AMAZON_SELLER_ID;

  try {
    const accessToken = await getAccessToken();
    const endpoint = getRegionEndpoint(marketplace);
    const marketplaceId = getMarketplaceId(marketplace);

    const reqType = requirements || "LISTING";

    const params = new URLSearchParams({
      marketplaceIds: marketplaceId,
      requirements: reqType,
      requirementsEnforced: "ENFORCED",
      productTypeVersion: "LATEST",
      locale: "DEFAULT",
    });
    if (sellerId) params.set("sellerId", sellerId);

    const url = `https://${endpoint}/definitions/2020-09-01/productTypes/${encodeURIComponent(productType)}?${params.toString()}`;

    console.log("[ProductTypeDef] Fetching:", url);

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

    console.log("[ProductTypeDef] Got response. Schema keys:", data.schema ? Object.keys(data.schema) : "none");

    // Amazon returns a link to the JSON schema, not the schema itself.
    // We must follow that link to get the actual schema with properties.
    if (data.schema?.link?.resource) {
      const schemaUrl = data.schema.link.resource;
      const schemaVerb = data.schema.link.verb || "GET";
      console.log("[ProductTypeDef] Fetching linked schema:", schemaVerb, schemaUrl.substring(0, 100) + "...");

      try {
        const schemaRes = await fetch(schemaUrl, { method: schemaVerb });

        console.log("[ProductTypeDef] Schema fetch status:", schemaRes.status);

        if (schemaRes.ok) {
          const schemaJson = await schemaRes.json();
          console.log("[ProductTypeDef] Schema fetched. Top keys:", Object.keys(schemaJson).slice(0, 10));
          console.log("[ProductTypeDef] Schema has properties:", !!schemaJson.properties, "count:", schemaJson.properties ? Object.keys(schemaJson.properties).length : 0);
          console.log("[ProductTypeDef] Schema required:", schemaJson.required?.length || 0, "fields:", schemaJson.required?.slice(0, 10));
          console.log("[ProductTypeDef] Schema allOf:", schemaJson.allOf?.length || 0, "entries");
          if (schemaJson.allOf?.length > 0) {
            const sample = schemaJson.allOf.slice(0, 3).map((item) => Object.keys(item));
            console.log("[ProductTypeDef] allOf sample keys:", JSON.stringify(sample));
          }
          console.log("[ProductTypeDef] Schema $defs:", schemaJson.$defs ? Object.keys(schemaJson.$defs).length : 0, "definitions");

          // Replace the link object with the actual schema
          data.schema = schemaJson;
        } else {
          const errText = await schemaRes.text();
          console.error("[ProductTypeDef] Schema fetch failed:", schemaRes.status, errText.substring(0, 200));
          data.schemaFetchError = `Failed to fetch schema (${schemaRes.status})`;
        }
      } catch (schemaErr) {
        console.error("[ProductTypeDef] Schema fetch exception:", schemaErr.message);
        data.schemaFetchError = `Schema fetch error: ${schemaErr.message}`;
      }
    } else {
      console.log("[ProductTypeDef] No schema link found in response");
    }

    return res.status(200).json(data);
  } catch (err) {
    console.error("[ProductTypeDef] Error:", err);
    return res.status(500).json({
      error: err.message || "Internal server error.",
    });
  }
}
