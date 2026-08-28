import React from "react";
import { RISK_COLORS } from "../utils/geoNormalization";
import { Filter, RotateCcw } from "lucide-react";

function RiskLegend({ activeFilter = "all", onSelectFilter = () => {} }) {
  const tiers = [
    { key: "LOW", label: "LOW", range: "0–20", color: RISK_COLORS.LOW, textColor: "#166534" },
    { key: "MODERATE", label: "MODERATE", range: "21–35", color: RISK_COLORS.MODERATE, textColor: "#92400e" },
    { key: "HIGH", label: "HIGH", range: "36–50", color: RISK_COLORS.HIGH, textColor: "#9a3412" },
    { key: "SEVERE", label: "SEVERE", range: "> 50", color: RISK_COLORS.SEVERE, textColor: "#991b1b" }
  ];

  return (
    <div className="risk-legend-box" style={{ background: "#ffffff", padding: "1rem 1.25rem", borderRadius: "14px", border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgba(0,0,0,0.03)", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h4 style={{ margin: 0, fontSize: "0.8rem", fontWeight: "800", color: "#0f172a", textTransform: "uppercase", letterSpacing: "0.04em" }}>
          RISK LEVEL PALETTE
        </h4>
        {activeFilter !== "all" && (
          <button
            onClick={() => onSelectFilter("all")}
            style={{ background: "#f1f5f9", border: "none", borderRadius: "10px", padding: "2px 8px", fontSize: "0.72rem", fontWeight: "700", color: "#0d9488", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.2rem" }}
          >
            <RotateCcw size={12} /> Clear Filter
          </button>
        )}
      </div>

      <div className="legend-items" style={{ display: "flex", flexDirection: "column", gap: "0.4rem", fontSize: "0.82rem" }}>
        {tiers.map((tier) => {
          const isSelected = activeFilter === tier.key.toLowerCase() || activeFilter === tier.key;
          return (
            <div
              key={tier.key}
              onClick={() => onSelectFilter(isSelected ? "all" : tier.key.toLowerCase())}
              style={{
                display: "flex",
                alignItems: "center",
                justify: "space-between",
                padding: "0.35rem 0.6rem",
                borderRadius: "8px",
                cursor: "pointer",
                background: isSelected ? `${tier.color}15` : "transparent",
                border: isSelected ? `1.5px solid ${tier.color}` : "1px solid transparent",
                transition: "all 0.15s ease"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <span style={{ width: "12px", height: "12px", borderRadius: "50%", background: tier.color, display: "inline-block" }} />
                <span style={{ fontWeight: "700", color: tier.textColor }}>{tier.label}</span>
              </div>
              <span style={{ color: "#64748b", fontWeight: "600", fontSize: "0.78rem" }}>{tier.range}</span>
            </div>
          );
        })}

        <div style={{ borderTop: "1px solid #f1f5f9", paddingTop: "0.4rem", marginTop: "0.2rem", display: "flex", justifyContent: "space-between", fontSize: "0.74rem", color: "#64748b" }}>
          <span>💡 <strong>Hover</strong> for details</span>
          <span><strong>Click</strong> to filter map</span>
        </div>
      </div>
    </div>
  );
}

export default RiskLegend;
