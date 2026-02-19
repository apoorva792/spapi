import { useState, useCallback } from "react";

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

const CONDITIONS = [
  { value: "new_new", label: "New" },
  { value: "used_like_new", label: "Used - Like New" },
  { value: "used_very_good", label: "Used - Very Good" },
  { value: "used_good", label: "Used - Good" },
  { value: "used_acceptable", label: "Used - Acceptable" },
  { value: "refurbished_refurbished", label: "Refurbished" },
];

const CURRENCY_MAP = {
  US: "USD", CA: "CAD", MX: "MXN", UK: "GBP", DE: "EUR",
  FR: "EUR", IT: "EUR", ES: "EUR", IN: "INR", JP: "JPY", AU: "AUD",
};

const MARKETPLACE_ID_MAP = {
  US: "ATVPDKIKX0DER", CA: "A2EUQ1WTGCTBG2", MX: "A1AM78C64UM0Y8",
  UK: "A1F83G8C2ARO7P", DE: "A1PA6795UKMFR9", FR: "A13V1IB3VIYBER",
  IT: "APJ6JRA9NG5V4", ES: "A1RKKUPIHCS9HS", IN: "A21TJRUUN4KGV",
  JP: "A1VC38T7YXB528", AU: "A39IBJ37TRP1C6",
};

const LANGUAGE_TAG_MAP = {
  US: "en_US", CA: "en_CA", MX: "es_MX", UK: "en_GB", DE: "de_DE",
  FR: "fr_FR", IT: "it_IT", ES: "es_ES", IN: "en_IN", JP: "ja_JP", AU: "en_AU",
};

