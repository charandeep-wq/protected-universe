import React, { useState } from "react";
import { AlertTriangle, ChevronDown, ChevronUp, MapPin, ArrowRight } from "lucide-react";
import { toCanonicalStateName, getRiskColor } from "../utils/geoNormalization";

function TopRiskAreasPanel({ topAreas = [], onSelectArea = () => {} }) {
  const [isExpanded, setIsExpanded] = useState(true);

  if (!topAreas || topAreas.length === 0) return null;

  return (
    <div className="top-risk-areas-panel-card" style={{ background: "#ffffff", borderRadius: "16px", padding: "1.25rem 1.5rem", border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgba(0,0,0,0.03)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }} onClick={() => setIsExpanded(!isExpanded)}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <AlertTriangle size={18} color="#dc2626" />
          <h3 style={{ fontSize: "1.05rem", fontWeight: "800", color: "#0f172a", margin: 0 }}>
            Top National High-Risk Priority Districts
          </h3>
          <span style={{ fontSize: "0.72rem", background: "#fef2f2", color: "#dc2626", padding: "2px 8px", borderRadius: "12px", fontWeight: "800", border: "1px solid #fecdd3" }}>
            {topAreas.length} Areas
          </span>
        </div>

        <button style={{ background: "none", border: "none", cursor: "pointer", color: "#64748b", display: "flex", alignItems: "center" }}>
          {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>
      </div>

      {isExpanded && (
        <div style={{ marginTop: "1rem", overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.83rem" }}>
            <thead>
              <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0", textAlign: "left", color: "#64748b" }}>
                <th style={{ padding: "0.6rem" }}>Rank</th>
                <th style={{ padding: "0.6rem" }}>District</th>
                <th style={{ padding: "0.6rem" }}>State</th>
                <th style={{ padding: "0.6rem" }}>Risk Score</th>
                <th style={{ padding: "0.6rem" }}>Stunting</th>
                <th style={{ padding: "0.6rem" }}>Child Anemia</th>
                <th style={{ padding: "0.6rem", textAlign: "right" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {topAreas.map((area, idx) => {
                const color = getRiskColor(area.risk_score, "SEVERE");
                return (
                  <tr
                    key={area.district || idx}
                    onClick={() => onSelectArea(area)}
                    style={{ borderBottom: "1px solid #f1f5f9", cursor: "pointer", transition: "background 0.15s ease" }}
                    className="top-risk-row"
                  >
                    <td style={{ padding: "0.65rem" }}>
                      <span style={{ width: "22px", height: "22px", borderRadius: "50%", background: idx < 3 ? "#fef2f2" : "#f1f5f9", color: idx < 3 ? "#dc2626" : "#475569", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: "800", fontSize: "0.75rem" }}>
                        #{idx + 1}
                      </span>
                    </td>
                    <td style={{ padding: "0.65rem" }}>
                      <strong style={{ color: "#0f172a" }}>{area.district}</strong>
                    </td>
                    <td style={{ padding: "0.65rem", color: "#475569" }}>
                      {toCanonicalStateName(area.state)}
                    </td>
                    <td style={{ padding: "0.65rem" }}>
                      <span style={{ fontWeight: "800", color, background: `${color}15`, padding: "2px 8px", borderRadius: "10px" }}>
                        {area.risk_score} / 100
                      </span>
                    </td>
                    <td style={{ padding: "0.65rem", fontWeight: "600", color: "#334155" }}>
                      {area.stunting}%
                    </td>
                    <td style={{ padding: "0.65rem", fontWeight: "600", color: "#334155" }}>
                      {area.child_anemia}%
                    </td>
                    <td style={{ padding: "0.65rem", textAlign: "right" }}>
                      <span style={{ fontSize: "0.75rem", fontWeight: "800", color: "#0d9488", display: "inline-flex", alignItems: "center", gap: "0.2rem" }}>
                        Inspect <ArrowRight size={13} />
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default TopRiskAreasPanel;
