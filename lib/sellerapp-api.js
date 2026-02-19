/**
 * SellerApp Keyword Research - Reverse ASIN
 * GET https://api.sellerapp.com/sellmetricsv2/keyword_research
 *
 * Required: type (asin|keyword), key (ASIN or keyword), geo (us|uk|ca|in)
 * Optional: pagenumber, results_count (multiples of 50, default 50)
 * Headers: client-id, token
 */
const GEO_MAP = {
  US: "us",
  CA: "ca",
  UK: "uk",
  IN: "in",
  MX: "us",
  DE: "uk",
  FR: "uk",
  IT: "uk",
  ES: "uk",
  JP: "us",
  AU: "uk",
};

export function getGeo(marketplace) {
  const geo = GEO_MAP[marketplace];
  if (!geo) return "us";
  return geo;
}

export function getGeoFallbackInfo(marketplace) {
  const supported = ["US", "CA", "UK", "IN"];
  if (supported.includes(marketplace)) return null;
  const used = GEO_MAP[marketplace] || "us";
  return `Marketplace ${marketplace} not supported by SellerApp. Using ${used.toUpperCase()} keyword data.`;
}

export async function reverseAsinV2(asin, geo, options = {}) {
  const { pagenumber = 1, results_count = 50 } = options;

  const clientId = process.env.SELLERAPP_CLIENT_ID;
  const token = process.env.SELLERAPP_TOKEN;

  if (!clientId || !token) {
    const allKeys = Object.keys(process.env).filter((k) => k.startsWith("SELLER") || k.startsWith("OPENAI") || k.startsWith("AMAZON"));
    console.error("[sellerapp] Missing env. SELLERAPP_CLIENT_ID:", !!clientId, "SELLERAPP_TOKEN:", !!token, "Available keys:", allKeys.join(", "));
    throw new Error("SELLERAPP_CLIENT_ID and SELLERAPP_TOKEN must be set. Please restart the dev server after editing .env.local (stop with Ctrl+C, then npm run dev).");
  }

  const g = String(geo).toLowerCase();
  const params = new URLSearchParams({
    key: asin.trim(),
    type: "asin",
    geo: g,
    pagenumber: String(pagenumber),
    results_count: String(results_count),
  });

  const url = `https://api.sellerapp.com/sellmetricsv2/keyword_research?${params.toString()}`;

  const res = await fetch(url, {
    method: "GET",
    headers: {
      "client-id": clientId,
      token,
    },
  });

  if (res.ok) return await res.json();

  const text = await res.text();
  let errMsg = `SellerApp API error (${res.status})`;
  try {
    const json = JSON.parse(text);
    errMsg = json.message || json.error || errMsg;
  } catch {
    errMsg = text || errMsg;
  }
  throw new Error(errMsg);
}
