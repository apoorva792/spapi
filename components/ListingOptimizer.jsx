import { useState, useCallback } from "react";
import OptimizationSteps from "./OptimizationSteps";
import ListingHealthScore from "./ListingHealthScore";
import KeywordAnalysis from "./KeywordAnalysis";
import ContentComparison from "./ContentComparison";
import ListingPreview from "./ListingPreview";

const MARKETPLACES = [
  { code: "US", label: "United States", flag: "🇺🇸" },
  { code: "CA", label: "Canada", flag: "🇨🇦" },
  { code: "MX", label: "Mexico", flag: "🇲🇽" },
  { code: "UK", label: "United Kingdom", flag: "🇬🇧" },
  { code: "DE", label: "Germany", flag: "🇩🇪" },
  { code: "FR", label: "France", flag: "🇫🇷" },
  { code: "IT", label: "Italy", flag: "🇮🇹" },
  { code: "ES", label: "Spain", flag: "🇪🇸" },
  { code: "IN", label: "India", flag: "🇮🇳" },
  { code: "JP", label: "Japan", flag: "🇯🇵" },
  { code: "AU", label: "Australia", flag: "🇦🇺" },
];

const LANGUAGE_TAG_MAP = {
  US: "en_US", CA: "en_CA", MX: "es_MX", UK: "en_GB", DE: "de_DE",
  FR: "fr_FR", IT: "it_IT", ES: "es_ES", IN: "en_IN", JP: "ja_JP", AU: "en_AU",
};

