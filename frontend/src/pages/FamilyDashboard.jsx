import React from "react";
import { useNavigate } from "react-router-dom";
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
  Info
} from "lucide-react";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import "../styles/Dashboard.css";

function FamilyDashboard() {
  const navigate = useNavigate();

  const childProfile = {
    name: "Aarav Sharma",
    age: "24 Months",
    gender: "Male",
    weight: "11.2 kg",
    height: "82 cm",
    muac: "13.5 cm",
    riskCategory: "Normal Growth / Low Risk",
    lastCheckup: "02 Aug 2026",
    nextAppointment: "25 Aug 2026",
  };

  const mealSchedule = [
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

  return (
    <div className="dashboard-app-layout">
      <Sidebar />

      <main className="dashboard-main-content">
        <Navbar
          title="Family Child Health Portal"
          description="Track your child's growth trajectory, nutrition plans, and clinical screening history."
        />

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
              Monitoring growth progress for <strong>{childProfile.name}</strong> ({childProfile.age}).
            </p>
          </div>

          <div className="welcome-actions">
            <button
              className="quick-add-btn glow-effect"
              onClick={() => navigate("/health-report")}
            >
              <FileText size={18} />
              <span>View Health Report</span>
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
              <span className="stat-badge badge-emerald">Normal</span>
            </div>
            <div className="stat-card-main">
              <strong className="stat-number">{childProfile.weight}</strong>
              <span className="stat-title">Current Weight</span>
              <small className="stat-desc">+0.4 kg from last screening</small>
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
              <strong className="stat-number">{childProfile.height}</strong>
              <span className="stat-title">Current Height</span>
              <small className="stat-desc">Height-for-age: Normal</small>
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
              <span className="stat-badge badge-indigo">Green Zone</span>
            </div>
            <div className="stat-card-main">
              <strong className="stat-number">{childProfile.muac}</strong>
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
              <span className="stat-badge badge-amber">Low Risk</span>
            </div>
            <div className="stat-card-main">
              <strong className="stat-number">Optimal</strong>
              <span className="stat-title">Overall Malnutrition Risk</span>
              <small className="stat-desc">Calculated by AI Engine</small>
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
                <h2>Recommended Daily Meal Plan</h2>
              </div>
              <Apple size={20} className="text-emerald" />
            </div>

            <div className="family-meal-list">
              {mealSchedule.map((m, idx) => (
                <div key={idx} className="meal-card-item">
                  <div className="meal-time-badge">{m.meal}</div>
                  <div className="meal-details">
                    <strong>{m.food}</strong>
                    <span>Nutritional Benefit: {m.nutrient}</span>
                  </div>
                </div>
              ))}
            </div>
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
                <h2>Screening & Reminders</h2>
              </div>
              <Calendar size={20} className="text-teal" />
            </div>

            <div className="alerts-feed">
              <div className="alert-item item-emerald">
                <div className="alert-icon-box"><Calendar size={16} /></div>
                <div className="alert-details">
                  <strong>Next Screening Appointment</strong>
                  <span>Scheduled on 25 Aug 2026 at Primary Health Center.</span>
                </div>
                <small>Upcoming</small>
              </div>

              <div className="alert-item item-indigo">
                <div className="alert-icon-box"><Stethoscope size={16} /></div>
                <div className="alert-details">
                  <strong>Vitamin A Dose Due</strong>
                  <span>Bi-annual oral supplementation recommended.</span>
                </div>
                <small>In 10 days</small>
              </div>

              <div className="alert-item item-amber">
                <div className="alert-icon-box"><CheckCircle2 size={16} /></div>
                <div className="alert-details">
                  <strong>Growth Milestones On Track</strong>
                  <span>Weight velocity meets WHO 50th percentile.</span>
                </div>
                <small>Verified</small>
              </div>
            </div>

            <button
              className="family-report-btn glow-effect"
              onClick={() => navigate("/health-report")}
            >
              <span>Download Official Health Report</span>
              <ArrowRight size={16} />
            </button>
          </motion.div>
        </section>
      </main>
    </div>
  );
}

export default FamilyDashboard;