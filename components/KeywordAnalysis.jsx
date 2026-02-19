export default function KeywordAnalysis({
  analysis,
  keywords,
  listingContent,
  approvedKeywords,
  onToggleApproved,
}) {
  const list = analysis || { selected: [], existing: [], missing: [], selectedMeta: [] };
  const rawKeywords = keywords || [];

  const selectedMeta = Array.isArray(list.selectedMeta) && list.selectedMeta.length
    ? list.selectedMeta
    : (list.selected || []).map((kw) => ({ keyword: kw }));

  const approvedList = Array.isArray(approvedKeywords) && approvedKeywords.length
    ? approvedKeywords
    : selectedMeta;

  const approvedSet = new Set(
    approvedList
      .map((k) => String(k.keyword || k.term || k).toLowerCase())
      .filter(Boolean)
  );

  const inListingSet = new Set(
    (list.existing || []).map((k) => String(k.keyword || k.term || k).toLowerCase())
  );

  if (inListingSet.size === 0 && listingContent && rawKeywords.length > 0) {
    const text = [
      listingContent.title || "",
      ...(listingContent.bullets || []),
      listingContent.description || "",
    ]
      .join(" ")
      .toLowerCase();
    for (const kw of rawKeywords) {
      const term = String(kw.keyword || kw.term || kw).toLowerCase();
      if (term && text.includes(term)) inListingSet.add(term);
    }
  }

  const isInListing = (kw) => inListingSet.has(String(kw.keyword || kw.term || kw).toLowerCase());

  return (
    <div className="space-y-6">
      {selectedMeta.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-orange-600 mb-2">Selected Keywords for Optimization</h4>
          <div className="flex flex-wrap gap-2">
            {selectedMeta.map((item, i) => {
              const label = item.keyword || item.term || item;
              const keyStr = String(label).toLowerCase();
              const active = approvedSet.has(keyStr);
              const clickable = typeof onToggleApproved === "function";
              return (
                <button
                  type="button"
                  key={i}
                  onClick={clickable ? () => onToggleApproved(item) : undefined}
                  className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm border transition ${
                    active
                      ? "bg-orange-100 border-orange-500 text-orange-700"
                      : "bg-white border-gray-300 text-gray-600 hover:border-orange-400 hover:text-orange-600"
                  } ${clickable ? "cursor-pointer" : "cursor-default"}`}
                >
                  {label}
                  {clickable && (
                    <span className="ml-1.5 text-[10px] opacity-70">
                      {active ? "✓" : "✕"}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          {typeof onToggleApproved === "function" && (
            <p className="mt-2 text-[11px] text-gray-600">
              Click to include or exclude keywords before AI optimization. Only highlighted keywords are sent to Gemini.
            </p>
          )}
        </div>
      )}

      {rawKeywords.length > 0 && (
        <div>
          <div className="flex items-center gap-4 mb-3">
            <h4 className="text-sm font-semibold text-gray-700">Keyword Stats</h4>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="inline-block w-2 h-2 rounded-full bg-green-500" />
                In listing
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block w-2 h-2 rounded-full bg-orange-500" />
                Not in listing
              </span>
            </div>
          </div>
          <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left">
                  <th className="px-4 py-3 text-gray-700 font-medium">Status</th>
                  <th className="px-4 py-3 text-gray-700 font-medium">Keyword</th>
                  <th className="px-4 py-3 text-gray-700 font-medium">Search Vol</th>
                  <th className="px-4 py-3 text-gray-700 font-medium">Relative Score</th>
                  <th className="px-4 py-3 text-gray-700 font-medium">Competition</th>
                  <th className="px-4 py-3 text-gray-700 font-medium">CPC</th>
                  <th className="px-4 py-3 text-gray-700 font-medium">CTR</th>
                </tr>
              </thead>
              <tbody>
                {rawKeywords.slice(0, 50).map((kw, i) => {
                  const inList = isInListing(kw);
                  return (
                    <tr
                      key={i}
                      className={`border-t border-gray-200 hover:bg-gray-50 ${inList ? "bg-green-50" : "bg-orange-50"}`}
                    >
                      <td className="px-4 py-2.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${
                            inList
                              ? "bg-green-100 text-green-700 border border-green-300"
                              : "bg-orange-100 text-orange-700 border border-orange-300"
                          }`}
                        >
                          {inList ? "✓ In listing" : "○ Missing"}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-gray-900 font-medium">{kw.keyword || kw.term || kw}</td>
                      <td className="px-4 py-2.5 text-gray-700">{kw.search_volume ?? "-"}</td>
                      <td className="px-4 py-2.5 text-gray-700">{kw.relative_score ?? "-"}</td>
                      <td className="px-4 py-2.5 text-gray-700">{kw.competition_index ?? "-"}</td>
                      <td className="px-4 py-2.5 text-gray-700">{kw.CPC ?? kw.cpc ?? "-"}</td>
                      <td className="px-4 py-2.5 text-gray-700">{kw.CTR ?? kw.ctr ?? "-"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
