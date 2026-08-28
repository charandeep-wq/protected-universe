import React, { useEffect, useState, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Apple,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Clock,
  Download,
  FileText,
  HeartPulse,
  Info,
  Printer,
  RotateCcw,
  Save,
  Search,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Trash2,
  User,
  Utensils
} from "lucide-react";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import {
  generateNutritionPlan,
  saveNutritionPlan,
  getAllNutritionPlans,
  deleteNutritionPlan,
  API_BASE_URL
} from "../api/api";
import { getGrowthSummary } from "../services/growthApi";
import useAuth from "../hooks/useAuth";
import "../styles/NutritionPlanner.css";

function NutritionPlanner() {
  const { user } = useAuth();
  const isParent = user?.role === "parent";
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const queryChildId = searchParams.get("childId");

  // State variables
  const [predictions, setPredictions] = useState([]);
  const [selectedCaseId, setSelectedCaseId] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [growthSummary, setGrowthSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Dietary Preferences
  const [dietaryType, setDietaryType] = useState("Non-Vegetarian");
  const [allergies, setAllergies] = useState("");

  // Active Plan Result
  const [activePlan, setActivePlan] = useState(null);

  // Saved Plans History
  const [historyPlans, setHistoryPlans] = useState([]);

  // Fetch registered predictions/children list & history
  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("malnutrition_token");
      if (!token) {
        setError("Authentication token not found. Please log in.");
        setLoading(false);
        return;
      }

      // 1. Fetch predictions
      const resp = await fetch(`${API_BASE_URL}/predictions`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await resp.json();
      const list = data.predictions || data.records || (Array.isArray(data) ? data : []);

      if (resp.ok && Array.isArray(list)) {
        setPredictions(list);

        // Auto-select child if queryChildId present
        if (queryChildId) {
          const match = list.find(
            (p) => p.case_id === queryChildId || String(p.id) === String(queryChildId)
          );
          if (match) {
            setSelectedCaseId(match.case_id);
          } else if (list.length > 0) {
            setSelectedCaseId(list[0].case_id);
          }
        } else if (list.length > 0) {
          setSelectedCaseId(list[0].case_id);
        }
      }

      // 2. Fetch history plans
      try {
        const histData = await getAllNutritionPlans();
        if (histData && histData.plans) {
          setHistoryPlans(histData.plans);
        }
      } catch (err) {
        console.warn("Could not fetch plan history:", err.message);
      }
    } catch (err) {
      setError(err.message || "Failed to load children records.");
    } finally {
      setLoading(false);
    }
  };

  const filteredPredictions = useMemo(() => {
    if (!searchTerm.trim()) return predictions;
    const term = searchTerm.trim().toLowerCase();
    return predictions.filter(
      (p) => (p.case_id && p.case_id.toLowerCase().includes(term)) ||
             (p.person_name && p.person_name.toLowerCase().includes(term))
    );
  }, [predictions, searchTerm]);

  // Selected child record object
  const selectedChild = useMemo(() => {
    return predictions.find((p) => p.case_id === selectedCaseId) || null;
  }, [predictions, selectedCaseId]);

  // Auto-generate nutrition plan when child selected
  useEffect(() => {
    if (selectedCaseId && selectedChild) {
      handleGeneratePlan();
    }
  }, [selectedCaseId]);

  const handleGeneratePlan = async () => {
    if (!selectedCaseId) {
      setError("Please select a registered child first.");
      return;
    }

    try {
      setGenerating(true);
      setError("");
      setSuccessMsg("");

      const [res, growthRes] = await Promise.all([
        generateNutritionPlan(selectedCaseId, {
          dietary_type: dietaryType,
          allergies: allergies
        }),
        getGrowthSummary(selectedCaseId).catch(() => null)
      ]);

      if (res && res.success) {
        setActivePlan(res);
      }
      if (growthRes && growthRes.success) {
        setGrowthSummary(growthRes);
      }
    } catch (err) {
      setError(err.message || "Failed to generate nutrition plan.");
      setActivePlan(null);
    } finally {
      setGenerating(false);
    }
  };

  const handleSavePlan = async () => {
    if (!activePlan || !selectedChild) {
      setError("No active nutrition plan to save.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccessMsg("");

      const planInfo = activePlan.nutrition_plan || {};
      const riskInfo = activePlan.risk || {};

      const payload = {
        case_id: selectedChild.case_id,
        child_name: selectedChild.person_name || "Child",
        created_by: "Healthcare Worker",
        risk_category: riskInfo.category || selectedChild.risk_category || "Low Risk",
        risk_probability: riskInfo.probability || (selectedChild.confidence ? selectedChild.confidence / 100.0 : 0.8),
        age_months: selectedChild.age_months || 24.0,
        gender: selectedChild.gender || "Male",
        weight: selectedChild.weight_kg || null,
        height: selectedChild.height_cm || null,
        muac: null,
        dietary_preference: dietaryType,
        nutritional_focus: planInfo.nutritional_focus || [],
        daily_meals: planInfo.daily_meals || [],
        recommendations: planInfo.recommended_local_foods || [],
        intervention: planInfo.intervention || {},
        follow_up_date: `${planInfo.follow_up_days || 14} days from assessment`
      };

      const saveRes = await saveNutritionPlan(payload);
      if (saveRes.success) {
        setSuccessMsg("Nutrition plan successfully saved to database!");
        // Refresh history
        const histData = await getAllNutritionPlans();
        if (histData && histData.plans) {
          setHistoryPlans(histData.plans);
        }
      }
    } catch (err) {
      setError(err.message || "Failed to save nutrition plan.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePlan = async (planId) => {
    if (!window.confirm("Are you sure you want to delete this saved nutrition plan?")) {
      return;
    }
    try {
      await deleteNutritionPlan(planId);
      setHistoryPlans((prev) => prev.filter((p) => p.id !== planId));
    } catch (err) {
      alert("Failed to delete plan: " + err.message);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Helper values for rendering
  const planData = activePlan?.plan?.nutrition_plan || activePlan?.plan || activePlan?.nutrition_plan || null;
  const riskObj = activePlan?.plan?.risk || activePlan?.risk || null;
  const riskCategory = riskObj?.category || riskObj?.predicted_risk || selectedChild?.risk_category || "Low Risk";
  const riskConfidence = riskObj?.confidence || riskObj?.model_confidence || selectedChild?.confidence || 85.0;

  const riskClass = riskCategory.toLowerCase().includes("severe")
    ? "severe"
    : riskCategory.toLowerCase().includes("high")
    ? "high"
    : riskCategory.toLowerCase().includes("moderate")
    ? "moderate"
    : "low";

  return (
    <div className="dashboard-app-layout">
      <Sidebar />

      <main className="dashboard-main-content">
        <Navbar
          title="Nutrition Planner"
          description="Personalized nutrition recommendations based on growth measurements and AI-assisted risk assessment."
        />

        <div className="planner-container" id="printable-nutrition-report">
          {/* ==========================================
              TOP HEADER BANNER
              ========================================== */}
          <div className="planner-header-card">
            <div className="planner-header-title">
              <h1>
                <Apple size={28} /> Nutrition Planner & Dietary Advisor
              </h1>
              <p>
                Personalized nutrition recommendations based on WHO child growth standards and Random Forest malnutrition risk assessment.
              </p>
            </div>
            <div className="planner-header-badge no-print">
              <Sparkles size={16} />
              <span>AI Decision-Support System</span>
            </div>
          </div>

          {/* ALERTS */}
          {error && (
            <div className="dash-alert alert-error no-print">
              <AlertTriangle size={18} />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="dash-alert alert-success no-print" style={{ background: "#f0fdf4", color: "#166534", border: "1px solid #bbf7d0" }}>
              <CheckCircle2 size={18} />
              <span>{successMsg}</span>
            </div>
          )}

          {/* ==========================================
              CHILD SELECTOR TOOLBAR
              ========================================== */}
          <div className="child-selector-card no-print">
            <div className="selector-controls" style={{ flexWrap: "wrap", gap: "0.75rem" }}>
              {isParent ? (
                <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                  <User size={18} color="#0d9488" />
                  <span style={{ fontSize: "0.9rem", fontWeight: "700", color: "#334155" }}>
                    Selected Child:
                  </span>
                  <span style={{ background: "#f0fdf4", color: "#166534", padding: "0.4rem 0.8rem", borderRadius: "8px", fontWeight: 700, fontSize: "0.88rem", border: "1px solid #bbf7d0" }}>
                    {selectedChild?.person_name || "Monitored Child"} ({selectedCaseId || "ID"})
                  </span>
                </div>
              ) : (
                <div className="search-select-group" style={{ flexWrap: "wrap", gap: "0.5rem" }}>
                  <Search size={18} color="#64748b" />
                  <input
                    type="text"
                    placeholder="Search Child ID / Name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{
                      padding: "0.4rem 0.7rem",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                      fontSize: "0.88rem",
                      outline: "none",
                      width: "180px"
                    }}
                  />
                  <select
                    value={selectedCaseId}
                    onChange={(e) => setSelectedCaseId(e.target.value)}
                    disabled={loading}
                  >
                    <option value="">-- Select Registered Beneficiary --</option>
                    {filteredPredictions.map((p) => (
                      <option key={p.case_id || p.id} value={p.case_id}>
                        {p.person_name || "Child"} | Case: {p.case_id} | Risk: {p.risk_category || "Low"}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="pref-control-group">
                <Utensils size={16} color="#64748b" />
                <select
                  value={dietaryType}
                  onChange={(e) => setDietaryType(e.target.value)}
                >
                  <option value="Non-Vegetarian">Non-Vegetarian</option>
                  <option value="Vegetarian">Vegetarian</option>
                  <option value="Egg-allowed">Egg-allowed</option>
                </select>
              </div>

              <div className="action-btn-group">
                <button
                  className="btn-generate"
                  onClick={handleGeneratePlan}
                  disabled={generating || !selectedCaseId}
                >
                  <RotateCcw size={16} className={generating ? "spin" : ""} />
                  <span>{generating ? "Generating..." : "Generate Plan"}</span>
                </button>

                <button
                  className="btn-save"
                  onClick={handleSavePlan}
                  disabled={saving || !activePlan}
                >
                  <Save size={16} />
                  <span>{saving ? "Saving..." : "Save Plan"}</span>
                </button>

                <button className="btn-print" onClick={handlePrint}>
                  <Printer size={16} />
                  <span>Print PDF</span>
                </button>
              </div>
            </div>
          </div>

          {/* ==========================================
              PATIENT BIOMETRICS BANNER
              ========================================== */}
          {selectedChild && (
            <div className="patient-biometric-bar">
              <div className="biometric-item">
                <span>BENEFICIARY NAME</span>
                <strong>{selectedChild.person_name || "Rahul"}</strong>
              </div>
              <div className="biometric-item">
                <span>AGE IN MONTHS</span>
                <strong>{selectedChild.age_months || 24} months</strong>
              </div>
              <div className="biometric-item">
                <span>GENDER</span>
                <strong>{selectedChild.gender || "Male"}</strong>
              </div>
              <div className="biometric-item">
                <span>WEIGHT</span>
                <strong>
                  {planData?.child?.weight || planData?.child?.weight_kg || growthSummary?.latest_measurement?.weight_kg || selectedChild?.weight_kg || selectedChild?.weight
                    ? `${planData?.child?.weight || planData?.child?.weight_kg || growthSummary?.latest_measurement?.weight_kg || selectedChild?.weight_kg || selectedChild?.weight} kg`
                    : <span style={{ color: "#f59e0b", cursor: "pointer" }} onClick={() => navigate(`/growth-monitoring?childId=${selectedCaseId}`)}>+ Add in Growth Monitor</span>}
                </strong>
              </div>
              <div className="biometric-item">
                <span>HEIGHT</span>
                <strong>
                  {planData?.child?.height || planData?.child?.height_cm || growthSummary?.latest_measurement?.height_cm || selectedChild?.height_cm || selectedChild?.height
                    ? `${planData?.child?.height || planData?.child?.height_cm || growthSummary?.latest_measurement?.height_cm || selectedChild?.height_cm || selectedChild?.height} cm`
                    : <span style={{ color: "#f59e0b", cursor: "pointer" }} onClick={() => navigate(`/growth-monitoring?childId=${selectedCaseId}`)}>+ Add in Growth Monitor</span>}
                </strong>
              </div>
              <div className="biometric-item">
                <span>RANDOM FOREST RISK</span>
                <strong style={{ color: riskClass === "severe" || riskClass === "high" ? "#dc2626" : riskClass === "moderate" ? "#d97706" : "#16a34a" }}>
                  {riskCategory.toUpperCase()} ({riskConfidence}%)
                </strong>
              </div>
            </div>
          )}

          {/* SEVERE RISK MEDICAL WARNING */}
          {riskClass === "severe" && (
            <div className="severe-warning-banner">
              <ShieldAlert size={26} color="#dc2626" />
              <div>
                <strong>IMMEDIATE CLINICAL ASSESSMENT RECOMMENDED</strong>
                <p>
                  This child displays severe malnutrition risk criteria. Do not replace clinical medical evaluation with dietary support alone. Urgent referral to a Nutrition Rehabilitation Centre (NRC) or pediatrician is recommended.
                </p>
              </div>
            </div>
          )}

          {/* ==========================================
              MAIN TWO-COLUMN GRID
              ========================================== */}
          {activePlan && planData && (
            <div className="planner-grid">
              {/* LEFT COLUMN: AI RISK & NUTRITION PROFILE */}
              <div className="sidebar-col">
                {/* AI Risk Assessment Card */}
                <div className="planner-card">
                  <div className="card-title">
                    <div className="card-title-left">
                      <HeartPulse size={20} color="#0d9488" />
                      <span>AI Risk Assessment</span>
                    </div>
                  </div>

                  <div className="risk-card-content">
                    <div className="risk-circle-container">
                      <svg width="140" height="140">
                        <circle cx="70" cy="70" r="55" stroke="#e2e8f0" strokeWidth="10" fill="transparent" />
                        <circle
                          cx="70"
                          cy="70"
                          r="55"
                          stroke={riskClass === "severe" || riskClass === "high" ? "#ef4444" : riskClass === "moderate" ? "#eab308" : "#22c55e"}
                          strokeWidth="10"
                          fill="transparent"
                          strokeDasharray={345}
                          strokeDashoffset={345 - (345 * riskConfidence) / 100}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="risk-circle-val">
                        <strong>{Math.round(riskConfidence)}%</strong>
                        <span>CONFIDENCE</span>
                      </div>
                    </div>

                    <div className={`risk-badge ${riskClass}`}>
                      {riskCategory}
                    </div>

                    <div className="ai-disclaimer">
                      <Info size={14} style={{ display: "inline", marginRight: "4px" }} />
                      <strong>Model:</strong> Random Forest Classifier.
                      <br />
                      Calculated from WHO height-for-age, weight-for-height, and weight-for-age anthropometrics.
                    </div>
                  </div>
                </div>

                {/* Nutrition Profile Summary */}
                <div className="planner-card">
                  <div className="card-title">
                    <div className="card-title-left">
                      <User size={20} color="#0284c7" />
                      <span>Nutrition Profile</span>
                    </div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", fontSize: "0.9rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: "0.4rem" }}>
                      <span style={{ color: "#64748b" }}>Age Bracket:</span>
                      <strong>{planData.age_group}</strong>
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: "0.4rem" }}>
                      <span style={{ color: "#64748b" }}>HAZ (Height-for-Age):</span>
                      <strong>{selectedChild?.height_z ? `${selectedChild.height_z} Z` : "Computed"}</strong>
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: "0.4rem" }}>
                      <span style={{ color: "#64748b" }}>WHZ (Weight-for-Height):</span>
                      <strong>{selectedChild?.weight_height_z ? `${selectedChild.weight_height_z} Z` : "Computed"}</strong>
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: "0.4rem" }}>
                      <span style={{ color: "#64748b" }}>WAZ (Weight-for-Age):</span>
                      <strong>{selectedChild?.weight_age_z ? `${selectedChild.weight_age_z} Z` : "Computed"}</strong>
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: "0.4rem" }}>
                      <span style={{ color: "#64748b" }}>Dietary Preference:</span>
                      <strong>{dietaryType}</strong>
                    </div>
                  </div>
                </div>

                {/* Recommended Healthcare Intervention Card */}
                {planData.intervention && (
                  <div className="intervention-card">
                    <div className="intervention-title">
                      📋 Recommended Intervention Program
                    </div>
                    <p className="intervention-desc">
                      <strong>Program:</strong> {planData.intervention.program}
                      <br />
                      <strong>Action:</strong> {planData.intervention.action}
                      <br />
                      <strong>Urgency:</strong> {planData.intervention.urgency}
                    </p>
                  </div>
                )}
              </div>

              {/* RIGHT COLUMN: DAILY MEAL PLAN & NUTRITIONAL PRIORITIES */}
              <div className="main-col">
                {/* Daily Meal Schedule */}
                <div className="planner-card">
                  <div className="card-title">
                    <div className="card-title-left">
                      <Utensils size={20} color="#0d9488" />
                      <span>Personalized Daily Meal Schedule ({planData.age_group})</span>
                    </div>
                    <span style={{ fontSize: "0.8rem", color: "#64748b" }}>6 Structured Meals Daily</span>
                  </div>

                  <div className="meals-container">
                    {planData.daily_meals && planData.daily_meals.map((meal, idx) => (
                      <div key={idx} className="meal-row">
                        <div className="meal-time-badge">
                          <Clock size={12} style={{ display: "inline", marginRight: "4px" }} />
                          {meal.time}
                        </div>
                        <div className="meal-info">
                          <div className="meal-header-line">
                            <span className="meal-name">{meal.meal}</span>
                            <span className="portion-tag">Portion: {meal.portion}</span>
                          </div>
                          <div className="meal-food">{meal.food}</div>
                          <p className="meal-purpose">
                            <strong>Nutritional Purpose:</strong> {meal.benefit}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Nutritional Focus Priorities */}
                <div className="planner-card">
                  <div className="card-title">
                    <div className="card-title-left">
                      <Stethoscope size={20} color="#0284c7" />
                      <span>Recommended Nutritional Priorities</span>
                    </div>
                  </div>

                  <div className="priorities-grid">
                    {planData.nutritional_focus && planData.nutritional_focus.map((item, idx) => (
                      <div
                        key={idx}
                        className={`priority-card ${item.priority ? item.priority.toLowerCase() : "normal"}`}
                      >
                        <div className="priority-title">✓ {item.nutrient}</div>
                        <p className="priority-purpose">{item.purpose}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Local Food Recommendations */}
                <div className="planner-card">
                  <div className="card-title">
                    <div className="card-title-left">
                      <Apple size={20} color="#16a34a" />
                      <span>Affordable Local Indian Food Sources</span>
                    </div>
                  </div>

                  <div className="local-foods-grid">
                    {planData.recommended_local_foods && planData.recommended_local_foods.map((food, idx) => (
                      <div key={idx} className="food-item-card">
                        <div className="food-item-name">{food.name}</div>
                        <div className="food-item-group">{food.group}</div>
                        <div className="food-item-rich"><strong>Rich in:</strong> {food.rich_in}</div>
                        <div className="food-item-avail">📍 {food.local_availability}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==========================================
              NUTRITION PLAN HISTORY TABLE
              ========================================== */}
          <div className="planner-card no-print" style={{ marginTop: "1.5rem" }}>
            <div className="card-title">
              <div className="card-title-left">
                <FileText size={20} color="#0f766e" />
                <span>Saved Nutrition Plan History</span>
              </div>
              <span style={{ fontSize: "0.85rem", color: "#64748b" }}>
                Total Saved Plans: {historyPlans.length}
              </span>
            </div>

            {historyPlans.length === 0 ? (
              <p style={{ color: "#64748b", fontSize: "0.9rem", textAlign: "center", padding: "1rem" }}>
                No saved nutrition plans found in the database. Generate and save a plan above to build clinical records.
              </p>
            ) : (
              <div className="history-table-wrapper">
                <table className="history-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Child Name</th>
                      <th>Risk Level</th>
                      <th>Probability</th>
                      <th>Dietary Type</th>
                      <th>Follow-up Schedule</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {historyPlans.map((hp) => (
                      <tr key={hp.id}>
                        <td>{hp.created_at ? new Date(hp.created_at).toLocaleDateString() : "--"}</td>
                        <td><strong>{hp.child_name || "Child"}</strong></td>
                        <td>
                          <span
                            className={`risk-badge ${
                              String(hp.risk_category).toLowerCase().includes("high")
                                ? "high"
                                : String(hp.risk_category).toLowerCase().includes("moderate")
                                ? "moderate"
                                : "low"
                            }`}
                            style={{ padding: "0.2rem 0.6rem", fontSize: "0.75rem" }}
                          >
                            {hp.risk_category}
                          </span>
                        </td>
                        <td>{Math.round((hp.risk_probability || 0.8) * 100)}%</td>
                        <td>{hp.dietary_preference || "Non-Veg"}</td>
                        <td>{hp.follow_up_date || "14 days"}</td>
                        <td>
                          <button
                            onClick={() => handleDeletePlan(hp.id)}
                            style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer" }}
                            title="Delete Record"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* FOOTER MEDICAL DISCLAIMER */}
          <div style={{ marginTop: "1rem", textAlign: "center", fontSize: "0.8rem", color: "#64748b", borderTop: "1px solid #e2e8f0", paddingTop: "1rem" }}>
            <p>
              NutriMap Healthcare Intelligence • decision-support system.
              <br />
              This nutrition plan is a clinical recommendation and does not replace formal medical diagnosis or prescription.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default NutritionPlanner;
