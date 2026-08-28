import React from "react";
import { Globe, Building2, MapPin, Database, CheckCircle2, ShieldAlert, Activity } from "lucide-react";
import { RISK_COLORS } from "../utils/geoNormalization";

function RiskOverviewPanel({
  indiaOverview,
  summaryData,
  currentLevel = "India (National Level)",
  selectedState = "",
  selectedDistrict = "",
  locationStats = null
}) {
  const totalStates = indiaOverview?.total_states || 36;
  const totalDistricts = indiaOverview?.total_districts || 707;
  const totalLocalBodies = indiaOverview?.total_local_bodies || 2796;
  const totalWards = indiaOverview?.total_wards || 13433;

  const dist = summaryData?.district_risk_distribution || locationStats?.risk_distribution || {
    LOW: 75,
    MODERATE: 153,
    HIGH: 210,
    SEVERE: 269
  };

  const highRiskCount = dist.HIGH || 210;
  const severeRiskCount = dist.SEVERE || 269;
  const avgRiskScore = locationStats?.overall_risk_score ?? (summaryData?.average_risk_score || 39.4);

  const totalEvaluated = (dist.LOW || 0) + (dist.MODERATE || 0) + (dist.HIGH || 0) + (dist.SEVERE || 0) || 707;

  return (
    <div className="risk-overview-panel-card" style={{ background: "#ffffff", borderRadius: "16px", padding: "1.25rem 1.5rem", border: "1px solid #e2e8f0", boxShadow: "0 4px 14px rgba(0,0,0,0.03)", display: "flex", flexDirection: "column", gap: "1rem" }}>
      {/* HEADER & METADATA BAR */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #f1f5f9", paddingBottom: "0.75rem", flexWrap: "wrap", gap: "0.5rem" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", color: "#0d9488", fontSize: "0.75rem", fontWeight: "800", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            <Globe size={14} /> National Spatial Overview
          </div>
          <h3 style={{ margin: "0.2rem 0 0 0", fontSize: "1.15rem", fontWeight: "800", color: "#0f172a" }}>
            {selectedDistrict ? selectedDistrict : (selectedState ? selectedState : "India Malnutrition Risk Intelligence")}
          </h3>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
          <span style={{ fontSize: "0.72rem", fontWeight: "700", background: "#f8fafc", color: "#475569", padding: "4px 10px", borderRadius: "12px", border: "1px solid #cbd5e1" }}>
            NFHS-5 (2019–2021) • 36 States/UTs • 707 Districts
          </span>
          <span style={{ fontSize: "0.72rem", fontWeight: "800", background: "#f0fdf4", color: "#166534", padding: "4px 10px", borderRadius: "12px", border: "1px solid #bbf7d0", display: "flex", alignItems: "center", gap: "0.3rem" }}>
            <CheckCircle2 size={13} /> Active GeoJSON
          </span>
        </div>
      </div>

      {/* 4 FLOATING KPI OVERLAY CARDS */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.85rem" }}>
        <div style={{ background: "#f8fafc", padding: "0.85rem", borderRadius: "14px", border: "1px solid #e2e8f0", textAlign: "center" }}>
          <span style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: "700", display: "block", textTransform: "uppercase" }}>Total Districts</span>
          <strong style={{ fontSize: "1.3rem", color: "#0f172a", fontWeight: "800" }}>{totalDistricts}</strong>
          <span style={{ fontSize: "0.68rem", color: "#94a3b8", display: "block" }}>All 36 States/UTs</span>
        </div>

        <div style={{ background: "#fff7ed", padding: "0.85rem", borderRadius: "14px", border: "1px solid #fed7aa", textAlign: "center" }}>
          <span style={{ fontSize: "0.72rem", color: "#c2410c", fontWeight: "700", display: "block", textTransform: "uppercase" }}>High Risk Areas</span>
          <strong style={{ fontSize: "1.3rem", color: RISK_COLORS.HIGH, fontWeight: "800" }}>{highRiskCount}</strong>
          <span style={{ fontSize: "0.68rem", color: "#ea580c", display: "block" }}>Risk Index 36–50</span>
        </div>

        <div style={{ background: "#fef2f2", padding: "0.85rem", borderRadius: "14px", border: "1px solid #fecdd3", textAlign: "center" }}>
          <span style={{ fontSize: "0.72rem", color: "#991b1b", fontWeight: "700", display: "block", textTransform: "uppercase" }}>Severe Risk Areas</span>
          <strong style={{ fontSize: "1.3rem", color: RISK_COLORS.SEVERE, fontWeight: "800" }}>{severeRiskCount}</strong>
          <span style={{ fontSize: "0.68rem", color: "#dc2626", display: "block" }}>Risk Index &gt; 50</span>
        </div>

        <div style={{ background: "#f0fdf4", padding: "0.85rem", borderRadius: "14px", border: "1px solid #bbf7d0", textAlign: "center" }}>
          <span style={{ fontSize: "0.72rem", color: "#166534", fontWeight: "700", display: "block", textTransform: "uppercase" }}>Average Risk Score</span>
          <strong style={{ fontSize: "1.3rem", color: "#0f172a", fontWeight: "800" }}>{avgRiskScore}</strong>
          <span style={{ fontSize: "0.68rem", color: "#16a34a", display: "block" }}>National Benchmark</span>
        </div>
      </div>

      {/* RISK TIER DISTRIBUTION BAR */}
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", fontWeight: "700", color: "#334155", marginBottom: "0.4rem" }}>
          <span>Risk Category Breakdown</span>
          <span style={{ color: "#64748b", fontSize: "0.75rem" }}>{totalEvaluated} Total Evaluated Regions</span>
        </div>

        {/* STACKED BAR CHART */}
        <div style={{ width: "100%", height: "10px", background: "#f1f5f9", borderRadius: "10px", overflow: "hidden", display: "flex", marginBottom: "0.6rem" }}>
          <div style={{ width: `${((dist.LOW || 0) / totalEvaluated) * 100}%`, background: RISK_COLORS.LOW, height: "100%" }} title={`Low: ${dist.LOW}`} />
          <div style={{ width: `${((dist.MODERATE || 0) / totalEvaluated) * 100}%`, background: RISK_COLORS.MODERATE, height: "100%" }} title={`Moderate: ${dist.MODERATE}`} />
          <div style={{ width: `${((dist.HIGH || 0) / totalEvaluated) * 100}%`, background: RISK_COLORS.HIGH, height: "100%" }} title={`High: ${dist.HIGH}`} />
          <div style={{ width: `${((dist.SEVERE || 0) / totalEvaluated) * 100}%`, background: RISK_COLORS.SEVERE, height: "100%" }} title={`Severe: ${dist.SEVERE}`} />
        </div>

        {/* TIER BADGES */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.5rem", fontSize: "0.75rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: RISK_COLORS.LOW }} />
            <span style={{ color: "#475569" }}>Low: <strong>{dist.LOW || 0}</strong></span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: RISK_COLORS.MODERATE }} />
            <span style={{ color: "#475569" }}>Mod: <strong>{dist.MODERATE || 0}</strong></span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: RISK_COLORS.HIGH }} />
            <span style={{ color: "#475569" }}>High: <strong>{dist.HIGH || 0}</strong></span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: RISK_COLORS.SEVERE }} />
            <span style={{ color: "#475569" }}>Severe: <strong>{dist.SEVERE || 0}</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RiskOverviewPanel;
