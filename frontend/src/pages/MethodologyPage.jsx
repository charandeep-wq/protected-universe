import React from "react";
import {
  BookOpen, Database, ShieldCheck, Layers, Cpu, Award, Info, FileText, CheckCircle2, AlertTriangle, Compass, Globe
} from "lucide-react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

function MethodologyPage() {
  return (
    <div className="dashboard-app-layout">
      <Sidebar />

      <main className="dashboard-main-content">
        <Navbar
          title="Data Provenance & System Methodology"
          description="Public Health Analytics: Data Pipeline, ML Architecture, GIS Mapping, and Scope Disclaimers"
        />

        <div className="methodology-page-container" style={{ padding: "1.5rem 2rem", maxWidth: "1400px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          
          {/* HEADER BANNER */}
          <div style={{ background: "#ffffff", borderRadius: "16px", padding: "1.75rem 2rem", border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgba(0,0,0,0.03)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#0d9488", fontSize: "0.8rem", fontWeight: "800", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              <BookOpen size={18} /> Scientific & Technical Documentation
            </div>
            <h1 style={{ fontSize: "1.75rem", fontWeight: "800", color: "#0f172a", margin: "0.3rem 0 0.4rem 0" }}>
              NutriMap Data Provenance, Spatial Risk & ML Methodology
            </h1>
            <p style={{ color: "#64748b", fontSize: "0.95rem", margin: 0, maxWidth: "900px" }}>
              Detailed documentation of data sources, geographic joins, feature engineering pipelines, machine learning models, risk classification scoring algorithms, and academic scope boundaries.
            </p>
          </div>

          {/* MANDATORY WARD METHODOLOGY & ACADEMIC LIMITATION DISCLAIMER */}
          <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: "16px", padding: "1.25rem 1.5rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#1e40af", fontWeight: "800", fontSize: "0.95rem" }}>
              <Info size={20} /> Mandatory Methodological Disclaimers & Data Transparency
            </div>
            <div style={{ background: "#ffffff", padding: "1rem 1.25rem", borderRadius: "12px", border: "1px solid #93c5fd", color: "#1e3a8a", fontSize: "0.88rem", lineHeight: "1.6" }}>
              <strong style={{ display: "block", marginBottom: "4px" }}>📌 NFHS-5 Ward-Level Estimation Disclaimer:</strong>
              "NFHS-5 nutrition indicators are available at state/district level. Ward-level results represent contextual/estimated risk using available ward administrative and demographic data and should not be interpreted as direct NFHS-5 ward measurements."
            </div>
            <div style={{ background: "#ffffff", padding: "1rem 1.25rem", borderRadius: "12px", border: "1px solid #93c5fd", color: "#1e3a8a", fontSize: "0.88rem", lineHeight: "1.6" }}>
              <strong style={{ display: "block", marginBottom: "4px" }}>🩺 Public Health Decision Support Limitation:</strong>
              "NutriMap is a data-driven public-health decision-support and malnutrition risk-mapping platform. It supports resource prioritization and decision-making for healthcare administrators and field teams. It does NOT replace clinical medical diagnosis or professional physician assessment."
            </div>
          </div>

          {/* END-TO-END DATA PIPELINE ARCHITECTURE */}
          <div style={{ background: "#ffffff", borderRadius: "16px", padding: "1.5rem 2rem", border: "1px solid #e2e8f0" }}>
            <h3 style={{ fontSize: "1.15rem", fontWeight: "800", color: "#0f172a", margin: "0 0 1rem 0" }}>
              NutriMap End-to-End Data Pipeline Architecture
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: "0.75rem", fontSize: "0.8rem", textAlign: "center" }}>
              <div style={{ background: "#f8fafc", padding: "1rem 0.5rem", borderRadius: "12px", border: "1px solid #cbd5e1" }}>
                <Database size={22} color="#0369a1" style={{ marginBottom: "6px" }} />
                <strong style={{ display: "block", color: "#0f172a" }}>1. Datasets</strong>
                <span style={{ color: "#64748b", fontSize: "0.75rem" }}>NFHS-5 Factsheet + GoI LGD Master</span>
              </div>
              <div style={{ background: "#f8fafc", padding: "1rem 0.5rem", borderRadius: "12px", border: "1px solid #cbd5e1" }}>
                <ShieldCheck size={22} color="#0d9488" style={{ marginBottom: "6px" }} />
                <strong style={{ display: "block", color: "#0f172a" }}>2. Cleaning</strong>
                <span style={{ color: "#64748b", fontSize: "0.75rem" }}>Canonical Normalization Layer</span>
              </div>
              <div style={{ background: "#f8fafc", padding: "1rem 0.5rem", borderRadius: "12px", border: "1px solid #cbd5e1" }}>
                <Layers size={22} color="#d97706" style={{ marginBottom: "6px" }} />
                <strong style={{ display: "block", color: "#0f172a" }}>3. Features</strong>
                <span style={{ color: "#64748b", fontSize: "0.75rem" }}>WHO Z-Score Engine (HAZ, WHZ, WAZ)</span>
              </div>
              <div style={{ background: "#f8fafc", padding: "1rem 0.5rem", borderRadius: "12px", border: "1px solid #cbd5e1" }}>
                <Cpu size={22} color="#7c3aed" style={{ marginBottom: "6px" }} />
                <strong style={{ display: "block", color: "#0f172a" }}>4. ML Engine</strong>
                <span style={{ color: "#64748b", fontSize: "0.75rem" }}>Random Forest & XGBoost Classifier</span>
              </div>
              <div style={{ background: "#f8fafc", padding: "1rem 0.5rem", borderRadius: "12px", border: "1px solid #cbd5e1" }}>
                <Globe size={22} color="#ea580c" style={{ marginBottom: "6px" }} />
                <strong style={{ display: "block", color: "#0f172a" }}>5. GIS Map</strong>
                <span style={{ color: "#64748b", fontSize: "0.75rem" }}>Hierarchical 4-Level Choropleth</span>
              </div>
              <div style={{ background: "#f8fafc", padding: "1rem 0.5rem", borderRadius: "12px", border: "1px solid #cbd5e1" }}>
                <Award size={22} color="#16a34a" style={{ marginBottom: "6px" }} />
                <strong style={{ display: "block", color: "#0f172a" }}>6. Action</strong>
                <span style={{ color: "#64748b", fontSize: "0.75rem" }}>Intervention Recommender</span>
              </div>
            </div>
          </div>

          {/* PRIMARY DATA SOURCES & COVERAGE PANEL */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
            <div style={{ background: "#ffffff", borderRadius: "16px", padding: "1.5rem 2rem", border: "1px solid #e2e8f0" }}>
              <h3 style={{ fontSize: "1.1rem", fontWeight: "800", color: "#0f172a", margin: "0 0 1rem 0" }}>
                Primary Data Sources
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem", fontSize: "0.88rem", color: "#334155" }}>
                <div style={{ borderLeft: "4px solid #0369a1", paddingLeft: "0.75rem" }}>
                  <strong style={{ color: "#0f172a", display: "block" }}>NFHS-5 (2019–2021) Factsheet Dataset</strong>
                  Official Ministry of Health and Family Welfare survey providing district and state indicators for child stunting, wasting, severe wasting, underweight, anemia, maternal BMI, and sanitation.
                </div>
                <div style={{ borderLeft: "4px solid #0d9488", paddingLeft: "0.75rem" }}>
                  <strong style={{ color: "#0f172a", display: "block" }}>Government of India LGD Directory</strong>
                  Official Local Government Directory providing administrative hierarchy codes and boundary records for 36 States, 707 Districts, 2,796 Local Bodies, and 13,433 Wards.
                </div>
                <div style={{ borderLeft: "4px solid #7c3aed", paddingLeft: "0.75rem" }}>
                  <strong style={{ color: "#0f172a", display: "block" }}>GeoJSON Boundaries</strong>
                  Official administrative boundary polygon layers for state, district, and municipal ward spatial mapping.
                </div>
              </div>
            </div>

            <div style={{ background: "#ffffff", borderRadius: "16px", padding: "1.5rem 2rem", border: "1px solid #e2e8f0" }}>
              <h3 style={{ fontSize: "1.1rem", fontWeight: "800", color: "#0f172a", margin: "0 0 1rem 0" }}>
                Data Coverage & Completeness Metrics
              </h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem" }}>
                <div style={{ background: "#f8fafc", padding: "1rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                  <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "600", display: "block" }}>State Coverage</span>
                  <strong style={{ fontSize: "1.4rem", color: "#0f172a", fontWeight: "800" }}>36 / 36 (100%)</strong>
                </div>
                <div style={{ background: "#f8fafc", padding: "1rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                  <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "600", display: "block" }}>District Coverage</span>
                  <strong style={{ fontSize: "1.4rem", color: "#0f172a", fontWeight: "800" }}>707 / 707 (100%)</strong>
                </div>
                <div style={{ background: "#f8fafc", padding: "1rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                  <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "600", display: "block" }}>Local Bodies Ingested</span>
                  <strong style={{ fontSize: "1.4rem", color: "#0f172a", fontWeight: "800" }}>2,796</strong>
                </div>
                <div style={{ background: "#f8fafc", padding: "1rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                  <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "600", display: "block" }}>Wards Ingested</span>
                  <strong style={{ fontSize: "1.4rem", color: "#0f172a", fontWeight: "800" }}>13,433</strong>
                </div>
              </div>
            </div>
          </div>

          {/* RISK CLASSIFICATION & MACHINE LEARNING SPECIFICATIONS */}
          <div style={{ background: "#ffffff", borderRadius: "16px", padding: "1.5rem 2rem", border: "1px solid #e2e8f0" }}>
            <h3 style={{ fontSize: "1.1rem", fontWeight: "800", color: "#0f172a", margin: "0 0 1rem 0" }}>
              Risk Scoring Formula & Thresholds
            </h3>
            <div style={{ background: "#f8fafc", padding: "1.1rem", borderRadius: "12px", border: "1px solid #e2e8f0", fontSize: "0.88rem", color: "#334155", lineHeight: "1.6", marginBottom: "1rem" }}>
              Risk scores are computed as a weighted linear combination of min-max normalized NFHS-5 indicator scores:
              <br />
              <code style={{ background: "#cbd5e1", padding: "2px 6px", borderRadius: "4px", fontWeight: "700", color: "#0f172a" }}>
                Score = Σ (Weight_i × Normalized_Indicator_i) × 100
              </code>
              <br />
              <strong>Weights:</strong> Stunting (22%), Underweight (18%), Wasting (15%), Severe Wasting (15%), Child Anemia (10%), Maternal Low BMI (5%), Maternal Anemia (5%), Inadequate Diet (4%), Sanitation/Fuel/Literacy (6%).
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.75rem", fontSize: "0.85rem" }}>
              <div style={{ background: "#f0fdf4", border: "1px solid #86efac", padding: "0.75rem 1rem", borderRadius: "10px", color: "#166534" }}>
                <strong>LOW RISK</strong>: 0.0 – 20.0%
              </div>
              <div style={{ background: "#fefce8", border: "1px solid #fde047", padding: "0.75rem 1rem", borderRadius: "10px", color: "#854d0e" }}>
                <strong>MODERATE RISK</strong>: 20.1 – 35.0%
              </div>
              <div style={{ background: "#fff7ed", border: "1px solid #fdba74", padding: "0.75rem 1rem", borderRadius: "10px", color: "#9a3412" }}>
                <strong>HIGH RISK</strong>: 35.1 – 50.0%
              </div>
              <div style={{ background: "#fef2f2", border: "1px solid #fca5a5", padding: "0.75rem 1rem", borderRadius: "10px", color: "#991b1b" }}>
                <strong>SEVERE RISK</strong>: &gt; 50.0%
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

export default MethodologyPage;
