import React from "react";
import { MapPin, Award, AlertCircle, Stethoscope, Info, ShieldCheck, Database, FileText } from "lucide-react";
import { getRiskColor, toCanonicalStateName } from "../utils/geoNormalization";

function RegionDetails({ region }) {
  if (!region) {
    return (
      <div className="region-details-card placeholder" style={{ background: "#ffffff", borderRadius: "16px", padding: "2rem", border: "1px solid #e2e8f0", textAlign: "center" }}>
        <MapPin size={36} color="#94a3b8" />
        <h4 style={{ color: "#334155", margin: "0.75rem 0 0.25rem 0", fontSize: "1.05rem", fontWeight: "700" }}>
          Select a Region on the Map
        </h4>
        <p style={{ fontSize: "0.85rem", color: "#64748b", margin: 0, lineHeight: "1.5" }}>
          Click on any state, district, or ward polygon on the GIS map to inspect malnutrition indicator breakdowns, ward demographics, and priority interventions.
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
    district_count,
    data_level,
    indicators,
    demographics,
    nfhs5_district_context,
    top_contributors,
    recommended_interventions
  } = region;

  const canonicalState = toCanonicalStateName(state || name);
  const color = getRiskColor(risk_score, risk_category);
  const isWardLevel = Boolean(ward_code || demographics || nfhs5_district_context);

  return (
    <div className="region-details-card" style={{ background: "#ffffff", borderRadius: "16px", padding: "1.5rem", border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgba(0,0,0,0.03)", display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      {/* HEADER SECTION */}
      <div style={{ borderBottom: "1px solid #e2e8f0", pb: "1rem", paddingBottom: "1rem" }}>
        <span style={{ fontSize: "0.75rem", fontWeight: "700", color: "#0d9488", textTransform: "uppercase", letterSpacing: "0.05em", display: "block" }}>
          {canonicalState}
        </span>
        <h3 style={{ fontSize: "1.5rem", fontWeight: "800", color: "#0f172a", margin: "0.2rem 0" }}>
          {name}
        </h3>
        {ward_code && (
          <span style={{ fontSize: "0.75rem", color: "#64748b", display: "block", fontWeight: "600" }}>
            LGD Ward Code: {ward_code} {local_body ? `(${local_body})` : ""}
          </span>
        )}
        {data_level && (
          <span style={{ fontSize: "0.72rem", color: "#0369a1", background: "#e0f2fe", padding: "2px 8px", borderRadius: "12px", fontWeight: "700", display: "inline-block", marginTop: "4px" }}>
            {data_level}
          </span>
        )}
      </div>

      {/* RISK CATEGORY & SCORE BANNER */}
      <div style={{ background: "#f8fafc", borderRadius: "14px", padding: "1.1rem", border: `1px solid ${color}44`, borderLeft: `5px solid ${color}`, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", alignItems: "center" }}>
        <div>
          <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "700", textTransform: "uppercase", display: "block" }}>
            Risk Category
          </span>
          <strong style={{ fontSize: "1.15rem", color: color, fontWeight: "800", display: "block", marginTop: "2px" }}>
            {risk_category.toUpperCase()}
          </strong>
        </div>

        <div>
          <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "700", textTransform: "uppercase", display: "block" }}>
            Risk Score
          </span>
          <strong style={{ fontSize: "1.25rem", color: "#0f172a", fontWeight: "800", display: "block", marginTop: "2px" }}>
            {risk_score !== null && risk_score !== undefined ? `${risk_score} / 100` : "N/A"}
          </strong>
        </div>

        {rank && (
          <div style={{ gridColumn: "span 2", borderTop: "1px dashed #cbd5e1", paddingTop: "0.5rem", display: "flex", justifyContent: "space-between", fontSize: "0.82rem", color: "#334155" }}>
            <span>National Rank: <strong>#{rank}</strong></span>
            {district_count && <span>Districts Count: <strong>{district_count}</strong></span>}
          </div>
        )}
      </div>

      {/* IF WARD LEVEL: SHOW DEMOGRAPHICS & NFHS-5 DISTRICT CONTEXT DISCLAIMER */}
      {isWardLevel && (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {/* DEMOGRAPHICS */}
          {demographics && (
            <div style={{ background: "#f8fafc", padding: "1rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
              <h4 style={{ fontSize: "0.85rem", fontWeight: "800", color: "#0f172a", margin: "0 0 0.6rem 0", textTransform: "uppercase" }}>
                Ward Demographic Data (LGD)
              </h4>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.6rem", fontSize: "0.82rem" }}>
                <div>Population: <strong style={{ color: "#0f172a" }}>{demographics.population?.toLocaleString() || "Official Record Ingested"}</strong></div>
                <div>Children 0–6: <strong style={{ color: "#0f172a" }}>{demographics.children_0_6?.toLocaleString() || "Ingested"}</strong></div>
                <div>Literacy Rate: <strong style={{ color: "#0f172a" }}>{demographics.literacy_rate ? `${demographics.literacy_rate}%` : "Ingested"}</strong></div>
                <div>Households: <strong style={{ color: "#0f172a" }}>{demographics.households?.toLocaleString() || "Ingested"}</strong></div>
              </div>
            </div>
          )}

          {/* NFHS-5 DISTRICT CONTEXT & VERY IMPORTANT DISCLAIMER BANNER */}
          <div style={{ background: "#eff6ff", padding: "1rem", borderRadius: "12px", border: "1px solid #bfdbfe" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", color: "#1e40af", fontSize: "0.82rem", fontWeight: "800", marginBottom: "0.4rem" }}>
              <Info size={16} /> NFHS-5 District Context ({district || state})
            </div>
            <div style={{ background: "#dbeafe", color: "#1e3a8a", padding: "0.5rem 0.75rem", borderRadius: "8px", fontSize: "0.75rem", fontWeight: "700", marginBottom: "0.75rem" }}>
              ⚠️ NFHS-5 indicators shown here are district-level context and are not ward-level measurements.
            </div>

            {nfhs5_district_context && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem", fontSize: "0.8rem", color: "#1e293b" }}>
                <div>Stunting: <strong>{nfhs5_district_context.stunting}%</strong></div>
                <div>Wasting: <strong>{nfhs5_district_context.wasting}%</strong></div>
                <div>Underweight: <strong>{nfhs5_district_context.underweight}%</strong></div>
                <div>Child Anemia: <strong>{nfhs5_district_context.child_anemia}%</strong></div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* KEY NUTRITION INDICATORS BREAKDOWN */}
      {indicators && !isWardLevel && (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          <h4 style={{ fontSize: "0.85rem", fontWeight: "800", color: "#0f172a", margin: 0, textTransform: "uppercase", letterSpacing: "0.04em" }}>
            KEY INDICATORS (NFHS-5)
          </h4>

          <div className="indicator-row" style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem" }}>
              <span style={{ color: "#334155" }}>Stunting (Height-for-Age)</span>
              <strong style={{ color: "#0f172a" }}>{indicators.stunting}%</strong>
            </div>
            <div style={{ width: "100%", height: "7px", background: "#f1f5f9", borderRadius: "10px", overflow: "hidden" }}>
              <div style={{ width: `${Math.min(100, indicators.stunting || 0)}%`, height: "100%", background: "#0284c7", borderRadius: "10px" }} />
            </div>
          </div>

          <div className="indicator-row" style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem" }}>
              <span style={{ color: "#334155" }}>Wasting (Weight-for-Height)</span>
              <strong style={{ color: "#0f172a" }}>{indicators.wasting}%</strong>
            </div>
            <div style={{ width: "100%", height: "7px", background: "#f1f5f9", borderRadius: "10px", overflow: "hidden" }}>
              <div style={{ width: `${Math.min(100, indicators.wasting || 0)}%`, height: "100%", background: "#d97706", borderRadius: "10px" }} />
            </div>
          </div>

          {indicators.severe_wasting !== undefined && (
            <div className="indicator-row" style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem" }}>
                <span style={{ color: "#334155" }}>Severe Wasting (SAM)</span>
                <strong style={{ color: "#dc2626" }}>{indicators.severe_wasting}%</strong>
              </div>
              <div style={{ width: "100%", height: "7px", background: "#f1f5f9", borderRadius: "10px", overflow: "hidden" }}>
                <div style={{ width: `${Math.min(100, (indicators.severe_wasting || 0) * 3)}%`, height: "100%", background: "#dc2626", borderRadius: "10px" }} />
              </div>
            </div>
          )}

          <div className="indicator-row" style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem" }}>
              <span style={{ color: "#334155" }}>Underweight (Weight-for-Age)</span>
              <strong style={{ color: "#0f172a" }}>{indicators.underweight}%</strong>
            </div>
            <div style={{ width: "100%", height: "7px", background: "#f1f5f9", borderRadius: "10px", overflow: "hidden" }}>
              <div style={{ width: `${Math.min(100, indicators.underweight || 0)}%`, height: "100%", background: "#ea580c", borderRadius: "10px" }} />
            </div>
          </div>

          <div className="indicator-row" style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem" }}>
              <span style={{ color: "#334155" }}>Child Anemia (&lt;11 g/dl)</span>
              <strong style={{ color: "#dc2626" }}>{indicators.child_anemia}%</strong>
            </div>
            <div style={{ width: "100%", height: "7px", background: "#f1f5f9", borderRadius: "10px", overflow: "hidden" }}>
              <div style={{ width: `${Math.min(100, indicators.child_anemia || 0)}%`, height: "100%", background: "#991b1b", borderRadius: "10px" }} />
            </div>
          </div>
        </div>
      )}

      {/* TOP CONTRIBUTORS */}
      {top_contributors && top_contributors.length > 0 && (
        <div>
          <h4 style={{ fontSize: "0.85rem", fontWeight: "800", color: "#0f172a", margin: "0 0 0.5rem 0", textTransform: "uppercase" }}>
            TOP CONTRIBUTORS
          </h4>
          <ul style={{ paddingLeft: "1.2rem", margin: 0, fontSize: "0.85rem", color: "#334155", display: "flex", flexDirection: "column", gap: "4px" }}>
            {top_contributors.map((item, idx) => (
              <li key={idx} style={{ fontWeight: "600" }}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      {/* RECOMMENDED INTERVENTIONS */}
      {recommended_interventions && recommended_interventions.length > 0 && (
        <div>
          <h4 style={{ fontSize: "0.85rem", fontWeight: "800", color: "#0f172a", margin: "0 0 0.5rem 0", textTransform: "uppercase" }}>
            RECOMMENDED INTERVENTIONS
          </h4>
          <ul style={{ paddingLeft: "1.2rem", margin: 0, fontSize: "0.85rem", color: "#0d9488", display: "flex", flexDirection: "column", gap: "4px" }}>
            {recommended_interventions.map((item, idx) => (
              <li key={idx} style={{ fontWeight: "700" }}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      {/* DATA SOURCES & DATA TRANSPARENCY SECTION */}
      <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "0.75rem", fontSize: "0.75rem", color: "#64748b" }}>
        <strong style={{ color: "#0f172a", display: "block", marginBottom: "2px" }}>
          DATA SOURCES
        </strong>
        <div>• <strong>NFHS-5 (2019–2021)</strong>: National Family Health Survey</div>
        <div>• <strong>LGD</strong>: Government of India Local Government Directory</div>
      </div>
    </div>
  );
}

export default RegionDetails;
