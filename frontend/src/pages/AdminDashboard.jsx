import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Activity,
  Map,
  ShieldCheck,
  Users,
  Building,
  TrendingUp,
  Award,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Globe,
  UserCheck,
  BarChart3,
  Sliders,
  Sparkles
} from "lucide-react";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import "../styles/Dashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();

  const adminStats = [
    {
      title: "Total Beneficiaries",
      value: "1,482",
      change: "+12.4% this month",
      icon: <Users size={22} />,
      color: "emerald",
    },
    {
      title: "Active Healthcare Staff",
      value: "84",
      change: "Across 18 Districts",
      icon: <ShieldCheck size={22} />,
      color: "teal",
    },
    {
      title: "High-Priority Interventions",
      value: "127",
      change: "Urgent care assigned",
      icon: <AlertTriangle size={22} />,
      color: "rose",
    },
    {
      title: "AI Model Accuracy",
      value: "94.8%",
      change: "WHO Z-score calibrated",
      icon: <Award size={22} />,
      color: "indigo",
    },
  ];

  const workers = [
    { name: "Dr. Ananya Sharma", center: "Bengaluru East Center", count: "142", status: "Active" },
    { name: "Nurse Rajesh Kumar", center: "Mysuru District Clinic", count: "98", status: "Active" },
    { name: "Dr. Sunita Rao", center: "Hubballi Primary Health", count: "116", status: "Active" },
    { name: "Field Worker Vikram Singh", center: "Mangaluru Rural Ward", count: "87", status: "Active" },
  ];

  return (
    <div className="dashboard-app-layout">
      <Sidebar />

      <main className="dashboard-main-content">
        <Navbar
          title="Administrator Control Center"
          description="Monitor system-wide malnutrition metrics, healthcare worker operations, and regional GIS mapping."
        />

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
              <span>System Supervision & GIS Operations</span>
            </div>
            <h1>
              System Executive <span className="gradient-text">Overview</span>
            </h1>
            <p>
              Manage multi-district healthcare operations, monitor AI model diagnostic output, and coordinate resource allocation.
            </p>
          </div>

          <div className="welcome-actions">
            <button
              className="quick-add-btn glow-effect"
              onClick={() => navigate("/gis-map")}
            >
              <Globe size={18} />
              <span>Open GIS Map Portal</span>
            </button>
          </div>
        </motion.section>

        {/* STATS GRID */}
        <section className="dash-stats-grid">
          {adminStats.map((stat, idx) => (
            <motion.div
              key={idx}
              className="dash-stat-card glass-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
            >
              <div className="stat-card-top">
                <div className={`stat-icon-bg bg-${stat.color}`}>{stat.icon}</div>
                <span className={`stat-badge badge-${stat.color}`}>{stat.change}</span>
              </div>
              <div className="stat-card-main">
                <strong className="stat-number">{stat.value}</strong>
                <span className="stat-title">{stat.title}</span>
              </div>
            </motion.div>
          ))}
        </section>

        {/* ADMIN ANALYTICS & GIS MAP GRID */}
        <section className="dash-primary-grid">
          {/* REGIONAL RISK DISTRIBUTION */}
          <motion.div
            className="dash-panel glass-card"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="panel-title-bar">
              <div>
                <span className="panel-eyebrow">DISTRICT METRICS</span>
                <h2>Regional Malnutrition Risk Distribution</h2>
              </div>
            </div>

            <div className="risk-bars-container">
              <div className="bar-row">
                <div className="bar-label-group">
                  <span>Low Risk (Normal Growth)</span>
                  <strong>65% (963 children)</strong>
                </div>
                <div className="bar-track">
                  <div className="bar-fill fill-green" style={{ width: "65%" }} />
                </div>
              </div>

              <div className="bar-row">
                <div className="bar-label-group">
                  <span>Moderate Acute Malnutrition (MAM)</span>
                  <strong>23% (341 children)</strong>
                </div>
                <div className="bar-track">
                  <div className="bar-fill fill-amber" style={{ width: "23%" }} />
                </div>
              </div>

              <div className="bar-row">
                <div className="bar-label-group">
                  <span>Severe Acute Malnutrition (SAM)</span>
                  <strong>12% (178 children)</strong>
                </div>
                <div className="bar-track">
                  <div className="bar-fill fill-red" style={{ width: "12%" }} />
                </div>
              </div>
            </div>
          </motion.div>

          {/* GIS MAP LAUNCH CARD */}
          <motion.div
            className="dash-panel glass-card gis-cta-card"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            onClick={() => navigate("/gis-map")}
          >
            <div className="gis-card-inner">
              <div className="gis-icon-box">
                <Map size={48} className="text-emerald" />
              </div>
              <h2>Interactive GIS Risk Heatmap</h2>
              <p>
                Access real-time geographical spatial mapping to locate high-vulnerability clusters and deploy mobile health teams.
              </p>
              <button className="gis-launch-btn glow-effect">
                <span>Launch GIS Spatial Viewer</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </motion.div>
        </section>

        {/* WORKERS TABLE & AUDIT LOG */}
        <section className="dash-secondary-grid">
          {/* HEALTHCARE WORKER OPERATIONS */}
          <motion.div
            className="dash-panel glass-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="panel-title-bar">
              <div>
                <span className="panel-eyebrow">FIELD STAFF OPERATIONS</span>
                <h2>Active Healthcare Workers</h2>
              </div>
            </div>

            <div className="children-table-wrapper">
              <table className="dash-table">
                <thead>
                  <tr>
                    <th>Staff Name</th>
                    <th>Assigned Health Center</th>
                    <th>Screenings Done</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {workers.map((w, idx) => (
                    <tr key={idx}>
                      <td>
                        <div className="patient-avatar-box">
                          <div className="patient-avatar">{w.name.charAt(4)}</div>
                          <strong>{w.name}</strong>
                        </div>
                      </td>
                      <td>{w.center}</td>
                      <td><strong>{w.count}</strong></td>
                      <td><span className="status-badge badge-emerald">{w.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>

          {/* SYSTEM AUDIT LOG */}
          <motion.div
            className="dash-panel glass-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <div className="panel-title-bar">
              <div>
                <span className="panel-eyebrow">SYSTEM LOGS</span>
                <h2>Recent Administrative Activity</h2>
              </div>
            </div>

            <div className="alerts-feed">
              <div className="alert-item item-emerald">
                <div className="alert-icon-box"><UserCheck size={16} /></div>
                <div className="alert-details">
                  <strong>New Healthcare Staff Onboarded</strong>
                  <span>Dr. Sunita Rao assigned to Hubballi Center.</span>
                </div>
                <small>2h ago</small>
              </div>

              <div className="alert-item item-amber">
                <div className="alert-icon-box"><BarChart3 size={16} /></div>
                <div className="alert-details">
                  <strong>AI Model Diagnostic Recalibrated</strong>
                  <span>WHO Z-score ensemble weights updated.</span>
                </div>
                <small>5h ago</small>
              </div>

              <div className="alert-item item-indigo">
                <div className="alert-icon-box"><CheckCircle2 size={16} /></div>
                <div className="alert-details">
                  <strong>System Security Audit Passed</strong>
                  <span>HIPAA data encryption status active.</span>
                </div>
                <small>1d ago</small>
              </div>
            </div>
          </motion.div>
        </section>
      </main>
    </div>
  );
}

export default AdminDashboard;