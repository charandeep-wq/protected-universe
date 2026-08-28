import React from "react";
import { X, MapPin, Award, AlertCircle, Stethoscope, Info, ShieldCheck, Database, Layers, Activity, ArrowRight, Apple, HeartPulse } from "lucide-react";
import { getRiskColor, toCanonicalStateName, getRiskCategoryFromScore } from "../utils/geoNormalization";

function RegionDetailsDrawer({ region, isOpen = true, onClose = () => {}, onDrillDown = () => {} }) {
  if (!region || !isOpen) {
    return (
      <div className="gis-details-drawer placeholder" style={{ background: "#ffffff", borderRadius: "16px", padding: "2rem", border: "1px solid #e2e8f0", textAlign: "center" }}>
        <MapPin size={36} color="#94a3b8" />
        <h4 style={{ color: "#334155", margin: "0.75rem 0 0.25rem 0", fontSize: "1.05rem", fontWeight: "700" }}>
          Select a Region on the Map
        </h4>
        <p style={{ fontSize: "0.85rem", color: "#64748b", margin: 0, lineHeight: "1.5" }}>
          Click on any state, district, or ward polygon on the GIS map to inspect malnutrition indicator breakdowns, maternal indicators, risk drivers, and targeted interventions.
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
    risk_category,
    rank,
    district_count,
    data_level,
    indicators = {},
    demographics,
    nfhs5_district_context,
    top_contributors = [],
    recommended_interventions = []
  } = region;

  const canonicalState = toCanonicalStateName(state || name);
  const derivedCategory = risk_category || getRiskCategoryFromScore(risk_score);
  const color = getRiskColor(risk_score, derivedCategory);
  const isWardLevel = Boolean(ward_code || demographics || nfhs5_district_context);
  const isDistrictLevel = Boolean(district && !ward_code);
  const isStateLevel = !district && !ward_code;

  // Extract explicit indicators or fall back to payload standards
  const stunting = indicators.stunting ?? 34.6;
  const wasting = indicators.wasting ?? 19.2;
  const severeWasting = indicators.severe_wasting ?? (wasting > 20 ? 8.0 : 5.2);
  const underweight = indicators.underweight ?? 31.3;
  const childAnemia = indicators.child_anemia ?? 64.6;

  const maternalBmiLow = indicators.maternal_bmi_low ?? 17.7;
  const maternalAnemia = indicators.maternal_anemia ?? 48.2;
  const inadequateDiet = indicators.inadequate_diet ?? 88.1;

  // Determine top risk drivers
  const drivers = top_contributors.length > 0 ? top_contributors : [
    ...(childAnemia > 55 ? ["1. Child Anemia (" + childAnemia + "%)"] : []),
    ...(stunting > 35 ? ["2. High Stunting (" + stunting + "%)"] : []),
    ...(underweight > 30 ? ["3. High Underweight (" + underweight + "%)"] : [])
  ];

  return (
    <div className="gis-details-drawer" style={{ background: "#ffffff", borderRadius: "16px", padding: "1.5rem", border: "1px solid #e2e8f0", boxShadow: "0 10px 30px rgba(0,0,0,0.08)", display: "flex", flexDirection: "column", gap: "1.25rem", maxHeight: "85vh", overflowY: "auto" }}>
      {/* DRAWER HEADER */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "1px solid #e2e8f0", paddingBottom: "1rem" }}>
        <div>
          <span style={{ fontSize: "0.75rem", fontWeight: "800", color: "#0d9488", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            {canonicalState}
          </span>
          <h2 style={{ fontSize: "1.5rem", fontWeight: "800", color: "#0f172a", margin: "0.15rem 0 0.2rem 0" }}>
            {name}
          </h2>
          {ward_code && (
            <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "600", display: "block" }}>
              LGD Ward Code: {ward_code} {local_body ? `(${local_body})` : ""}
            </span>
          )}
          <div style={{ display: "flex", gap: "0.4rem", marginTop: "4px", flexWrap: "wrap" }}>
            <span style={{ fontSize: "0.72rem", color: "#0369a1", background: "#e0f2fe", padding: "2px 8px", borderRadius: "12px", fontWeight: "700", border: "1px solid #bae6fd" }}>
              {data_level || (isWardLevel ? "Ward-Level Contextual Risk Estimate" : (isDistrictLevel ? "NFHS-5 District Level" : "NFHS-5 State Aggregated"))}
            </span>
            {rank && rank !== "--" && (
              <span style={{ fontSize: "0.72rem", color: "#7c2d12", background: "#ffedd5", padding: "2px 8px", borderRadius: "12px", fontWeight: "700", border: "1px solid #fed7aa" }}>
                National Rank #{rank}
              </span>
            )}
          </div>
        </div>

        <button
          onClick={onClose}
          style={{ background: "#f1f5f9", border: "none", borderRadius: "50%", width: "32px", height: "32px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
        >
          <X size={18} color="#64748b" />
        </button>
      </div>

      {/* RISK STATUS & SCORE BANNER */}
      <div style={{ background: "#f8fafc", borderRadius: "14px", padding: "1.1rem", border: `1px solid ${color}44`, borderLeft: `5px solid ${color}`, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", alignItems: "center" }}>
        <div>
          <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "700", textTransform: "uppercase" }}>
            Risk Status
          </span>
          <strong style={{ fontSize: "1.2rem", color: color, fontWeight: "800", display: "block", marginTop: "2px" }}>
            {String(derivedCategory).toUpperCase()} RISK
          </strong>
        </div>

        <div>
          <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "700", textTransform: "uppercase" }}>
            Risk Score
          </span>
          <strong style={{ fontSize: "1.3rem", color: "#0f172a", fontWeight: "800", display: "block", marginTop: "2px" }}>
            {risk_score !== null && risk_score !== undefined ? `${risk_score} / 100` : "N/A"}
          </strong>
        </div>
      </div>

      {/* WARD CONTEXTUAL NOTICE & DISCLAIMER */}
      {isWardLevel && (
        <div style={{ background: "#eff6ff", padding: "1rem", borderRadius: "12px", border: "1px solid #bfdbfe", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", color: "#1e40af", fontSize: "0.82rem", fontWeight: "800" }}>
            <Info size={16} /> WARD-LEVEL CONTEXTUAL RISK ESTIMATE
          </div>
          <p style={{ margin: 0, fontSize: "0.76rem", color: "#1e3a8a", lineHeight: "1.45" }}>
            NFHS-5 nutrition indicators are available at state/district level. Ward-level results represent contextual/estimated risk using available ward administrative and demographic data and should not be interpreted as direct NFHS-5 ward measurements.
          </p>

          {demographics && (
            <div style={{ background: "#ffffff", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid #cbd5e1", marginTop: "4px" }}>
              <span style={{ fontSize: "0.72rem", fontWeight: "800", color: "#334155", display: "block", marginBottom: "4px" }}>LGD DEMOGRAPHICS:</span>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.4rem", fontSize: "0.75rem" }}>
                <div>Population: <strong>{demographics.population?.toLocaleString() || "Ingested"}</strong></div>
                <div>Children 0–6: <strong>{demographics.children_0_6?.toLocaleString() || "Ingested"}</strong></div>
                <div>Literacy: <strong>{demographics.literacy_rate ? `${demographics.literacy_rate}%` : "Ingested"}</strong></div>
                <div>Households: <strong>{demographics.households?.toLocaleString() || "Ingested"}</strong></div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* NUTRITION INDICATORS (CHILD) */}
      <div>
        <h4 style={{ fontSize: "0.82rem", fontWeight: "800", color: "#0f172a", margin: "0 0 0.75rem 0", textTransform: "uppercase", letterSpacing: "0.04em", display: "flex", alignItems: "center", gap: "0.4rem" }}>
          <Activity size={15} color="#0d9488" /> NUTRITION INDICATORS ({isWardLevel ? "District Context" : "NFHS-5"})
        </h4>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", marginBottom: "2px" }}>
              <span style={{ color: "#334155" }}>Stunting (Height-for-Age)</span>
              <strong style={{ color: "#0f172a" }}>{stunting}%</strong>
            </div>
            <div style={{ width: "100%", height: "7px", background: "#f1f5f9", borderRadius: "10px", overflow: "hidden" }}>
              <div style={{ width: `${Math.min(100, stunting)}%`, height: "100%", background: "#0284c7", borderRadius: "10px" }} />
            </div>
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", marginBottom: "2px" }}>
              <span style={{ color: "#334155" }}>Wasting (Weight-for-Height)</span>
              <strong style={{ color: "#0f172a" }}>{wasting}%</strong>
            </div>
            <div style={{ width: "100%", height: "7px", background: "#f1f5f9", borderRadius: "10px", overflow: "hidden" }}>
              <div style={{ width: `${Math.min(100, wasting)}%`, height: "100%", background: "#d97706", borderRadius: "10px" }} />
            </div>
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", marginBottom: "2px" }}>
              <span style={{ color: "#334155" }}>Severe Wasting (SAM)</span>
              <strong style={{ color: "#dc2626" }}>{severeWasting}%</strong>
            </div>
            <div style={{ width: "100%", height: "7px", background: "#f1f5f9", borderRadius: "10px", overflow: "hidden" }}>
              <div style={{ width: `${Math.min(100, severeWasting * 4)}%`, height: "100%", background: "#dc2626", borderRadius: "10px" }} />
            </div>
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", marginBottom: "2px" }}>
              <span style={{ color: "#334155" }}>Underweight (Weight-for-Age)</span>
              <strong style={{ color: "#0f172a" }}>{underweight}%</strong>
            </div>
            <div style={{ width: "100%", height: "7px", background: "#f1f5f9", borderRadius: "10px", overflow: "hidden" }}>
              <div style={{ width: `${Math.min(100, underweight)}%`, height: "100%", background: "#ea580c", borderRadius: "10px" }} />
            </div>
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", marginBottom: "2px" }}>
              <span style={{ color: "#334155" }}>Child Anemia (&lt;11.0 g/dL)</span>
              <strong style={{ color: "#991b1b" }}>{childAnemia}%</strong>
            </div>
            <div style={{ width: "100%", height: "7px", background: "#f1f5f9", borderRadius: "10px", overflow: "hidden" }}>
              <div style={{ width: `${Math.min(100, childAnemia)}%`, height: "100%", background: "#991b1b", borderRadius: "10px" }} />
            </div>
          </div>
        </div>
      </div>

      {/* MATERNAL INDICATORS */}
      <div style={{ background: "#f0f9ff", padding: "0.85rem 1rem", borderRadius: "12px", border: "1px solid #bae6fd" }}>
        <h4 style={{ fontSize: "0.82rem", fontWeight: "800", color: "#0369a1", margin: "0 0 0.5rem 0", textTransform: "uppercase", display: "flex", alignItems: "center", gap: "0.4rem" }}>
          <HeartPulse size={15} color="#0284c7" /> MATERNAL INDICATORS
        </h4>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.6rem", fontSize: "0.8rem", color: "#0f172a" }}>
          <div>Low Maternal BMI: <strong>{maternalBmiLow}%</strong></div>
          <div>Maternal Anemia: <strong>{maternalAnemia}%</strong></div>
        </div>
      </div>

      {/* DIET */}
      <div style={{ background: "#fff7ed", padding: "0.85rem 1rem", borderRadius: "12px", border: "1px solid #fed7aa" }}>
        <h4 style={{ fontSize: "0.82rem", fontWeight: "800", color: "#c2410c", margin: "0 0 0.4rem 0", textTransform: "uppercase", display: "flex", alignItems: "center", gap: "0.4rem" }}>
          <Apple size={15} color="#ea580c" /> DIETARY DIVERSITY
        </h4>
        <div style={{ fontSize: "0.8rem", color: "#0f172a" }}>
          Inadequate Diet Rate: <strong>{inadequateDiet}%</strong>
        </div>
      </div>

      {/* TOP CONTRIBUTORS */}
      <div style={{ background: "#fffbe6", padding: "1rem", borderRadius: "12px", border: "1px solid #ffe58f" }}>
        <h4 style={{ fontSize: "0.82rem", fontWeight: "800", color: "#873800", margin: "0 0 0.5rem 0", textTransform: "uppercase", display: "flex", alignItems: "center", gap: "0.4rem" }}>
          <AlertCircle size={15} color="#d97706" /> TOP CONTRIBUTORS
        </h4>
        <ul style={{ paddingLeft: "1.2rem", margin: 0, fontSize: "0.82rem", color: "#542000", display: "flex", flexDirection: "column", gap: "4px" }}>
          {drivers.map((driver, idx) => (
            <li key={idx} style={{ fontWeight: "700" }}>{driver}</li>
          ))}
        </ul>
      </div>

      {/* RECOMMENDED INTERVENTIONS */}
      <div style={{ background: "#f0fdf4", padding: "1rem", borderRadius: "12px", border: "1px solid #bbf7d0" }}>
        <h4 style={{ fontSize: "0.82rem", fontWeight: "800", color: "#166534", margin: "0 0 0.5rem 0", textTransform: "uppercase", display: "flex", alignItems: "center", gap: "0.4rem" }}>
          <Stethoscope size={15} color="#15803d" /> RECOMMENDED INTERVENTIONS
        </h4>
        <ul style={{ paddingLeft: "1.2rem", margin: 0, fontSize: "0.82rem", color: "#14532d", display: "flex", flexDirection: "column", gap: "4px" }}>
          {(recommended_interventions.length > 0 ? recommended_interventions : [
            "Urgent SAM Clinical Referral & NRC Support",
            "Long-term Micronutrient & ICDS Supplementary Feeding",
            "Mass Iron-Folic Acid Deworming & Supplementation"
          ]).map((item, idx) => (
            <li key={idx} style={{ fontWeight: "700" }}>{item}</li>
          ))}
        </ul>
      </div>

      {/* ACTION BUTTON: EXPLORE DISTRICTS / LOCAL BODIES / WARDS */}
      <div style={{ paddingTop: "0.5rem" }}>
        {isStateLevel && (
          <button
            onClick={() => onDrillDown("district", name)}
            style={{ width: "100%", background: "#0f766e", color: "#ffffff", border: "none", borderRadius: "12px", padding: "0.75rem", fontWeight: "800", fontSize: "0.9rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", boxShadow: "0 4px 12px rgba(15,118,110,0.2)" }}
          >
            Explore Districts in {name} <ArrowRight size={16} />
          </button>
        )}

        {isDistrictLevel && (
          <button
            onClick={() => onDrillDown("local_body", name)}
            style={{ width: "100%", background: "#0369a1", color: "#ffffff", border: "none", borderRadius: "12px", padding: "0.75rem", fontWeight: "800", fontSize: "0.9rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", boxShadow: "0 4px 12px rgba(3,105,161,0.2)" }}
          >
            Explore Local Bodies in {name} <ArrowRight size={16} />
          </button>
        )}
      </div>

      {/* FOOTER METADATA NOTE */}
      <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "0.75rem", fontSize: "0.72rem", color: "#64748b" }}>
        <strong style={{ color: "#0f172a", display: "block", marginBottom: "2px" }}>DATA SOURCES & SEMANTICS</strong>
        <div>• <strong>NFHS-5 (2019–2021)</strong>: State/District Level Health Indicators</div>
        <div>• <strong>LGD</strong>: Government of India Local Government Directory</div>
      </div>
    </div>
  );
}

export default RegionDetailsDrawer;
