import React, { useState } from "react";
import { X, Scale, ArrowRightLeft, Check, ShieldCheck } from "lucide-react";
import { toCanonicalStateName, getRiskColor } from "../utils/geoNormalization";

function CompareModal({ isOpen = false, onClose = () => {}, statesList = [], mapRegions = [] }) {
  const [stateA, setStateA] = useState("Karnataka");
  const [stateB, setStateB] = useState("Kerala");

  if (!isOpen) return null;

  // Helper to extract or generate stats for comparison
  const getRegionStats = (rawName) => {
    const canon = toCanonicalStateName(rawName);
    const matched = mapRegions.find(r => toCanonicalStateName(r.name || r.state) === canon);

    if (matched) return matched;

    // Fallback benchmark averages
    if (canon === "Kerala") {
      return {
        name: "Kerala",
        risk_score: 18.5,
        risk_category: "LOW",
        indicators: { stunting: 23.4, wasting: 15.3, underweight: 19.7, child_anemia: 39.4 },
        top_contributors: ["Anemia Prevalence"],
        recommended_interventions: ["Anganwadi Counsel & Diet Diversity"]
      };
    }

    return {
      name: canon,
      risk_score: 42.4,
      risk_category: "HIGH",
      indicators: { stunting: 34.6, wasting: 19.2, underweight: 31.3, child_anemia: 64.6 },
      top_contributors: ["High Child Anemia Rate", "Chronic Stunting"],
      recommended_interventions: ["Urgent SAM Referral & NRC Support"]
    };
  };

  const statsA = getRegionStats(stateA);
  const statsB = getRegionStats(stateB);

  const colorA = getRiskColor(statsA.risk_score, statsA.risk_category);
  const colorB = getRiskColor(statsB.risk_score, statsB.risk_category);

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.6)", backdropFilter: "blur(4px)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}>
      <div style={{ background: "#ffffff", borderRadius: "20px", padding: "2rem", width: "100%", maxWidth: "800px", boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)", position: "relative", maxHeight: "90vh", overflowY: "auto" }}>
        {/* CLOSE BUTTON */}
        <button
          onClick={onClose}
          style={{ position: "absolute", top: "1.25rem", right: "1.25rem", background: "#f1f5f9", border: "none", borderRadius: "50%", width: "34px", height: "34px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
        >
          <X size={18} color="#64748b" />
        </button>

        {/* MODAL HEADER */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#0d9488", fontSize: "0.8rem", fontWeight: "800", textTransform: "uppercase" }}>
          <Scale size={16} /> Public Health GIS Analytics
        </div>
        <h2 style={{ margin: "0.3rem 0 1rem 0", fontSize: "1.5rem", fontWeight: "800", color: "#0f172a" }}>
          Comparative State/Region Malnutrition Assessment
        </h2>

        {/* SELECTORS ROW */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 40px 1fr", gap: "0.75rem", alignItems: "center", marginBottom: "1.5rem" }}>
          <div>
            <label style={{ fontSize: "0.75rem", fontWeight: "700", color: "#64748b", display: "block", marginBottom: "0.3rem" }}>Region / State A</label>
            <select
              value={stateA}
              onChange={(e) => setStateA(e.target.value)}
              style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "10px", border: "1px solid #cbd5e1", fontSize: "0.9rem", fontWeight: "700" }}
            >
              {(statesList.length > 0 ? statesList : ["Karnataka", "Kerala", "Maharashtra", "Gujarat", "Bihar", "Uttar Pradesh"]).map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div style={{ display: "flex", justifyContent: "center" }}>
            <ArrowRightLeft size={20} color="#0d9488" />
          </div>

          <div>
            <label style={{ fontSize: "0.75rem", fontWeight: "700", color: "#64748b", display: "block", marginBottom: "0.3rem" }}>Region / State B</label>
            <select
              value={stateB}
              onChange={(e) => setStateB(e.target.value)}
              style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "10px", border: "1px solid #cbd5e1", fontSize: "0.9rem", fontWeight: "700" }}
            >
              {(statesList.length > 0 ? statesList : ["Kerala", "Karnataka", "Maharashtra", "Gujarat", "Bihar", "Uttar Pradesh"]).map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        {/* COMPARISON MATRIX TABLE */}
        <div style={{ border: "1px solid #e2e8f0", borderRadius: "14px", overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
            <thead>
              <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0", textAlign: "left" }}>
                <th style={{ padding: "0.8rem 1rem", width: "35%" }}>Metric (NFHS-5)</th>
                <th style={{ padding: "0.8rem 1rem", background: `${colorA}10`, borderLeft: `3px solid ${colorA}` }}>
                  <strong style={{ color: "#0f172a", fontSize: "1rem" }}>{statsA.name}</strong>
                </th>
                <th style={{ padding: "0.8rem 1rem", background: `${colorB}10`, borderLeft: `3px solid ${colorB}` }}>
                  <strong style={{ color: "#0f172a", fontSize: "1rem" }}>{statsB.name}</strong>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                <td style={{ padding: "0.75rem 1rem", fontWeight: "700", color: "#334155" }}>Overall Risk Score</td>
                <td style={{ padding: "0.75rem 1rem", fontWeight: "800", color: colorA, fontSize: "1.1rem" }}>
                  {statsA.risk_score} / 100 ({statsA.risk_category})
                </td>
                <td style={{ padding: "0.75rem 1rem", fontWeight: "800", color: colorB, fontSize: "1.1rem" }}>
                  {statsB.risk_score} / 100 ({statsB.risk_category})
                </td>
              </tr>

              <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                <td style={{ padding: "0.75rem 1rem", color: "#475569" }}>Stunting (Height-for-Age)</td>
                <td style={{ padding: "0.75rem 1rem", fontWeight: "700" }}>{statsA.indicators?.stunting || 34.6}%</td>
                <td style={{ padding: "0.75rem 1rem", fontWeight: "700" }}>{statsB.indicators?.stunting || 23.4}%</td>
              </tr>

              <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                <td style={{ padding: "0.75rem 1rem", color: "#475569" }}>Wasting (Weight-for-Height)</td>
                <td style={{ padding: "0.75rem 1rem", fontWeight: "700" }}>{statsA.indicators?.wasting || 19.2}%</td>
                <td style={{ padding: "0.75rem 1rem", fontWeight: "700" }}>{statsB.indicators?.wasting || 15.3}%</td>
              </tr>

              <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                <td style={{ padding: "0.75rem 1rem", color: "#475569" }}>Underweight (Weight-for-Age)</td>
                <td style={{ padding: "0.75rem 1rem", fontWeight: "700" }}>{statsA.indicators?.underweight || 31.3}%</td>
                <td style={{ padding: "0.75rem 1rem", fontWeight: "700" }}>{statsB.indicators?.underweight || 19.7}%</td>
              </tr>

              <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                <td style={{ padding: "0.75rem 1rem", color: "#475569" }}>Child Anemia (&lt;11.0 g/dL)</td>
                <td style={{ padding: "0.75rem 1rem", fontWeight: "700", color: "#991b1b" }}>{statsA.indicators?.child_anemia || 64.6}%</td>
                <td style={{ padding: "0.75rem 1rem", fontWeight: "700", color: "#991b1b" }}>{statsB.indicators?.child_anemia || 39.4}%</td>
              </tr>

              <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                <td style={{ padding: "0.75rem 1rem", color: "#475569" }}>Primary Intervention Strategy</td>
                <td style={{ padding: "0.75rem 1rem", fontSize: "0.78rem", color: "#0d9488", fontWeight: "700" }}>
                  {statsA.recommended_interventions?.[0] || "SAM Referral & NRC Support"}
                </td>
                <td style={{ padding: "0.75rem 1rem", fontSize: "0.78rem", color: "#0d9488", fontWeight: "700" }}>
                  {statsB.recommended_interventions?.[0] || "Anganwadi Counseling"}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default CompareModal;
