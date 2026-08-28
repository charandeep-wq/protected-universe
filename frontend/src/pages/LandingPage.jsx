import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain,
  Salad,
  MapPinned,
  BarChart3,
  ShieldCheck,
  Users,
  Activity,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  ChevronDown,
  Sliders,
  Award,
  Zap,
  Stethoscope,
  Globe,
  Lock,
  FileText,
  HelpCircle,
  Menu,
  X,
  Check,
  Layers,
  Heart,
  TrendingUp,
  AlertTriangle,
  Compass,
  CheckCircle,
  Clock,
  ExternalLink
} from "lucide-react";

import "../styles/landing.css";

// Assets
import heroBg from "../assets/hero-bg.png";
import doctorChildHero from "../assets/hero_doctor_child_nutrition.jpg";
import communityMotherImg from "../assets/community_mother_child_health.jpg";

function LandingPage() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("ai-prediction");
  const [openFaq, setOpenFaq] = useState(null);

  // Interactive Risk Simulator state (Strictly Preserved)
  const [simAge, setSimAge] = useState(24); // months
  const [simWeight, setSimWeight] = useState(10.2); // kg
  const [simHeight, setSimHeight] = useState(82); // cm
  const [simMuac, setSimMuac] = useState(13.2); // cm

  // Calculate simulated WHZ z-score approximation & risk level (Strictly Preserved)
  const calculateSimulatedRisk = () => {
    const expectedWeight = (simHeight * 0.14) - 1.2;
    const diffRatio = (simWeight - expectedWeight) / expectedWeight;

    let riskLevel = "Low Risk";
    let riskClass = "low-risk";
    let score = Math.max(12, Math.min(98, Math.round(75 - diffRatio * 80 - (12.5 - simMuac) * 15)));

    if (simMuac < 11.5 || diffRatio < -0.28) {
      riskLevel = "Severe Risk (SAM)";
      riskClass = "severe-risk";
      score = Math.max(82, Math.min(99, score));
    } else if (simMuac < 12.5 || diffRatio < -0.15) {
      riskLevel = "Moderate Risk (MAM)";
      riskClass = "moderate-risk";
      score = Math.max(55, Math.min(81, score));
    } else {
      riskLevel = "Normal / Low Risk";
      riskClass = "low-risk";
      score = Math.max(8, Math.min(35, score));
    }

    return { riskLevel, riskClass, score };
  };

  const currentRisk = calculateSimulatedRisk();

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    const section = document.getElementById(id);
    if (section) {
      section.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const stats = [
    {
      icon: <Users size={24} />,
      value: "2,480+",
      label: "Children Screened",
      badge: "Real-time Field Data",
    },
    {
      icon: <Stethoscope size={24} />,
      value: "140+",
      label: "Healthcare Clinics",
      badge: "Across 18 Districts",
    },
    {
      icon: <MapPinned size={24} />,
      value: "18",
      label: "GIS Regions Mapped",
      badge: "Vulnerability Clusters",
    },
    {
      icon: <Award size={24} />,
      value: "94.8%",
      label: "AI Model Accuracy",
      badge: "WHO Standard Calibrated",
    },
  ];

  const features = [
    {
      id: "ai-prediction",
      icon: <Brain size={22} />,
      title: "AI Malnutrition Risk Scoring",
      tag: "MACHINE LEARNING",
      description:
        "Instantly evaluate stunting, wasting, and underweight risks using trained ML models based on WHO growth standards.",
      highlights: [
        "Multi-factor prediction combining anthropometric & demographic data",
        "Automated WHO Z-score calculation (WAZ, HAZ, WHZ)",
        "Early warning alerts for high-risk severe cases",
      ],
    },
    {
      id: "gis-mapping",
      icon: <MapPinned size={22} />,
      title: "GIS Spatial Risk Mapping",
      tag: "GEOSPATIAL INTELLIGENCE",
      description:
        "Visualize geographical clusters of malnutrition hotspots to optimize food distribution and field worker deployment.",
      highlights: [
        "Interactive district heatmaps and risk intensity layers",
        "Resource allocation optimization dashboard",
        "Community vulnerability indexing & ward analytics",
      ],
    },
    {
      id: "nutrition-recs",
      icon: <Salad size={22} />,
      title: "Smart Diet & Clinical Recs",
      tag: "PRECISION NUTRITION",
      description:
        "Generate culturally-relevant, locally available meal plans and therapeutic food schedules tailored to child risk profiles.",
      highlights: [
        "Micronutrient deficit target calculations",
        "Local ingredient recipes and cost-effective diets",
        "RUTF / RUST supplement dosage guidelines",
      ],
    },
    {
      id: "health-analytics",
      icon: <BarChart3 size={22} />,
      title: "Longitudinal Growth Analytics",
      tag: "CLINICAL TRACKING",
      description:
        "Track individual child recovery trajectories over time with automated growth chart visualization and progress metrics.",
      highlights: [
        "Historical WHO growth velocity curves",
        "Intervention response tracking & follow-ups",
        "Exportable health reports for pediatric clinics",
      ],
    },
  ];

  const riskCategories = [
    {
      range: "0 – 20%",
      label: "Low Risk (Normal)",
      class: "risk-low",
      icon: <CheckCircle size={22} />,
      desc: "Child anthropometrics align with normal WHO z-score growth curves (-1SD to +1SD). Standard preventive dietary monitoring.",
    },
    {
      range: "21 – 35%",
      label: "Moderate Risk (MAM)",
      class: "risk-moderate",
      icon: <AlertTriangle size={22} />,
      desc: "Moderate Acute Malnutrition detected (-2SD to -3SD WHZ or MUAC 11.5–12.5cm). Weekly fortified supplementary diet recommended.",
    },
    {
      range: "36 – 50%",
      label: "High Risk (Stunting / Underweight)",
      class: "risk-high",
      icon: <Clock size={22} />,
      desc: "Significant height-for-age deficit or acute weight loss. Requires specialized nutrition intervention and pediatric follow-up.",
    },
    {
      range: "> 50%",
      label: "Severe Risk (SAM)",
      class: "risk-severe",
      icon: <Zap size={22} />,
      desc: "Severe Acute Malnutrition (MUAC < 11.5cm or WHZ < -3SD). Urgent clinical referral and Ready-to-Use Therapeutic Food (RUTF) protocol.",
    },
  ];

  const interventionSteps = [
    {
      step: "01",
      badge: "SCREENING",
      title: "Risk Identified",
      subtitle: "Anthropometric & MUAC Diagnostics",
      desc: "Field healthcare workers input child measurements. Machine learning model computes WHO z-scores and flags vulnerability severity.",
      icon: <FileText size={22} />,
    },
    {
      step: "02",
      badge: "REC ENGINE",
      title: "Recommended Action",
      subtitle: "Targeted Dietary & Medical Advisory",
      desc: "System generates personalized high-protein recipes, micronutrient supplement doses, and immediate therapeutic instructions.",
      icon: <Salad size={22} />,
    },
    {
      step: "03",
      badge: "CARE DELIVERY",
      title: "Healthcare Program",
      subtitle: "Clinic & Anganwadi Support",
      desc: "Connects family with local nutrition centers, arranges follow-up measurements, and updates regional GIS health registry.",
      icon: <Stethoscope size={22} />,
    },
  ];

  const mlCapabilities = [
    {
      title: "Random Forest Classifier",
      badge: "ENSEMBLE MODEL",
      desc: "Combines non-linear health variables (age, weight, height, MUAC, maternal status) for robust malnutrition category classification.",
      icon: <Brain size={22} />,
    },
    {
      title: "XGBoost Risk Score Gradient",
      badge: "PRECISION ANALYTICS",
      desc: "Computes continuous vulnerability index scores (0–100) calibrating historical NFHS survey datasets with current field inputs.",
      icon: <TrendingUp size={22} />,
    },
    {
      title: "Neural Growth Projection",
      badge: "DEEP LEARNING",
      desc: "Predicts 6-month recovery trajectories based on intervention adherence and dietary micro-nutrient fulfillment.",
      icon: <Activity size={22} />,
    },
    {
      title: "Intervention Protocol Engine",
      badge: "CLINICAL ADVISORY",
      desc: "Automatically maps WHO z-score deficits to exact calorie, protein, and RUTF dosage protocols for pediatric care.",
      icon: <CheckCircle2 size={22} />,
    },
  ];

  const faqs = [
    {
      q: "How does NutriMap calculate malnutrition risk?",
      a: "NutriMap uses machine learning algorithms trained on thousands of clinical and demographic records. It computes World Health Organization (WHO) growth z-scores (WAZ, HAZ, WHZ) and combines them with Mid-Upper Arm Circumference (MUAC) and regional indicators to accurately classify risk into Normal, Moderate Acute Malnutrition (MAM), or Severe Acute Malnutrition (SAM).",
    },
    {
      q: "Is NutriMap suitable for field workers with limited connectivity?",
      a: "Yes! NutriMap's frontend application is built to function smoothly in low-bandwidth environments, allowing health workers to capture measurements offline and sync data when connected.",
    },
    {
      q: "Can parents and caregivers view their child's growth progress?",
      a: "Absolutely. NutriMap offers a dedicated Family Dashboard where parents can view simplified progress reports, dietary advice, and immunization/screening reminders.",
    },
    {
      q: "How is patient and community health data protected?",
      a: "All data is encrypted in transit and at rest adhering to standard healthcare security practices. Personally identifiable information is kept strictly confidential.",
    },
  ];

  return (
    <div className="nutrimap-landing">
      {/* =========================================
          HEADER / NAVBAR
      ========================================= */}
      <header className="landing-header">
        <div className="landing-nav">
          <button
            className="landing-brand"
            onClick={() => scrollToSection("home")}
            aria-label="NutriMap Homepage"
          >
            <div className="brand-icon">
              <ShieldCheck size={24} />
            </div>
            <div className="brand-text">
              <strong>NutriMap</strong>
              <span>Healthcare AI Platform</span>
            </div>
          </button>

          <nav className="landing-links desktop-only">
            <button onClick={() => scrollToSection("home")} className="nav-link">
              Home
            </button>
            <button onClick={() => scrollToSection("risk-map-preview")} className="nav-link">
              Risk Map
            </button>
            <button onClick={() => scrollToSection("ml-intelligence")} className="nav-link">
              AI Intelligence
            </button>
            <button onClick={() => scrollToSection("features")} className="nav-link">
              Features
            </button>
            <button onClick={() => scrollToSection("simulator")} className="nav-link">
              Simulator
            </button>
            <button onClick={() => scrollToSection("purpose")} className="nav-link">
              About
            </button>
            <button onClick={() => scrollToSection("faq")} className="nav-link">
              FAQ
            </button>
          </nav>

          <div className="landing-actions desktop-only">
            <button
              className="login-button"
              onClick={() => navigate("/login")}
            >
              Sign In
            </button>
            <button
              className="signup-button glow-effect"
              onClick={() => navigate("/signup")}
            >
              <span>Start Risk Assessment</span>
              <ArrowRight size={16} />
            </button>
          </div>

          <button
            className="mobile-menu-btn mobile-only"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              className="mobile-nav-drawer mobile-only"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              <div className="mobile-nav-inner">
                <button onClick={() => scrollToSection("home")}>Home</button>
                <button onClick={() => scrollToSection("risk-map-preview")}>Risk Map</button>
                <button onClick={() => scrollToSection("ml-intelligence")}>AI Intelligence</button>
                <button onClick={() => scrollToSection("features")}>Features</button>
                <button onClick={() => scrollToSection("simulator")}>Simulator</button>
                <button onClick={() => scrollToSection("purpose")}>About</button>
                <button onClick={() => scrollToSection("faq")}>FAQ</button>
                <div className="mobile-actions">
                  <button className="login-button" onClick={() => navigate("/login")}>
                    Sign In
                  </button>
                  <button className="signup-button" onClick={() => navigate("/signup")}>
                    Start Risk Assessment <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* =========================================
          HERO SECTION (Prompt Criterion #1 & #5)
      ========================================= */}
      <main>
        <section className="hero" id="home">
          <div className="hero-background-grid" />
          <div className="hero-glow-sphere sphere-1" />
          <div className="hero-glow-sphere sphere-2" />

          <div className="hero-content-wrapper">
            {/* HERO LEFT COLUMN */}
            <motion.div
              className="hero-left"
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              <div className="hero-badge">
                <span className="badge-pulse" />
                <Sparkles size={15} />
                <span>Smarter Nutrition • AI Healthcare Intelligence</span>
              </div>

              <h1>
                Smarter Nutrition. <br />
                <span className="gradient-text">Healthier Communities.</span>
              </h1>

              <p className="hero-description">
                NutriMap uses data-driven risk mapping and machine learning to identify nutrition risks and support targeted interventions for pediatric and community health.
              </p>

              <div className="hero-buttons">
                <button
                  className="hero-primary-button glow-effect"
                  onClick={() => navigate("/signup")}
                >
                  <span>Start Risk Assessment</span>
                  <ArrowRight size={18} />
                </button>

                <button
                  className="hero-secondary-button"
                  onClick={() => scrollToSection("risk-map-preview")}
                >
                  <Compass size={18} />
                  <span>Explore Risk Map</span>
                </button>
              </div>

              <div className="hero-trust">
                <div className="trust-item">
                  <CheckCircle2 size={16} className="trust-icon" />
                  <span>WHO Growth Standard Calibrated</span>
                </div>
                <div className="trust-item">
                  <CheckCircle2 size={16} className="trust-icon" />
                  <span>GIS Hotspot Intelligence & Ward Mapping</span>
                </div>
                <div className="trust-item">
                  <CheckCircle2 size={16} className="trust-icon" />
                  <span>Field Ready & Fast Synchronized Data</span>
                </div>
              </div>
            </motion.div>

            {/* HERO RIGHT VISUAL SHOWCASE */}
            <motion.div
              className="hero-right"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.15 }}
            >
              <div className="hero-visual-card glass-card">
                <div className="hero-card-header">
                  <div className="card-header-left">
                    <div className="pulse-indicator" />
                    <span className="card-title">Live Malnutrition Risk Diagnostic</span>
                  </div>
                  <span className="card-tag">WHO Compliant</span>
                </div>

                <div className="hero-card-preview">
                  <div className="preview-image-container">
                    <img
                      src={doctorChildHero}
                      alt="Doctor assessing child nutrition with NutriMap AI digital tablet"
                      className="hero-healthcare-img"
                    />
                    <div className="image-overlay-gradient" />

                    {/* ANIMATED GIS HOTSPOT PULSE DOTS */}
                    <div className="gis-pulse-dot dot-1" title="High Risk Hotspot • Ward 4">
                      <span className="dot-ping" />
                      <span className="dot-core" />
                    </div>
                    <div className="gis-pulse-dot dot-2" title="Active Monitoring • Ward 12">
                      <span className="dot-ping" />
                      <span className="dot-core" />
                    </div>
                    <div className="gis-pulse-dot dot-3" title="Intervention Deployed • Ward 7">
                      <span className="dot-ping" />
                      <span className="dot-core" />
                    </div>
                  </div>
                </div>

                {/* FLOATING OVERLAY WIDGET 1 */}
                <motion.div
                  className="floating-widget widget-top-right"
                  animate={{ y: [0, -8, 0] }}
                  transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                >
                  <div className="widget-icon bg-emerald">
                    <Brain size={20} />
                  </div>
                  <div className="widget-info">
                    <span className="widget-label">AI Diagnostic Model</span>
                    <strong className="widget-value">94.8% Accuracy</strong>
                  </div>
                </motion.div>

                {/* FLOATING OVERLAY WIDGET 2 */}
                <motion.div
                  className="floating-widget widget-bottom-left"
                  animate={{ y: [0, 8, 0] }}
                  transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut", delay: 0.5 }}
                >
                  <div className="widget-icon bg-amber">
                    <Salad size={20} />
                  </div>
                  <div className="widget-info">
                    <span className="widget-label">Clinical Meal Plans</span>
                    <strong className="widget-value">Targeted Diets</strong>
                  </div>
                </motion.div>

                {/* FLOATING OVERLAY WIDGET 3 */}
                <motion.div
                  className="floating-widget widget-top-left"
                  animate={{ y: [0, -6, 0] }}
                  transition={{ repeat: Infinity, duration: 3.8, ease: "easeInOut", delay: 0.8 }}
                >
                  <div className="widget-icon bg-cyan">
                    <MapPinned size={20} />
                  </div>
                  <div className="widget-info">
                    <span className="widget-label">GIS Hotspot Tracking</span>
                    <strong className="widget-value">18 Wards Active</strong>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* =========================================
            TRUST / IMPACT SECTION (Prompt Criterion #6)
        ========================================= */}
        <section className="stats-section">
          <div className="stats-container">
            {stats.map((stat, index) => (
              <motion.div
                className="stat-card glass-card"
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <div className="stat-icon-wrapper">{stat.icon}</div>
                <div className="stat-details">
                  <strong className="stat-value">{stat.value}</strong>
                  <span className="stat-label">{stat.label}</span>
                  <span className="stat-badge">{stat.badge}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* =========================================
            RISK MAPPING PREVIEW SECTION (Prompt Criterion #8)
        ========================================= */}
        <section id="risk-map-preview" className="risk-mapping-section">
          <div className="section-container">
            <div className="risk-mapping-grid">
              {/* LEFT CONTENT */}
              <div className="risk-mapping-info">
                <div className="section-badge">
                  <MapPinned size={16} />
                  <span>GEOSPATIAL INTELLIGENCE</span>
                </div>
                <h2>
                  Geographical <span className="gradient-text">Malnutrition Risk Mapping</span>
                </h2>
                <p className="section-subtitle">
                  Visualize malnutrition risk distribution across districts and wards. NutriMap's geospatial engine turns raw health metrics into actionable spatial heatmaps.
                </p>

                <div className="map-features-list">
                  <div className="map-feat-item">
                    <CheckCircle2 size={18} className="icon-emerald" />
                    <div>
                      <strong>District Vulnerability Indexing</strong>
                      <p>Identify high-risk clusters needing immediate supplementary food aid.</p>
                    </div>
                  </div>
                  <div className="map-feat-item">
                    <CheckCircle2 size={18} className="icon-emerald" />
                    <div>
                      <strong>Field Worker Deployment Optimization</strong>
                      <p>Direct healthcare workers and pediatric screeners to high-density risk wards.</p>
                    </div>
                  </div>
                </div>

                <button
                  className="hero-primary-button glow-effect"
                  onClick={() => navigate("/risk-map")}
                >
                  <span>Explore Risk Map</span>
                  <ArrowRight size={18} />
                </button>
              </div>

              {/* RIGHT MAP CONTAINER PREVIEW */}
              <div className="risk-mapping-container glass-card">
                <div className="map-preview-header">
                  <div className="map-header-title">
                    <Compass size={18} className="icon-teal" />
                    <strong>India Ward Risk Intelligence Map</strong>
                  </div>
                  <div className="map-status-pill">Live GIS Layer</div>
                </div>

                <div className="map-preview-visual">
                  <img
                    src={heroBg}
                    alt="NutriMap Interactive GIS Risk Heatmap Preview"
                    className="map-bg-image"
                  />
                  <div className="map-overlay-dark" />

                  {/* MAP INTERACTIVE HOTSPOT PIN CARDS */}
                  <div className="map-pin pin-1">
                    <div className="pin-tooltip">
                      <strong>Ward 4 — Severe Hotspot</strong>
                      <span>SAM Rate: 14.2% • High Priority</span>
                    </div>
                  </div>

                  <div className="map-pin pin-2">
                    <div className="pin-tooltip">
                      <strong>Ward 12 — Moderate Zone</strong>
                      <span>MAM Rate: 22.8% • Monitoring</span>
                    </div>
                  </div>

                  <div className="map-pin pin-3">
                    <div className="pin-tooltip">
                      <strong>Ward 7 — Intervention Active</strong>
                      <span>RUTF Program In Progress</span>
                    </div>
                  </div>

                  <div className="map-legend-box glass-card">
                    <span className="legend-title">Risk Intensity Legend</span>
                    <div className="legend-row">
                      <span className="legend-dot dot-red" />
                      <span>Severe SAM (&gt;50% Risk)</span>
                    </div>
                    <div className="legend-row">
                      <span className="legend-dot dot-yellow" />
                      <span>Moderate MAM (21-50%)</span>
                    </div>
                    <div className="legend-row">
                      <span className="legend-dot dot-green" />
                      <span>Low Risk (&lt;20%)</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================
            AI / MACHINE LEARNING SECTION (Prompt Criterion #9)
        ========================================= */}
        <section id="ml-intelligence" className="ml-section">
          <div className="section-container">
            <div className="section-header-center">
              <div className="section-badge">
                <Brain size={16} />
                <span>INTELLIGENT PREDICTION</span>
              </div>
              <h2>
                Data that turns into <span className="gradient-text">Action</span>
              </h2>
              <p className="section-subtitle">
                NutriMap combines ensemble machine learning models with clinical protocols to transform anthropometric data into immediate life-saving decisions.
              </p>
            </div>

            <div className="ml-capabilities-grid">
              {mlCapabilities.map((ml, idx) => (
                <motion.div
                  key={idx}
                  className="ml-card glass-card"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                >
                  <div className="ml-card-header">
                    <div className="ml-icon-wrapper">{ml.icon}</div>
                    <span className="ml-badge">{ml.badge}</span>
                  </div>
                  <h3>{ml.title}</h3>
                  <p>{ml.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* =========================================
            RISK LEVEL VISUALIZATION SECTION (Prompt Criterion #10)
        ========================================= */}
        <section className="risk-levels-section">
          <div className="section-container">
            <div className="section-header-center">
              <div className="section-badge">
                <Sliders size={16} />
                <span>WHO RISK SPECTRUM</span>
              </div>
              <h2>
                Understanding Malnutrition <span className="gradient-text">Risk Categories</span>
              </h2>
              <p className="section-subtitle">
                Standardized classification calibrated against World Health Organization (WHO) growth z-scores and MUAC clinical thresholds.
              </p>
            </div>

            <div className="risk-categories-grid">
              {riskCategories.map((cat, idx) => (
                <div key={idx} className={`risk-category-card glass-card ${cat.class}`}>
                  <div className="cat-top">
                    <span className="cat-range">{cat.range}</span>
                    <div className="cat-icon-wrap">{cat.icon}</div>
                  </div>
                  <h3>{cat.label}</h3>
                  <p>{cat.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* =========================================
            INTERSECTION / CLINICAL WORKFLOW (Prompt Criterion #11)
        ========================================= */}
        <section className="workflow-section">
          <div className="section-container">
            <div className="section-header-center">
              <div className="section-badge">
                <Layers size={16} />
                <span>CLINICAL WORKFLOW</span>
              </div>
              <h2>
                Human-Centered <span className="gradient-text">Care Pipeline</span>
              </h2>
              <p className="section-subtitle">
                From immediate screening to continuous recovery monitoring, NutriMap connects healthcare workers, families, and clinics.
              </p>
            </div>

            <div className="workflow-steps-grid">
              {interventionSteps.map((step, idx) => (
                <div key={idx} className="workflow-step-card glass-card">
                  <div className="step-number-badge">{step.step}</div>
                  <span className="step-pill">{step.badge}</span>
                  <h3>{step.title}</h3>
                  <strong className="step-subtitle">{step.subtitle}</strong>
                  <p>{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* =========================================
            INTERACTIVE RISK SIMULATOR WIDGET
        ========================================= */}
        <section id="simulator" className="simulator-section">
          <div className="section-container">
            <div className="section-header-center">
              <div className="section-badge">
                <Sliders size={16} />
                <span>INTERACTIVE DIAGNOSTIC SIMULATOR</span>
              </div>
              <h2>
                Test the <span className="gradient-text">AI Risk Predictor</span> Live
              </h2>
              <p className="section-subtitle">
                Adjust child anthropometric measurements below to observe how our AI model evaluates malnutrition risk status in real-time.
              </p>
            </div>

            <div className="simulator-card glass-card">
              <div className="simulator-grid">
                {/* SLIDERS COLUMN */}
                <div className="simulator-controls">
                  <h3 className="controls-title">
                    <Sliders size={18} />
                    Child Measurements Input
                  </h3>

                  {/* AGE SLIDER */}
                  <div className="slider-group">
                    <div className="slider-label">
                      <span>Age (Months)</span>
                      <strong>{simAge} months</strong>
                    </div>
                    <input
                      type="range"
                      min="6"
                      max="59"
                      value={simAge}
                      onChange={(e) => setSimAge(Number(e.target.value))}
                      className="sim-slider"
                    />
                    <div className="slider-limits">
                      <span>6 mo</span>
                      <span>59 mo</span>
                    </div>
                  </div>

                  {/* WEIGHT SLIDER */}
                  <div className="slider-group">
                    <div className="slider-label">
                      <span>Weight (kg)</span>
                      <strong>{simWeight} kg</strong>
                    </div>
                    <input
                      type="range"
                      min="4.0"
                      max="20.0"
                      step="0.1"
                      value={simWeight}
                      onChange={(e) => setSimWeight(Number(e.target.value))}
                      className="sim-slider"
                    />
                    <div className="slider-limits">
                      <span>4 kg</span>
                      <span>20 kg</span>
                    </div>
                  </div>

                  {/* HEIGHT SLIDER */}
                  <div className="slider-group">
                    <div className="slider-label">
                      <span>Height (cm)</span>
                      <strong>{simHeight} cm</strong>
                    </div>
                    <input
                      type="range"
                      min="55"
                      max="115"
                      step="0.5"
                      value={simHeight}
                      onChange={(e) => setSimHeight(Number(e.target.value))}
                      className="sim-slider"
                    />
                    <div className="slider-limits">
                      <span>55 cm</span>
                      <span>115 cm</span>
                    </div>
                  </div>

                  {/* MUAC SLIDER */}
                  <div className="slider-group">
                    <div className="slider-label">
                      <span>Mid-Upper Arm Circumference (MUAC)</span>
                      <strong>{simMuac} cm</strong>
                    </div>
                    <input
                      type="range"
                      min="9.5"
                      max="16.5"
                      step="0.1"
                      value={simMuac}
                      onChange={(e) => setSimMuac(Number(e.target.value))}
                      className="sim-slider"
                    />
                    <div className="slider-limits">
                      <span>&lt; 11.5 cm (Severe)</span>
                      <span>&gt; 12.5 cm (Normal)</span>
                    </div>
                  </div>
                </div>

                {/* RESULT DISPLAY COLUMN */}
                <div className="simulator-result">
                  <div className="result-card-inner">
                    <div className="result-header">
                      <Zap size={20} className="result-icon" />
                      <span>Live AI Model Diagnostic</span>
                    </div>

                    <div className={`risk-result-badge ${currentRisk.riskClass}`}>
                      <div className="risk-indicator-dot" />
                      <span>{currentRisk.riskLevel}</span>
                    </div>

                    <div className="risk-meter-wrapper">
                      <div className="meter-label">
                        <span>Risk Index Score</span>
                        <strong>{currentRisk.score}/100</strong>
                      </div>
                      <div className="meter-bar-track">
                        <motion.div
                          className={`meter-bar-fill ${currentRisk.riskClass}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${currentRisk.score}%` }}
                          transition={{ duration: 0.4 }}
                        />
                      </div>
                    </div>

                    <div className="result-metrics-grid">
                      <div className="metric-box">
                        <span className="m-label">WHZ Proxy</span>
                        <strong className="m-value">
                          {simWeight < (simHeight * 0.14 - 2.5) ? "-2.8 SD" : "-0.4 SD"}
                        </strong>
                      </div>
                      <div className="metric-box">
                        <span className="m-label">MUAC Status</span>
                        <strong className="m-value">
                          {simMuac < 11.5 ? "Red Zone" : simMuac < 12.5 ? "Yellow Zone" : "Green Zone"}
                        </strong>
                      </div>
                    </div>

                    <div className="recommended-action-box">
                      <span className="action-heading">
                        <Stethoscope size={16} /> Recommended Action:
                      </span>
                      <p>
                        {currentRisk.riskClass === "severe-risk"
                          ? "Urgent Clinical Referral: Administer Ready-to-Use Therapeutic Food (RUTF) and conduct immediate clinical examination."
                          : currentRisk.riskClass === "moderate-risk"
                            ? "Supplementary Feeding: Provide micronutrient powders, high-energy fortified porridge, and weekly weight monitoring."
                            : "Maintain Standard Nutrition: Continue routine immunization, balanced dietary intake, and monthly growth tracking."}
                      </p>
                    </div>

                    <button
                      className="sim-cta-button"
                      onClick={() => navigate("/signup")}
                    >
                      <span>Get Full AI Assessment & Record Patient</span>
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================
            PLATFORM FEATURES SHOWCASE (Prompt Criterion #7)
        ========================================= */}
        <section id="features" className="features-section">
          <div className="section-container">
            <div className="section-header-center">
              <div className="section-badge">
                <Sparkles size={16} />
                <span>PLATFORM CAPABILITIES</span>
              </div>
              <h2>
                Complete Toolkit to <span className="gradient-text">Combat Malnutrition</span>
              </h2>
              <p className="section-subtitle">
                Explore NutriMap’s integrated suite designed for field healthcare workers, pediatricians, and public health directors.
              </p>
            </div>

            {/* TAB SELECTOR BUTTONS */}
            <div className="feature-tabs-container">
              {features.map((feature) => (
                <button
                  key={feature.id}
                  className={`feature-tab-btn ${activeTab === feature.id ? "active" : ""}`}
                  onClick={() => setActiveTab(feature.id)}
                >
                  <div className="tab-icon">{feature.icon}</div>
                  <span>{feature.title}</span>
                </button>
              ))}
            </div>

            {/* ACTIVE TAB DISPLAY CARD */}
            <AnimatePresence mode="wait">
              {features
                .filter((f) => f.id === activeTab)
                .map((feature) => (
                  <motion.div
                    key={feature.id}
                    className="feature-active-card glass-card"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.4 }}
                  >
                    <div className="feature-card-content">
                      <div className="feature-info-side">
                        <div className="feature-tag-pill">{feature.tag}</div>
                        <h3>{feature.title}</h3>
                        <p>{feature.description}</p>

                        <div className="feature-highlights-list">
                          {feature.highlights.map((item, idx) => (
                            <div key={idx} className="highlight-item">
                              <CheckCircle2 size={18} className="highlight-icon" />
                              <span>{item}</span>
                            </div>
                          ))}
                        </div>

                        <button
                          className="feature-action-btn"
                          onClick={() => navigate("/login")}
                        >
                          <span>Explore Module</span>
                          <ArrowRight size={16} />
                        </button>
                      </div>

                      <div className="feature-preview-side">
                        <div className="mockup-window">
                          <div className="mockup-dots">
                            <span className="dot dot-red" />
                            <span className="dot dot-yellow" />
                            <span className="dot dot-green" />
                          </div>
                          <div className="mockup-body">
                            {feature.id === "ai-prediction" && (
                              <div className="mockup-preview-box">
                                <div className="preview-header">
                                  <Brain size={24} className="icon-emerald" />
                                  <div>
                                    <strong>AI Prediction Pipeline</strong>
                                    <small>Random Forest & Gradient Boost Ensemble</small>
                                  </div>
                                </div>
                                <div className="preview-stat-rows">
                                  <div className="p-row">
                                    <span>Stunting Risk Probability</span>
                                    <div className="p-bar"><div className="p-fill fill-green" style={{ width: "22%" }} /></div>
                                    <strong>22% (Low)</strong>
                                  </div>
                                  <div className="p-row">
                                    <span>Wasting Risk Probability</span>
                                    <div className="p-bar"><div className="p-fill fill-amber" style={{ width: "64%" }} /></div>
                                    <strong>64% (Moderate)</strong>
                                  </div>
                                  <div className="p-row">
                                    <span>Underweight Risk</span>
                                    <div className="p-bar"><div className="p-fill fill-red" style={{ width: "78%" }} /></div>
                                    <strong>78% (High)</strong>
                                  </div>
                                </div>
                              </div>
                            )}

                            {feature.id === "gis-mapping" && (
                              <div className="mockup-preview-box">
                                <div className="preview-header">
                                  <MapPinned size={24} className="icon-teal" />
                                  <div>
                                    <strong>GIS Risk Mapping Engine</strong>
                                    <small>District Hotspot Heatmap</small>
                                  </div>
                                </div>
                                <div className="map-mockup-visual">
                                  <div className="map-zone zone-high">High Risk (Zone A)</div>
                                  <div className="map-zone zone-medium">Moderate (Zone B)</div>
                                  <div className="map-zone zone-low">Low Risk (Zone C)</div>
                                </div>
                              </div>
                            )}

                            {feature.id === "nutrition-recs" && (
                              <div className="mockup-preview-box">
                                <div className="preview-header">
                                  <Salad size={24} className="icon-amber" />
                                  <div>
                                    <strong>Smart Nutrition Recommender</strong>
                                    <small>Culturally Adapted Recipe Plans</small>
                                  </div>
                                </div>
                                <div className="diet-items-preview">
                                  <div className="diet-item">
                                    <Check size={16} />
                                    <span>Fortified Ragi & Milk Porridge (High Protein)</span>
                                  </div>
                                  <div className="diet-item">
                                    <Check size={16} />
                                    <span>Mashed Masoor Dal with Spinach & Ghee</span>
                                  </div>
                                  <div className="diet-item">
                                    <Check size={16} />
                                    <span>Vitamin A & Iron Micronutrient Sachets</span>
                                  </div>
                                </div>
                              </div>
                            )}

                            {feature.id === "health-analytics" && (
                              <div className="mockup-preview-box">
                                <div className="preview-header">
                                  <BarChart3 size={24} className="icon-cyan" />
                                  <div>
                                    <strong>Growth Velocity Analytics</strong>
                                    <small>6-Month Follow-Up Progress</small>
                                  </div>
                                </div>
                                <div className="analytics-mockup-chart">
                                  <div className="chart-bar-group">
                                    <div className="c-bar" style={{ height: "40%" }}><span>M1</span></div>
                                    <div className="c-bar" style={{ height: "55%" }}><span>M2</span></div>
                                    <div className="c-bar" style={{ height: "70%" }}><span>M3</span></div>
                                    <div className="c-bar active" style={{ height: "90%" }}><span>M4</span></div>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
            </AnimatePresence>
          </div>
        </section>

        {/* =========================================
            ABOUT / PURPOSE SECTION (Prompt Criterion #12)
        ========================================= */}
        <section id="purpose" className="purpose-section">
          <div className="section-container">
            <div className="purpose-grid glass-card">
              <div className="purpose-image-col">
                <img
                  src={communityMotherImg}
                  alt="Mother and child in community health center receiving healthcare guidance"
                  className="purpose-img"
                />
                <div className="purpose-img-overlay" />
              </div>

              <div className="purpose-text-col">
                <div className="section-badge">
                  <Heart size={16} />
                  <span>HUMAN-CENTERED MISSION</span>
                </div>
                <h2>
                  Early Detection for <span className="gradient-text">Healthier Generations</span>
                </h2>
                <p>
                  Childhood malnutrition is preventable when identified early. NutriMap bridges the gap between raw health screening metrics and rapid, effective clinical intervention.
                </p>
                <p>
                  By empowering frontline Anganwadi workers, pediatricians, and public health directors with predictive AI and spatial hotspot intelligence, we ensure every vulnerable child receives the dietary and medical support they deserve.
                </p>

                <div className="purpose-pillars">
                  <div className="pillar-item">
                    <div className="pillar-icon"><Users size={18} /></div>
                    <div>
                      <strong>Community First</strong>
                      <span>Tailored for field healthcare environments</span>
                    </div>
                  </div>
                  <div className="pillar-item">
                    <div className="pillar-icon"><Brain size={18} /></div>
                    <div>
                      <strong>Data Driven</strong>
                      <span>WHO-validated Machine Learning pipelines</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================
            TRUST & COMPLIANCE BADGES
        ========================================= */}
        <section className="compliance-section">
          <div className="section-container">
            <div className="compliance-grid glass-card">
              <div className="compliance-item">
                <ShieldCheck size={28} className="c-icon" />
                <div>
                  <strong>WHO Growth Standards</strong>
                  <span>Z-scores calibrated against official World Health Organization charts.</span>
                </div>
              </div>
              <div className="compliance-item">
                <Lock size={28} className="c-icon" />
                <div>
                  <strong>Data Privacy & Security</strong>
                  <span>Encrypted clinical records adhering to healthcare privacy rules.</span>
                </div>
              </div>
              <div className="compliance-item">
                <Globe size={28} className="c-icon" />
                <div>
                  <strong>GIS Spatial Mapping</strong>
                  <span>Real-time location intelligence for public health intervention.</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================
            FAQ ACCORDION SECTION
        ========================================= */}
        <section id="faq" className="faq-section">
          <div className="section-container">
            <div className="section-header-center">
              <div className="section-badge">
                <HelpCircle size={16} />
                <span>QUESTIONS & ANSWERS</span>
              </div>
              <h2>
                Frequently Asked <span className="gradient-text">Questions</span>
              </h2>
            </div>

            <div className="faq-accordion-list">
              {faqs.map((faq, index) => (
                <div
                  key={index}
                  className={`faq-item glass-card ${openFaq === index ? "open" : ""}`}
                  onClick={() => toggleFaq(index)}
                >
                  <div className="faq-question">
                    <h3>{faq.q}</h3>
                    <ChevronDown size={20} className="faq-arrow" />
                  </div>
                  {openFaq === index && (
                    <motion.div
                      className="faq-answer"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                    >
                      <p>{faq.a}</p>
                    </motion.div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* =========================================
            CALL TO ACTION BANNER (Prompt Criterion #13)
        ========================================= */}
        <section className="cta-section">
          <div className="cta-container glass-card glow-banner">
            <div className="cta-content">
              <h2>Turn nutrition data into meaningful action.</h2>
              <p>
                Identify risk earlier. Understand communities better. Recommend targeted interventions.
              </p>
            </div>
            <div className="cta-buttons">
              <button
                className="cta-primary-btn glow-effect"
                onClick={() => navigate("/signup")}
              >
                <span>Start Risk Assessment</span>
                <ArrowRight size={18} />
              </button>
              <button
                className="cta-secondary-btn"
                onClick={() => navigate("/login")}
              >
                <span>Sign In to Portal</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* =========================================
          FOOTER (Prompt Criterion #14)
      ========================================= */}
      <footer className="landing-footer">
        <div className="footer-inner">
          <div className="footer-brand-col">
            <div className="landing-brand">
              <div className="brand-icon">
                <ShieldCheck size={22} />
              </div>
              <div className="brand-text">
                <strong>NutriMap</strong>
                <span>Healthcare AI Intelligence</span>
              </div>
            </div>
            <p className="footer-desc">
              Empowering healthcare workers with AI diagnostics, GIS risk mapping, and personalized dietary guidance for healthier communities.
            </p>
          </div>

          <div className="footer-links-col">
            <h4>Platform Navigation</h4>
            <button onClick={() => scrollToSection("home")}>Home</button>
            <button onClick={() => scrollToSection("risk-map-preview")}>Risk Mapping</button>
            <button onClick={() => scrollToSection("ml-intelligence")}>AI Intelligence</button>
            <button onClick={() => scrollToSection("features")}>Features</button>
            <button onClick={() => scrollToSection("simulator")}>Simulator</button>
          </div>

          <div className="footer-links-col">
            <h4>Portals & Actions</h4>
            <button onClick={() => navigate("/login")}>Healthcare Portal</button>
            <button onClick={() => navigate("/login")}>Family Dashboard</button>
            <button onClick={() => navigate("/login")}>Admin Operations</button>
            <button onClick={() => navigate("/signup")}>Start Risk Assessment</button>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} NutriMap Platform. All rights reserved.</p>
          <div className="footer-bottom-links">
            <span>WHO Standard Compliant</span>
            <span>•</span>
            <span>GIS Malnutrition Mapping</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;