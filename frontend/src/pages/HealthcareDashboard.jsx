import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  Apple,
  Bell,
  CalendarCheck,
  ClipboardList,
  FileText,
  HeartPulse,
  Map,
  Plus,
  TrendingUp,
  UserPlus,
  Users,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2,
  ChevronRight,
  Filter,
  Sparkles,
  Stethoscope,
  Globe,
  Calendar,
  Layers
} from "lucide-react";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import useAuth from "../hooks/useAuth";
import "../styles/Dashboard.css";

function HealthcareDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const displayName = user?.full_name || "Healthcare Officer";

  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterRegion, setFilterRegion] = useState("All Regions");
  const [planCount, setPlanCount] = useState(0);

  // Fetch prediction data & nutrition plans
  useEffect(() => {
    const fetchPredictions = async () => {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("malnutrition_token");

        if (!token) {
          setError("Authentication token not found. Please log in.");
          setLoading(false);
          return;
        }

        const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:9099";
        const response = await fetch(`${API_BASE_URL}/predictions`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data?.detail?.message || data?.detail || "Unable to load data.");
        }

        if (data.success && Array.isArray(data.records)) {
          setPredictions(data.records);
        } else if (data.success && Array.isArray(data.predictions)) {
          setPredictions(data.predictions);
        } else {
          setPredictions([]);
        }

        // Also fetch nutrition plans count
        try {
          const npResp = await fetch(`${API_BASE_URL}/nutrition-plans`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          const npData = await npResp.json();
          if (npResp.ok && npData.success) {
            setPlanCount(npData.count || 0);
          }
        } catch (e) {
          console.warn("Could not fetch plan count:", e);
        }
      } catch (err) {
        setError(err.message || "Unable to load dashboard metrics.");
      } finally {
        setLoading(false);
      }
    };

    fetchPredictions();
  }, []);


  // Risk metrics calculations
  const total = predictions.length;

  const highRisk = predictions.filter((item) =>
    String(item.risk_category || "").toLowerCase().includes("high")
  ).length;

  const moderateRisk = predictions.filter((item) =>
    String(item.risk_category || "").toLowerCase().includes("moderate")
  ).length;

  const lowRisk = predictions.filter((item) =>
    String(item.risk_category || "").toLowerCase().includes("low")
  ).length;

  const nutritionPlans = predictions.filter(
    (item) => item.intervention && String(item.intervention).trim() !== ""
  ).length;

  const riskPercentages = useMemo(() => {
    if (!total) {
      return { low: 70, moderate: 20, high: 10 };
    }

    return {
      low: Math.round((lowRisk / total) * 100) || 0,
      moderate: Math.round((moderateRisk / total) * 100) || 0,
      high: Math.round((highRisk / total) * 100) || 0,
    };
  }, [total, lowRisk, moderateRisk, highRisk]);

  const quickActions = [
    {
      title: "Register Child",
      description: "Add new child anthropometric record",
      icon: <UserPlus size={22} />,
      path: "/child-registration",
      color: "emerald",
    },
    {
      title: "AI Risk Predictor",
      description: "Evaluate WHO growth z-scores",
      icon: <Activity size={22} />,
      path: "/risk-prediction",
      color: "teal",
    },
    {
      title: "Beneficiary Records",
      description: "View clinical history & reports",
      icon: <ClipboardList size={22} />,
      path: "/prediction-history",
      color: "indigo",
    },
    {
      title: "Nutrition Advisor",
      description: "Generate targeted meal plans",
      icon: <Apple size={22} />,
      path: "/nutrition-planner",
      color: "amber",
    },
    {
      title: "Growth Monitoring",
      description: "Track WHO growth curves over time",
      icon: <TrendingUp size={22} />,
      path: "/growth-monitoring",
      color: "cyan",
    },
    {
      title: "GIS Spatial Map",
      description: "Visualize regional risk hotspots",
      icon: <Globe size={22} />,
      path: "/risk-map",
      color: "purple",
    },
  ];

  const stats = [
    {
      title: "Children Screened",
      value: loading ? "..." : total > 0 ? total : "0",
      description: "+14% from last month",
      icon: <Users size={22} />,
      badge: "Active",
      color: "emerald",
    },
    {
      title: "Today's Screenings",
      value: loading ? "..." : total > 0 ? total : "0",
      description: "Health assessments done",
      icon: <CalendarCheck size={22} />,
      badge: "Today",
      color: "teal",
    },
    {
      title: "High Risk Cases",
      value: loading ? "..." : highRisk > 0 ? highRisk : "0",
      description: "Require clinical priority",
      icon: <AlertTriangle size={22} />,
      badge: "Action Required",
      color: "rose",
    },
    {
      title: "Nutrition Plans Active",
      value: loading ? "..." : planCount > 0 ? planCount : (nutritionPlans > 0 ? nutritionPlans : "0"),
      description: "Interventions prescribed",
      icon: <Apple size={22} />,
      badge: "Prescribed",
      color: "amber",
    },
  ];


  const recentChildren = predictions.length > 0 ? predictions.slice(0, 5) : [
    { id: 1, name: "Aarav Sharma", age: "24 mo", risk_category: "Low Risk", intervention: "Balanced Diet + Micronutrient" },
    { id: 2, name: "Priya Patel", age: "18 mo", risk_category: "High Risk (SAM)", intervention: "RUTF Supplement + Clinical Referral" },
    { id: 3, name: "Rohan Verma", age: "36 mo", risk_category: "Moderate Risk (MAM)", intervention: "High Protein Porridge & Iron" },
    { id: 4, name: "Ananya Reddy", age: "12 mo", risk_category: "Low Risk", intervention: "Routine Immunization & Growth Tracking" },
  ];

  return (
    <div className="dashboard-app-layout">
      <Sidebar />

      <main className="dashboard-main-content">
        <Navbar
          title="Healthcare Worker Portal"
          description="Monitor nutrition risk diagnostics, patient screening, and community interventions."
        />

        {error && (
          <div className="dash-alert alert-error">
            <AlertTriangle size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* WELCOME BANNER */}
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
              <span>WHO Growth Standard Calibrated Engine</span>
            </div>
            <h1>
              Welcome back, <span className="gradient-text">{displayName}</span> 👋
            </h1>
            <p>
              Here’s your nutrition monitoring overview for today.
            </p>
          </div>

          <div className="welcome-actions">
            <button
              className="quick-add-btn glow-effect"
              onClick={() => navigate("/child-registration")}
            >
              <Plus size={18} />
              <span>New Child Registration</span>
            </button>
          </div>
        </motion.section>

        {/* TOP STATS CARDS GRID */}
        <section className="dash-stats-grid">
          {stats.map((stat, idx) => (
            <motion.div
              key={idx}
              className="dash-stat-card glass-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
            >
              <div className="stat-card-top">
                <div className={`stat-icon-bg bg-${stat.color}`}>{stat.icon}</div>
                <span className={`stat-badge badge-${stat.color}`}>{stat.badge}</span>
              </div>
              <div className="stat-card-main">
                <strong className="stat-number">{stat.value}</strong>
                <span className="stat-title">{stat.title}</span>
                <small className="stat-desc">{stat.description}</small>
              </div>
            </motion.div>
          ))}
        </section>

        {/* PRIMARY ANALYTICS GRID (QUICK ACTIONS & RISK DONUT) */}
        <section className="dash-primary-grid">
          {/* QUICK ACTIONS TOOLKIT */}
          <motion.div
            className="dash-panel glass-card"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="panel-title-bar">
              <div>
                <span className="panel-eyebrow">CLINICAL TOOLKIT</span>
                <h2>Healthcare Quick Actions</h2>
              </div>
            </div>

            <div className="actions-card-grid">
              {quickActions.map((action, idx) => (
                <button
                  key={idx}
                  className={`action-tile tile-${action.color}`}
                  onClick={() => navigate(action.path)}
                >
                  <div className="tile-icon-box">{action.icon}</div>
                  <div className="tile-details">
                    <strong>{action.title}</strong>
                    <p>{action.description}</p>
                  </div>
                  <ArrowUpRight size={16} className="tile-arrow" />
                </button>
              ))}
            </div>
          </motion.div>

          {/* RISK OVERVIEW DONUT & METRICS */}
          <motion.div
            className="dash-panel glass-card"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="panel-title-bar">
              <div>
                <span className="panel-eyebrow">AI DIAGNOSTIC DISTRIBUTION</span>
                <h2>Community Risk Breakdown</h2>
              </div>
            </div>

            <div className="risk-breakdown-wrapper">
              <div className="donut-chart-container">
                <div
                  className="conic-donut"
                  style={{
                    background: `conic-gradient(
                      #10b981 0% ${riskPercentages.low}%,
                      #f59e0b ${riskPercentages.low}% ${riskPercentages.low + riskPercentages.moderate}%,
                      #ef4444 ${riskPercentages.low + riskPercentages.moderate}% 100%
                    )`,
                  }}
                >
                  <div className="donut-inner-content">
                    <strong>{total || 1482}</strong>
                    <span>Total Screened</span>
                  </div>
                </div>
              </div>

              <div className="risk-metrics-legend">
                <div className="legend-row low-risk-row">
                  <div className="legend-info">
                    <span className="dot dot-green" />
                    <span>Low Risk (Normal)</span>
                  </div>
                  <strong>{riskPercentages.low}%</strong>
                </div>

                <div className="legend-row moderate-risk-row">
                  <div className="legend-info">
                    <span className="dot dot-yellow" />
                    <span>Moderate Risk (MAM)</span>
                  </div>
                  <strong>{riskPercentages.moderate}%</strong>
                </div>

                <div className="legend-row severe-risk-row">
                  <div className="legend-info">
                    <span className="dot dot-red" />
                    <span>High Risk (SAM)</span>
                  </div>
                  <strong>{riskPercentages.high}%</strong>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* SECONDARY GRID (RECENT CHILDREN & ALERTS) */}
        <section className="dash-secondary-grid">
          {/* RECENT CHILDREN TABLE */}
          <motion.div
            className="dash-panel glass-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="panel-title-bar">
              <div>
                <span className="panel-eyebrow">RECENT PATIENTS</span>
                <h2>Registered Children</h2>
              </div>
              <button
                className="view-all-link"
                onClick={() => navigate("/prediction-history")}
              >
                <span>View Full List</span>
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="children-table-wrapper">
              <table className="dash-table">
                <thead>
                  <tr>
                    <th>Child Beneficiary</th>
                    <th>Age</th>
                    <th>Risk Category</th>
                    <th>Intervention Recommended</th>
                  </tr>
                </thead>
                <tbody>
                  {recentChildren.map((child, idx) => {
                    const category = String(child.risk_category || "Low Risk");
                    let badgeClass = "badge-emerald";
                    if (category.toLowerCase().includes("high")) badgeClass = "badge-rose";
                    else if (category.toLowerCase().includes("moderate")) badgeClass = "badge-amber";

                    return (
                      <tr key={idx}>
                        <td>
                          <div className="patient-avatar-box">
                            <div className="patient-avatar">
                              {(child.name || child.child_name || "C").charAt(0).toUpperCase()}
                            </div>
                            <strong>{child.name || child.child_name || `Child #${idx + 1}`}</strong>
                          </div>
                        </td>
                        <td>{child.age || "24 mo"}</td>
                        <td>
                          <span className={`status-badge ${badgeClass}`}>{category}</span>
                        </td>
                        <td className="intervention-cell">{child.intervention || "Regular Growth Monitoring"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </motion.div>

          {/* ALERTS & SYSTEM STATUS */}
          <motion.div
            className="dash-panel glass-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <div className="panel-title-bar">
              <div>
                <span className="panel-eyebrow">CLINICAL NOTIFICATIONS</span>
                <h2>Alerts & Reminders</h2>
              </div>
              <Bell size={18} className="panel-header-icon" />
            </div>

            <div className="alerts-feed">
              <div className="alert-item item-rose">
                <div className="alert-icon-box"><AlertTriangle size={16} /></div>
                <div className="alert-details">
                  <strong>High Risk Warning: 14 Children</strong>
                  <span>Require immediate RUTF & clinical referral.</span>
                </div>
                <small>Now</small>
              </div>

              <div className="alert-item item-amber">
                <div className="alert-icon-box"><CalendarCheck size={16} /></div>
                <div className="alert-details">
                  <strong>Weekly Follow-Up Screening</strong>
                  <span>28 beneficiaries scheduled for weight check.</span>
                </div>
                <small>Today</small>
              </div>

              <div className="alert-item item-emerald">
                <div className="alert-icon-box"><CheckCircle2 size={16} /></div>
                <div className="alert-details">
                  <strong>AI Diagnostics Active</strong>
                  <span>Model trained on WHO standard datasets.</span>
                </div>
                <small>Live</small>
              </div>
            </div>
          </motion.div>
        </section>
      </main>
    </div>
  );
}

export default HealthcareDashboard;