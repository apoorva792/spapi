export default function ContentComparison({ current, optimized, existingKeywords = [], missingKeywords = [] }) {
  const existingSet = new Set((existingKeywords || []).map((k) => String(typeof k === "object" ? k.keyword || k : k).toLowerCase()).filter(Boolean));
  const missingSet = new Set((missingKeywords || []).map((k) => String(typeof k === "object" ? k.keyword || k : k).toLowerCase()).filter(Boolean));

  return (
    <div className="space-y-4">
      {/* Legend */}
      {(existingSet.size > 0 || missingSet.size > 0) && (
        <div className="flex items-center gap-4 text-xs">
          {existingSet.size > 0 && (
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-6 h-0.5 bg-green-500 rounded" />
              <span className="text-green-600">Existing keywords</span>
            </span>
          )}
          {missingSet.size > 0 && (
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-6 h-0.5 bg-orange-500 rounded" />
              <span className="text-orange-600">Newly added keywords</span>
            </span>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-5">
          <h4 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-4">Current Listing</h4>
          <ContentBlock content={current} existingSet={existingSet} missingSet={missingSet} />
        </div>
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-5">
          <h4 className="text-sm font-semibold text-orange-700 uppercase tracking-wider mb-4">Optimized Listing</h4>
          <ContentBlock content={optimized} existingSet={existingSet} missingSet={missingSet} />
        </div>
      </div>
    </div>
  );
}

function ContentBlock({ content, existingSet, missingSet }) {
  const title = content?.title || "";
  const bullets = content?.bullets || [];
  const description = content?.description || "";

  const highlightKeywords = (text) => {
    if (!text || (existingSet.size === 0 && missingSet.size === 0)) return text;
    try {
      const allKw = [...existingSet, ...missingSet];
      const pattern = allKw.filter(Boolean).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
      if (!pattern) return text;

      const re = new RegExp(`(${pattern})`, "gi");
      const parts = text.split(re);

      return parts.map((p, i) => {
        if (!p) return p;
        const lower = p.toLowerCase();
        const isExisting = [...existingSet].some((kw) => lower === kw);
        const isMissing = [...missingSet].some((kw) => lower === kw);

        if (isMissing) {
          return (
            <span key={i} className="underline decoration-orange-500 decoration-2 underline-offset-2 text-orange-700">
              {p}
            </span>
          );
        }
        if (isExisting) {
          return (
            <span key={i} className="underline decoration-green-500 decoration-2 underline-offset-2 text-green-700">
              {p}
            </span>
          );
        }
        return p;
      });
    } catch {
      return text;
    }
  };

  return (
    <div className="space-y-4 text-sm">
      <div>
        <p className="text-xs text-gray-600 mb-1">Title ({title.length} chars)</p>
        <p className="text-gray-900">{highlightKeywords(title) || "—"}</p>
      </div>
      <div>
        <p className="text-xs text-gray-600 mb-2">Bullet Points</p>
        <ul className="list-disc list-inside space-y-1 text-gray-900">
          {bullets.length ? bullets.map((b, i) => (
            <li key={i}>{highlightKeywords(b)}</li>
          )) : <li>—</li>}
        </ul>
      </div>
      <div>
        <p className="text-xs text-gray-600 mb-1">Description ({description.length} chars)</p>
        <p className="text-gray-700 text-xs leading-relaxed">{highlightKeywords(description) || "—"}</p>
      </div>
    </div>
  );
}
