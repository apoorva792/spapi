import { useState } from "react";
import NavHeader from "./NavHeader";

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

function Spinner() {
  return (
    <svg
      className="animate-spin h-5 w-5 text-white"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}

function SectionCard({ title, icon, children }) {
  return (
    <div className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6 transition-all hover:border-gray-600/50">
      <h3 className="text-lg font-semibold text-gray-100 mb-4 flex items-center gap-2">
        <span className="text-xl">{icon}</span>
        {title}
      </h3>
      {children}
    </div>
  );
}

function extractSummary(data) {
  if (!data?.summaries?.length) return null;
  const s = data.summaries[0];
  return {
    title: s.itemName || s.title || "Untitled",
    brand: s.brand || "Unknown Brand",
    color: s.color || null,
    size: s.size || null,
    manufacturer: s.manufacturer || null,
    modelNumber: s.modelNumber || null,
    itemClassification: s.itemClassification || null,
  };
}

function extractImages(data) {
  if (!data?.images?.length) return [];
  const container = data.images[0];
  if (!container?.images?.length) return [];
  return container.images.map((img) => ({
    url: img.link,
    variant: img.variant || "MAIN",
    width: img.width,
    height: img.height,
  }));
}

function extractIdentifiers(data) {
  if (!data?.identifiers?.length) return [];
  const container = data.identifiers[0];
  if (!container?.identifiers?.length) return [];
  return container.identifiers.map((id) => ({
    type: id.identifierType || "Unknown",
    value: id.identifier || "",
  }));
}

function extractAttributes(data) {
  if (!data?.attributes) return {};
  return data.attributes;
}

function extractSalesRanks(data) {
  if (!data?.salesRanks?.length) return [];
  const container = data.salesRanks[0];
  if (!container?.displayGroupRanks?.length && !container?.classificationRanks?.length) return [];
  const ranks = [];
  if (container.displayGroupRanks) {
    container.displayGroupRanks.forEach((r) => {
      ranks.push({ title: r.title || "Category", rank: r.rank, link: r.link });
    });
  }
  if (container.classificationRanks) {
    container.classificationRanks.forEach((r) => {
      ranks.push({ title: r.title || "Sub-category", rank: r.rank, link: r.link });
    });
  }
  return ranks;
}

export default function CatalogViewer() {
  const [asin, setAsin] = useState("");
  const [marketplace, setMarketplace] = useState("US");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);

  async function handleSearch(e) {
    e.preventDefault();
    const trimmed = asin.trim();
    if (!trimmed) return;

    setLoading(true);
    setError(null);
    setProduct(null);
    setSelectedImage(0);

    try {
      const res = await fetch("/api/catalog/item", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ asin: trimmed, marketplace }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || `Request failed with status ${res.status}`);
      }

      setProduct(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const summary = product ? extractSummary(product) : null;
  const images = product ? extractImages(product) : [];
  const identifiers = product ? extractIdentifiers(product) : [];
  const attributes = product ? extractAttributes(product) : {};
  const salesRanks = product ? extractSalesRanks(product) : [];

  const attrKeys = Object.keys(attributes).filter(
    (k) => !["item_name", "brand", "list_price", "item_package_dimensions"].includes(k)
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 text-gray-100">
      <NavHeader />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Form */}
        <form onSubmit={handleSearch} className="mb-10">
          <div className="bg-gray-800/40 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              {/* ASIN Input */}
              <div className="flex-1">
                <label htmlFor="asin" className="block text-sm font-medium text-gray-400 mb-1.5">
                  ASIN
                </label>
                <input
                  id="asin"
                  type="text"
                  value={asin}
                  onChange={(e) => setAsin(e.target.value)}
                  placeholder="e.g. B08N5WRWNW"
                  className="w-full px-4 py-3 bg-gray-900/80 border border-gray-700 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50 transition-all font-mono tracking-wider"
                  maxLength={12}
                  spellCheck={false}
                />
              </div>

              {/* Marketplace Dropdown */}
              <div className="sm:w-64">
                <label htmlFor="marketplace" className="block text-sm font-medium text-gray-400 mb-1.5">
                  Marketplace
                </label>
                <select
                  id="marketplace"
                  value={marketplace}
                  onChange={(e) => setMarketplace(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-900/80 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50 transition-all appearance-none cursor-pointer"
                >
                  {MARKETPLACES.map((m) => (
                    <option key={m.code} value={m.code}>
                      {m.flag} {m.label} ({m.code})
                    </option>
                  ))}
                </select>
              </div>

              {/* Search Button */}
              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={loading || !asin.trim()}
                  className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 disabled:from-gray-700 disabled:to-gray-700 disabled:text-gray-500 text-white font-semibold rounded-xl transition-all shadow-lg shadow-amber-500/20 disabled:shadow-none flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Spinner />
                      Searching...
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      Search
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>

        {/* Error State */}
        {error && (
          <div className="mb-8 bg-red-900/20 border border-red-800/50 rounded-2xl p-5 flex items-start gap-3">
            <svg className="w-6 h-6 text-red-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <div>
              <p className="text-red-300 font-medium">Error</p>
              <p className="text-red-400/80 text-sm mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && (
          <div className="space-y-6 animate-pulse">
            <div className="bg-gray-800/40 rounded-2xl p-6 h-48" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-800/40 rounded-2xl p-6 h-64" />
              <div className="bg-gray-800/40 rounded-2xl p-6 h-64" />
            </div>
          </div>
        )}

        {/* Product Results */}
        {product && !loading && (
          <div className="space-y-6">
            {/* Product Header */}
            {summary && (
              <div className="bg-gray-800/40 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6">
                <div className="flex flex-col md:flex-row gap-6">
                  {/* Main Image */}
                  {images.length > 0 && (
                    <div className="flex-shrink-0">
                      <div className="w-full md:w-72 h-72 bg-white rounded-xl overflow-hidden flex items-center justify-center">
                        <img
                          src={images[selectedImage]?.url}
                          alt={summary.title}
                          className="max-w-full max-h-full object-contain p-2"
                        />
                      </div>
                      {/* Thumbnail strip */}
                      {images.length > 1 && (
                        <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
                          {images.slice(0, 8).map((img, i) => (
                            <button
                              key={i}
                              onClick={() => setSelectedImage(i)}
                              className={`w-14 h-14 flex-shrink-0 rounded-lg overflow-hidden border-2 transition-all bg-white ${
                                i === selectedImage
                                  ? "border-amber-500 shadow-lg shadow-amber-500/20"
                                  : "border-gray-700 hover:border-gray-500"
                              }`}
                            >
                              <img src={img.url} alt="" className="w-full h-full object-contain p-0.5" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Product Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm text-amber-400 font-mono mb-1">{product.asin}</p>
                        <h2 className="text-2xl font-bold text-white leading-tight mb-3">
                          {summary.title}
                        </h2>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3 mb-4">
                      {summary.brand && (
                        <span className="px-3 py-1 bg-gray-700/60 rounded-full text-sm text-gray-300">
                          Brand: <span className="text-white font-medium">{summary.brand}</span>
                        </span>
                      )}
                      {summary.manufacturer && (
                        <span className="px-3 py-1 bg-gray-700/60 rounded-full text-sm text-gray-300">
                          Mfr: <span className="text-white font-medium">{summary.manufacturer}</span>
                        </span>
                      )}
                      {summary.color && (
                        <span className="px-3 py-1 bg-gray-700/60 rounded-full text-sm text-gray-300">
                          Color: <span className="text-white font-medium">{summary.color}</span>
                        </span>
                      )}
                      {summary.size && (
                        <span className="px-3 py-1 bg-gray-700/60 rounded-full text-sm text-gray-300">
                          Size: <span className="text-white font-medium">{summary.size}</span>
                        </span>
                      )}
                      {summary.modelNumber && (
                        <span className="px-3 py-1 bg-gray-700/60 rounded-full text-sm text-gray-300">
                          Model: <span className="text-white font-medium">{summary.modelNumber}</span>
                        </span>
                      )}
                      {summary.itemClassification && (
                        <span className="px-3 py-1 bg-blue-900/40 border border-blue-700/40 rounded-full text-sm text-blue-300">
                          {summary.itemClassification}
                        </span>
                      )}
                    </div>

                    {/* Sales Ranks */}
                    {salesRanks.length > 0 && (
                      <div className="mt-4 space-y-2">
                        <p className="text-sm text-gray-400 font-medium">Sales Ranks</p>
                        {salesRanks.map((r, i) => (
                          <div key={i} className="flex items-center gap-2 text-sm">
                            <span className="text-amber-400 font-mono font-bold">#{r.rank?.toLocaleString()}</span>
                            <span className="text-gray-400">in</span>
                            <span className="text-gray-300">{r.title}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Identifiers */}
              {identifiers.length > 0 && (
                <SectionCard title="Identifiers" icon="🏷️">
                  <div className="space-y-3">
                    {identifiers.map((id, i) => (
                      <div key={i} className="flex items-center justify-between py-2 border-b border-gray-700/40 last:border-0">
                        <span className="text-sm text-gray-400">{id.type}</span>
                        <span className="text-sm text-white font-mono bg-gray-900/60 px-3 py-1 rounded-lg">
                          {id.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </SectionCard>
              )}

              {/* Attributes */}
              {attrKeys.length > 0 && (
                <SectionCard title="Attributes" icon="📋">
                  <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
                    {attrKeys.slice(0, 25).map((key) => {
                      const val = attributes[key];
                      let display = "";
                      if (Array.isArray(val)) {
                        display = val
                          .map((v) =>
                            typeof v === "object" ? v.value || JSON.stringify(v) : String(v)
                          )
                          .join(", ");
                      } else if (typeof val === "object") {
                        display = val.value || JSON.stringify(val);
                      } else {
                        display = String(val);
                      }

                      return (
                        <div key={key} className="py-2 border-b border-gray-700/40 last:border-0">
                          <p className="text-xs text-gray-500 font-mono mb-0.5">
                            {key.replace(/_/g, " ")}
                          </p>
                          <p className="text-sm text-gray-200 break-words">{display}</p>
                        </div>
                      );
                    })}
                    {attrKeys.length > 25 && (
                      <p className="text-xs text-gray-500 pt-2">
                        + {attrKeys.length - 25} more attributes
                      </p>
                    )}
                  </div>
                </SectionCard>
              )}
            </div>

            {/* All Images Gallery */}
            {images.length > 1 && (
              <SectionCard title={`Images (${images.length})`} icon="🖼️">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {images.map((img, i) => (
                    <div
                      key={i}
                      className="group bg-white rounded-xl overflow-hidden aspect-square flex items-center justify-center cursor-pointer hover:ring-2 hover:ring-amber-500/50 transition-all"
                      onClick={() => setSelectedImage(i)}
                    >
                      <img
                        src={img.url}
                        alt={`Product image ${i + 1}`}
                        className="max-w-full max-h-full object-contain p-2 group-hover:scale-105 transition-transform"
                      />
                    </div>
                  ))}
                </div>
              </SectionCard>
            )}

          </div>
        )}

        {/* Empty State */}
        {!product && !loading && !error && (
          <div className="text-center py-24">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gray-800/60 border border-gray-700/50 mb-6">
              <svg className="w-10 h-10 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-400 mb-2">Search for a Product</h3>
            <p className="text-gray-600 max-w-md mx-auto">
              Enter an Amazon ASIN and select a marketplace to view detailed catalog information from the Selling Partner API.
            </p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800/80 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between text-xs text-gray-600">
          <span>Amazon Catalog Viewer</span>
          <span>SP-API Catalog Items v2022-04-01</span>
        </div>
      </footer>
    </div>
  );
}
