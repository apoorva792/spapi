/**
 * Gemini API client for listing content regeneration.
 * Uses REST API: POST https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent
 *
 * Takes current listing + existing keywords (keep them) + missing keywords (add them).
 * Returns { title, bullets[], description }.
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const GEMINI_MODEL = "gemini-2.0-flash";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

let envLocalCache = { mtimeMs: 0, values: {} };
let lastEnvLocalPath = "";

function normalizeEnvKey(key) {
  return String(key || "")
    .replace(/[\u200B-\u200D\uFEFF]/g, "") // zero-width + BOM
    .trim()
    .toUpperCase();
}

function parseDotEnv(text) {
  const out = {};
  const lines = String(text || "").split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const cleaned = line.startsWith("export ") ? line.slice("export ".length).trim() : line;
    const eq = cleaned.indexOf("=");
    if (eq <= 0) continue;
    const key = cleaned.slice(0, eq).trim();
    let val = cleaned.slice(eq + 1).trim();

    // Strip surrounding quotes (basic)
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }

    out[key] = val;
  }
  return out;
}

function decodeEnvFile(buf) {
  if (!buf || buf.length === 0) return "";

  // UTF-16LE BOM
  if (buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xfe) {
    return buf.toString("utf16le");
  }

  // Heuristic: lots of NUL bytes => likely UTF-16LE
  const sampleLen = Math.min(buf.length, 200);
  let nulCount = 0;
  for (let i = 0; i < sampleLen; i++) if (buf[i] === 0x00) nulCount++;
  if (nulCount > sampleLen * 0.1) {
    return buf.toString("utf16le");
  }

  return buf.toString("utf8");
}

function findUpEnvLocal(startDir, maxDepth = 8) {
  let dir = startDir;
  for (let i = 0; i <= maxDepth; i++) {
    const candidate = path.join(dir, ".env.local");
    try {
      if (fs.existsSync(candidate)) return candidate;
    } catch {
      // ignore
    }
    const parent = path.dirname(dir);
    if (!parent || parent === dir) break;
    dir = parent;
  }
  return "";
}

function resolveEnvLocalPath() {
  const candidates = [];
  try {
    candidates.push(process.cwd());
  } catch {
    // ignore
  }

  try {
    const moduleDir = path.dirname(fileURLToPath(import.meta.url));
    candidates.push(moduleDir, path.resolve(moduleDir, ".."), path.resolve(moduleDir, "..", ".."));
  } catch {
    // ignore
  }

  for (const c of candidates) {
    const found = findUpEnvLocal(c);
    if (found) return found;
  }

  return "";
}

function readEnvLocalValues() {
  try {
    const envPath = resolveEnvLocalPath();
    if (!envPath) return {};

    const stat = fs.statSync(envPath);
    lastEnvLocalPath = envPath;
    if (envLocalCache.mtimeMs === stat.mtimeMs && envLocalCache.values) return envLocalCache.values;
    const buf = fs.readFileSync(envPath);
    const text = decodeEnvFile(buf);
    const values = parseDotEnv(text);
    envLocalCache = { mtimeMs: stat.mtimeMs, values };
    return values;
  } catch {
    return {};
  }
}

function getGeminiApiKey() {
  // Common expected names
  const direct =
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.GENERATIVE_LANGUAGE_API_KEY;
  if (direct) return direct;

  // If Next didn't load .env.local for some reason, read it directly (server-only).
  const envLocal = readEnvLocalValues();
  const fromFile = envLocal.GEMINI_API_KEY || envLocal.GOOGLE_API_KEY || envLocal.GENERATIVE_LANGUAGE_API_KEY;
  if (fromFile) return fromFile;

  // Fallback: detect hidden chars / whitespace in key name
  const target = "GEMINI_API_KEY";
  for (const [k, v] of Object.entries(process.env || {})) {
    if (!v) continue;
    if (normalizeEnvKey(k) === target) {
      console.warn(`[gemini-client] Using env var "${k}" (normalized to ${target}). Please fix the key name in .env.local.`);
      return v;
    }
  }

  return "";
}

export async function generateOptimizedListing({
  currentTitle,
  currentBullets,
  currentDescription,
  existingKeywords,
  missingKeywords,
  productType,
}) {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    const hintKeys = Object.keys(process.env || {})
      .filter((k) => /gemini|google|generative/i.test(k))
      .slice(0, 20);
    const fileHintKeys = Object.keys(readEnvLocalValues())
      .filter((k) => /gemini|google|generative/i.test(k))
      .slice(0, 20);
    const hintParts = [];
    if (hintKeys.length) hintParts.push(`process.env keys: ${hintKeys.join(", ")}`);
    if (fileHintKeys.length) hintParts.push(`.env.local keys: ${fileHintKeys.join(", ")}`);
    if (lastEnvLocalPath) hintParts.push(`.env.local path: ${lastEnvLocalPath}`);
    const hint = hintParts.length ? ` Similar env keys found (${hintParts.join(" | ")}).` : "";
    throw new Error(
      "GEMINI_API_KEY is not configured in environment. Add it to .env.local and restart the dev server." + hint
    );
  }

  const bulletsStr = Array.isArray(currentBullets)
    ? currentBullets.map((b, i) => `  ${i + 1}. ${b}`).join("\n")
    : currentBullets || "none";

  const existingStr = Array.isArray(existingKeywords) && existingKeywords.length > 0
    ? existingKeywords.map((k) => typeof k === "object" ? k.keyword || k : k).join(", ")
    : "none identified";

  const missingStr = Array.isArray(missingKeywords) && missingKeywords.length > 0
    ? missingKeywords.map((k) => {
      if (typeof k === "object" && k) {
        const kw = k.keyword || k.term || "";
        const vol = k.search_volume ?? k.volume ?? "";
        return vol !== "" ? `${kw} (vol ${vol})` : String(kw);
      }
      return String(k);
    }).join(", ")
    : "none";

  const prompt = `You are an Amazon listing optimization expert. Your job is to rewrite a product listing to incorporate missing high-value keywords while keeping all existing keywords intact.

CRITICAL RULES:
- You MUST keep every existing keyword that is already in the listing. Do NOT remove or replace them.
- Naturally weave in the missing keywords. Prioritize higher-volume ones.
- DO NOT repeat the same keyword/phrase again and again. This is NOT keyword stuffing.
- Each missing keyword should appear AT MOST ONCE across the entire output (title + bullets + description combined).
- Do NOT add a missing keyword if it's essentially the same as an existing keyword (very close wording) — skip it rather than forcing repetition.
- Try to spread missing keywords across bullets/description instead of cramming them into the title.
- NEVER introduce competitor brand names or any brand names that are not already present in the CURRENT TITLE/BULLETS/DESCRIPTION.
- If a missing keyword contains a competitor brand name (for example "nike backpack", "hp backpack laptop bag"), either drop the brand part and keep only the generic wording OR skip that keyword entirely. Do NOT claim the product is from another brand.
- Do NOT invent new brand names. If the current content does not mention a specific brand, keep the copy brand-agnostic.
- VERY IMPORTANT: Apart from the existing keywords already in the listing, you may ONLY add new keywords that come from the MISSING KEYWORDS list above. Do NOT introduce any additional new search terms, phrases, or synonyms that are not explicitly listed there.
- No all-caps words in title or bullets (except brand names / acronyms like USB, LED)
- No symbols or emojis in the title
- Proper grammar, benefit-driven copy
- Keywords must appear naturally, never keyword-stuffed
- Title: 150-200 characters
- Bullet points: 5-6 bullets, each 150-250 characters
- Description: 1000-1500 characters

Product type: ${productType || "PRODUCT"}

CURRENT TITLE:
${currentTitle || "none"}

CURRENT BULLET POINTS:
${bulletsStr}

CURRENT DESCRIPTION:
${currentDescription || "none"}

EXISTING KEYWORDS (already in listing - KEEP ALL OF THESE):
${existingStr}

MISSING KEYWORDS (NOT in listing - ADD THESE NATURALLY):
${missingStr}

Return ONLY a valid JSON object with exactly these keys. No markdown, no explanation, no extra text:
{
  "title": "optimized title here",
  "bullets": ["bullet 1", "bullet 2", "bullet 3", "bullet 4", "bullet 5"],
  "description": "optimized description here"
}`;

  const combinedNeedles = [
    ...(Array.isArray(missingKeywords) ? missingKeywords : []),
  ].map((k) => (typeof k === "object" && k ? (k.keyword || k.term || "") : String(k))).filter(Boolean);

  async function callGemini(extraInstruction = "") {
    const fullPrompt = extraInstruction ? `${prompt}\n\nFINAL QUALITY CHECK:\n${extraInstruction}` : prompt;
    const res = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: fullPrompt }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 4096,
        },
      }),
    });

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      const errMsg = errBody?.error?.message || `Gemini API error (${res.status})`;
      throw new Error(errMsg);
    }

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!text) throw new Error("No response from Gemini API.");

    let jsonStr = text;
    const codeMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (codeMatch) jsonStr = codeMatch[1].trim();

    try {
      const parsed = JSON.parse(jsonStr);
      return {
        title: parsed.title || "",
        bullets: Array.isArray(parsed.bullets) ? parsed.bullets : [],
        description: parsed.description || "",
      };
    } catch (e) {
      console.error("[gemini-client] Failed to parse JSON:", jsonStr.slice(0, 300));
      throw new Error("Gemini returned invalid JSON. Please try again.");
    }
  }

  function normalizeForCount(s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim();
  }

  function countOccurrences(haystack, needle) {
    const h = normalizeForCount(haystack);
    const n = normalizeForCount(needle);
    if (!h || !n) return 0;
    // simple substring count
    let count = 0;
    let idx = 0;
    while (true) {
      const found = h.indexOf(n, idx);
      if (found === -1) break;
      count++;
      idx = found + n.length;
    }
    return count;
  }

  // First attempt
  let result = await callGemini();

  // Guard: if any missing keyword repeats, retry once with stricter instruction
  const combined = [result.title, ...(result.bullets || []), result.description].join(" ");
  const repeats = [];
  for (const kw of combinedNeedles) {
    const c = countOccurrences(combined, kw);
    if (c > 1) repeats.push(`${kw}(${c})`);
  }

  if (repeats.length) {
    result = await callGemini(
      `You repeated some missing keywords: ${repeats.join(", ")}. Rewrite to remove repetition. ` +
        `Each missing keyword should appear at most once total. If a keyword is too awkward, skip it.`
    );
  }

  return result;
}
