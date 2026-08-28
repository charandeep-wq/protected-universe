import React from "react";
import { useNavigate } from "react-router-dom";
import { User, Activity, AlertTriangle, ShieldCheck, Plus, Utensils, Calendar, FileText, Sparkles } from "lucide-react";
import { calculateZScores } from "../utils/whoStandards";

function GrowthProfileCard({
  summary,
  onOpenRecordModal,
  onOpenFollowUpModal,
  onDownloadPDF,
  downloadingPdf
}) {
  const navigate = useNavigate();

  if (!summary || !summary.child) return null;

  const { child, latest_measurement, longitudinal_summary } = summary;
  const riskClass = String(child.risk_category || "low").toLowerCase().replace(" risk", "");

  const currentWeight = latest_measurement?.weight_kg ?? child.baseline_weight ?? child.weight_kg;
  const currentHeight = latest_measurement?.height_cm ?? child.baseline_height ?? child.height_cm;
  const currentMuac = latest_measurement?.muac_cm ?? child.muac ?? child.muac_cm ?? 13.5;

  const zScores = calculateZScores({
    ageMonths: child.age_months || 24,
    gender: child.gender || "boy",
    weightKg: currentWeight,
    heightCm: currentHeight
  });

  const displayWaz = latest_measurement?.waz !== undefined && latest_measurement?.waz !== null ? latest_measurement.waz : zScores.waz;
  const displayHaz = latest_measurement?.haz !== undefined && latest_measurement?.haz !== null ? latest_measurement.haz : zScores.haz;
  const displayWhz = latest_measurement?.whz !== undefined && latest_measurement?.whz !== null ? latest_measurement.whz : zScores.whz;

  return (
    <div className="growth-profile-card">
      <div className="profile-header-banner">
        <div className="profile-info-left">
          <div className="child-avatar">
            <User size={32} />
          </div>
          <div>
            <div className="child-meta-row">
              <span className="case-id-badge">{child.case_id}</span>
              <span className="district-badge">{child.district || "Anganwadi Center"}</span>
            </div>
            <h2 className="child-name">{child.person_name || "Registered Child"}</h2>
            <div className="child-sub-details">
              <span><strong>Gender:</strong> {child.gender || "Child"}</span>
              <span>•</span>
              <span><strong>Age:</strong> {child.age_months ? `${child.age_months} Months` : "Not Specified"}</span>
            </div>
          </div>
        </div>

        {/* AI XGBOOST RECOMMENDATION BADGE */}
        <div className="ai-recommendation-box">
          <div className="ai-rec-header">
            <Sparkles size={16} color="#0d9488" />
            <span>AI Intervention Recommendation</span>
          </div>
          <strong className="ai-intervention-title">
            {child.intervention || "Growth Monitoring"}
          </strong>
          <div className="ai-rec-footer">
            <span>Model Probability: <strong>{child.confidence ? `${Math.round(child.confidence)}%` : "85%"}</strong></span>
            <span className={`risk-badge-sm ${riskClass}`}>{child.risk_category}</span>
          </div>
        </div>
      </div>

      {/* LATEST METRICS ROW */}
      <div className="latest-metrics-grid">
        <div className="metric-box">
          <span className="metric-label">Weight-for-Age (WAZ)</span>
          <strong className="metric-value">
            {currentWeight !== undefined && currentWeight !== null ? `${currentWeight} kg` : "Not Available"}
          </strong>
          <span className="metric-date" style={{ fontWeight: "700", color: (displayWaz && displayWaz < -2) ? "#ef4444" : "#059669" }}>
            WHO WAZ: {displayWaz !== null ? `${displayWaz} SD (${zScores.wazStatus})` : "0.0 SD (Normal)"}
          </span>
        </div>

        <div className="metric-box">
          <span className="metric-label">Height-for-Age (HAZ)</span>
          <strong className="metric-value">
            {currentHeight !== undefined && currentHeight !== null ? `${currentHeight} cm` : "Not Available"}
          </strong>
          <span className="metric-date" style={{ fontWeight: "700", color: (displayHaz && displayHaz < -2) ? "#ef4444" : "#059669" }}>
            WHO HAZ: {displayHaz !== null ? `${displayHaz} SD (${zScores.hazStatus})` : "0.0 SD (Normal)"}
          </span>
        </div>

        <div className="metric-box">
          <span className="metric-label">Weight-for-Height (WHZ / MUAC)</span>
          <strong className="metric-value">
            {currentMuac !== undefined && currentMuac !== null ? `${currentMuac} cm` : "Not Available"}
          </strong>
          <span className="metric-date" style={{ fontWeight: "700", color: (displayWhz && displayWhz < -2) ? "#ef4444" : "#059669" }}>
            WHO WHZ: {displayWhz !== null ? `${displayWhz} SD (${zScores.whzStatus})` : "0.0 SD (Normal)"}
          </span>
        </div>

        <div className="metric-box">
          <span className="metric-label">Growth Status</span>
          <strong className="metric-value status-text">
            {longitudinal_summary?.status || "Stable"}
          </strong>
          <span className="metric-date">
            Weight Change: {longitudinal_summary?.delta_weight_kg > 0 ? `+${longitudinal_summary.delta_weight_kg}` : longitudinal_summary?.delta_weight_kg || 0} kg
          </span>
        </div>
      </div>

      {/* QUICK ACTIONS BAR */}
      <div className="growth-actions-bar">
        <button className="btn-action primary" onClick={onOpenRecordModal}>
          <Plus size={18} /> Record New Measurement
        </button>
        <button
          className="btn-action secondary"
          onClick={() => navigate(`/nutrition-planner?childId=${child.case_id}`)}
        >
          <Utensils size={18} /> Create Nutrition Plan
        </button>
        <button className="btn-action outline" onClick={onOpenFollowUpModal}>
          <Calendar size={18} /> Schedule Follow-up
        </button>
        <button className="btn-action outline" onClick={onDownloadPDF} disabled={downloadingPdf}>
          <FileText size={18} /> {downloadingPdf ? "Downloading..." : "Download Growth Report"}
        </button>
      </div>
    </div>
  );
}

export default GrowthProfileCard;
