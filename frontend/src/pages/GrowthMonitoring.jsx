import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Activity, UserCheck, AlertTriangle, RefreshCw, Plus, Search } from "lucide-react";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import GrowthProfileCard from "../components/GrowthProfileCard";
import GrowthCharts from "../components/GrowthCharts";
import GrowthHistoryTable from "../components/GrowthHistoryTable";
import GrowthAlertsCard from "../components/GrowthAlertsCard";
import RecordMeasurementModal from "../components/RecordMeasurementModal";
import ScheduleFollowUpModal from "../components/ScheduleFollowUpModal";

import {
  getGrowthSummary,
  getGrowthHistory,
  recordGrowthMeasurement,
  deleteGrowthMeasurement,
  scheduleFollowUp,
  downloadGrowthPDF
} from "../services/growthApi";

import useAuth from "../hooks/useAuth";
import { API_BASE_URL } from "../api/api";
import "../styles/GrowthMonitoring.css";

function GrowthMonitoring() {
  const { user } = useAuth();
  const isParent = user?.role === "parent";
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const queryCaseId = searchParams.get("childId") || searchParams.get("caseId") || "";

  const [registeredChildren, setRegisteredChildren] = useState([]);
  const [selectedCaseId, setSelectedCaseId] = useState(queryCaseId);
  const [searchTerm, setSearchTerm] = useState("");

  const [summaryData, setSummaryData] = useState(null);
  const [historyData, setHistoryData] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [isFollowUpModalOpen, setIsFollowUpModalOpen] = useState(false);

  const [submittingRecord, setSubmittingRecord] = useState(false);
  const [submittingFollowUp, setSubmittingFollowUp] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  // Fetch list of all registered children for selector
  useEffect(() => {
    fetchRegisteredChildren();
  }, []);

  // Sync selectedCaseId when query parameter changes
  useEffect(() => {
    if (queryCaseId) {
      setSelectedCaseId(queryCaseId);
    }
  }, [queryCaseId]);

  // Load child growth data whenever selectedCaseId changes
  useEffect(() => {
    if (selectedCaseId) {
      loadChildData(selectedCaseId);
    } else if (registeredChildren.length > 0) {
      const defaultId = registeredChildren[0].case_id;
      setSelectedCaseId(defaultId);
      setSearchParams({ childId: defaultId });
    } else {
      setLoading(false);
    }
  }, [selectedCaseId, registeredChildren]);

  const fetchRegisteredChildren = async () => {
    try {
      const token = localStorage.getItem("malnutrition_token");
      const res = await fetch(`${API_BASE_URL}/predictions`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      const list = data.predictions || data.records || (Array.isArray(data) ? data : []);
      if (res.ok && Array.isArray(list)) {
        setRegisteredChildren(list);
        if (!selectedCaseId && list.length > 0) {
          setSelectedCaseId(list[0].case_id);
        }
      }

    } catch (err) {
      console.warn("Error loading children list:", err.message);
    }
  };

  const loadChildData = async (caseId) => {
    try {
      setLoading(true);
      setError("");

      const [summaryRes, historyRes] = await Promise.all([
        getGrowthSummary(caseId),
        getGrowthHistory(caseId)
      ]);

      if (summaryRes && summaryRes.success) setSummaryData(summaryRes);
      if (historyRes && historyRes.success) setHistoryData(historyRes);
    } catch (err) {
      setError(err.message || "Failed to load child growth data.");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectChild = (e) => {
    const caseId = e.target.value;
    setSelectedCaseId(caseId);
    setSearchParams({ childId: caseId });
  };

  const filteredChildren = registeredChildren.filter((c) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.trim().toLowerCase();
    return (
      (c.case_id && c.case_id.toLowerCase().includes(term)) ||
      (c.person_name && c.person_name.toLowerCase().includes(term))
    );
  });

  const handleRecordMeasurement = async (payload) => {
    try {
      setSubmittingRecord(true);
      await recordGrowthMeasurement(selectedCaseId, payload);
      setIsRecordModalOpen(false);
      await loadChildData(selectedCaseId);
    } catch (err) {
      alert(`Error recording measurement: ${err.message}`);
    } finally {
      setSubmittingRecord(false);
    }
  };

  const handleDeleteMeasurement = async (measurementId) => {
    try {
      await deleteGrowthMeasurement(measurementId);
      await loadChildData(selectedCaseId);
    } catch (err) {
      alert(`Error deleting measurement: ${err.message}`);
    }
  };

  const handleScheduleFollowUp = async (payload) => {
    try {
      setSubmittingFollowUp(true);
      await scheduleFollowUp(selectedCaseId, payload);
      setIsFollowUpModalOpen(false);
      alert("Follow-up monitoring visit scheduled successfully!");
    } catch (err) {
      alert(`Error scheduling follow-up: ${err.message}`);
    } finally {
      setSubmittingFollowUp(false);
    }
  };

  const handleDownloadPDF = async () => {
    try {
      setDownloadingPdf(true);
      await downloadGrowthPDF(selectedCaseId);
    } catch (err) {
      alert(`Error downloading report: ${err.message}`);
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <div className="dashboard-app-layout">
      <Sidebar />

      <main className="dashboard-main-content">
        <Navbar
          title="Growth Monitoring"
          description="Track, record and monitor child growth over time."
        />

        <div className="growth-page-container">
          {/* ==========================================
              CHILD SELECTOR & SEARCH BAR
              ========================================== */}
          <div className="child-selector-card" style={{ flexWrap: "wrap", gap: "1rem" }}>
            {isParent ? (
              <div className="selector-left" style={{ alignItems: "center", gap: "0.75rem" }}>
                <UserCheck size={20} color="#0d9488" />
                <span style={{ fontSize: "0.9rem", fontWeight: "700", color: "#334155" }}>
                  Monitored Child Record:
                </span>
                <span style={{ background: "#e0f2fe", color: "#0369a1", padding: "0.4rem 0.8rem", borderRadius: "8px", fontWeight: 700, fontSize: "0.9rem", border: "1px solid #bae6fd" }}>
                  {summaryData?.child_name || "Beneficiary"} ({selectedCaseId || "Selected Child"})
                </span>
              </div>
            ) : (
              <div className="selector-left" style={{ flexWrap: "wrap", gap: "0.75rem" }}>
                <UserCheck size={20} color="#0d9488" />
                <input
                  type="text"
                  placeholder="Search Child ID / Name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    padding: "0.45rem 0.8rem",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    fontSize: "0.88rem",
                    outline: "none",
                    width: "200px"
                  }}
                />
                <span style={{ fontSize: "0.9rem", fontWeight: "700", color: "#334155" }}>
                  Select Beneficiary:
                </span>
                <select
                  className="child-dropdown-select"
                  value={selectedCaseId}
                  onChange={handleSelectChild}
                >
                  {filteredChildren.length === 0 && <option value="">No Matching Children</option>}
                  {filteredChildren.map((child) => (
                    <option key={child.case_id || child.id} value={child.case_id}>
                      {child.person_name || child.child_name || "Registered Child"} ({child.case_id}) — {child.risk_category || "Low Risk"}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              className="btn-action primary"
              style={{ fontSize: "0.85rem", padding: "0.4rem 0.9rem" }}
              onClick={() => setIsRecordModalOpen(true)}
              disabled={!selectedCaseId}
            >
              <Plus size={16} /> + Record Measurement
            </button>
          </div>

          {/* ERROR ALERT */}
          {error && (
            <div className="dash-alert alert-error" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <AlertTriangle size={18} />
                <span>{error}</span>
              </div>
              <button
                onClick={() => loadChildData(selectedCaseId)}
                style={{ background: "#ef4444", color: "white", border: "none", padding: "0.4rem 0.8rem", borderRadius: "6px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.4rem" }}
              >
                <RefreshCw size={14} /> Retry
              </button>
            </div>
          )}

          {/* LOADING STATE */}
          {loading ? (
            <div style={{ padding: "3rem", textAlign: "center", color: "#0f766e", fontWeight: "600" }}>
              <RefreshCw size={32} className="map-spinner" style={{ margin: "0 auto 1rem auto" }} />
              <p>Loading child growth monitoring profile & longitudinal history...</p>
            </div>
          ) : (
            summaryData && (
              <>
                {/* ==========================================
                    1. CHILD GROWTH PROFILE & AI BANNER
                    ========================================== */}
                <GrowthProfileCard
                  summary={summaryData}
                  onOpenRecordModal={() => setIsRecordModalOpen(true)}
                  onOpenFollowUpModal={() => setIsFollowUpModalOpen(true)}
                  onDownloadPDF={handleDownloadPDF}
                  downloadingPdf={downloadingPdf}
                />

                {/* ==========================================
                    2. GROWTH ALERTS & CLINICAL GUIDANCE
                    ========================================== */}
                <GrowthAlertsCard
                  alerts={historyData?.summary_trend?.alerts || []}
                  status={historyData?.summary_trend?.status || "Stable"}
                />

                {/* ==========================================
                    3. LONGITUDINAL RECHARTS VISUALIZATION
                    ========================================== */}
                <GrowthCharts
                  measurements={historyData?.measurements || []}
                />

                {/* ==========================================
                    4. MEASUREMENT HISTORY TABLE
                    ========================================== */}
                <GrowthHistoryTable
                  measurements={historyData?.measurements || []}
                  onDeleteMeasurement={handleDeleteMeasurement}
                />
              </>
            )
          )}
        </div>
      </main>

      {/* MODALS */}
      <RecordMeasurementModal
        isOpen={isRecordModalOpen}
        onClose={() => setIsRecordModalOpen(false)}
        onSubmit={handleRecordMeasurement}
        submitting={submittingRecord}
      />

      <ScheduleFollowUpModal
        isOpen={isFollowUpModalOpen}
        onClose={() => setIsFollowUpModalOpen(false)}
        onSubmit={handleScheduleFollowUp}
        submitting={submittingFollowUp}
      />
    </div>
  );
}

export default GrowthMonitoring;
