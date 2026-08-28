/**
 * WHO Child Growth Standards & Z-Score Engine (0 - 60 Months)
 * Computes Weight-for-Age (WAZ), Height-for-Age (HAZ), and Weight-for-Height (WHZ)
 * Based on World Health Organization Child Growth Reference Data
 */

// Simplified median (M), SD values for boys & girls (0-60 months)
const WHO_MEDIAN_TABLE = {
  boys: {
    // ageInMonths: [medianWeight, sdWeight, medianHeight, sdHeight]
    0: { wM: 3.3, wSD: 0.5, hM: 49.9, hSD: 1.9 },
    3: { wM: 6.4, wSD: 0.8, hM: 61.4, hSD: 2.2 },
    6: { wM: 7.9, wSD: 0.9, hM: 67.6, hSD: 2.3 },
    9: { wM: 8.9, wSD: 1.0, hM: 72.0, hSD: 2.4 },
    12: { wM: 9.6, wSD: 1.1, hM: 75.7, hSD: 2.5 },
    18: { wM: 10.9, wSD: 1.2, hM: 82.3, hSD: 2.8 },
    24: { wM: 12.2, wSD: 1.4, hM: 87.8, hSD: 3.1 },
    36: { wM: 14.3, wSD: 1.6, hM: 96.1, hSD: 3.5 },
    48: { wM: 16.3, wSD: 1.9, hM: 103.3, hSD: 3.9 },
    60: { wM: 18.3, wSD: 2.2, hM: 110.0, hSD: 4.3 }
  },
  girls: {
    0: { wM: 3.2, wSD: 0.4, hM: 49.1, hSD: 1.9 },
    3: { wM: 5.8, wSD: 0.7, hM: 59.8, hSD: 2.1 },
    6: { wM: 7.3, wSD: 0.8, hM: 65.7, hSD: 2.2 },
    9: { wM: 8.2, wSD: 0.9, hM: 70.1, hSD: 2.3 },
    12: { wM: 8.9, wSD: 1.0, hM: 74.0, hSD: 2.4 },
    18: { wM: 10.2, wSD: 1.1, hM: 80.7, hSD: 2.7 },
    24: { wM: 11.5, wSD: 1.3, hM: 86.4, hSD: 3.0 },
    36: { wM: 13.9, wSD: 1.6, hM: 95.1, hSD: 3.5 },
    48: { wM: 16.1, wSD: 1.9, hM: 102.7, hSD: 3.9 },
    60: { wM: 18.2, wSD: 2.3, hM: 109.4, hSD: 4.3 }
  }
};

/**
 * Calculates WHO Z-Scores and WHO Classification
 */
export function calculateZScores({ ageMonths = 12, gender = "boy", weightKg, heightCm }) {
  const gKey = (gender || "").toLowerCase().includes("girl") || (gender || "").toLowerCase() === "female" ? "girls" : "boys";
  const table = WHO_MEDIAN_TABLE[gKey];

  // Find closest age bracket
  const ages = Object.keys(table).map(Number).sort((a, b) => a - b);
  let closestAge = ages[0];
  for (const a of ages) {
    if (Math.abs(a - ageMonths) < Math.abs(closestAge - ageMonths)) {
      closestAge = a;
    }
  }

  const { wM, wSD, hM, hSD } = table[closestAge];

  const waz = weightKg ? Number(((weightKg - wM) / wSD).toFixed(2)) : null;
  const haz = heightCm ? Number(((heightCm - hM) / hSD).toFixed(2)) : null;

  // Expected weight for height ratio estimation
  const expectedWforH = heightCm ? (heightCm / 100) ** 2 * 14.5 : wM;
  const whz = weightKg ? Number(((weightKg - expectedWforH) / (wSD * 0.9)).toFixed(2)) : null;

  // Determine WHO Malnutrition Status
  let wazStatus = "Normal";
  if (waz !== null) {
    if (waz < -3) wazStatus = "Severe Underweight (SAM)";
    else if (waz < -2) wazStatus = "Moderate Underweight (MAM)";
    else if (waz > 2) wazStatus = "Overweight";
  }

  let hazStatus = "Normal";
  if (haz !== null) {
    if (haz < -3) hazStatus = "Severely Stunted";
    else if (haz < -2) hazStatus = "Moderately Stunted";
  }

  let whzStatus = "Normal";
  if (whz !== null) {
    if (whz < -3) whzStatus = "Severe Acute Wasting (SAM)";
    else if (whz < -2) whzStatus = "Moderate Wasting (MAM)";
  }

  return {
    waz,
    wazStatus,
    haz,
    hazStatus,
    whz,
    whzStatus,
    referenceAge: closestAge
  };
}

/**
 * Returns WHO percentile growth trajectory curves for Recharts
 */
export function getWHOGrowthCurves(gender = "boy") {
  const gKey = gender.toLowerCase().includes("girl") ? "girls" : "boys";
  const table = WHO_MEDIAN_TABLE[gKey];

  return Object.keys(table).map((monthStr) => {
    const month = Number(monthStr);
    const { wM, wSD } = table[month];
    return {
      month: `${month}m`,
      p3: Number((wM - 1.88 * wSD).toFixed(1)),
      p15: Number((wM - 1.04 * wSD).toFixed(1)),
      p50: Number(wM.toFixed(1)),
      p85: Number((wM + 1.04 * wSD).toFixed(1)),
      p97: Number((wM + 1.88 * wSD).toFixed(1))
    };
  });
}
