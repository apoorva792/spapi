// Token cache (in-memory, per server process)
let cachedToken = null;
let tokenExpiresAt = 0;

// Marketplace ID mapping
export const MARKETPLACE_MAP = {
  US: "ATVPDKIKX0DER",
  CA: "A2EUQ1WTGCTBG2",
  MX: "A1AM78C64UM0Y8",
  UK: "A1F83G8C2ARO7P",
  DE: "A1PA6795UKMFR9",
  FR: "A13V1IB3VIYBER",
  IT: "APJ6JRA9NG5V4",
  ES: "A1RKKUPIHCS9HS",
  IN: "A21TJRUUN4KGV",
  JP: "A1VC38T7YXB528",
  AU: "A39IBJ37TRP1C6",
};

// Region endpoint mapping
export const REGION_ENDPOINTS = {
  na: "sellingpartnerapi-na.amazon.com",
  eu: "sellingpartnerapi-eu.amazon.com",
  fe: "sellingpartnerapi-fe.amazon.com",
};

// Which marketplaces belong to which region
export const MARKETPLACE_REGION = {
  US: "na",
  CA: "na",
  MX: "na",
  UK: "eu",
  DE: "eu",
  FR: "eu",
  IT: "eu",
  ES: "eu",
  IN: "eu",
  JP: "fe",
  AU: "fe",
};

export function getRegionEndpoint(marketplace) {
  const region = MARKETPLACE_REGION[marketplace];
  if (!region) throw new Error(`Unknown marketplace: ${marketplace}`);
  return REGION_ENDPOINTS[region];
}

export function getMarketplaceId(marketplace) {
  const id = MARKETPLACE_MAP[marketplace];
  if (!id) throw new Error(`Unknown marketplace: ${marketplace}`);
  return id;
}

export function invalidateToken() {
  cachedToken = null;
  tokenExpiresAt = 0;
}

export async function getAccessToken() {
  const now = Date.now();

  if (cachedToken && now < tokenExpiresAt - 60_000) {
    return cachedToken;
  }

  const { AMAZON_CLIENT_ID, AMAZON_CLIENT_SECRET, AMAZON_REFRESH_TOKEN } = process.env;

  if (!AMAZON_CLIENT_ID || !AMAZON_CLIENT_SECRET || !AMAZON_REFRESH_TOKEN) {
    throw new Error("Missing Amazon SP-API credentials in environment variables.");
  }

  const body = new URLSearchParams({
    grant_type: "refresh_token",
    client_id: AMAZON_CLIENT_ID,
    client_secret: AMAZON_CLIENT_SECRET,
    refresh_token: AMAZON_REFRESH_TOKEN,
  });

  const response = await fetch("https://api.amazon.com/auth/o2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Token refresh failed (${response.status}): ${text}`);
  }

  const data = await response.json();
  cachedToken = data.access_token;
  tokenExpiresAt = now + 59 * 60 * 1000;

  return cachedToken;
}

export function handleSpApiError(apiRes, res) {
  if (apiRes.status === 403) {
    invalidateToken();
    res.status(403).json({ error: "Access denied. Check your SP-API credentials and permissions." });
    return true;
  }
  if (apiRes.status === 429) {
    const retryAfter = apiRes.headers.get("Retry-After") || "a few";
    res.status(429).json({ error: `Rate limited by Amazon. Please retry after ${retryAfter} seconds.` });
    return true;
  }
  if (apiRes.status === 401) {
    invalidateToken();
    res.status(401).json({ error: "Unauthorized. Token may have expired. Please try again." });
    return true;
  }
  return false;
}
