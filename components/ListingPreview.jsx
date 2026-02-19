/* eslint-disable @next/next/no-img-element */
import { useState } from "react";

export default function ListingPreview({ listing, keywords = [] }) {
  const [mainIdx, setMainIdx] = useState(0);
  const kwSet = new Set((keywords || []).map((k) => String(k).toLowerCase()).filter(Boolean));

  const highlightKeywords = (text) => {
    if (!text || kwSet.size === 0) return text;
    try {
      const escaped = [...kwSet].map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
      const pattern = escaped.join("|");
      if (!pattern) return text;
      const re = new RegExp(`(${pattern})`, "gi");
      const parts = text.split(re);
      return parts.map((p, i) => {
        const match = p && escaped.some((kw) => p.toLowerCase() === kw.replace(/\\(.)/g, "$1").toLowerCase());
        return match
          ? <span key={i} className="underline decoration-orange-500 decoration-2 underline-offset-2 text-orange-700">{p}</span>
          : p;
      });
    } catch { return text; }
  };

  const images = listing?.images || [];
  const title = listing?.title || "";
  const bullets = listing?.bullets || [];
  const description = listing?.description || "";
  const asin = listing?.asin || "";
  const productType = listing?.productType || "";
  const brand = listing?.brand || "";
  const price = listing?.price || null;
  const dimensions = listing?.dimensions || "";
  const material = listing?.material || "";
  const color = listing?.color || "";

  const mainSrc = images[mainIdx]?.link || images[0]?.link || null;

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
      {kwSet.size > 0 && (
        <div className="px-6 pt-4">
          <p className="text-xs text-orange-600 flex items-center gap-1.5">
            <span className="inline-block w-4 h-0.5 bg-orange-500 rounded" />
            Target keywords are <span className="underline decoration-orange-500 decoration-2">underlined</span>
          </p>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6 p-6">
        {/* LEFT: Image gallery - Amazon style */}
        {images.length > 0 ? (
          <div className="flex-shrink-0 w-full lg:w-[360px]">
            {/* Main image */}
            <div className="aspect-square rounded-xl overflow-hidden bg-white border border-gray-300 mb-3">
              {mainSrc && (
                <img
                  src={mainSrc}
                  alt="Product"
                  className="w-full h-full object-contain p-2"
                />
              )}
            </div>
            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((img, i) => {
                  const src = img?.link;
                  if (!src) return null;
                  return (
                    <button
                      key={i}
                      onClick={() => setMainIdx(i)}
                      className={`flex-shrink-0 w-14 h-14 rounded-lg overflow-hidden border-2 transition-all bg-white ${
                        i === mainIdx
                          ? "border-orange-500 ring-1 ring-orange-500/50"
                          : "border-gray-300 hover:border-gray-400"
                      }`}
                    >
                      <img src={src} alt={`Thumb ${i + 1}`} className="w-full h-full object-contain p-0.5" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="flex-shrink-0 w-full lg:w-[360px] aspect-square rounded-xl bg-gray-100 border border-gray-300 flex items-center justify-center text-gray-500 text-sm">
            No images available
          </div>
        )}

        {/* RIGHT: Product details */}
        <div className="flex-1 min-w-0 space-y-4">
          {/* Brand */}
          {brand && <p className="text-xs text-orange-600 font-medium uppercase tracking-wide">{brand}</p>}

          {/* Title */}
          <h3 className="text-lg font-semibold text-gray-900 leading-snug">
            {kwSet.size > 0 ? highlightKeywords(title) : title || "—"}
          </h3>

          {/* Meta badges */}
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-gray-100 border border-gray-300 text-xs text-gray-600">
              ASIN: <span className="font-mono text-gray-900 ml-1">{asin}</span>
            </span>
            {productType && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-gray-100 border border-gray-300 text-xs text-gray-600">
                {productType}
              </span>
            )}
            {color && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-gray-100 border border-gray-300 text-xs text-gray-600">
                Color: {color}
              </span>
            )}
            {material && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-gray-100 border border-gray-300 text-xs text-gray-600">
                Material: {material}
              </span>
            )}
            {dimensions && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-gray-100 border border-gray-300 text-xs text-gray-600">
                {dimensions}
              </span>
            )}
          </div>

          {/* Price */}
          {price && (
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold text-gray-900">{price.currency} {price.amount}</span>
              {price.mrp && price.mrp > price.amount && (
                <>
                  <span className="text-sm text-gray-500 line-through">MRP {price.mrp}</span>
                  <span className="text-xs text-green-600 font-medium">
                    {Math.round(((price.mrp - price.amount) / price.mrp) * 100)}% off
                  </span>
                </>
              )}
            </div>
          )}

          {/* Image count badge */}
          <p className="text-xs text-gray-600">{images.length} image{images.length !== 1 ? "s" : ""} uploaded</p>
        </div>
      </div>

      {/* Bullet points */}
      {bullets.length > 0 && (
        <div className="px-6 pb-5 border-t border-gray-200 pt-5">
          <h4 className="text-xs font-semibold text-gray-700 uppercase tracking-wider mb-3">
            About this item
            <span className="ml-2 text-gray-600 normal-case font-normal">({bullets.length} bullet points)</span>
          </h4>
          <ul className="space-y-2.5">
            {bullets.map((b, i) => (
              <li key={i} className="text-sm text-gray-900 flex gap-2.5 leading-relaxed">
                <span className="text-orange-500 mt-0.5 flex-shrink-0">●</span>
                <span>{kwSet.size > 0 ? highlightKeywords(b) : b}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Description */}
      {description && (
        <div className="px-6 pb-6 border-t border-gray-200 pt-5">
          <h4 className="text-xs font-semibold text-gray-700 uppercase tracking-wider mb-3">
            Product Description
            <span className="ml-2 text-gray-600 normal-case font-normal">({description.length} chars)</span>
          </h4>
          <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
            {kwSet.size > 0 ? highlightKeywords(description) : description}
          </p>
        </div>
      )}
    </div>
  );
}