function Spinner({ className = "h-5 w-5" }) {
  return (
    <svg className={`animate-spin text-orange-500 ${className}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

function ErrorBanner({ message, onDismiss }) {
  return (
    <div className="bg-red-50 border border-red-200 rounded-2xl p-5 flex items-start gap-3">
      <svg className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
      </svg>
      <div className="flex-1">
        <p className="text-red-700 font-medium">Error</p>
        <p className="text-red-600 text-sm mt-1 break-words">{message}</p>
      </div>
      {onDismiss && (
        <button onClick={onDismiss} className="text-red-600 hover:text-red-700 text-lg leading-none">×</button>
      )}
    </div>
  );
}

function WarnBanner({ message }) {
  return (
    <div className="bg-orange-50 border border-orange-200 rounded-xl px-4 py-3 flex items-start gap-2.5">
      <svg className="w-4 h-4 text-orange-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <p className="text-orange-700 text-xs">{message}</p>
    </div>
  );
}

function StepIndicator({ label, status }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      {status === "loading" && <Spinner className="h-3.5 w-3.5 text-orange-500" />}
      {status === "done" && <span className="text-green-600">✓</span>}
      {status === "pending" && <span className="text-gray-400">○</span>}
      {status === "warn" && <span className="text-orange-500">⚠</span>}
      {status === "error" && <span className="text-red-600">✗</span>}
      <span className={status === "loading" ? "text-orange-600" : status === "done" ? "text-gray-700" : "text-gray-600"}>
        {label}
      </span>
    </div>
  );
}

export default function ListingOptimizer() {
  const [sku, setSku] = useState("");
  const [marketplace, setMarketplace] = useState("US");

  // Fetch state (product + score + keywords + analysis)
  const [fetchLoading, setFetchLoading] = useState(false);
  const [fetchError, setFetchError] = useState(null);
  const [fetchStep, setFetchStep] = useState(null);
  const [listingData, setListingData] = useState(null);
  const [lqsScore, setLqsScore] = useState(null);
  const [keywords, setKeywords] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [kwWarning, setKwWarning] = useState(null);
  const [approvedKeywords, setApprovedKeywords] = useState(null);

  // Optimize state (AI generation only)
  const [optimizeLoading, setOptimizeLoading] = useState(false);
  const [optimizeError, setOptimizeError] = useState(null);
  const [optimizedContent, setOptimizedContent] = useState(null);

  // Update state
  const [updateLoading, setUpdateLoading] = useState(false);
  const [updateResult, setUpdateResult] = useState(null);

  /* ── STEP 1: Fetch everything ── */
  const fetchListing = useCallback(async () => {
    if (!sku.trim()) return;
    setFetchLoading(true);
    setFetchError(null);
    setFetchStep("product");
    setListingData(null);
    setLqsScore(null);
    setKeywords([]);
    setAnalysis(null);
    setApprovedKeywords(null);
    setOptimizedContent(null);
    setUpdateResult(null);
    setOptimizeError(null);
    setKwWarning(null);

    try {
      // 1a: Fetch product
      setFetchStep("product");
      const res = await fetch("/api/optimize/fetch-listing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sku: sku.trim(), marketplace }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to fetch listing");
      setListingData(data);

      // 1b: Calculate LQS score
      setFetchStep("score");
      try {
        const scoreRes = await fetch("/api/optimize/calculate-score", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ listingData: data }),
        });
        const scoreData = await scoreRes.json();
        if (scoreRes.ok) setLqsScore(scoreData);
      } catch { /* non-critical */ }

      // 1c: Fetch keywords from SellerApp
      setFetchStep("keywords");
      let kwList = [];
      try {
        const kwRes = await fetch("/api/optimize/fetch-keywords", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ asin: data.asin, marketplace }),
        });
        const kwData = await kwRes.json();
        if (kwRes.ok) {
          kwList = kwData.keywords || [];
          if (kwData.geoFallback) setKwWarning(kwData.geoFallback);
        } else {
          setKwWarning(kwData.error || "Keyword fetch failed");
        }
      } catch (e) {
        setKwWarning(e.message || "Keyword fetch failed");
      }
      setKeywords(kwList);

      // 1d: Analyze keywords
      setFetchStep("analyzing");
      let analyzeData = { selected: [], missing: [], existing: [] };
      if (kwList.length > 0) {
        try {
          const analyzeRes = await fetch("/api/optimize/analyze-keywords", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              keywords: kwList,
              listingContent: { title: data.title, bullets: data.bullets, description: data.description },
            }),
          });
          const ad = await analyzeRes.json();
          if (analyzeRes.ok) analyzeData = ad;
        } catch { /* non-critical */ }
      }
      setAnalysis(analyzeData);
      const initialApproved =
        Array.isArray(analyzeData.selectedMeta) && analyzeData.selectedMeta.length
          ? analyzeData.selectedMeta
          : (analyzeData.selected || []).map((kw) => ({ keyword: kw }));
      setApprovedKeywords(initialApproved);

      setFetchStep(null);
    } catch (err) {
      setFetchError(err.message);
      setFetchStep(null);
    } finally {
      setFetchLoading(false);
    }
  }, [sku, marketplace]);

  /* ── STEP 2: AI Optimize (Gemini - keep existing keywords, add missing ones) ── */
  const runOptimization = useCallback(async () => {
    if (!listingData) return;
    setOptimizeLoading(true);
    setOptimizeError(null);
    setOptimizedContent(null);
    setUpdateResult(null);

    try {
      const normalizeKw = (s) =>
        String(s || "")
          .toLowerCase()
          .replace(/[\u200B-\u200D\uFEFF]/g, "")
          .replace(/[^a-z0-9]+/g, " ")
          .replace(/\s+/g, " ")
          .trim();

      const listingText = normalizeKw(
        [listingData.title || "", ...(listingData.bullets || []), listingData.description || ""].join(" ")
      );

      const existingKwRaw = (analysis?.existing || []).map((k) => k.keyword || k);
      const existingSet = new Set(existingKwRaw.map(normalizeKw).filter(Boolean));

      // Prefer user-approved meta objects (includes volume/score), but fall back to analysis
      const selectedMeta = Array.isArray(analysis?.selectedMeta) ? analysis.selectedMeta : [];
      const selectedStrings = Array.isArray(analysis?.selected) ? analysis.selected : [];
      const baseCandidates =
        Array.isArray(approvedKeywords) && approvedKeywords?.length
          ? approvedKeywords
          : selectedMeta.length
          ? selectedMeta
          : selectedStrings.map((kw) => ({ keyword: kw }));

      const dedupedMissing = [];
      const seen = new Set();
      for (const c of baseCandidates) {
        const k = c?.keyword ?? c;
        const n = normalizeKw(k);
        if (!n) continue;
        if (seen.has(n)) continue;
        if (existingSet.has(n)) continue;
        if (listingText.includes(n)) continue;
        seen.add(n);
        dedupedMissing.push(c);
        if (dedupedMissing.length >= 12) break; // keep it tight to avoid stuffing
      }

      const existingKw = [...existingSet]; // send normalized existing kw list
      const missingKw = dedupedMissing;

      const genRes = await fetch("/api/optimize/generate-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentTitle: listingData.title,
          currentBullets: listingData.bullets,
          currentDescription: listingData.description,
          existingKeywords: existingKw,
          missingKeywords: missingKw,
          productType: listingData.productType || "PRODUCT",
        }),
      });
      const genData = await genRes.json();
      if (!genRes.ok) throw new Error(genData.error || "Failed to generate content");
      setOptimizedContent(genData);
    } catch (err) {
      setOptimizeError(err.message);
    } finally {
      setOptimizeLoading(false);
    }
  }, [listingData, analysis]);

  /* ── STEP 3: Update on Amazon ── */
  const handleUpdate = useCallback(async () => {
    if (!sku.trim() || !listingData?.productType || !optimizedContent) return;
    setUpdateLoading(true);
    setOptimizeError(null);
    setUpdateResult(null);
    try {
      const langTag = LANGUAGE_TAG_MAP[marketplace];
      const patches = [];
      if (optimizedContent.title) {
        patches.push({ op: "replace", path: "/attributes/item_name", value: [{ value: optimizedContent.title, language_tag: langTag }] });
      }
      if (optimizedContent.bullets?.length) {
        patches.push({
          op: "replace", path: "/attributes/bullet_point",
          value: optimizedContent.bullets.map((b) => ({ value: b, language_tag: langTag })),
        });
      }
      if (optimizedContent.description) {
        patches.push({ op: "replace", path: "/attributes/product_description", value: [{ value: optimizedContent.description, language_tag: langTag }] });
      }
      if (patches.length === 0) throw new Error("No content to update");

      const res = await fetch("/api/listings/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sku: sku.trim(), marketplace, productType: listingData.productType, patches }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || JSON.stringify(data.details));
      setUpdateResult(data);
    } catch (err) {
      setOptimizeError(err.message);
    } finally {
      setUpdateLoading(false);
    }
  }, [sku, marketplace, listingData, optimizedContent]);

  const isAnyLoading = fetchLoading || optimizeLoading || updateLoading;
  const approvedCount =
    (Array.isArray(approvedKeywords) && approvedKeywords.length) ||
    (Array.isArray(analysis?.selected) && analysis.selected.length) ||
    0;

  const getAllKeywordStrings = () => {
    const selected = analysis?.selected || [];
    const fromRaw = (keywords || []).map((k) => k?.keyword ?? k?.term ?? (typeof k === "string" ? k : null)).filter(Boolean);
    const seen = new Set();
    return [...selected, ...fromRaw].filter((kw) => {
      const s = String(kw).toLowerCase();
      if (seen.has(s)) return false;
      seen.add(s);
      return true;
    });
  };

  const stepStatus = (step) => {
    if (!fetchLoading) return null;
    const order = ["product", "score", "keywords", "analyzing"];
    const current = order.indexOf(fetchStep);
    const target = order.indexOf(step);
    if (target < current) return "done";
    if (target === current) return "loading";
    return "pending";
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Listing Optimizer</h2>
        <p className="text-sm text-gray-600 mt-1">Fetch your listing, review keywords &amp; health score, then optimize with AI.</p>
      </div>

      {/* ── INPUT BAR ── */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-xs font-medium text-gray-600 mb-1.5">SKU</label>
            <input
              type="text"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !isAnyLoading && sku.trim() && fetchListing()}
              placeholder="Enter your product SKU"
              className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
            />
          </div>
          <div className="sm:w-48">
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Marketplace</label>
            <select
              value={marketplace}
              onChange={(e) => setMarketplace(e.target.value)}
              className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
            >
              {MARKETPLACES.map((m) => (
                <option key={m.code} value={m.code}>{m.flag} {m.label}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button
              type="button"
              onClick={fetchListing}
              disabled={isAnyLoading || !sku.trim()}
              className="w-full sm:w-auto px-8 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 disabled:from-orange-300 disabled:to-orange-300 disabled:text-white disabled:opacity-60 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 text-sm"
            >
              {fetchLoading ? <><Spinner className="h-4 w-4" /> Fetching...</> : "Fetch Listing"}
            </button>
          </div>
        </div>

        {/* Fetch progress */}
        {fetchLoading && (
          <div className="mt-4 flex flex-wrap gap-4">
            <StepIndicator label="Fetching product" status={stepStatus("product")} />
            <StepIndicator label="Calculating score" status={stepStatus("score")} />
            <StepIndicator label="Fetching keywords" status={stepStatus("keywords")} />
            <StepIndicator label="Analyzing keywords" status={stepStatus("analyzing")} />
          </div>
        )}
      </div>

      {/* ── FETCH ERROR ── */}
      {fetchError && <div className="mb-6"><ErrorBanner message={fetchError} onDismiss={() => setFetchError(null)} /></div>}

      {/* ── RESULTS ── */}
      {listingData && !fetchLoading && (
        <div className="space-y-6">

          {/* ── 1. PRODUCT PREVIEW ── */}
          <ListingPreview
            listing={listingData}
            keywords={getAllKeywordStrings()}
          />

          {/* ── 2. LISTING HEALTH SCORE ── */}
          {lqsScore && (
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-3">Listing Health Score</h4>
              <ListingHealthScore score={lqsScore} />
            </div>
          )}

          {/* ── 3. KEYWORD ANALYSIS ── */}
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-3">Keyword Research</h4>
            {kwWarning && (
              <div className="mb-3">
                <WarnBanner message={`Keyword research: ${kwWarning}`} />
              </div>
            )}
            {(keywords.length > 0 || analysis?.selected?.length > 0) ? (
              <KeywordAnalysis
                analysis={analysis}
                keywords={keywords}
                listingContent={listingData ? { title: listingData.title, bullets: listingData.bullets, description: listingData.description } : null}
                approvedKeywords={approvedKeywords}
                onToggleApproved={(item) => {
                  const label = item?.keyword || item?.term || item;
                  const norm = String(label || "")
                    .toLowerCase()
                    .replace(/[\u200B-\u200D\uFEFF]/g, "")
                    .replace(/\s+/g, " ")
                    .trim();
                  if (!norm) return;
                  setApprovedKeywords((prev) => {
                    const current = Array.isArray(prev) ? prev : [];
                    const exists = current.some((k) => {
                      const l = k?.keyword || k?.term || k;
                      const n2 = String(l || "")
                        .toLowerCase()
                        .replace(/[\u200B-\u200D\uFEFF]/g, "")
                        .replace(/\s+/g, " ")
                        .trim();
                      return n2 === norm;
                    });
                    if (exists) {
                      return current.filter((k) => {
                        const l = k?.keyword || k?.term || k;
                        const n2 = String(l || "")
                          .toLowerCase()
                          .replace(/[\u200B-\u200D\uFEFF]/g, "")
                          .replace(/\s+/g, " ")
                          .trim();
                        return n2 !== norm;
                      });
                    }
                    return [...current, item];
                  });
                }}
              />
            ) : (
              !kwWarning && <p className="text-xs text-gray-500">No keywords found for this ASIN.</p>
            )}
          </div>

          {/* ── 4. AI OPTIMIZATION (last) ── */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-base font-semibold text-gray-900">AI Content Optimization</h4>
                <p className="text-xs text-gray-600 mt-0.5">
                  Regenerate listing via Gemini AI — keeps existing keywords, adds missing high-value ones
                  {approvedCount > 0 && ` (${approvedCount} keywords to add)`}
                </p>
              </div>
              {!optimizedContent && (
                <button
                  type="button"
                  onClick={runOptimization}
                  disabled={isAnyLoading}
                  className="px-6 py-2.5 bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-400 hover:to-purple-500 disabled:from-orange-300 disabled:to-orange-300 disabled:text-white disabled:opacity-60 text-white font-semibold rounded-xl transition-all flex items-center gap-2 text-sm"
                >
                  {optimizeLoading ? <><Spinner className="h-4 w-4" /> Generating...</> : "Generate Optimized Content"}
                </button>
              )}
            </div>

            {/* Optimize error */}
            {optimizeError && !optimizeLoading && (
              <div className="mb-4"><ErrorBanner message={optimizeError} onDismiss={() => setOptimizeError(null)} /></div>
            )}

            {/* Content Comparison */}
            {optimizedContent && (
              <>
                <div className="mb-4">
                  <ContentComparison
                    current={{ title: listingData.title, bullets: listingData.bullets, description: listingData.description }}
                    optimized={optimizedContent}
                    existingKeywords={analysis?.existing || []}
                    missingKeywords={analysis?.selected || []}
                  />
                </div>

                <div className="flex flex-wrap gap-3 pt-3 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={handleUpdate}
                    disabled={isAnyLoading}
                    className="px-8 py-2.5 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 disabled:from-orange-300 disabled:to-orange-300 disabled:text-white disabled:opacity-60 text-white font-semibold rounded-xl transition-all flex items-center gap-2 text-sm"
                  >
                    {updateLoading ? <><Spinner className="h-4 w-4" /> Updating...</> : "Update Listing on Amazon"}
                  </button>
                  <button
                    type="button"
                    onClick={runOptimization}
                    disabled={isAnyLoading}
                    className="px-6 py-2.5 bg-orange-100 hover:bg-orange-200 disabled:bg-orange-50 disabled:text-orange-300 text-orange-700 rounded-xl transition-all text-sm font-medium"
                  >
                    Re-generate
                  </button>
                </div>
              </>
            )}

            {!optimizedContent && !optimizeLoading && !optimizeError && (
              <p className="text-xs text-gray-500 text-center py-2">Review your listing and keywords above, then click &quot;Generate Optimized Content&quot;</p>
            )}
          </div>

          {/* Update success */}
          {updateResult && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-5">
              <p className="text-green-700 font-medium">Listing updated successfully</p>
              <p className="text-sm text-green-600 mt-1">Status: {updateResult.status || "ACCEPTED"}</p>
            </div>
          )}
        </div>
      )}
    </main>
  );
}