// ============================================================
//  Shared UI Components
// ============================================================
function Spinner({ className = "h-5 w-5" }) {
  return (
    <svg className={`animate-spin text-orange-500 ${className}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
    </svg>
  );
}

function InputField({ label, id, required, ...props }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-600 mb-1.5">
        {label} {required && <span className="text-red-600">*</span>}
      </label>
      <input id={id} className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all" {...props} />
    </div>
  );
}

function SelectField({ label, id, options, required, ...props }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-600 mb-1.5">
        {label} {required && <span className="text-red-600">*</span>}
      </label>
      <select id={id} className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all appearance-none cursor-pointer" {...props}>
        {options.map((o) => (<option key={o.value} value={o.value}>{o.label}</option>))}
      </select>
    </div>
  );
}

function ErrorBanner({ message }) {
  return (
    <div className="bg-red-50 border border-red-200 rounded-2xl p-5 flex items-start gap-3">
      <svg className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
      </svg>
      <div>
        <p className="text-red-700 font-medium">Error</p>
        <p className="text-red-600 text-sm mt-1 break-words whitespace-pre-wrap">{message}</p>
      </div>
    </div>
  );
}

function SuccessBanner({ result }) {
  const status = result?.status || "UNKNOWN";
  const submissionId = result?.submissionId || "";
  const issues = result?.issues || [];
  const hasErrors = issues.some((i) => i.severity === "ERROR");
  const isInvalid = status === "INVALID";
  return (
    <div className="space-y-4">
      <div className={`${isInvalid || hasErrors ? "bg-red-50 border-red-200" : "bg-green-50 border-green-200"} border rounded-2xl p-5 flex items-start gap-3`}>
        {isInvalid || hasErrors ? (
          <svg className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        ) : (
          <svg className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        )}
        <div>
          <p className={`${isInvalid || hasErrors ? "text-red-700" : "text-green-700"} font-medium`}>{isInvalid ? "Validation Failed - Fix Issues Below" : hasErrors ? "Submitted With Errors" : "Listing Submitted"}</p>
          <p className={`${isInvalid || hasErrors ? "text-red-600" : "text-green-600"} text-sm mt-1`}>
            Status: <span className="font-mono font-bold">{status}</span>
            {submissionId && <span className="ml-3 text-gray-500">ID: {submissionId}</span>}
          </p>
        </div>
      </div>
      {issues.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-2xl p-5">
          <p className="text-orange-700 font-medium mb-3">Issues ({issues.length})</p>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {issues.map((issue, i) => (
              <div key={i} className={`text-sm rounded-lg p-3 ${issue.severity === "ERROR" ? "bg-red-100 border border-red-300" : "bg-orange-100 border border-orange-300"}`}>
                <div className="flex items-start gap-2">
                  <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold flex-shrink-0 ${issue.severity === "ERROR" ? "bg-red-200 text-red-800" : "bg-orange-200 text-orange-800"}`}>{issue.severity || "WARNING"}</span>
                  <span className="text-gray-700">{issue.message}</span>
                </div>
                {issue.attributeNames?.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {issue.attributeNames.map((attr) => (
                      <span key={attr} className="inline-block px-2 py-0.5 bg-white border border-gray-300 rounded text-xs text-orange-600 font-mono">{attr}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StepIndicator({ steps, current }) {
  return (
    <div className="flex items-center gap-2 mb-8 flex-wrap">
      {steps.map((s, i) => (
        <div key={i} className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${i < current ? "bg-green-600 text-white" : i === current ? "bg-orange-500 text-white shadow-lg shadow-orange-500/30" : "bg-gray-200 text-gray-500 border border-gray-300"}`}>
            {i < current ? (<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>) : (i + 1)}
          </div>
          <span className={`text-sm hidden sm:inline ${i === current ? "text-orange-600 font-medium" : "text-gray-600"}`}>{s}</span>
          {i < steps.length - 1 && <div className={`w-8 h-0.5 ${i < current ? "bg-green-600" : "bg-gray-300"}`} />}
        </div>
      ))}
    </div>
  );
}

// Recursive $ref resolution with depth limit
function resolveRef(node, root, depth = 0) {
  if (!node || typeof node !== "object" || depth > 12) return node;
  if (node["$ref"]) {
    const segs = node["$ref"].replace(/^#\//, "").split("/");
    let target = root;
    for (const s of segs) target = target?.[s];
    if (target && typeof target === "object") {
      const merged = { ...target };
      for (const k of Object.keys(node)) { if (k !== "$ref") merged[k] = node[k]; }
      return resolveRef(merged, root, depth + 1);
    }
    return node;
  }
  return node;
}

// Extract enum/const values from any schema pattern
function extractEnum(node, root) {
  if (!node) return null;
  const r = resolveRef(node, root);
  if (!r) return null;
  if (r.enum?.length) return r.enum;
  const alts = r.oneOf || r.anyOf;
  if (alts?.length) {
    const vals = [];
    for (const a of alts) {
      const ar = resolveRef(a, root);
      if (ar?.const !== undefined) vals.push(String(ar.const));
      else if (ar?.enum) vals.push(...ar.enum);
    }
    if (vals.length) return vals;
  }
  return null;
}

const META_SUB_KEYS = new Set(["language_tag", "marketplace_id"]);

// Parse schema into { fields[], conditionGroups[] }
function extractFieldsAndConditions(schema) {
  if (!schema?.properties) return { fields: [], conditionGroups: [] };
  const root = schema;
  const fieldMap = new Map();

  // Collect all required keys from every level
  const requiredKeys = new Set(schema.required || []);
  function collectReq(node) {
    if (!node) return;
    const r = resolveRef(node, root);
    if (!r) return;
    if (r.required) r.required.forEach((k) => requiredKeys.add(k));
    if (r.then) { const t = resolveRef(r.then, root); if (t?.required) t.required.forEach((k) => requiredKeys.add(k)); }
    if (r.else) { const e = resolveRef(r.else, root); if (e?.required) e.required.forEach((k) => requiredKeys.add(k)); }
    if (r.allOf) r.allOf.forEach(collectReq);
    if (r.oneOf) r.oneOf.forEach(collectReq);
    if (r.anyOf) r.anyOf.forEach(collectReq);
  }
  if (schema.allOf) schema.allOf.forEach(collectReq);

  // Add a single attribute key to fieldMap (handles sub-properties)
  function addProperty(key, rawProp) {
    const prop = resolveRef(rawProp, root);
    if (!prop) return;
    let itemSchema = prop;
    const isArray = prop.type === "array";
    if (isArray && prop.items) itemSchema = resolveRef(prop.items, root);
    if (!itemSchema) return;
    const parentReq = requiredKeys.has(key);

    if (itemSchema?.properties) {
      const subReq = new Set(itemSchema.required || []);
      for (const [subKey, rawSub] of Object.entries(itemSchema.properties)) {
        if (META_SUB_KEYS.has(subKey)) continue;
        const sub = resolveRef(rawSub, root);
        if (!sub) continue;
        const fid = `${key}.${subKey}`;
        if (fieldMap.has(fid)) { if (parentReq && subReq.has(subKey)) fieldMap.get(fid).required = true; continue; }
        fieldMap.set(fid, {
          key, subKey,
          label: sub.title || `${key} - ${subKey}`,
          type: sub.type || "string",
          enum: extractEnum(sub, root),
          description: sub.description || "",
          required: parentReq && subReq.has(subKey),
          isArray, examples: sub.examples || [],
        });
      }
    } else {
      if (fieldMap.has(key)) { if (parentReq) fieldMap.get(key).required = true; return; }
      fieldMap.set(key, {
        key, subKey: null,
        label: itemSchema.title || prop.title || key,
        type: itemSchema.type || prop.type || "string",
        enum: extractEnum(itemSchema, root) || extractEnum(prop, root),
        description: itemSchema.description || prop.description || "",
        required: parentReq, isArray, examples: itemSchema.examples || prop.examples || [],
      });
    }
  }

  // Walk nested schemas to discover all properties
  function walk(node) {
    if (!node) return;
    const r = resolveRef(node, root);
    if (!r) return;
    if (r.properties) { for (const [k, v] of Object.entries(r.properties)) addProperty(k, v); }
    if (r.then) walk(r.then);
    if (r.else) walk(r.else);
    if (r.allOf) r.allOf.forEach(walk);
    if (r.oneOf) r.oneOf.forEach(walk);
    if (r.anyOf) r.anyOf.forEach(walk);
  }

  for (const [k, v] of Object.entries(schema.properties)) addProperty(k, v);
  if (schema.allOf) schema.allOf.forEach(walk);

  // --- Extract condition groups from allOf if/then ---
  const conditionGroups = [];
  if (schema.allOf) {
    for (const entry of schema.allOf) {
      const r = resolveRef(entry, root);
      if (!r?.if || !r?.then) continue;
      const ifR = resolveRef(r.if, root);
      if (!ifR?.properties) continue;

      for (const [trigKey, trigProp] of Object.entries(ifR.properties)) {
        const tp = resolveRef(trigProp, root);
        let trigVals = [];
        // value may be at items.properties.value.enum/const or direct
        if (tp?.items) {
          const it = resolveRef(tp.items, root);
          if (it?.properties?.value) {
            const vs = resolveRef(it.properties.value, root);
            if (vs?.enum) trigVals = vs.enum.map(String);
            else if (vs?.const !== undefined) trigVals = [String(vs.const)];
          }
        }
        if (!trigVals.length && tp?.enum) trigVals = tp.enum.map(String);
        if (!trigVals.length && tp?.const !== undefined) trigVals = [String(tp.const)];
        if (!trigVals.length) continue;

        const thenR = resolveRef(r.then, root);
        const deps = (thenR?.required || []).filter((k) => k !== trigKey);
        if (!deps.length) continue;

        conditionGroups.push({ triggerKey: trigKey, triggerValues: trigVals, dependentKeys: deps });
      }
    }
  }

  // Build the flat list
  const fields = Array.from(fieldMap.values());

  // Annotate each field with its condition dependency
  const depMap = new Map();
  for (const cg of conditionGroups) {
    for (const dk of cg.dependentKeys) {
      if (!depMap.has(dk)) depMap.set(dk, cg);
    }
  }
  const triggerSet = new Set(conditionGroups.map((c) => c.triggerKey));
  for (const f of fields) {
    const cg = depMap.get(f.key);
    f.dependsOn = cg ? { key: cg.triggerKey, values: cg.triggerValues } : null;
    f.isTrigger = triggerSet.has(f.key);
  }

  return { fields, conditionGroups };
}

// ============================================================
//  MODE A: Create Offer on Existing ASIN
// ============================================================
function CreateOfferForm() {
  const [marketplace, setMarketplace] = useState("US");
  const [sku, setSku] = useState("");
  const [asin, setAsin] = useState("");
  const [productType, setProductType] = useState("PRODUCT");
  const [condition, setCondition] = useState("new_new");
  const [price, setPrice] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    const currency = CURRENCY_MAP[marketplace];

    const attributes = {
      merchant_suggested_asin: [{ value: asin.trim().toUpperCase() }],
      condition_type: [{ value: condition }],
      purchasable_offer: [{
        audience: "ALL",
        currency,
        our_price: [{ schedule: [{ value_with_tax: parseFloat(price) || 0 }] }],
      }],
    };

    try {
      const res = await fetch("/api/listings/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sku: sku.trim(), marketplace, productType, requirements: "LISTING_OFFER_ONLY", attributes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || JSON.stringify(data.details) || `Failed (${res.status})`);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <SelectField label="Marketplace" id="offer-mp" required value={marketplace} onChange={(e) => setMarketplace(e.target.value)} options={MARKETPLACES.map((m) => ({ value: m.code, label: `${m.flag} ${m.label}` }))} />
        <InputField label="SKU" id="offer-sku" required placeholder="Your unique SKU" value={sku} onChange={(e) => setSku(e.target.value)} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <InputField label="ASIN" id="offer-asin" required placeholder="e.g. B08N5WRWNW" value={asin} onChange={(e) => setAsin(e.target.value)} maxLength={12} spellCheck={false} />
        <InputField label="Product Type" id="offer-pt" required placeholder="PRODUCT" value={productType} onChange={(e) => setProductType(e.target.value)} />
        <SelectField label="Condition" id="offer-cond" required value={condition} onChange={(e) => setCondition(e.target.value)} options={CONDITIONS} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <InputField label={`Price (${CURRENCY_MAP[marketplace]})`} id="offer-price" required type="number" step="0.01" min="0" placeholder="9.99" value={price} onChange={(e) => setPrice(e.target.value)} />
      </div>
      {error && <ErrorBanner message={error} />}
      {result && <SuccessBanner result={result} />}
      <button type="submit" disabled={loading || !sku.trim() || !asin.trim() || !price} className="px-8 py-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 disabled:from-orange-300 disabled:to-orange-300 disabled:text-white disabled:opacity-60 text-white font-semibold rounded-xl transition-all shadow-lg shadow-orange-500/20 disabled:shadow-none flex items-center gap-2">
        {loading ? <><Spinner /> Submitting...</> : "Create Offer"}
      </button>
    </form>
  );
}

// ============================================================
//  MODE B: Create New Product Listing
// ============================================================


function CreateNewListingForm() {
  const [step, setStep] = useState(0);
  const [marketplace, setMarketplace] = useState("US");
  const [ptKeywords, setPtKeywords] = useState("");
  const [ptResults, setPtResults] = useState(null);
  const [ptLoading, setPtLoading] = useState(false);
  const [selectedPt, setSelectedPt] = useState(null);
  const [schema, setSchema] = useState(null);
  const [schemaLoading, setSchemaLoading] = useState(false);
  const [formValues, setFormValues] = useState({});
  const [sku, setSku] = useState("");
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [search, setSearch] = useState("");

  const searchProductTypes = useCallback(async () => {
    if (!ptKeywords.trim()) return;
    setPtLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/listings/product-types", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ keywords: ptKeywords.trim(), marketplace }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Failed (${res.status})`);
      setPtResults(data.productTypes || []);
    } catch (err) { setError(err.message); } finally { setPtLoading(false); }
  }, [ptKeywords, marketplace]);

  const selectProductType = useCallback(async (pt) => {
    setSelectedPt(pt);
    setSchemaLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/listings/product-type-definition", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productType: pt.name, marketplace }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Failed (${res.status})`);
      setSchema(data);
      setStep(1);
    } catch (err) { setError(err.message); } finally { setSchemaLoading(false); }
  }, [marketplace]);

  const schemaObj = schema?.schema || null;
  const { fields: allFields, conditionGroups } = schemaObj ? extractFieldsAndConditions(schemaObj) : { fields: [], conditionGroups: [] };

  // Build categorized field lists for rendering
  const depKeys = new Set();
  for (const cg of conditionGroups) cg.dependentKeys.forEach((k) => depKeys.add(k));
  const trigKeys = new Set(conditionGroups.map((c) => c.triggerKey));

  // Standalone = not a trigger and not a dependent
  const standaloneRequired = allFields.filter((f) => f.required && !depKeys.has(f.key) && !trigKeys.has(f.key));
  const standaloneOptional = allFields.filter((f) => !f.required && !depKeys.has(f.key) && !trigKeys.has(f.key));

  const requiredCount = allFields.filter((f) => f.required).length;

  // Track validation issues
  const issueFieldSet = new Set();
  if (result?.issues) {
    for (const iss of result.issues) {
      if (iss.attributeNames) iss.attributeNames.forEach((a) => issueFieldSet.add(a));
    }
  }

  const handleFieldChange = useCallback((key, subKey, value) => {
    setFormValues((prev) => ({ ...prev, [subKey ? `${key}.__${subKey}` : key]: value }));
  }, []);

  const buildAttributes = useCallback(() => {
    const attrs = {};
    const langTag = LANGUAGE_TAG_MAP[marketplace];
    const mktId = MARKETPLACE_ID_MAP[marketplace];

    // First pass: group form values by attribute key
    const grouped = {};
    for (const [compositeKey, value] of Object.entries(formValues)) {
      if (value === "" || value === null || value === undefined) continue;
      const parts = compositeKey.split(".__");
      const key = parts[0];
      const subKey = parts[1] || null;
      if (!grouped[key]) grouped[key] = {};
      if (subKey) {
        grouped[key][subKey] = value;
      } else {
        grouped[key].value = value;
      }
    }

    // Second pass: build the attributes array structure
    for (const [key, obj] of Object.entries(grouped)) {
      // Skip if no real values
      const realValues = Object.values(obj).filter((v) => v !== "" && v !== null && v !== undefined);
      if (realValues.length === 0) continue;

      const entry = { ...obj };
      // Add language_tag if entry has a "value" field
      if ("value" in entry) {
        entry.language_tag = langTag;
      }
      // Add marketplace_id for entries without language_tag
      if (!("language_tag" in entry)) {
        entry.marketplace_id = mktId;
      }
      attrs[key] = [entry];
    }
    return attrs;
  }, [formValues, marketplace]);

  const handleSubmit = useCallback(async (mode) => {
    if (!sku.trim() || !selectedPt) return;
    setSubmitLoading(true);
    setError(null);
    setResult(null);
    try {
      const attributes = buildAttributes();
      if (Object.keys(attributes).length === 0) {
        throw new Error("No attributes provided. Please fill in at least the required fields before submitting.");
      }
      const body = { sku: sku.trim(), marketplace, productType: selectedPt.name, requirements: "LISTING", attributes };
      if (mode === "VALIDATION_PREVIEW") body.mode = "VALIDATION_PREVIEW";
      const res = await fetch("/api/listings/create", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) {
        const errMsg = data.error || "Unknown error";
        const details = data.details?.errors?.map(e => `${e.code}: ${e.message}`).join("; ") || JSON.stringify(data.details) || "";
        throw new Error(details ? `${errMsg}\n${details}` : errMsg);
      }
      setResult(data);
      if (mode !== "VALIDATION_PREVIEW") setStep(2);
    } catch (err) { setError(err.message); } finally { setSubmitLoading(false); }
  }, [sku, selectedPt, marketplace, buildAttributes]);

  // Search filter
  const matchesSearch = useCallback((f) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return f.label.toLowerCase().includes(q) || f.key.toLowerCase().includes(q) || (f.subKey && f.subKey.toLowerCase().includes(q));
  }, [search]);

  // Render a single field
  const renderField = (f) => {
    const fk = f.subKey ? `${f.key}.__${f.subKey}` : f.key;
    const id = `field-${fk}`;
    const hasIssue = issueFieldSet.has(f.key);
    const wrapClass = hasIssue ? "ring-2 ring-red-500 rounded-xl p-3 bg-red-50" : "";
    if (f.enum && f.enum.length > 0) {
      return (
        <div key={fk} className={wrapClass}>
          <SelectField label={f.label} id={id} required={f.required} value={formValues[fk] || ""} onChange={(e) => handleFieldChange(f.key, f.subKey, e.target.value)} options={[{ value: "", label: "Select..." }, ...f.enum.map((v) => ({ value: String(v), label: String(v) }))]} />
          {hasIssue && <p className="text-xs text-red-600 mt-1">Flagged by validation</p>}
        </div>
      );
    }
    return (
      <div key={fk} className={wrapClass}>
        <InputField label={f.label} id={id} required={f.required} type={f.type === "number" || f.type === "integer" ? "number" : "text"} placeholder={f.examples?.[0] ? `e.g. ${f.examples[0]}` : ""} value={formValues[fk] || ""} onChange={(e) => handleFieldChange(f.key, f.subKey, e.target.value)} />
        {hasIssue && <p className="text-xs text-red-400 mt-1">Flagged by validation</p>}
      </div>
    );
  };

  // Render a condition group: trigger field + all dependent fields (always visible)
  const renderConditionGroup = (cg, idx) => {
    const triggerFields = allFields.filter((f) => f.key === cg.triggerKey && !f.dependsOn);
    const depFields = allFields.filter((f) => cg.dependentKeys.includes(f.key));
    const triggerLabel = triggerFields[0]?.label || cg.triggerKey;

    const matchingTrigger = triggerFields.filter(matchesSearch);
    const matchingDeps = depFields.filter(matchesSearch);
    if (search && matchingTrigger.length === 0 && matchingDeps.length === 0) return null;

    return (
      <div key={`cg-${idx}`} className="rounded-xl border border-gray-200 bg-gray-50 overflow-hidden">
        <div className="p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(search ? matchingTrigger : triggerFields).map(renderField)}
          </div>
          {depFields.length > 0 && (
            <>
              <p className="text-xs text-gray-600">
                Related to {triggerLabel} (required when = {cg.triggerValues.join(" or ")})
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(search ? matchingDeps : depFields).map(renderField)}
              </div>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div>
      <StepIndicator steps={["Product Type", "Attributes", "Result"]} current={step} />

      {step === 0 && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <SelectField label="Marketplace" id="new-mp" required value={marketplace} onChange={(e) => setMarketplace(e.target.value)} options={MARKETPLACES.map((m) => ({ value: m.code, label: `${m.flag} ${m.label}` }))} />
            <div className="sm:col-span-2">
              <label htmlFor="pt-kw" className="block text-sm font-medium text-gray-600 mb-1.5">Search Product Type <span className="text-red-600">*</span></label>
              <div className="flex gap-2">
                <input id="pt-kw" type="text" value={ptKeywords} onChange={(e) => setPtKeywords(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), searchProductTypes())} placeholder="e.g. laptop, shirt, headphones..." className="flex-1 px-4 py-3 bg-white border border-gray-300 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all" />
                <button type="button" onClick={searchProductTypes} disabled={ptLoading || !ptKeywords.trim()} className="px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 disabled:from-orange-300 disabled:to-orange-300 disabled:text-white disabled:opacity-60 text-white font-semibold rounded-xl transition-all flex items-center gap-2">
                  {ptLoading ? <Spinner /> : "Search"}
                </button>
              </div>
            </div>
          </div>
          {error && <ErrorBanner message={error} />}
          {ptResults && (
            <div className="space-y-2">
              <p className="text-sm text-gray-600">{ptResults.length} product type{ptResults.length !== 1 ? "s" : ""} found</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-96 overflow-y-auto pr-1">
                {ptResults.map((pt) => (
                  <button key={pt.name} onClick={() => selectProductType(pt)} disabled={schemaLoading} className="text-left p-4 bg-white border border-gray-200 rounded-xl hover:border-orange-300 hover:bg-orange-50 transition-all group shadow-sm">
                    <p className="text-gray-900 font-medium group-hover:text-orange-600 transition-colors text-sm">{pt.displayName || pt.name}</p>
                    <p className="text-xs text-gray-500 font-mono mt-1">{pt.name}</p>
                  </button>
                ))}
              </div>
              {schemaLoading && <div className="flex items-center gap-3 text-gray-600 py-4"><Spinner /> Loading definition and JSON schema...</div>}
            </div>
          )}
        </div>
      )}

      {step === 1 && schema && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{selectedPt?.displayName || selectedPt?.name}</h3>
              <p className="text-sm text-gray-600 font-mono">{selectedPt?.name}</p>
            </div>
            <button type="button" onClick={() => { setStep(0); setSchema(null); setSelectedPt(null); setFormValues({}); setError(null); setResult(null); }} className="text-sm text-gray-600 hover:text-gray-900 transition-colors">Change type</button>
          </div>

          <InputField label="SKU" id="new-sku" required placeholder="Your unique SKU" value={sku} onChange={(e) => setSku(e.target.value)} />

          {schema?.schemaFetchError && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-5 py-4 text-sm">
              <p className="font-medium mb-1">Failed to load JSON Schema from Amazon</p>
              <p className="text-red-600">{schema.schemaFetchError}</p>
              <button type="button" onClick={() => { setStep(0); setSchema(null); setError(null); }} className="mt-3 text-orange-600 hover:text-orange-700 text-sm underline">Go back and retry</button>
            </div>
          )}

          {!schema?.schemaFetchError && allFields.length === 0 && (
            <div className="bg-orange-50 border border-orange-200 text-orange-700 rounded-xl px-5 py-4 text-sm">
              <p className="font-medium mb-1">No attribute fields could be extracted from the schema.</p>
            </div>
          )}

          {allFields.length > 0 && (
            <>
              {/* Search bar */}
              <div className="relative">
                <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search fields..." className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-900 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all" />
              </div>

              <p className="text-xs text-gray-600">
                {allFields.length} fields total{" \u00b7 "}<span className="text-red-400">{requiredCount} required</span>{" \u00b7 "}{conditionGroups.length} condition group{conditionGroups.length !== 1 ? "s" : ""}
              </p>

              {/* Validation result banner */}
              {result && (
                <div className="relative">
                  <button type="button" onClick={() => setResult(null)} className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 z-10 p-1" title="Dismiss">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                  <SuccessBanner result={result} />
                </div>
              )}

              {/* 1. Standalone required fields */}
              {standaloneRequired.filter(matchesSearch).length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-gray-700 uppercase tracking-wider mb-3">Required Fields</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {standaloneRequired.filter(matchesSearch).map(renderField)}
                  </div>
                </div>
              )}

              {/* 2. Condition groups */}
              {conditionGroups.length > 0 && (
                <div className="space-y-4">
                  <h4 className="text-xs font-semibold text-gray-700 uppercase tracking-wider">Conditional Fields</h4>
                  {conditionGroups.map(renderConditionGroup)}
                </div>
              )}

              {/* 3. Standalone optional fields */}
              {standaloneOptional.filter(matchesSearch).length > 0 && (
                <details className="bg-gray-50 border border-gray-200 rounded-xl">
                  <summary className="px-5 py-3 cursor-pointer text-sm font-medium text-gray-600 hover:text-gray-900">
                    Other Optional Fields ({standaloneOptional.filter(matchesSearch).length})
                  </summary>
                  <div className="px-5 pb-5 pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {standaloneOptional.filter(matchesSearch).map(renderField)}
                  </div>
                </details>
              )}
            </>
          )}

          {error && <ErrorBanner message={error} />}

          <div className="flex flex-wrap gap-3 pt-2 border-t border-gray-200">
            <button type="button" onClick={() => { setStep(0); setError(null); }} className="px-6 py-3 bg-orange-50 border border-orange-200 text-orange-700 hover:bg-orange-100 font-medium rounded-xl transition-all">Back</button>
            <button type="button" onClick={() => handleSubmit("VALIDATION_PREVIEW")} disabled={submitLoading || !sku.trim()} className="px-6 py-3 bg-orange-100 border border-orange-300 text-orange-700 hover:bg-orange-200 disabled:bg-orange-50 disabled:text-orange-300 font-medium rounded-xl transition-all flex items-center gap-2">
              {submitLoading ? <Spinner /> : "Validate Preview"}
            </button>
            <button type="button" onClick={() => handleSubmit()} disabled={submitLoading || !sku.trim()} className="px-8 py-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 disabled:from-orange-300 disabled:to-orange-300 disabled:text-white disabled:opacity-60 text-white font-semibold rounded-xl transition-all shadow-lg shadow-orange-500/20 disabled:shadow-none flex items-center gap-2">
              {submitLoading ? <><Spinner /> Submitting...</> : "Create Listing"}
            </button>
          </div>
        </div>
      )}

      {step === 2 && result && (
        <div className="space-y-6">
          <SuccessBanner result={result} />
          <div className="flex flex-wrap gap-3">
            {(result?.issues?.length > 0 || result?.status === "INVALID") && (
              <button type="button" onClick={() => { setStep(1); setError(null); }} className="px-6 py-3 bg-orange-600 hover:bg-orange-500 text-white font-semibold rounded-xl transition-all flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11 17l-5-5m0 0l5-5m-5 5h12" /></svg>
                Go Back &amp; Fix Issues
              </button>
            )}
            <button type="button" onClick={() => { setStep(0); setSchema(null); setSelectedPt(null); setFormValues({}); setResult(null); setSku(""); setError(null); }} className="px-6 py-3 bg-orange-50 border border-orange-200 text-orange-700 hover:bg-orange-100 font-medium rounded-xl transition-all">Create Another</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
//  MODE C: Update a Listing Item
// ============================================================
function UpdateListingForm() {
  const [marketplace, setMarketplace] = useState("US");
  const [sku, setSku] = useState("");
  const [productType, setProductType] = useState("");
  const [currentListing, setCurrentListing] = useState(null);
  const [loadingItem, setLoadingItem] = useState(false);
  const [patches, setPatches] = useState([{ op: "replace", path: "", value: "", lang: true, mktId: false }]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  async function loadListing() {
    if (!sku.trim()) return;
    setLoadingItem(true);
    setError(null);
    setCurrentListing(null);
    try {
      const res = await fetch("/api/listings/get-item", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sku: sku.trim(), marketplace }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Failed (${res.status})`);
      setCurrentListing(data);
      if (data.productType) setProductType(data.productType);
    } catch (err) { setError(err.message); } finally { setLoadingItem(false); }
  }

  function addPatch() {
    setPatches((p) => [...p, { op: "replace", path: "", value: "", lang: true, mktId: false }]);
  }

  function removePatch(i) {
    setPatches((p) => p.filter((_, idx) => idx !== i));
  }

  function updatePatch(i, field, val) {
    setPatches((p) => p.map((patch, idx) => idx === i ? { ...patch, [field]: val } : patch));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!sku.trim() || !productType || patches.length === 0) return;
    setLoading(true);
    setError(null);
    setResult(null);

    const langTag = LANGUAGE_TAG_MAP[marketplace];
    const mktId = MARKETPLACE_ID_MAP[marketplace];

    const formattedPatches = patches.filter((p) => p.path).map((p) => {
      const attrPath = p.path.startsWith("/attributes/") ? p.path : `/attributes/${p.path}`;
      const valObj = { value: p.value };
      if (p.lang) valObj.language_tag = langTag;
      if (p.mktId) valObj.marketplace_id = mktId;
      return { op: p.op, path: attrPath, value: [valObj] };
    });

    try {
      const res = await fetch("/api/listings/update", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sku: sku.trim(), marketplace, productType, patches: formattedPatches }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || JSON.stringify(data.details) || `Failed (${res.status})`);
      setResult(data);
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  }

  const attrKeys = currentListing?.attributes ? Object.keys(currentListing.attributes) : [];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SelectField label="Marketplace" id="upd-mp" required value={marketplace} onChange={(e) => setMarketplace(e.target.value)} options={MARKETPLACES.map((m) => ({ value: m.code, label: `${m.flag} ${m.label}` }))} />
        <InputField label="SKU" id="upd-sku" required placeholder="Existing SKU" value={sku} onChange={(e) => setSku(e.target.value)} />
        <div className="flex items-end">
          <button type="button" onClick={loadListing} disabled={loadingItem || !sku.trim()} className="w-full px-6 py-3 bg-orange-100 border border-orange-300 text-orange-700 hover:bg-orange-200 disabled:bg-orange-50 disabled:text-orange-300 font-medium rounded-xl transition-all flex items-center justify-center gap-2">
            {loadingItem ? <Spinner /> : "Load Listing"}
          </button>
        </div>
      </div>

      {currentListing && (
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
          <p className="text-sm text-gray-600 mb-2">Current attributes: <span className="text-gray-900 font-mono">{attrKeys.join(", ") || "none"}</span></p>
          {currentListing.summaries?.[0]?.itemName && <p className="text-sm text-gray-700">Title: <span className="text-gray-900">{currentListing.summaries[0].itemName}</span></p>}
        </div>
      )}

      <InputField label="Product Type" id="upd-pt" required placeholder="e.g. ANIMAL_HARNESS" value={productType} onChange={(e) => setProductType(e.target.value)} />

      <div>
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-semibold text-amber-400 uppercase tracking-wider">Patch Operations</h4>
          <button type="button" onClick={addPatch} className="text-sm text-amber-400 hover:text-amber-300">+ Add patch</button>
        </div>
        <div className="space-y-3">
          {patches.map((p, i) => (
            <div key={i} className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-600">Patch #{i + 1}</span>
                {patches.length > 1 && <button type="button" onClick={() => removePatch(i)} className="text-xs text-red-600 hover:text-red-700">Remove</button>}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <SelectField label="Operation" id={`p-op-${i}`} value={p.op} onChange={(e) => updatePatch(i, "op", e.target.value)} options={[{ value: "add", label: "add" }, { value: "replace", label: "replace" }, { value: "delete", label: "delete" }]} />
                <InputField label="Attribute" id={`p-path-${i}`} placeholder="e.g. item_name" value={p.path} onChange={(e) => updatePatch(i, "path", e.target.value)} />
                <InputField label="Value" id={`p-val-${i}`} placeholder="New value" value={p.value} onChange={(e) => updatePatch(i, "value", e.target.value)} />
              </div>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                  <input type="checkbox" checked={p.lang} onChange={(e) => updatePatch(i, "lang", e.target.checked)} className="rounded border-gray-300 bg-white text-orange-500 focus:ring-orange-500" />
                  language_tag
                </label>
                <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                  <input type="checkbox" checked={p.mktId} onChange={(e) => updatePatch(i, "mktId", e.target.checked)} className="rounded border-gray-300 bg-white text-orange-500 focus:ring-orange-500" />
                  marketplace_id
                </label>
              </div>
            </div>
          ))}
        </div>
      </div>

      {error && <ErrorBanner message={error} />}
      {result && <SuccessBanner result={result} />}

      <button type="submit" disabled={loading || !sku.trim() || !productType || patches.every((p) => !p.path)} className="px-8 py-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 disabled:from-orange-300 disabled:to-orange-300 disabled:text-white disabled:opacity-60 text-white font-semibold rounded-xl transition-all shadow-lg shadow-orange-500/20 disabled:shadow-none flex items-center gap-2">
        {loading ? <><Spinner /> Patching...</> : "Update Listing (PATCH)"}
      </button>
    </form>
  );
}

// ============================================================
//  MODE D: Bulk Upload via JSON_LISTINGS_FEED
// ============================================================
function BulkUploadForm() {
  const [marketplace, setMarketplace] = useState("US");
  const [step, setStep] = useState(0);
  const [feedDocId, setFeedDocId] = useState(null);
  const [uploadUrl, setUploadUrl] = useState(null);
  const [feedId, setFeedId] = useState(null);
  const [feedStatus, setFeedStatus] = useState(null);
  const [reportUrl, setReportUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const mktId = MARKETPLACE_ID_MAP[marketplace];
  const template = JSON.stringify([{
    messageId: 1,
    sku: "MY-SKU-001",
    operationType: "UPDATE",
    productType: "PRODUCT",
    requirements: "LISTING",
    attributes: {
      item_name: [{ value: "My Product Title", language_tag: LANGUAGE_TAG_MAP[marketplace], marketplace_id: mktId }],
      condition_type: [{ value: "new_new", marketplace_id: mktId }],
      purchasable_offer: [{ currency: CURRENCY_MAP[marketplace], audience: "ALL", our_price: [{ schedule: [{ value_with_tax: 19.99 }] }], marketplace_id: mktId }],
    },
  }], null, 2);

  const [messagesJson, setMessagesJson] = useState(template);

  async function createDocument() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/listings/feed-document", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ marketplace }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Failed (${res.status})`);
      setFeedDocId(data.feedDocumentId);
      setUploadUrl(data.url);
      setStep(1);
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  }

  async function uploadContent() {
    setLoading(true);
    setError(null);
    try {
      const messages = JSON.parse(messagesJson);
      const res = await fetch("/api/listings/feed-upload", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ uploadUrl, messages, marketplace }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Failed (${res.status})`);
      setStep(2);
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  }

  async function submitFeed() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/listings/feed-submit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ marketplace, feedDocumentId: feedDocId }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Failed (${res.status})`);
      setFeedId(data.feedId);
      setStep(3);
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  }

  async function checkStatus() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/listings/feed-status", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ feedId, marketplace }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Failed (${res.status})`);
      setFeedStatus(data.processingStatus);
      if (data.resultDocumentUrl) {
        setReportUrl(data.resultDocumentUrl);
        setStep(4);
      }
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  }

  function reset() {
    setStep(0);
    setFeedDocId(null);
    setUploadUrl(null);
    setFeedId(null);
    setFeedStatus(null);
    setReportUrl(null);
    setError(null);
  }

  return (
    <div className="space-y-6">
      <StepIndicator steps={["Create Doc", "Upload", "Submit", "Status", "Report"]} current={step} />

      <SelectField label="Marketplace" id="bulk-mp" required value={marketplace} onChange={(e) => setMarketplace(e.target.value)} options={MARKETPLACES.map((m) => ({ value: m.code, label: `${m.flag} ${m.label}` }))} />

      <div>
        <label className="block text-sm font-medium text-gray-600 mb-1.5">Feed Messages (JSON array)</label>
        <textarea value={messagesJson} onChange={(e) => setMessagesJson(e.target.value)} rows={14} className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl text-gray-900 font-mono text-xs placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all" />
      </div>

      {error && <ErrorBanner message={error} />}

      {/* Status info */}
      <div className="space-y-2 text-sm">
        {feedDocId && <p className="text-gray-600">Feed Document ID: <span className="text-gray-900 font-mono">{feedDocId}</span></p>}
        {feedId && <p className="text-gray-600">Feed ID: <span className="text-gray-900 font-mono">{feedId}</span></p>}
        {feedStatus && <p className="text-gray-600">Processing Status: <span className={`font-mono font-bold ${feedStatus === "DONE" ? "text-green-600" : feedStatus === "FATAL" || feedStatus === "CANCELLED" ? "text-red-600" : "text-orange-600"}`}>{feedStatus}</span></p>}
        {reportUrl && <p className="text-gray-600">Report: <a href={reportUrl} target="_blank" rel="noopener noreferrer" className="text-orange-600 hover:text-orange-700 underline">Download Report</a></p>}
      </div>

      <div className="flex flex-wrap gap-3">
        {step === 0 && (
          <button type="button" onClick={createDocument} disabled={loading} className="px-8 py-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 disabled:from-orange-300 disabled:to-orange-300 disabled:text-white disabled:opacity-60 text-white font-semibold rounded-xl transition-all flex items-center gap-2">
            {loading ? <><Spinner /> Creating...</> : "1. Create Document"}
          </button>
        )}
        {step === 1 && (
          <button type="button" onClick={uploadContent} disabled={loading} className="px-8 py-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 disabled:from-orange-300 disabled:to-orange-300 disabled:text-white disabled:opacity-60 text-white font-semibold rounded-xl transition-all flex items-center gap-2">
            {loading ? <><Spinner /> Uploading...</> : "2. Upload Content"}
          </button>
        )}
        {step === 2 && (
          <button type="button" onClick={submitFeed} disabled={loading} className="px-8 py-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 disabled:from-orange-300 disabled:to-orange-300 disabled:text-white disabled:opacity-60 text-white font-semibold rounded-xl transition-all flex items-center gap-2">
            {loading ? <><Spinner /> Submitting...</> : "3. Submit Feed"}
          </button>
        )}
        {step >= 3 && !reportUrl && (
          <button type="button" onClick={checkStatus} disabled={loading} className="px-8 py-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 disabled:from-orange-300 disabled:to-orange-300 disabled:text-white disabled:opacity-60 text-white font-semibold rounded-xl transition-all flex items-center gap-2">
            {loading ? <><Spinner /> Checking...</> : "4. Check Status"}
          </button>
        )}
        {step > 0 && (
          <button type="button" onClick={reset} className="px-6 py-3 bg-orange-50 border border-orange-200 text-orange-700 hover:bg-orange-100 font-medium rounded-xl transition-all">Start Over</button>
        )}
      </div>
    </div>
  );
}

// ============================================================
//  Main Component
// ============================================================
const MODES = [
  { id: "offer", label: "Create Offer" },
  { id: "new", label: "Create Listing" },
  { id: "update", label: "Update Listing" },
  { id: "bulk", label: "Bulk Upload" },
];

const MODE_TITLES = {
  offer: "Create Offer on Existing ASIN",
  new: "Create New Product Listing",
  update: "Update an Existing Listing",
  bulk: "Bulk Upload via JSON_LISTINGS_FEED",
};

export default function ListingCreator() {
  const [mode, setMode] = useState("offer");

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex flex-wrap bg-white border border-gray-200 rounded-xl p-1 w-fit gap-1 shadow-sm">
          {MODES.map((m) => (
            <button key={m.id} onClick={() => setMode(m.id)} className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${mode === m.id ? "bg-orange-100 text-orange-600 border border-orange-300" : "text-gray-600 hover:text-gray-900 border border-transparent"}`}>
              {m.label}
            </button>
          ))}
        </div>
      </div>
      <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <h2 className="text-xl font-bold text-gray-900 mb-6">{MODE_TITLES[mode]}</h2>
        {mode === "offer" && <CreateOfferForm />}
        {mode === "new" && <CreateNewListingForm />}
        {mode === "update" && <UpdateListingForm />}
        {mode === "bulk" && <BulkUploadForm />}
      </div>
    </main>
  );
}
