/**
 * Keyword analysis: rank, cluster, select optimal keywords
 * Uses SellerApp response: search_volume, relative_score, competition_index, CTR, CVR
 */

export function analyzeKeywords(keywords, listingContent) {
  if (!keywords || !Array.isArray(keywords)) return { existing: [], missing: [], selected: [], selectedMeta: [] };

  const rawText = [
    listingContent?.title || "",
    ...(listingContent?.bullets || []),
    listingContent?.description || "",
  ]
    .join(" ")
    .toLowerCase();
  const listingNorm = normalizeText(rawText);
  const listingTokens = new Set(tokenize(rawText));

  const existing = [];
  const missing = [];

  // De-dupe SellerApp keywords by normalized form; keep best-scoring record
  const bestByNorm = new Map();
  for (const raw of keywords) {
    const termRaw = String(raw?.keyword || raw?.term || "").trim();
    if (!termRaw) continue;
    const term = termRaw.toLowerCase();
    const norm = normalizeText(term);
    if (!norm) continue;

    const entry = {
      keyword: term,
      keyword_norm: norm,
      tokens: tokenize(term),
      search_volume: raw.search_volume ?? 0,
      relative_score: raw.relative_score ?? 0,
      competition_index: raw.competition_index ?? 50,
      cpc: raw.CPC ?? raw.cpc ?? 0,
      ctr: raw.CTR ?? raw.ctr ?? 0,
      cvr: raw.CVR ?? raw.cvr ?? 0,
      rank: raw.rank,
      match_type: raw.match_type,
    };
    entry.score = computeScore(entry);

    const prev = bestByNorm.get(norm);
    if (!prev || entry.score > prev.score) bestByNorm.set(norm, entry);
  }

  for (const entry of bestByNorm.values()) {
    const inListing = isInListing(entry, listingNorm, listingTokens);
    if (inListing) existing.push(stripInternal(entry));
    else missing.push(stripInternal(entry));
  }

  const ranked = rankKeywords(missing);
  const selectedMeta = selectDiverseKeywords(ranked, {
    maxCount: 12,
    minVolume: 0,
  });
  const selected = selectedMeta.map((k) => k.keyword);

  return {
    existing,
    missing: ranked,
    selected,
    selectedMeta,
  };
}

const STOPWORDS = new Set([
  "a", "an", "the", "and", "or", "of", "to", "in", "on", "for", "with", "without",
  "by", "from", "at", "as", "is", "are", "be", "your", "our",
]);

function normalizeText(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function stemToken(t) {
  let s = String(t || "").toLowerCase();
  if (s.length <= 2) return s;
  if (s.endsWith("ies") && s.length > 4) return s.slice(0, -3) + "y";
  if (s.endsWith("es") && s.length > 4) return s.slice(0, -2);
  if (s.endsWith("s") && s.length > 3) return s.slice(0, -1);
  return s;
}

function tokenize(s) {
  const norm = normalizeText(s);
  if (!norm) return [];
  const raw = norm.split(" ");
  const out = [];
  for (const t of raw) {
    if (!t) continue;
    if (STOPWORDS.has(t)) continue;
    out.push(stemToken(t));
  }
  return [...new Set(out)];
}

function isInListing(entry, listingNorm, listingTokens) {
  const norm = entry.keyword_norm || normalizeText(entry.keyword);
  if (!norm) return false;

  // Phrase match if possible
  if (listingNorm.includes(norm)) return true;

  // Otherwise require token coverage (helps catch punctuation/spacing differences)
  const toks = entry.tokens?.length ? entry.tokens : tokenize(entry.keyword);
  if (!toks.length) return false;
  for (const t of toks) {
    if (!listingTokens.has(t)) return false;
  }
  return true;
}

function stripInternal(entry) {
  const { keyword_norm, tokens, score, ...rest } = entry;
  return rest;
}

function rankKeywords(keywords) {
  return [...keywords].sort((a, b) => {
    const scoreA = computeScore(a);
    const scoreB = computeScore(b);
    return scoreB - scoreA;
  });
}

function computeScore(kw) {
  const vol = Number(kw.search_volume) || 0;
  const rel = Number(kw.relative_score) || 0;
  const comp = Number(kw.competition_index) || 50;
  return (rel * vol) / (comp + 1);
}

function overlapRatio(aTokens, bTokens) {
  if (!aTokens.length || !bTokens.length) return 0;
  const a = new Set(aTokens);
  const b = new Set(bTokens);
  let inter = 0;
  for (const t of a) if (b.has(t)) inter++;
  const denom = Math.min(a.size, b.size) || 1;
  return inter / denom;
}

function isTooSimilar(a, b) {
  const aNorm = normalizeText(a.keyword);
  const bNorm = normalizeText(b.keyword);
  if (!aNorm || !bNorm) return false;
  if (aNorm === bNorm) return true;
  if (aNorm.includes(bNorm) || bNorm.includes(aNorm)) return true;
  const aTok = tokenize(a.keyword);
  const bTok = tokenize(b.keyword);
  return overlapRatio(aTok, bTok) >= 0.8;
}

function selectDiverseKeywords(ranked, { maxCount = 12, minVolume = 0 } = {}) {
  const selected = [];
  for (const kw of ranked) {
    if (selected.length >= maxCount) break;
    if ((Number(kw.search_volume) || 0) < minVolume) continue;
    if (selected.some((s) => isTooSimilar(s, kw))) continue;
    selected.push(kw);
  }
  return selected;
}
