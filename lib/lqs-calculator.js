/**
 * Listing Quality Score (LQS) - Helium 10 style
 * Copy, Media, and Review breakdown
 * Shows actual values alongside pass/fail for each criterion
 */

export function calculateLQS(listingData) {
  const copy = copyBreakdown(listingData);
  const media = mediaBreakdown(listingData);
  const review = reviewBreakdown(listingData);

  // Overall score should only reflect copy quality.
  // Media and review breakdowns are still shown for insight,
  // but they no longer affect the numeric LQS.
  const totalPoints = copy.points;
  const totalMax = copy.maxPoints;
  const overallScore = totalMax > 0 ? Math.round((totalPoints / totalMax) * 100) / 10 : 0;

  return {
    overallScore: Math.min(10, overallScore),
    totalPoints,
    totalMax,
    copy,
    media,
    review,
  };
}

function copyBreakdown(data) {
  const title = extractText(data, "item_name");
  const bullets = extractBullets(data);
  const description = extractText(data, "product_description") || "";

  const titleLen = (title || "").length;
  const descLen = description.length;
  const bulletLens = bullets.map((b) => (b || "").length);
  const shortBullets = bulletLens.filter((l) => l < 150).length;
  const hasSymbols = /[^\w\s.,\-'"&()|/:;+×]|\p{Emoji}/u.test(title || "");

  const criteria = [
    {
      id: "title_no_symbols",
      label: "Title does not contain symbols or emojis",
      detail: hasSymbols ? "Contains special characters" : "Clean title",
      max: 3,
      pass: !hasSymbols,
    },
    {
      id: "title_150",
      label: "Title contains 150+ characters",
      detail: `${titleLen} characters${titleLen < 150 ? ` (need ${150 - titleLen} more)` : ""}`,
      max: 3,
      pass: titleLen >= 150,
    },
    {
      id: "bullet_count",
      label: "5+ bullet points",
      detail: `${bullets.length} bullet points`,
      max: 1,
      pass: bullets.length >= 5,
    },
    {
      id: "bullet_length",
      label: "150+ characters in each bullet point",
      detail: shortBullets > 0
        ? `${shortBullets} bullet${shortBullets > 1 ? "s" : ""} under 150 chars (${bulletLens.map((l) => l).join(", ")} chars)`
        : `All bullets 150+ chars (${bulletLens.join(", ")})`,
      max: 4,
      pass: bullets.every((b) => (b || "").length >= 150),
      points: bullets.filter((b) => (b || "").length >= 150).length,
    },
    {
      id: "bullet_caps",
      label: "First letter of bullet points is capitalized",
      detail: bullets.every((b) => !b || /^[A-Z]/.test(b.trim())) ? "All capitalized" : "Some start lowercase",
      max: 1,
      pass: bullets.every((b) => !b || /^[A-Z]/.test(b.trim())),
    },
    {
      id: "bullet_no_allcaps",
      label: "Bullet points are not in all caps or contain icons",
      detail: "Formatting check",
      max: 2,
      pass: bullets.every((b) => !b || (b !== b.toUpperCase() || b.length < 3)),
    },
    {
      id: "description_length",
      label: "1000+ characters in description or A+ content",
      detail: `${descLen} characters${descLen < 1000 ? ` (need ${1000 - descLen} more)` : ""}`,
      max: 3,
      pass: descLen >= 1000,
    },
  ];

  let points = 0;
  let maxPoints = 0;
  for (const c of criteria) {
    maxPoints += c.max;
    if (c.id === "bullet_length" && c.points !== undefined) {
      points += Math.min(c.max, c.points);
    } else {
      points += c.pass ? c.max : 0;
    }
  }

  return { criteria, points, maxPoints };
}

function mediaBreakdown(data) {
  const images = extractImages(data);
  const imgCount = images.length;
  const hasVideo = false;

  const widths = images.map((i) => i.width || 0).filter((v) => v > 0);
  const heights = images.map((i) => i.height || 0).filter((v) => v > 0);
  const hasDimensions = widths.length > 0 && heights.length > 0;
  const minDim = hasDimensions ? Math.min(...widths, ...heights) : 0;

  const criteria = [
    {
      id: "image_dimensions",
      label: "1000 x 1000 px +",
      detail: hasDimensions
        ? `Smallest dimension: ${minDim}px`
        : `${imgCount} image${imgCount !== 1 ? "s" : ""} found (dimensions not available from API)`,
      max: 4,
      pass: hasDimensions && minDim >= 1000,
    },
    {
      id: "main_white_bg",
      label: "Main image is on a white background",
      detail: "Cannot be verified via API",
      max: 1,
      pass: false,
    },
    {
      id: "image_count",
      label: "7+ images",
      detail: `${imgCount} image${imgCount !== 1 ? "s" : ""} uploaded${imgCount < 7 ? ` (need ${7 - imgCount} more)` : ""}`,
      max: 2,
      pass: imgCount >= 7,
    },
    {
      id: "has_video",
      label: "Includes video",
      detail: "Cannot be verified via Listings API",
      max: 3,
      pass: hasVideo,
    },
  ];

  const points = criteria.reduce((s, c) => s + (c.pass ? c.max : 0), 0);
  const maxPoints = criteria.reduce((s, c) => s + c.max, 0);

  return { criteria, points, maxPoints };
}

function reviewBreakdown(data) {
  const reviewCount = data?.summaries?.[0]?.ratings?.numberOfReviews ?? 0;
  const avgRating = parseFloat(data?.summaries?.[0]?.ratings?.averageRating) || 0;

  const criteria = [
    {
      id: "review_count",
      label: "20+ reviews",
      detail: `${reviewCount} review${reviewCount !== 1 ? "s" : ""}`,
      max: 2,
      pass: reviewCount >= 20,
    },
    {
      id: "star_rating",
      label: "4+ average star ratings",
      detail: avgRating > 0 ? `${avgRating.toFixed(1)} stars` : "No rating data available",
      max: 1,
      pass: avgRating >= 4,
    },
  ];

  const points = criteria.reduce((s, c) => s + (c.pass ? c.max : 0), 0);
  const maxPoints = criteria.reduce((s, c) => s + c.max, 0);

  return { criteria, points, maxPoints };
}

function extractText(data, attr) {
  const attrs = data?.attributes?.[attr];
  if (!attrs || !Array.isArray(attrs) || attrs.length === 0) return "";
  const first = attrs[0];
  if (typeof first === "object" && "value" in first) return String(first.value || "");
  if (typeof first === "string") return first;
  return "";
}

function extractBullets(data) {
  // Support both raw attributes and pre-processed bullets array
  if (Array.isArray(data?.bullets) && data.bullets.length > 0) return data.bullets;
  const attrs = data?.attributes?.bullet_point;
  if (!attrs || !Array.isArray(attrs)) return [];
  return attrs.map((a) => (typeof a === "object" && "value" in a ? String(a.value || "") : String(a)));
}

function extractImages(data) {
  // First check pre-processed images array from fetch-listing
  if (Array.isArray(data?.images) && data.images.length > 0) return data.images;

  // Fallback: extract from raw attributes
  const attrs = data?.attributes || {};
  const out = [];
  const seen = new Set();
  const add = (url, w, h) => {
    if (!url || seen.has(url)) return;
    seen.add(url);
    out.push({ link: url, width: w || 0, height: h || 0 });
  };

  const mainLoc = attrs.main_product_image_locator;
  if (Array.isArray(mainLoc)) mainLoc.forEach((m) => add(m?.media_location));
  const summary = data?.summaries?.[0];
  if (summary?.mainImage?.link) add(summary.mainImage.link, summary.mainImage.width, summary.mainImage.height);
  for (let i = 1; i <= 9; i++) {
    const arr = attrs[`other_product_image_locator_${i}`];
    if (Array.isArray(arr)) arr.forEach((a) => add(a?.media_location));
  }

  return out;
}
