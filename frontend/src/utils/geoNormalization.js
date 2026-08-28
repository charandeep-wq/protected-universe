/**
 * Centralized Geographic Name Normalization & GIS Utility Layer
 * 
 * Handles canonical state name mappings (e.g., Maharastra -> Maharashtra),
 * GeoJSON polygon feature key normalization, and standardized risk color schemes.
 */

const CANONICAL_STATE_MAP = {
  "maharastra": "Maharashtra",
  "maharashtra": "Maharashtra",
  "andaman and nicobar islands": "Andaman & Nicobar Islands",
  "andaman & nicobar islands": "Andaman & Nicobar Islands",
  "andaman and nicobar": "Andaman & Nicobar Islands",
  "dadra and nagar haveli and daman and diu": "Dadra and Nagar Haveli & Daman and Diu",
  "dadra & nagar haveli & daman & diu": "Dadra and Nagar Haveli & Daman and Diu",
  "daman and diu": "Dadra and Nagar Haveli & Daman and Diu",
  "dadra and nagar haveli": "Dadra and Nagar Haveli & Daman and Diu",
  "nct of delhi": "Delhi",
  "delhi": "Delhi",
  "jammu and kashmir": "Jammu & Kashmir",
  "jammu & kashmir": "Jammu & Kashmir",
  "puducherry": "Puducherry",
  "pondicherry": "Puducherry",
  "odisha": "Odisha",
  "orissa": "Odisha",
  "uttarakhand": "Uttarakhand",
  "uttaranchal": "Uttarakhand",
  "chhattisgarh": "Chhattisgarh",
  "chattisgarh": "Chhattisgarh",
  "telangana": "Telangana",
  "telengana": "Telangana"
};

/**
 * Returns canonical standardized state name while preserving internal matching
 */
export function toCanonicalStateName(rawName) {
  if (!rawName) return "";
  const cleaned = String(rawName).trim();
  const lowerKey = cleaned.toLowerCase();
  
  if (CANONICAL_STATE_MAP[lowerKey]) {
    return CANONICAL_STATE_MAP[lowerKey];
  }
  
  // Return original with proper Title Case if not in map
  return cleaned;
}

/**
 * Normalizes string for GeoJSON property matching by stripping non-alphanumeric chars
 */
export function normalizeGeoKey(str) {
  if (!str) return "";
  const canon = toCanonicalStateName(str);
  return canon
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]/g, "");
}

/**
 * Standard Accessible Risk Color Palette
 * LOW: 0–20 (#16A34A)
 * MODERATE: 21–35 (#D97706)
 * HIGH: 36–50 (#EA580C)
 * SEVERE: >50 (#DC2626)
 */
export const RISK_COLORS = {
  LOW: "#16A34A",
  MODERATE: "#D97706",
  HIGH: "#EA580C",
  SEVERE: "#DC2626",
  INSUFFICIENT_DATA: "#94A3B8"
};

/**
 * Derives risk category string from numeric risk score
 */
export function getRiskCategoryFromScore(score) {
  if (score === null || score === undefined || isNaN(score)) {
    return "INSUFFICIENT_DATA";
  }
  const s = Number(score);
  if (s <= 20.0) return "LOW";
  if (s <= 35.0) return "MODERATE";
  if (s <= 50.0) return "HIGH";
  return "SEVERE";
}

/**
 * Derives color string from score or category
 */
export function getRiskColor(score, category) {
  if (category && category.toUpperCase() === "INSUFFICIENT DATA") {
    return RISK_COLORS.INSUFFICIENT_DATA;
  }
  const derivedCat = getRiskCategoryFromScore(score);
  return RISK_COLORS[derivedCat] || RISK_COLORS.INSUFFICIENT_DATA;
}
