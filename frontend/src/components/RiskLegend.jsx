import React from "react";

function RiskLegend() {
  return (
    <div className="risk-legend-box">
      <h4 style={{ margin: "0 0 0.5rem 0", fontSize: "0.85rem", fontWeight: "700", color: "#1e293b" }}>
        Malnutrition Risk Tiers
      </h4>
      <div className="legend-items" style={{ display: "flex", flexDirection: "column", gap: "0.3rem", fontSize: "0.8rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span style={{ width: "12px", height: "12px", borderRadius: "50%", background: "#22c55e", display: "inline-block" }} />
          <span><strong>Low Risk</strong> (0 – 20.0)</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span style={{ width: "12px", height: "12px", borderRadius: "50%", background: "#eab308", display: "inline-block" }} />
          <span><strong>Moderate Risk</strong> (20.1 – 35.0)</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span style={{ width: "12px", height: "12px", borderRadius: "50%", background: "#f97316", display: "inline-block" }} />
          <span><strong>High Risk</strong> (35.1 – 50.0)</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span style={{ width: "12px", height: "12px", borderRadius: "50%", background: "#ef4444", display: "inline-block" }} />
          <span><strong>Severe Risk</strong> (&gt; 50.0)</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span style={{ width: "12px", height: "12px", borderRadius: "50%", background: "#94a3b8", display: "inline-block" }} />
          <span><strong>Insufficient Data</strong> (Data Pending)</span>
        </div>
      </div>
    </div>
  );
}

export default RiskLegend;
