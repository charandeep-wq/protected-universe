import React from "react";
import { AlertTriangle, ArrowRight, ShieldAlert } from "lucide-react";
import { toCanonicalStateName, getRiskColor } from "../utils/geoNormalization";

function TopRiskStatesPanel({ statesList = [], mapRegions = [], onSelectState = () => {} }) {
  // Compute top risk states by sorting regions or fallback states
  const topStates = React.useMemo(() => {
    if (!mapRegions || mapRegions.length === 0) return [];
    
    return [...mapRegions]
      .sort((a, b) => (b.risk_score || 0) - (a.risk_score || 0))
      .slice(0, 6)
      .map((r, idx) => ({
        rank: r.rank || idx + 1,
        name: toCanonicalStateName(r.name || r.state),
        risk_score: r.risk_score,
        risk_category: r.risk_category || "HIGH",
        stunting: r.indicators?.stunting || 34.6,
        child_anemia: r.indicators?.child_anemia || 64.6
      }));
  }, [mapRegions]);

  if (topStates.length === 0) return null;

  return (
    <div className="top-risk-states-panel" style={{ background: "#ffffff", borderRadius: "16px", padding: "1.25rem 1.5rem", border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgba(0,0,0,0.03)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.85rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <AlertTriangle size={18} color="#dc2626" />
          <h3 style={{ fontSize: "1.05rem", fontWeight: "800", color: "#0f172a", margin: 0 }}>
            Highest Risk States Priority Index
          </h3>
        </div>
        <span style={{ fontSize: "0.72rem", background: "#fef2f2", color: "#dc2626", padding: "2px 8px", borderRadius: "12px", fontWeight: "800", border: "1px solid #fecdd3" }}>
          NFHS-5 Ranked
        </span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.75rem" }}>
        {topStates.map((st, idx) => {
          const color = getRiskColor(st.risk_score, st.risk_category);
          return (
            <div
              key={st.name}
              onClick={() => onSelectState(st.name)}
              style={{
                background: "#f8fafc",
                borderRadius: "12px",
                padding: "0.85rem",
                border: `1px solid ${color}33`,
                borderLeft: `4px solid ${color}`,
                cursor: "pointer",
                transition: "all 0.2s ease"
              }}
              className="top-state-card"
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                <span style={{ fontSize: "0.72rem", fontWeight: "800", color: "#64748b" }}>
                  #{idx + 1} STATE
                </span>
                <span style={{ fontSize: "0.72rem", fontWeight: "800", color, background: `${color}15`, padding: "1px 6px", borderRadius: "8px" }}>
                  {st.risk_category}
                </span>
              </div>

              <strong style={{ fontSize: "0.95rem", color: "#0f172a", display: "block", marginBottom: "4px" }}>
                {st.name}
              </strong>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.8rem" }}>
                <span style={{ color: "#475569" }}>Risk Index:</span>
                <strong style={{ color: "#0f172a", fontWeight: "800" }}>{st.risk_score} / 100</strong>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default TopRiskStatesPanel;
