import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Search,
  Eye,
  Calendar,
  User,
  MapPin,
  Sparkles,
  FileText,
  X,
  Stethoscope,
  HeartPulse,
  Download
} from "lucide-react";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { generateHealthPDF } from "../utils/generateHealthPDF";

import "../styles/Form.css";
import "../styles/PredictionHistory.css";

import useAuth from "../hooks/useAuth";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:9099";

function PredictionHistory() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [riskFilter, setRiskFilter] = useState("All");
  const [selectedRecord, setSelectedRecord] = useState(null);

  // Parent Protection: Parents should not access the global all-patients history registry
  useEffect(() => {
    if (user && user.role === "parent") {
      navigate("/dashboard");
    }
  }, [user, navigate]);

  const handleExportCSV = () => {
    if (!records || records.length === 0) return;
    const headers = ["Case ID", "Age (Months)", "Gender", "Weight (kg)", "Height (cm)", "MUAC (cm)", "Risk Category", "Intervention", "Date"];
    const rows = records.map(r => [
      r.case_id || "",
      r.age_months || "",
      r.gender || "",
      r.weight_kg || "",
      r.height_cm || "",
      r.muac_cm || "",
      r.risk_category || "",
      `"${(r.intervention || "").replace(/"/g, '""')}"`,
      r.created_at || ""
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `NutriMap_Beneficiary_Records_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const token = localStorage.getItem("malnutrition_token");
        const response = await fetch(`${API_BASE_URL}/predictions`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();
        const list = data.predictions || data.records || (Array.isArray(data) ? data : []);
        setRecords(list);
      } catch (error) {
        console.error("History loading error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  // =========================================================
  // STATS COMPUTATION
  // =========================================================

  const stats = useMemo(() => {
    const total = records.length;
    let high = 0;
    let moderate = 0;
    let low = 0;

    records.forEach((r) => {
      const risk = (r.risk_category || r.malnutrition_risk || "").toLowerCase();
      if (risk.includes("high")) high++;
      else if (risk.includes("moderate")) moderate++;
      else if (risk.includes("low")) low++;
    });

    return { total, high, moderate, low };
  }, [records]);

  // =========================================================
  // FILTERING LOGIC
  // =========================================================

  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      const name = (
        r.child_name ||
        r.person_name ||
        r.beneficiary_name ||
        r.name ||
        ""
      ).toLowerCase();

      const caseId = (r.case_id || String(r.id) || "").toLowerCase();
      const intervention = (r.intervention || r.recommended_intervention || "").toLowerCase();
      const riskCat = (r.risk_category || r.malnutrition_risk || "").toLowerCase();

      // Search Query Match
      const matchesSearch =
        searchQuery === "" ||
        name.includes(searchQuery.toLowerCase()) ||
        caseId.includes(searchQuery.toLowerCase()) ||
        intervention.includes(searchQuery.toLowerCase());

      // Risk Filter Match
      const matchesRisk =
        riskFilter === "All" ||
        (riskFilter === "High Risk" && riskCat.includes("high")) ||
        (riskFilter === "Moderate Risk" && riskCat.includes("moderate")) ||
        (riskFilter === "Low Risk" && riskCat.includes("low"));

      return matchesSearch && matchesRisk;
    });
  }, [records, searchQuery, riskFilter]);

  // Helper for beneficiary name formatting
  const getBeneficiaryName = (record) => {
    return (
      record.child_name ||
      record.person_name ||
      record.beneficiary_name ||
      record.name ||
      `Beneficiary #${record.id || "N/A"}`
    );
  };

  const getRiskClass = (riskCategory) => {
    const risk = (riskCategory || "").toLowerCase();
    if (risk.includes("high")) return "high";
    if (risk.includes("moderate")) return "moderate";
    return "low";
  };

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar
          title="Prediction History & Registry"
          description="Historical record of AI malnutrition risk assessments and intervention logs"
        />

        <div className="ph-container">
          {/* STATS OVERVIEW CARDS */}
          <div className="ph-stats-grid">
            <motion.div
              className="ph-stat-card"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="ph-stat-icon" style={{ background: "rgba(15, 118, 110, 0.1)", color: "#0f766e" }}>
                <Activity size={24} />
              </div>
              <div className="ph-stat-info">
                <span>Total Assessments</span>
                <h2>{stats.total}</h2>
              </div>
            </motion.div>

            <motion.div
              className="ph-stat-card"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.05 }}
            >
              <div className="ph-stat-icon" style={{ background: "rgba(239, 68, 68, 0.1)", color: "#ef4444" }}>
                <ShieldAlert size={24} />
              </div>
              <div className="ph-stat-info">
                <span>High Risk Cases</span>
                <h2 style={{ color: "#ef4444" }}>{stats.high}</h2>
              </div>
            </motion.div>

            <motion.div
              className="ph-stat-card"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
            >
              <div className="ph-stat-icon" style={{ background: "rgba(245, 158, 11, 0.1)", color: "#f59e0b" }}>
                <AlertTriangle size={24} />
              </div>
              <div className="ph-stat-info">
                <span>Moderate Risk</span>
                <h2 style={{ color: "#f59e0b" }}>{stats.moderate}</h2>
              </div>
            </motion.div>

            <motion.div
              className="ph-stat-card"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.15 }}
            >
              <div className="ph-stat-icon" style={{ background: "rgba(16, 185, 129, 0.1)", color: "#10b981" }}>
                <CheckCircle2 size={24} />
              </div>
              <div className="ph-stat-info">
                <span>Low Risk Cases</span>
                <h2 style={{ color: "#10b981" }}>{stats.low}</h2>
              </div>
            </motion.div>
          </div>

          {/* FILTER TOOLBAR */}
          <div className="ph-toolbar-card">
            <div className="ph-search-box">
              <Search className="ph-search-icon" size={18} />
              <input
                type="text"
                placeholder="Search beneficiary name, case ID, or intervention..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="ph-filter-pills" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              {["All", "High Risk", "Moderate Risk", "Low Risk"].map((filter) => (
                <button
                  key={filter}
                  className={`ph-filter-btn ${riskFilter === filter ? "active" : ""}`}
                  onClick={() => setRiskFilter(filter)}
                >
                  {filter}
                </button>
              ))}
              <button
                type="button"
                onClick={handleExportCSV}
                style={{ background: "#0d9488", color: "white", border: "none", borderRadius: "8px", padding: "0.45rem 0.9rem", fontSize: "0.85rem", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.4rem", marginLeft: "auto" }}
              >
                <Download size={15} /> Export CSV
              </button>
            </div>
          </div>

          {/* DATA TABLE */}
          <div className="ph-table-card">
            <div className="ph-table-container">
              <table className="ph-table">
                <thead>
                  <tr>
                    <th>Case ID</th>
                    <th>Beneficiary</th>
                    <th>Date</th>
                    <th>AI Malnutrition Risk</th>
                    <th>Recommended Intervention</th>
                    <th>Confidence</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="7" className="ph-state-row">
                        <div className="ph-spinner"></div>
                        <p style={{ marginTop: "12px" }}>Loading prediction history...</p>
                      </td>
                    </tr>
                  ) : filteredRecords.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="ph-state-row">
                        <div className="ph-empty-box">
                          <FileText size={42} className="ph-empty-icon" />
                          <p style={{ fontWeight: "700", color: "#1e293b" }}>No assessment records found</p>
                          <span style={{ fontSize: "0.84rem" }}>
                            {searchQuery || riskFilter !== "All"
                              ? "Try adjusting your search criteria or risk filter."
                              : "Generate a new risk prediction assessment to start populating records."}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredRecords.map((record) => {
                      const riskClass = getRiskClass(record.risk_category || record.malnutrition_risk);
                      const conf = record.confidence || record.confidence_percentage || 0;

                      return (
                        <tr key={record.id || record.case_id}>
                          {/* CASE ID */}
                          <td>
                            <span className="ph-code-chip">
                              {record.case_id ? record.case_id.substring(0, 8) : `CAS-${record.id}`}
                            </span>
                          </td>

                          {/* BENEFICIARY NAME & TYPE */}
                          <td>
                            <div className="ph-beneficiary-cell">
                              <div className="ph-avatar-icon">
                                <User size={18} />
                              </div>
                              <div className="ph-beneficiary-info">
                                <span className="ph-beneficiary-name">{getBeneficiaryName(record)}</span>
                                <span className="ph-beneficiary-meta">
                                  {record.person_type || "Child"} {record.gender ? `• ${record.gender}` : ""}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* DATE */}
                          <td>
                            <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "#475569" }}>
                              <Calendar size={14} />
                              <span>
                                {record.created_at
                                  ? new Date(record.created_at).toLocaleDateString("en-IN", {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                    })
                                  : "N/A"}
                              </span>
                            </div>
                          </td>

                          {/* RISK BADGE */}
                          <td>
                            <span className={`ph-risk-badge ${riskClass}`}>
                              <Sparkles size={12} />
                              {record.risk_category || record.malnutrition_risk || "Low Risk"}
                            </span>
                          </td>

                          {/* INTERVENTION */}
                          <td style={{ fontWeight: "600", color: "#334155" }}>
                            {record.intervention || record.recommended_intervention || "Standard Growth Monitoring"}
                          </td>

                          {/* CONFIDENCE */}
                          <td>
                            <div className="ph-confidence-wrapper">
                              <div className="ph-conf-bar-bg">
                                <div
                                  className="ph-conf-bar-fill"
                                  style={{ width: `${Math.min(conf, 100)}%` }}
                                ></div>
                              </div>
                              <span className="ph-conf-val">{conf ? `${conf}%` : "--"}</span>
                            </div>
                          </td>

                          {/* ACTIONS */}
                          <td style={{ textAlign: "right" }}>
                            <div style={{ display: "flex", gap: "6px", justifyContent: "flex-end" }}>
                              <button
                                type="button"
                                title="View Full Health Report"
                                style={{
                                  padding: "6px 12px",
                                  borderRadius: "8px",
                                  border: "1px solid #0d9488",
                                  background: "#f0fdf4",
                                  color: "#0f766e",
                                  fontWeight: 700,
                                  fontSize: "0.8rem",
                                  cursor: "pointer",
                                }}
                                onClick={() => handleViewReport(record)}
                              >
                                View Report
                              </button>
                              <button
                                type="button"
                                className="ph-view-btn"
                                title="Quick Details"
                                onClick={() => setSelectedRecord(record)}
                              >
                                <Eye size={14} /> View
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      {/* DETAIL MODAL */}
      <AnimatePresence>
        {selectedRecord && (
          <motion.div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: "rgba(15, 23, 42, 0.4)",
              backdropFilter: "blur(6px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 1000,
              padding: "20px",
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedRecord(null)}
          >
            <motion.div
              style={{
                background: "#ffffff",
                borderRadius: "24px",
                padding: "32px",
                maxWidth: "640px",
                width: "100%",
                boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
                border: "1px solid #e2e8f0",
              }}
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "20px",
                  paddingBottom: "14px",
                  borderBottom: "1px solid #f1f5f9",
                }}
              >
                <div>
                  <span
                    style={{
                      fontSize: "0.78rem",
                      fontWeight: 800,
                      color: "#0f766e",
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                    }}
                  >
                    Assessment Details
                  </span>
                  <h2 style={{ fontSize: "1.3rem", fontWeight: 800, color: "#0f172a", margin: "4px 0 0" }}>
                    {getBeneficiaryName(selectedRecord)}
                  </h2>
                </div>
                <button
                  type="button"
                  style={{
                    background: "#f1f5f9",
                    border: "none",
                    borderRadius: "50%",
                    width: "36px",
                    height: "36px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    color: "#64748b",
                  }}
                  onClick={() => setSelectedRecord(null)}
                >
                  <X size={18} />
                </button>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "20px" }}>
                <div style={{ background: "#f8fafc", padding: "14px", borderRadius: "14px" }}>
                  <span style={{ fontSize: "0.76rem", color: "#64748b", fontWeight: "600" }}>Case Reference</span>
                  <div style={{ fontWeight: "700", color: "#0f172a", marginTop: "2px" }}>
                    {selectedRecord.case_id || `CAS-${selectedRecord.id}`}
                  </div>
                </div>

                <div style={{ background: "#f8fafc", padding: "14px", borderRadius: "14px" }}>
                  <span style={{ fontSize: "0.76rem", color: "#64748b", fontWeight: "600" }}>Predicted Category</span>
                  <div style={{ fontWeight: "700", color: "#0f766e", marginTop: "2px" }}>
                    {selectedRecord.risk_category || selectedRecord.malnutrition_risk || "Low Risk"}
                  </div>
                </div>

                <div style={{ background: "#f8fafc", padding: "14px", borderRadius: "14px" }}>
                  <span style={{ fontSize: "0.76rem", color: "#64748b", fontWeight: "600" }}>Intervention Strategy</span>
                  <div style={{ fontWeight: "700", color: "#0f172a", marginTop: "2px" }}>
                    {selectedRecord.intervention || "Regular Growth Monitoring"}
                  </div>
                </div>

                <div style={{ background: "#f8fafc", padding: "14px", borderRadius: "14px" }}>
                  <span style={{ fontSize: "0.76rem", color: "#64748b", fontWeight: "600" }}>Model Confidence</span>
                  <div style={{ fontWeight: "700", color: "#7c3aed", marginTop: "2px" }}>
                    {selectedRecord.confidence ? `${selectedRecord.confidence}%` : "High Confidence"}
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  style={{
                    padding: "10px 18px",
                    background: "#0f766e",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "12px",
                    fontWeight: "700",
                    cursor: "pointer",
                  }}
                  onClick={() => handleViewReport(selectedRecord)}
                >
                  View Full Health Report
                </button>

                <button
                  type="button"
                  style={{
                    padding: "10px 18px",
                    background: "#0284c7",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "12px",
                    fontWeight: "700",
                    cursor: "pointer",
                  }}
                  onClick={() => handleDownloadPDF(selectedRecord)}
                >
                  Download PDF
                </button>

                <button
                  type="button"
                  style={{
                    padding: "10px 16px",
                    background: "#64748b",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "12px",
                    fontWeight: "700",
                    cursor: "pointer",
                  }}
                  onClick={() => setSelectedRecord(null)}
                >
                  Close
                </button>
              </div>
            </motion.div>

          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default PredictionHistory;