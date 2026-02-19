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

    const listParams = new URLSearchParams({
      marketplaceIds: marketplaceId,
      includedData: "issues,attributes,summaries,offers,fulfillmentAvailability",
    });
    const listUrl = `https://${endpoint}/listings/2021-08-01/items/${encodeURIComponent(sellerId)}/${encodeURIComponent(sku.trim())}?${listParams.toString()}`;

    const listRes = await fetch(listUrl, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "x-amz-access-token": accessToken,
        "User-Agent": "CatalogViewer/1.0",
      },
    });

    if (handleSpApiError(listRes, res)) return;
    if (listRes.status === 404) {
      return res.status(404).json({ error: `Listing not found for SKU "${sku.trim()}".` });
    }
    if (!listRes.ok) {
      const text = await listRes.text();
      return res.status(listRes.status).json({ error: `Amazon API error: ${text}` });
    }

    const listingData = await listRes.json();

    let asin = listingData?.summaries?.[0]?.asin;
    if (!asin && listingData?.identifiers?.length) {
      const id = listingData.identifiers.find((i) => i.identifierType === "ASIN");
      if (id) asin = id.identifier;
    }
    if (!asin && listingData?.attributes?.merchant_suggested_asin?.[0]?.value) {
      asin = listingData.attributes.merchant_suggested_asin[0].value;
    }

    if (!asin || !/^[A-Z0-9]{10}$/.test(String(asin).toUpperCase())) {
      return res.status(400).json({
        error: "Could not resolve ASIN from listing. Ensure the SKU has a valid ASIN.",
      });
    }

    asin = String(asin).toUpperCase();

    const title = extractAttr(listingData, "item_name") || listingData?.summaries?.[0]?.itemName || "";
    const bullet_point = listingData?.attributes?.bullet_point || [];
    const bullets = bullet_point.map((b) => (typeof b === "object" && b.value != null ? String(b.value) : String(b)));
    const description = extractAttr(listingData, "product_description") || "";
    const productType = listingData?.summaries?.[0]?.productType || "PRODUCT";
    const images = extractAllImages(listingData);

    const brand = extractAttr(listingData, "brand") || "";
    const color = extractAttr(listingData, "color") || "";
    const material = extractAttr(listingData, "material") || "";
    const dims = listingData?.attributes?.item_depth_width_height?.[0];
    let dimensions = "";
    if (dims) {
      const d = dims.depth?.value, w = dims.width?.value, h = dims.height?.value;
      const u = dims.depth?.unit || "cm";
      if (d && w && h) dimensions = `${h}×${w}×${d} ${u}`;
    }
    const offer = listingData?.attributes?.purchasable_offer?.[0];
    let price = null;
    if (offer) {
      const amt = offer.our_price?.[0]?.schedule?.[0]?.value_with_tax;
      const mrp = offer.maximum_retail_price?.[0]?.schedule?.[0]?.value_with_tax;
      const currency = offer.currency || "USD";
      const symbols = { INR: "₹", USD: "$", GBP: "£", EUR: "€", CAD: "CA$", JPY: "¥", AUD: "A$", MXN: "MX$" };
      if (amt) price = { amount: amt, mrp: mrp || null, currency: symbols[currency] || currency };
    }

    const combined = {
      sku: sku.trim(),
      asin,
      title,
      bullets,
      description,
      productType,
      images,
      brand,
      color,
      material,
      dimensions,
      price,
      summaries: listingData.summaries || [],
      attributes: listingData.attributes || {},
    };

    return res.status(200).json(combined);
  } catch (err) {
    console.error("[fetch-listing] Error:", err);
    return res.status(500).json({ error: err.message || "Internal server error." });
  }
}

function extractAttr(data, key) {
  const arr = data?.attributes?.[key];
  if (!arr || !Array.isArray(arr) || arr.length === 0) return "";
  const first = arr[0];
  if (typeof first === "object" && "value" in first) return String(first.value || "");
  return String(first);
}

function extractAllImages(data) {
  const seen = new Set();
  const out = [];
  const add = (url) => {
    if (!url || typeof url !== "string" || !url.startsWith("http")) return;
    const u = url.split("?")[0];
    if (seen.has(u)) return;
    seen.add(u);
    out.push({ link: url });
  };

  const summaries = data?.summaries?.[0];
  // Listings API: summaries[0].mainImage.link (not images.main)
  if (summaries?.mainImage?.link) add(summaries.mainImage.link);
  if (summaries?.images?.main?.link) add(summaries.images.main.link);
  const other = summaries?.images?.other;
  if (Array.isArray(other)) other.forEach((o) => add(o?.link || o?.url));

  const attrs = data?.attributes || {};
  // Listings API: main_product_image_locator[0].media_location
  const mainLoc = attrs.main_product_image_locator;
  if (Array.isArray(mainLoc)) mainLoc.forEach((m) => add(m?.media_location || m?.link || m?.value));
  // Legacy: main_image, main_image_link
  const mainImg = attrs.main_image || attrs.main_image_link;
  if (Array.isArray(mainImg)) mainImg.forEach((m) => add(m?.link || m?.value || m?.url));
  else if (mainImg?.link) add(mainImg.link);
  else if (typeof mainImg === "string") add(mainImg);

  // Listings API: other_product_image_locator_1..N with media_location
  for (let i = 1; i <= 9; i++) {
    const locKey = `other_product_image_locator_${i}`;
    const locArr = attrs[locKey];
    if (Array.isArray(locArr)) locArr.forEach((a) => add(a?.media_location || a?.link || a?.value));
    const imgKey = `other_image_${i}`;
    const imgArr = attrs[imgKey];
    if (Array.isArray(imgArr)) imgArr.forEach((a) => add(a?.link || a?.value || a?.url));
    else if (imgArr?.link) add(imgArr.link);
    else if (typeof imgArr === "string") add(imgArr);
  }

  return out;
}
