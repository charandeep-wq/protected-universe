import React from "react";
import { MapPin, Award, AlertCircle, Stethoscope, Info, ShieldCheck, Database } from "lucide-react";

function RegionDetails({ region }) {
  if (!region) {
    return (
      <div className="region-details-card placeholder">
        <MapPin size={36} color="#94a3b8" />
        <h4 style={{ color: "#64748b", margin: "0.5rem 0 0 0" }}>Select a Region on the Map</h4>
        <p style={{ fontSize: "0.85rem", color: "#94a3b8", textAlign: "center", margin: "0.25rem 0 0 0" }}>
          Click on any state, district, or ward polygon on the interactive GIS map to inspect malnutrition indicator breakdowns and priority healthcare interventions.
        </p>
      </div>
    );
  }

  const {
    name,
    state,
    district,
    local_body,
    ward_code,
    risk_score,
    risk_category = "Insufficient Data",
    rank,
    data_level,
    indicators,
    demographics,
    nfhs5_district_context,
    nutrimap_observations,
    top_contributors,
    recommended_interventions
  } = region;

  const categoryClass = String(risk_category).toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="region-details-card">
      <div className="region-header">
        <div>
          <span className="region-state-tag">{state || "India"}</span>
          <h3 className="region-title">{name}</h3>
          {ward_code && <span style={{ fontSize: "0.75rem", color: "#64748b", display: "block" }}>LGD Code: {ward_code}</span>}
          {data_level && <span style={{ fontSize: "0.7rem", color: "#0f766e", fontWeight: "600" }}>{data_level}</span>}
        </div>
        <span className={`risk-badge-lg ${categoryClass}`}>
          {risk_category}
        </span>
      </div>

      <div className="score-summary-box">
        <div className="score-main">
          <span>Malnutrition Risk Score</span>
          <strong>{risk_score !== null && risk_score !== undefined ? `${risk_score} / 100` : "Insufficient Data"}</strong>
        </div>
        {rank && (
          <div className="rank-main">
            <Award size={18} color="#0d9488" />
            <span>Rank: <strong>#{rank}</strong></span>
          </div>
        )}
      </div>

      {/* NFHS-5 DISTRICT INDICATORS WITH EXPLICIT LABEL */}
      <div className="indicators-section">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.5rem" }}>
          <h4 className="section-subtitle" style={{ margin: 0 }}>NFHS-5 Nutrition Indicators</h4>
          <span style={{ fontSize: "0.65rem", background: "#e0f2fe", color: "#0369a1", padding: "2px 8px", borderRadius: "12px", fontWeight: "700" }}>
            NFHS-5 District Indicator (Not Ward Level)
          </span>
        </div>

        {indicators && (
          <>
            <div className="indicator-row">
              <div className="ind-header">
                <span>Stunting (Height-for-Age)</span>
                <strong>{indicators.stunting}%</strong>
              </div>
              <div className="progress-bg"><div className="progress-fill stunting" style={{ width: `${Math.min(100, indicators.stunting || 0)}%` }} /></div>
            </div>

            <div className="indicator-row">
              <div className="ind-header">
                <span>Underweight (Weight-for-Age)</span>
                <strong>{indicators.underweight}%</strong>
              </div>
              <div className="progress-bg"><div className="progress-fill underweight" style={{ width: `${Math.min(100, indicators.underweight || 0)}%` }} /></div>
            </div>

            <div className="indicator-row">
              <div className="ind-header">
                <span>Wasting (Weight-for-Height)</span>
                <strong>{indicators.wasting}%</strong>
              </div>
              <div className="progress-bg"><div className="progress-fill wasting" style={{ width: `${Math.min(100, indicators.wasting || 0)}%` }} /></div>
            </div>

            <div className="indicator-row">
              <div className="ind-header">
                <span>Severe Wasting (SAM)</span>
                <strong>{indicators.severe_wasting}%</strong>
              </div>
              <div className="progress-bg"><div className="progress-fill severe" style={{ width: `${Math.min(100, (indicators.severe_wasting || 0) * 3)}%` }} /></div>
            </div>

            <div className="indicator-row">
              <div className="ind-header">
                <span>Child Anemia (&lt;11 g/dl)</span>
                <strong>{indicators.child_anemia}%</strong>
              </div>
              <div className="progress-bg"><div className="progress-fill anemia" style={{ width: `${Math.min(100, indicators.child_anemia || 0)}%` }} /></div>
            </div>
          </>
        )}
      </div>

      {/* DEMOGRAPHICS (IF AVAILABLE FOR WARD) */}
      {demographics && (
        <div className="demographics-section" style={{ background: "#f8fafc", padding: "0.8rem", borderRadius: "8px", margin: "1rem 0" }}>
          <h4 className="section-subtitle" style={{ fontSize: "0.8rem", color: "#334155" }}>Ward Demographics (LGD)</h4>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem", fontSize: "0.75rem" }}>
            <div>Population: <strong>{demographics.population?.toLocaleString() || "Pending"}</strong></div>
            <div>Children (0–6): <strong>{demographics.children_0_6?.toLocaleString() || "Pending"}</strong></div>
            <div>Literacy: <strong>{demographics.literacy_rate ? `${demographics.literacy_rate}%` : "Pending"}</strong></div>
            <div>Households: <strong>{demographics.households?.toLocaleString() || "Pending"}</strong></div>
          </div>
        </div>
      )}

      {/* NUTRIMAP BENEFICIARY OBSERVATIONS */}
      {nutrimap_observations && (
        <div className="nutrimap-obs-section" style={{ background: "#f0fdf4", padding: "0.8rem", borderRadius: "8px", margin: "1rem 0" }}>
          <h4 className="section-subtitle" style={{ fontSize: "0.8rem", color: "#166534" }}>NutriMap Beneficiary Observations</h4>
          <div style={{ fontSize: "0.75rem", color: "#15803d" }}>
            Total Registered: <strong>{nutrimap_observations.total_registered_children}</strong> | High/Severe Risk: <strong>{nutrimap_observations.high_risk_children + nutrimap_observations.severe_risk_children}</strong>
          </div>
        </div>
      )}

      {/* KEY RISK CONTRIBUTORS */}
      {top_contributors && top_contributors.length > 0 && (
        <div className="contributors-section">
          <h4 className="section-subtitle">Key Risk Contributors</h4>
          <div className="contributors-tags">
            {top_contributors.map((contrib, idx) => (
              <span key={idx} className="contrib-tag">
                <AlertCircle size={12} /> {contrib}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* RECOMMENDED PRIORITY INTERVENTIONS */}
      {recommended_interventions && recommended_interventions.length > 0 && (
        <div className="interventions-section">
          <h4 className="section-subtitle">Recommended Priority Interventions</h4>
          <ul className="interventions-list">
            {recommended_interventions.map((item, idx) => (
              <li key={idx}>
                <Stethoscope size={14} color="#0d9488" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* DATA TRANSPARENCY FOOTER */}
      <div className="data-source-footer" style={{ borderTop: "1px solid #e2e8f0", paddingTop: "0.5rem", marginTop: "1rem", fontSize: "0.7rem", color: "#64748b" }}>
        <Info size={12} style={{ verticalAlign: "middle", marginRight: "4px" }} />
        <span>Data Sources: NFHS-5 District Factsheet (2019-2021) & GoI LGD Directory</span>
      </div>
    </div>
  );
}

export default RegionDetails;
