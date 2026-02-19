/**
 * OpenAI client for listing content generation
 */

export async function generateOptimizedContent(options) {
  const { currentTitle, currentBullets, currentDescription, keywords, productType } = options;

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    const allKeys = Object.keys(process.env).filter((k) => k.startsWith("OPENAI") || k.startsWith("SELLER") || k.startsWith("AMAZON"));
    console.error("[openai-client] OPENAI_API_KEY missing. Env keys found:", allKeys.join(", ") || "none");
    throw new Error("OPENAI_API_KEY is not configured. Please restart the dev server after editing .env.local (stop with Ctrl+C, then run npm run dev again).");
  }

  const bulletsStr = Array.isArray(currentBullets)
    ? currentBullets.map((b, i) => `  ${i + 1}. ${b}`).join("\n")
    : currentBullets || "none";
  const keywordsStr = Array.isArray(keywords) ? keywords.join(", ") : keywords || "";

  const systemPrompt = `You are an Amazon listing optimization expert. Your task is to rewrite product copy to improve discoverability while maintaining readability and compliance with Amazon's guidelines.

Rules:
- No all-caps in titles or bullets
- No symbols or emojis in title
- Proper grammar and benefit-driven copy
- Keywords must appear naturally, never keyword-stuffed`;

  const userPrompt = `Product type: ${productType || "PRODUCT"}

Current title:
${currentTitle || "none"}

Current bullet points:
${bulletsStr}

Current description:
${currentDescription || "none"}

Target keywords to incorporate naturally (prioritize these):
${keywordsStr}

Generate a JSON object with exactly these keys:
{
  "title": "Optimized title 150-200 characters",
  "bullets": ["Bullet 1 (150-250 chars)", "Bullet 2", "Bullet 3", "Bullet 4", "Bullet 5"],
  "description": "Enhanced description 1000-1500 characters"
}

Return only valid JSON, no markdown or extra text.`;

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `OpenAI API error (${res.status})`);
  }

  const data = await res.json();
  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) throw new Error("No response from OpenAI.");

  // Strip markdown code blocks if present
  let jsonStr = content;
  const codeMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (codeMatch) jsonStr = codeMatch[1].trim();

  const parsed = JSON.parse(jsonStr);
  return {
    title: parsed.title || "",
    bullets: Array.isArray(parsed.bullets) ? parsed.bullets : [parsed.title],
    description: parsed.description || "",
  };
}
