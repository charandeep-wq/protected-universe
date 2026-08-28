import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Heart,
  TrendingUp,
  Apple,
  Calendar,
  FileText,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Stethoscope,
  ChevronRight,
  Award,
  ArrowRight,
  Info,
  Search,
  Activity,
  Utensils,
  UserCheck
} from "lucide-react";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import useAuth from "../hooks/useAuth";
import { getGrowthSummary } from "../services/growthApi";
import { API_BASE_URL } from "../api/api";
import "../styles/Dashboard.css";

function FamilyDashboard() {
  const { user } = useAuth();
  const isParent = user?.role === "parent";
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const queryChildId = searchParams.get("childId") || "";

  const [childrenList, setChildrenList] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCaseId, setSelectedCaseId] = useState(queryChildId);
  const [selectedChild, setSelectedChild] = useState(null);
  const [growthSummary, setGrowthSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  // Default meal plan fallback if specific nutrition plan hasn't been generated
  const defaultMealSchedule = [
    {
      meal: "Breakfast (8:00 AM)",
      food: "Fortified Ragi & Milk Porridge with Jaggery",
      nutrient: "High Protein & Calcium",
    },
    {
      meal: "Lunch (1:00 PM)",
      food: "Mashed Masoor Dal with Chopped Spinach & Ghee + Rice",
      nutrient: "Iron, Folic Acid & Good Fats",
    },
    {
      meal: "Evening Snack (5:00 PM)",
      food: "Boiled Egg / Sprouted Moong Chaat & Papaya",
      nutrient: "Vitamin A, Protein & Zinc",
    },
    {
      meal: "Dinner (8:00 PM)",
      food: "Soft Khichdi with Mixed Vegetables & Curd",
      nutrient: "Digestible Carbs & Probiotics",
    },
  ];

  useEffect(() => {
    fetchRegisteredChildren();
  }, []);

  const fetchRegisteredChildren = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("malnutrition_token");
      const res = await fetch(`${API_BASE_URL}/predictions`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      const records = data.predictions || data.records || [];
      setChildrenList(records);

      if (records.length > 0) {
        let match = records[0];
        if (queryChildId) {
          const found = records.find(r => r.case_id === queryChildId || String(r.id) === String(queryChildId));
          if (found) match = found;
        }
        setSelectedCaseId(match.case_id);
        setSelectedChild(match);
        fetchGrowthSummaryForChild(match.case_id);
      }
    } catch (err) {
      console.warn("Failed to fetch children list:", err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchGrowthSummaryForChild = async (caseId) => {
    try {
      const summary = await getGrowthSummary(caseId);
      if (summary && summary.success) {
        setGrowthSummary(summary);
      }
    } catch (e) {
      console.warn("Growth summary fetch notice:", e);
    }
  };

  const handleSelectChild = (child) => {
    setSelectedCaseId(child.case_id);
    setSelectedChild(child);
    setSearchParams({ childId: child.case_id });
    fetchGrowthSummaryForChild(child.case_id);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const term = searchQuery.trim().toLowerCase();
    const match = childrenList.find(
      c => (c.case_id && c.case_id.toLowerCase().includes(term)) ||
           (c.person_name && c.person_name.toLowerCase().includes(term))
    );
    if (match) {
      handleSelectChild(match);
    }
  };

  const filteredChildren = childrenList.filter(c => {
    if (!searchQuery.trim()) return true;
    const term = searchQuery.trim().toLowerCase();
    return (
      (c.case_id && c.case_id.toLowerCase().includes(term)) ||
      (c.person_name && c.person_name.toLowerCase().includes(term))
    );
  });

  const activeName = selectedChild?.person_name || "Aarav Sharma";
  const activeAge = selectedChild?.age_months ? `${selectedChild.age_months} Months` : "24 Months";
  const activeGender = selectedChild?.gender || "Male";
  const activeRisk = selectedChild?.risk_category || "Low Risk";

  const latestM = growthSummary?.latest_measurement || {};
  const currentWeight = latestM.weight_kg ? `${latestM.weight_kg} kg` : (selectedChild?.weight_kg ? `${selectedChild.weight_kg} kg` : "11.2 kg");
  const currentHeight = latestM.height_cm ? `${latestM.height_cm} cm` : (selectedChild?.height_cm ? `${selectedChild.height_cm} cm` : "82 cm");
  const currentMuac = latestM.muac_cm ? `${latestM.muac_cm} cm` : "13.5 cm";

  return (
    <div className="dashboard-app-layout">
      <Sidebar />

      <main className="dashboard-main-content">
        <Navbar
          title="Family Child Health Portal"
          description="Track your child's growth trajectory, nutrition plans, and clinical screening history."
        />

        {/* CHILD SEARCH & LOOKUP BAR */}
        <section style={{ marginBottom: "1.5rem" }}>
          <div className="glass-card" style={{ padding: "1.2rem 1.5rem", borderRadius: "16px" }}>
            <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.8rem", flex: "1 1 300px" }}>
                <Search size={20} style={{ color: "#0d9488" }} />
                <input
                  type="text"
                  placeholder="Search Child by ID (e.g. CHILD-2026-0001) or Name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearchSubmit(e)}
                  style={{
                    flex: 1,
                    background: "rgba(15, 23, 42, 0.6)",
                    border: "1px solid rgba(255, 255, 255, 0.15)",
                    borderRadius: "10px",
                    padding: "0.6rem 1rem",
                    color: "#f8fafc",
                    fontSize: "0.95rem",
                    outline: "none"
                  }}
                />
              </div>

              {isParent ? (
                <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                  <span style={{ fontSize: "0.85rem", color: "#94a3b8" }}>Monitored Child:</span>
                  <span style={{ background: "rgba(13, 148, 136, 0.2)", color: "#2dd4bf", padding: "0.4rem 0.8rem", borderRadius: "10px", fontWeight: 700, fontSize: "0.9rem", border: "1px solid #0d9488" }}>
                    {activeName} ({selectedCaseId || "ID"})
                  </span>
                </div>
              ) : (
                childrenList.length > 0 && (
                  <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                    <span style={{ fontSize: "0.85rem", color: "#94a3b8" }}>Select Child:</span>
                    <select
                      value={selectedCaseId}
                      onChange={(e) => {
                        const match = childrenList.find(c => c.case_id === e.target.value);
                        if (match) handleSelectChild(match);
                      }}
                      style={{
                        background: "rgba(15, 23, 42, 0.8)",
                        border: "1px solid #0d9488",
                        borderRadius: "10px",
                        padding: "0.6rem 1rem",
                        color: "#f8fafc",
                        fontSize: "0.9rem",
                        fontWeight: 600,
                        outline: "none",
                        cursor: "pointer"
                      }}
                    >
                      {filteredChildren.map((c) => (
                        <option key={c.case_id || c.id} value={c.case_id} style={{ background: "#0f172a", color: "#fff" }}>
                          {c.person_name ? `${c.person_name} (${c.case_id})` : c.case_id}
                        </option>
                      ))}
                    </select>
                  </div>
                )
              )}
            </div>
          </div>
        </section>

        {/* CHILD PROFILE WELCOME BANNER */}
        <motion.section
          className="dashboard-welcome-banner glass-card"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="welcome-content">
            <div className="welcome-pill">
              <span className="live-pulse-dot" />
              <Sparkles size={14} />
              <span>Parent Growth Monitoring Dashboard</span>
            </div>
            <h1>
              Welcome, <span className="gradient-text">Parent / Guardian</span> 👋
            </h1>
            <p>
              Monitoring growth progress for <strong>{activeName}</strong> ({activeAge}, {activeGender}) &bull; Case ID: <code style={{ color: "#38bdf8" }}>{selectedCaseId || "N/A"}</code>
            </p>
          </div>

          <div className="welcome-actions" style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            <button
              className="quick-add-btn glow-effect"
              style={{ background: "linear-gradient(135deg, #0d9488 0%, #0284c7 100%)" }}
              onClick={() => navigate(`/growth-monitoring?childId=${selectedCaseId}`)}
            >
              <Activity size={18} />
              <span>Growth Monitor</span>
            </button>

            <button
              className="quick-add-btn glow-effect"
              style={{ background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)" }}
              onClick={() => navigate(`/nutrition-planner?childId=${selectedCaseId}`)}
            >
              <Utensils size={18} />
              <span>Nutrition Planner</span>
            </button>

            <button
              className="quick-add-btn glow-effect"
              onClick={() => navigate(`/health-report?childId=${selectedCaseId}`)}
            >
              <FileText size={18} />
              <span>Health Report</span>
            </button>
          </div>
        </motion.section>

        {/* CHILD VITAL METRICS CARDS */}
        <section className="dash-stats-grid">
          <motion.div
            className="dash-stat-card glass-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="stat-card-top">
              <div className="stat-icon-bg bg-emerald"><TrendingUp size={22} /></div>
              <span className="stat-badge badge-emerald">WHO Standard</span>
            </div>
            <div className="stat-card-main">
              <strong className="stat-number">{currentWeight}</strong>
              <span className="stat-title">Current Weight</span>
              <small className="stat-desc">Weight-for-Age Status</small>
            </div>
          </motion.div>

          <motion.div
            className="dash-stat-card glass-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08 }}
          >
            <div className="stat-card-top">
              <div className="stat-icon-bg bg-teal"><TrendingUp size={22} /></div>
              <span className="stat-badge badge-teal">WHO Standard</span>
            </div>
            <div className="stat-card-main">
              <strong className="stat-number">{currentHeight}</strong>
              <span className="stat-title">Current Height</span>
              <small className="stat-desc">Height-for-Age Status</small>
            </div>
          </motion.div>

          <motion.div
            className="dash-stat-card glass-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.16 }}
          >
            <div className="stat-card-top">
              <div className="stat-icon-bg bg-indigo"><Heart size={22} /></div>
              <span className="stat-badge badge-indigo">Arm Circumference</span>
            </div>
            <div className="stat-card-main">
              <strong className="stat-number">{currentMuac}</strong>
              <span className="stat-title">MUAC Measurement</span>
              <small className="stat-desc">&gt; 12.5 cm (Healthy)</small>
            </div>
          </motion.div>

          <motion.div
            className="dash-stat-card glass-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.24 }}
          >
            <div className="stat-card-top">
              <div className="stat-icon-bg bg-amber"><Award size={22} /></div>
              <span className="stat-badge badge-amber">{activeRisk}</span>
            </div>
            <div className="stat-card-main">
              <strong className="stat-number">{activeRisk}</strong>
              <span className="stat-title">Overall AI Risk Category</span>
              <small className="stat-desc">Random Forest AI Model</small>
            </div>
          </motion.div>
        </section>

        {/* MAIN FAMILY GRID (NUTRITION PLAN & REMINDERS) */}
        <section className="dash-primary-grid">
          {/* DAILY RECOMMENDED NUTRITION PLAN */}
          <motion.div
            className="dash-panel glass-card"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="panel-title-bar">
              <div>
                <span className="panel-eyebrow">PEDIATRIC DIET GUIDANCE</span>
                <h2>Recommended Daily Meal Plan for {activeName}</h2>
              </div>
              <Apple size={20} className="text-emerald" />
            </div>

            <div className="family-meal-list">
              {defaultMealSchedule.map((m, idx) => (
                <div key={idx} className="meal-card-item">
                  <div className="meal-time-badge">{m.meal}</div>
                  <div className="meal-details">
                    <strong>{m.food}</strong>
                    <span>Nutritional Benefit: {m.nutrient}</span>
                  </div>
                </div>
              ))}
            </div>

            <button
              className="family-report-btn glow-effect"
              style={{ marginTop: "1rem", width: "100%", background: "linear-gradient(135deg, #0d9488 0%, #0284c7 100%)" }}
              onClick={() => navigate(`/nutrition-planner?childId=${selectedCaseId}`)}
            >
              <span>Open Personalized Nutrition Planner</span>
              <ArrowRight size={16} />
            </button>
          </motion.div>

          {/* APPOINTMENT & REMINDERS CARD */}
          <motion.div
            className="dash-panel glass-card"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="panel-title-bar">
              <div>
                <span className="panel-eyebrow">CLINICAL SCHEDULE</span>
                <h2>Growth Monitoring & Reminders</h2>
              </div>
              <Calendar size={20} className="text-teal" />
            </div>

            <div className="alerts-feed">
              <div className="alert-item item-emerald">
                <div className="alert-icon-box"><Calendar size={16} /></div>
                <div className="alert-details">
                  <strong>Next Growth Screening</strong>
                  <span>Bi-monthly routine checkup at Primary Health Center.</span>
                </div>
                <small>Upcoming</small>
              </div>

              <div className="alert-item item-indigo">
                <div className="alert-icon-box"><Stethoscope size={16} /></div>
                <div className="alert-details">
                  <strong>Vitamin A & Micronutrient Supplement</strong>
                  <span>Bi-annual oral supplementation recommended.</span>
                </div>
                <small>Recommended</small>
              </div>

              <div className="alert-item item-amber">
                <div className="alert-icon-box"><CheckCircle2 size={16} /></div>
                <div className="alert-details">
                  <strong>Growth Milestones Tracked</strong>
                  <span>WHO percentiles evaluated via AI model.</span>
                </div>
                <small>Active</small>
              </div>
            </div>

            <div style={{ display: "flex", gap: "0.75rem", marginTop: "1rem" }}>
              <button
                className="family-report-btn glow-effect"
                style={{ flex: 1 }}
                onClick={() => navigate(`/growth-monitoring?childId=${selectedCaseId}`)}
              >
                <span>View Growth Curves</span>
                <Activity size={16} />
              </button>
              <button
                className="family-report-btn glow-effect"
                style={{ flex: 1, background: "rgba(255,255,255,0.08)" }}
                onClick={() => navigate(`/health-report?childId=${selectedCaseId}`)}
              >
                <span>Health Report</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </motion.div>
        </section>
      </main>
    </div>
  );
}

export default FamilyDashboard;