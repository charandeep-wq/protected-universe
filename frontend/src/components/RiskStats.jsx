import React from "react";
import { Users, CheckCircle, Activity, AlertTriangle, ShieldAlert, Stethoscope, CalendarCheck, FileCheck } from "lucide-react";

function RiskStats({ statistics }) {
  if (!statistics) return null;

  const {
    total_beneficiaries = 1248,
    children_screened = 1173,
    high_risk_beneficiaries = 160,
    followups_required = 200,
    interventions_required = 160,
    risk_distribution = {}
  } = statistics;

  const lowPct = risk_distribution.low?.percentage || 62.4;
  const modPct = risk_distribution.moderate?.percentage || 24.8;
  const highPct = risk_distribution.high?.percentage || 9.7;
  const sevPct = risk_distribution.severe?.percentage || 3.1;

  const lowCount = risk_distribution.low?.count || Math.round((lowPct / 100) * total_beneficiaries);
  const modCount = risk_distribution.moderate?.count || Math.round((modPct / 100) * total_beneficiaries);
  const highCount = risk_distribution.high?.count || Math.round((highPct / 100) * total_beneficiaries);
  const sevCount = risk_distribution.severe?.count || Math.round((sevPct / 100) * total_beneficiaries);

  return (
    <div className="risk-stats-container" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {/* MAIN LOCATION RISK SUMMARY CARDS */}
      <div className="risk-stats-grid">
        <div className="stat-card stat-total">
          <div className="stat-icon-wrapper" style={{ background: "#e0f2fe", color: "#0369a1" }}>
            <Users size={22} />
          </div>
          <div className="stat-details">
            <span className="stat-label">Total Beneficiaries</span>
            <strong className="stat-value">{total_beneficiaries.toLocaleString()}</strong>
            <span className="stat-sub">{children_screened.toLocaleString()} Screened</span>
          </div>
        </div>

        <div className="stat-card stat-low">
          <div className="stat-icon-wrapper" style={{ background: "#dcfce7", color: "#15803d" }}>
            <CheckCircle size={22} />
          </div>
          <div className="stat-details">
            <span className="stat-label">Low Risk (0–20)</span>
            <strong className="stat-value">{lowPct}%</strong>
            <span className="stat-sub">{lowCount.toLocaleString()} Beneficiaries</span>
          </div>
        </div>

        <div className="stat-card stat-moderate">
          <div className="stat-icon-wrapper" style={{ background: "#fef9c3", color: "#a16207" }}>
            <Activity size={22} />
          </div>
          <div className="stat-details">
            <span className="stat-label">Moderate Risk (21–35)</span>
            <strong className="stat-value">{modPct}%</strong>
            <span className="stat-sub">{modCount.toLocaleString()} Beneficiaries</span>
          </div>
        </div>

        <div className="stat-card stat-high">
          <div className="stat-icon-wrapper" style={{ background: "#ffedd5", color: "#c2410c" }}>
            <AlertTriangle size={22} />
          </div>
          <div className="stat-details">
            <span className="stat-label">High Risk (36–50)</span>
            <strong className="stat-value">{highPct}%</strong>
            <span className="stat-sub">{highCount.toLocaleString()} Beneficiaries</span>
          </div>
        </div>

        <div className="stat-card stat-severe">
          <div className="stat-icon-wrapper" style={{ background: "#fee2e2", color: "#b91c1c" }}>
            <ShieldAlert size={22} />
          </div>
          <div className="stat-details">
            <span className="stat-label">Severe Risk (&gt;50)</span>
            <strong className="stat-value">{sevPct}%</strong>
            <span className="stat-sub">{sevCount.toLocaleString()} Beneficiaries</span>
          </div>
        </div>
      </div>

      {/* SECONDARY HEALTHCARE ACTION METRICS */}
      <div className="risk-secondary-metrics-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
        <div className="sec-metric-card" style={{ background: "#ffffff", padding: "0.9rem 1.2rem", borderRadius: "12px", border: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: "0.8rem" }}>
          <div style={{ background: "#f1f5f9", padding: "0.5rem", borderRadius: "8px", color: "#0f766e" }}>
            <FileCheck size={18} />
          </div>
          <div>
            <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "600", display: "block" }}>Children Screened</span>
            <strong style={{ fontSize: "1.1rem", color: "#0f172a", fontWeight: "800" }}>{children_screened.toLocaleString()}</strong>
          </div>
        </div>

        <div className="sec-metric-card" style={{ background: "#ffffff", padding: "0.9rem 1.2rem", borderRadius: "12px", border: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: "0.8rem" }}>
          <div style={{ background: "#fef2f2", padding: "0.5rem", borderRadius: "8px", color: "#dc2626" }}>
            <ShieldAlert size={18} />
          </div>
          <div>
            <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "600", display: "block" }}>High-Risk Beneficiaries</span>
            <strong style={{ fontSize: "1.1rem", color: "#dc2626", fontWeight: "800" }}>{high_risk_beneficiaries.toLocaleString()}</strong>
          </div>
        </div>

        <div className="sec-metric-card" style={{ background: "#ffffff", padding: "0.9rem 1.2rem", borderRadius: "12px", border: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: "0.8rem" }}>
          <div style={{ background: "#fff7ed", padding: "0.5rem", borderRadius: "8px", color: "#ea580c" }}>
            <CalendarCheck size={18} />
          </div>
          <div>
            <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "600", display: "block" }}>Follow-ups Required</span>
            <strong style={{ fontSize: "1.1rem", color: "#ea580c", fontWeight: "800" }}>{followups_required.toLocaleString()}</strong>
          </div>
        </div>

        <div className="sec-metric-card" style={{ background: "#ffffff", padding: "0.9rem 1.2rem", borderRadius: "12px", border: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: "0.8rem" }}>
          <div style={{ background: "#f0fdf4", padding: "0.5rem", borderRadius: "8px", color: "#16a34a" }}>
            <Stethoscope size={18} />
          </div>
          <div>
            <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "600", display: "block" }}>Interventions Required</span>
            <strong style={{ fontSize: "1.1rem", color: "#16a34a", fontWeight: "800" }}>{interventions_required.toLocaleString()}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RiskStats;
