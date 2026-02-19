const STEPS = [
  { id: "fetching_product", label: "Fetching product data" },
  { id: "fetching_keywords", label: "Fetching keyword data" },
  { id: "analyzing_keywords", label: "Analyzing keyword relevance" },
  { id: "clustering_keywords", label: "Clustering similar keywords" },
  { id: "selecting_keywords", label: "Selecting optimal keywords" },
  { id: "generating_listing", label: "Generating optimized listing" },
];

export default function OptimizationSteps({ currentState, error }) {
  const currentIdx = STEPS.findIndex((s) => s.id === currentState);
  const activeIdx = currentIdx >= 0 ? currentIdx : 0;

  return (
    <div className="space-y-2">
      {STEPS.map((step, i) => {
        const isDone = i < activeIdx || (currentState && i === activeIdx && !error);
        const isActive = i === activeIdx && currentState;
        const isFailed = i === activeIdx && error;

        return (
          <div
            key={step.id}
            className={`flex items-center gap-3 rounded-xl px-4 py-3 transition-all ${
              isActive ? "bg-orange-50 border border-orange-200" : ""
            } ${isFailed ? "bg-red-50 border border-red-200" : ""} ${
              isDone && !isActive ? "opacity-75" : ""
            }`}
          >
            <div
              className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                isActive
                  ? "bg-orange-500 text-white animate-pulse"
                  : isDone
                    ? "bg-green-600 text-white"
                    : "bg-gray-200 text-gray-500 border border-gray-300"
              } ${isFailed ? "bg-red-600" : ""}`}
            >
              {isDone && !isActive ? (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                i + 1
              )}
            </div>
            <span
              className={`text-sm font-medium ${
                isActive ? "text-orange-600" : isDone ? "text-gray-600" : "text-gray-600"
              } ${isFailed ? "text-red-600" : ""}`}
            >
              {step.label}
            </span>
            {isActive && !error && (
              <svg className="w-4 h-4 text-orange-500 animate-spin ml-auto" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            )}
          </div>
        );
      })}
      {error && (
        <p className="text-sm text-red-600 mt-2 px-4">{error}</p>
      )}
    </div>
  );
}
