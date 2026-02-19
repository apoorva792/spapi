export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  const { uploadUrl, messages, marketplace } = req.body;

  if (!uploadUrl || typeof uploadUrl !== "string") {
    return res.status(400).json({ error: "Missing or invalid uploadUrl." });
  }

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "Missing or invalid messages array." });
  }

  const sellerId = process.env.AMAZON_SELLER_ID;
  if (!sellerId) {
    return res.status(500).json({ error: "AMAZON_SELLER_ID is not configured." });
  }

  try {
    const feedBody = {
      header: {
        sellerId,
        version: "2.0",
        issueLocale: "en_US",
        report: {
          includedData: ["issues"],
          apiVersion: "2021-08-01",
        },
      },
      messages,
    };

    const apiRes = await fetch(uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(feedBody),
    });

    if (!apiRes.ok) {
      const text = await apiRes.text();
      return res.status(apiRes.status).json({
        error: `Feed upload failed (${apiRes.status}): ${text}`,
      });
    }

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error("Feed upload error:", err);
    return res.status(500).json({ error: err.message || "Internal server error." });
  }
}
