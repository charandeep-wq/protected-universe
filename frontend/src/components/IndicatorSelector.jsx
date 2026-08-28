import React from "react";
import { Layers, Activity, AlertTriangle, Scale, Heart } from "lucide-react";

export const INDICATOR_OPTIONS = [
  { id: "risk_score", label: "Overall Risk Score", icon: Activity, description: "Integrated ML NFHS-5 & Ward Contextual Index", unit: "/100" },
  { id: "stunting", label: "Stunting", icon: Layers, description: "Height-for-Age Chronic Malnutrition (% Low)", unit: "%" },
  { id: "wasting", label: "Wasting", icon: AlertTriangle, description: "Weight-for-Height Acute Malnutrition (% Low)", unit: "%" },
  { id: "underweight", label: "Underweight", icon: Scale, description: "Weight-for-Age Composite Indicator (% Low)", unit: "%" },
  { id: "child_anemia", label: "Child Anemia", icon: Heart, description: "Hemoglobin < 11.0 g/dL Prevalence Rate", unit: "%" }
];

function IndicatorSelector({ activeIndicator = "risk_score", onSelectIndicator = () => {} }) {
  return (
    <div className="gis-indicator-selector-bar" style={{ background: "#ffffff", borderRadius: "14px", padding: "0.6rem 1rem", border: "1px solid #e2e8f0", boxShadow: "0 2px 8px rgba(0,0,0,0.03)", display: "flex", alignItems: "center", gap: "0.75rem", overflowX: "auto" }}>
      <span style={{ fontSize: "0.75rem", fontWeight: "800", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em", whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: "0.3rem" }}>
        <Layers size={14} color="#0d9488" /> Map Metric:
      </span>

      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "nowrap" }}>
        {INDICATOR_OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const isActive = activeIndicator === opt.id;
          return (
            <button
              key={opt.id}
              onClick={() => onSelectIndicator(opt.id)}
              title={opt.description}
              style={{
                background: isActive ? "#0f766e" : "#f8fafc",
                color: isActive ? "#ffffff" : "#334155",
                border: `1px solid ${isActive ? "#0d9488" : "#cbd5e1"}`,
                borderRadius: "20px",
                padding: "0.4rem 0.85rem",
                fontSize: "0.8rem",
                fontWeight: isActive ? "800" : "600",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "0.35rem",
                whiteSpace: "nowrap",
                transition: "all 0.2s ease"
              }}
            >
              <Icon size={14} color={isActive ? "#ffffff" : "#0d9488"} />
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default IndicatorSelector;
