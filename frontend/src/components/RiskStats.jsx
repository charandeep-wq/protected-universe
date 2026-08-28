import React from "react";
import { Users, CheckCircle, Activity, AlertTriangle, ShieldAlert, Globe, MapPin, Layers } from "lucide-react";

function RiskStats({ indiaOverview, summaryData, currentLevel = "India" }) {
  if (!indiaOverview) return null;

  const totalStates = indiaOverview.total_states || 36;
  const totalDistricts = indiaOverview.total_districts || 707;
  const totalWards = indiaOverview.total_wards || 13433;
  const riskCounts = indiaOverview.risk_counts || { low: 75, moderate: 153, high: 210, severe: 269 };
  const indicators = indiaOverview.national_indicators || { stunting: 33.5, wasting: 18.6, underweight: 29.5, child_anemia: 65.8 };

  return (
    <div className="risk-stats-container" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {/* SCOPE & ADMINISTRATIVE SUMMARY HEADER */}
      <div className="risk-stats-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#ffffff", padding: "1rem 1.25rem", borderRadius: "14px", border: "1px solid #e2e8f0", boxShadow: "0 2px 8px rgba(0,0,0,0.02)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
          <Globe size={20} className="icon-teal" />
          <div>
            <strong style={{ fontSize: "1.05rem", color: "#0f172a", display: "block" }}>
              {currentLevel === "India" ? "India National Public Health Overview" : `${currentLevel} Risk Summary`}
            </strong>
            <span style={{ fontSize: "0.78rem", color: "#64748b" }}>
              Survey: NFHS-5 (2019–2021) Factsheet Indicators & GoI LGD Administrative Boundaries
            </span>
          </div>
        </div>

        <div style={{ display: "flex", gap: "0.75rem" }}>
          <span style={{ fontSize: "0.8rem", fontWeight: "700", background: "#f1f5f9", color: "#334155", padding: "4px 12px", borderRadius: "20px", border: "1px solid #cbd5e1" }}>
            States: <strong>{totalStates}</strong>
          </span>
          <span style={{ fontSize: "0.8rem", fontWeight: "700", background: "#f1f5f9", color: "#334155", padding: "4px 12px", borderRadius: "20px", border: "1px solid #cbd5e1" }}>
            Districts: <strong>{totalDistricts}</strong>
          </span>
          <span style={{ fontSize: "0.8rem", fontWeight: "700", background: "#f1f5f9", color: "#334155", padding: "4px 12px", borderRadius: "20px", border: "1px solid #cbd5e1" }}>
            Wards: <strong>{totalWards.toLocaleString()}</strong>
          </span>
        </div>
      </div>

      {/* 4 RISK TIER DISTRIBUTION SUMMARY CARDS */}
      <div className="risk-stats-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1rem" }}>
        <div className="stat-card stat-low" style={{ background: "#ffffff", padding: "1.1rem", borderRadius: "14px", border: "1px solid #e2e8f0", borderLeft: "4px solid #16a34a", boxShadow: "0 4px 12px rgba(0,0,0,0.03)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
            <span style={{ fontSize: "0.78rem", fontWeight: "700", color: "#166534", textTransform: "uppercase" }}>LOW RISK (0–20)</span>
            <CheckCircle size={18} color="#16a34a" />
          </div>
          <strong style={{ fontSize: "1.8rem", fontWeight: "800", color: "#0f172a", display: "block", lineHeight: "1" }}>
            {riskCounts.low}
          </strong>
          <span style={{ fontSize: "0.75rem", color: "#64748b", display: "block", marginTop: "4px" }}>
            Districts in Low Risk Threshold
          </span>
        </div>

        <div className="stat-card stat-moderate" style={{ background: "#ffffff", padding: "1.1rem", borderRadius: "14px", border: "1px solid #e2e8f0", borderLeft: "4px solid #d97706", boxShadow: "0 4px 12px rgba(0,0,0,0.03)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
            <span style={{ fontSize: "0.78rem", fontWeight: "700", color: "#92400e", textTransform: "uppercase" }}>MODERATE RISK (21–35)</span>
            <Activity size={18} color="#d97706" />
          </div>
          <strong style={{ fontSize: "1.8rem", fontWeight: "800", color: "#0f172a", display: "block", lineHeight: "1" }}>
            {riskCounts.moderate}
          </strong>
          <span style={{ fontSize: "0.75rem", color: "#64748b", display: "block", marginTop: "4px" }}>
            Districts Needing MAM Support
          </span>
        </div>

        <div className="stat-card stat-high" style={{ background: "#ffffff", padding: "1.1rem", borderRadius: "14px", border: "1px solid #e2e8f0", borderLeft: "4px solid #ea580c", boxShadow: "0 4px 12px rgba(0,0,0,0.03)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
            <span style={{ fontSize: "0.78rem", fontWeight: "700", color: "#9a3412", textTransform: "uppercase" }}>HIGH RISK (36–50)</span>
            <AlertTriangle size={18} color="#ea580c" />
          </div>
          <strong style={{ fontSize: "1.8rem", fontWeight: "800", color: "#0f172a", display: "block", lineHeight: "1" }}>
            {riskCounts.high}
          </strong>
          <span style={{ fontSize: "0.75rem", color: "#64748b", display: "block", marginTop: "4px" }}>
            Priority Target Districts
          </span>
        </div>

        <div className="stat-card stat-severe" style={{ background: "#ffffff", padding: "1.1rem", borderRadius: "14px", border: "1px solid #e2e8f0", borderLeft: "4px solid #dc2626", boxShadow: "0 4px 12px rgba(0,0,0,0.03)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
            <span style={{ fontSize: "0.78rem", fontWeight: "700", color: "#991b1b", textTransform: "uppercase" }}>SEVERE RISK (&gt;50)</span>
            <ShieldAlert size={18} color="#dc2626" />
          </div>
          <strong style={{ fontSize: "1.8rem", fontWeight: "800", color: "#dc2626", display: "block", lineHeight: "1" }}>
            {riskCounts.severe}
          </strong>
          <span style={{ fontSize: "0.75rem", color: "#64748b", display: "block", marginTop: "4px" }}>
            Critical Referral Districts
          </span>
        </div>
      </div>

      {/* NATIONAL HEALTH INDICATOR CARDS */}
      <div className="national-indicators-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1rem" }}>
        <div style={{ background: "#ffffff", padding: "0.85rem 1.1rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
          <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "600", display: "block" }}>National Stunting Rate</span>
          <strong style={{ fontSize: "1.2rem", color: "#0f172a", fontWeight: "800" }}>{indicators.stunting}%</strong>
        </div>

        <div style={{ background: "#ffffff", padding: "0.85rem 1.1rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
          <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "600", display: "block" }}>National Wasting Rate</span>
          <strong style={{ fontSize: "1.2rem", color: "#0f172a", fontWeight: "800" }}>{indicators.wasting}%</strong>
        </div>

        <div style={{ background: "#ffffff", padding: "0.85rem 1.1rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
          <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "600", display: "block" }}>National Underweight Rate</span>
          <strong style={{ fontSize: "1.2rem", color: "#0f172a", fontWeight: "800" }}>{indicators.underweight}%</strong>
        </div>

        <div style={{ background: "#ffffff", padding: "0.85rem 1.1rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
          <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "600", display: "block" }}>Child Anemia Prevalence</span>
          <strong style={{ fontSize: "1.2rem", color: "#dc2626", fontWeight: "800" }}>{indicators.child_anemia}%</strong>
        </div>
      </div>
    </div>
  );
}

export default RiskStats;
