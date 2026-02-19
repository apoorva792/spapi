export default function ListingHealthScore({ score }) {
  if (!score) return null;

  const { overallScore, copy, media, review } = score;
  const pct = Math.min(100, (overallScore / 10) * 100);
  const color = pct >= 70 ? "text-green-600" : pct >= 50 ? "text-orange-600" : "text-red-600";
  const ringColor = pct >= 70 ? "text-green-500" : pct >= 50 ? "text-orange-500" : "text-red-500";

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-6 shadow-sm">
      <div className="flex items-center gap-6">
        <div className="relative w-24 h-24 flex-shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
            <path
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              className="text-gray-200"
            />
            <path
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeDasharray={`${pct}, 100`}
              className={ringColor}
              strokeLinecap="round"
            />
          </svg>
        </div>
        <div>
          <h3 className="text-2xl font-bold text-gray-900">{overallScore.toFixed(1)}</h3>
          <p className={`text-sm font-medium ${color}`}>Listing Quality Score</p>
          <p className="text-xs text-gray-600 mt-1">
            {overallScore >= 7 ? "Strong listing" : overallScore >= 5 ? "Room for improvement" : "Needs optimization"}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <BreakdownSection title="Copy Breakdown" data={copy} />
        <BreakdownSection title="Media Breakdown" data={media} />
        <BreakdownSection title="Review Breakdown" data={review} />
      </div>
    </div>
  );
}

function BreakdownSection({ title, data }) {
  if (!data?.criteria?.length) return null;

  return (
    <div className="space-y-2.5">
      <h4 className="text-xs font-semibold text-gray-700 uppercase tracking-wider">{title}</h4>
      <div className="space-y-2">
        {data.criteria.map((c) => (
          <div key={c.id} className="flex items-start gap-2 text-xs">
            {c.pass ? (
              <span className="text-green-600 flex-shrink-0 mt-0.5">✓</span>
            ) : (
              <span className="text-red-600 flex-shrink-0 mt-0.5">✗</span>
            )}
            <div className="min-w-0">
              <span className={c.pass ? "text-gray-700" : "text-gray-600"}>{c.label}</span>
              {c.detail && (
                <p className={`text-[10px] mt-0.5 ${c.pass ? "text-green-600" : "text-gray-600"}`}>
                  {c.detail}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
      <p className="text-xs text-gray-600 mt-1 pt-1 border-t border-gray-200">
        {data.points} / {data.maxPoints} points
      </p>
    </div>
  );
}
