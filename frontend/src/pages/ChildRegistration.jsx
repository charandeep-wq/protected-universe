import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import {
  UserPlus,
  User,
  Calendar,
  Users,
  Weight,
  Ruler,
  Phone,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Baby,
  Activity,
  Info,
  Check,
  ArrowRight,
  Heart,
  Brain,
  ChevronRight
} from "lucide-react";

import { registerChild } from "../api/api";
import VoiceInputButton from "../components/VoiceInputButton";
import "../styles/Form.css";

function ChildRegistration() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    childName: "",
    age: "",
    gender: "",
    weight: "",
    height: "",
    motherName: "",
    motherAge: "25",
    motherEducation: "2", // Secondary
    wealthIndex: "3", // Middle
    phone: "",
    location: "",
  });

  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [predictionResult, setPredictionResult] = useState(null);

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  const setGender = (selectedGender) => {
    setForm({
      ...form,
      gender: selectedGender,
    });
  };

  // Measurement status calculation hint
  const getGrowthHint = () => {
    const ageNum = Number(form.age);
    const weightNum = Number(form.weight);
    const heightNum = Number(form.height);

    if (!ageNum || !weightNum || !heightNum) {
      return null;
    }

    const expectedWeight = (heightNum * 0.14) - 1.2;
    const diff = weightNum - expectedWeight;

    if (diff < -2.5) {
      return { text: "High Malnutrition Risk Warning (SAM Proxy)", type: "rose" };
    } else if (diff < -1.2) {
      return { text: "Moderate Malnutrition Risk Warning (MAM Proxy)", type: "amber" };
    } else {
      return { text: "Growth Measurements within Normal Standard Range", type: "emerald" };
    }
  };

  const growthHint = getGrowthHint();

  const handleSubmit = async (event) => {
    event.preventDefault();

    // Clear previous prediction state before starting a new evaluation (Requirement #12)
    setPredictionResult(null);
    setMessage("");
    setIsError(false);

    // Validation (Requirement #4)
    if (!form.childName.trim()) {
      setIsError(true);
      setMessage("Child full name is required.");
      return;
    }

    const ageVal = Number(form.age);
    if (!form.age || Number.isNaN(ageVal) || ageVal < 0 || ageVal > 60) {
      setIsError(true);
      setMessage("Please enter a valid age between 0 and 60 months.");
      return;
    }

    if (!form.gender) {
      setIsError(true);
      setMessage("Please select a gender option.");
      return;
    }

    const weightVal = Number(form.weight);
    if (!form.weight || Number.isNaN(weightVal) || weightVal <= 0 || weightVal > 150) {
      setIsError(true);
      setMessage("Please enter a valid weight in kg (e.g., 0.1 to 150.0).");
      return;
    }

    const heightVal = Number(form.height);
    if (!form.height || Number.isNaN(heightVal) || heightVal <= 0 || heightVal > 250) {
      setIsError(true);
      setMessage("Please enter a valid height in cm (e.g., 1.0 to 250.0).");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        child_name: form.childName.trim(),
        person_type: "Child",
        age: ageVal,
        gender: form.gender,
        weight: weightVal,
        height: heightVal,
        mother_name: form.motherName || null,
        v012: form.motherAge ? Number(form.motherAge) : 25,
        v106: form.motherEducation ? Number(form.motherEducation) : 2,
        v190: form.wealthIndex ? Number(form.wealthIndex) : 3,
        b19: ageVal,
        b4: form.gender === "Male" ? 1 : 2,
        location: form.location || null,
        phone: form.phone || null
      };

      // Call API
      const response = await registerChild(payload);

      setPredictionResult(response);
      setMessage("Random Forest model evaluation completed successfully.");
      setIsError(false);
    } catch (error) {
      setIsError(true);
      setMessage(
        error?.message ||
        "Unable to evaluate risk for beneficiary. Please verify fields and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="registration-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar
          title="Register Beneficiary"
          description="Capture beneficiary details, growth measurements, and contact info for AI risk scoring."
        />

        <div className="registration-page">
          {/* WELCOME INTRO BANNER */}
          <motion.div
            className="registration-intro glass-card"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="registration-intro-icon">
              <Baby size={28} />
            </div>

            <div className="intro-text">
              <div className="intro-badge">
                <Sparkles size={14} />
                <span>WHO Standard Intake Form</span>
              </div>
              <h2>Beneficiary Health Intake</h2>
              <p>
                Enter the child's anthropometric measurements to create a clinical record and generate instant AI malnutrition risk scoring using the trained Random Forest model.
              </p>
            </div>
          </motion.div>

          {/* MAIN REGISTRATION FORM CARD */}
          <motion.div
            className="registration-card glass-card"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="registration-card-header">
              <div>
                <span className="card-eyebrow">PATIENT ENTRY</span>
                <h3>Child & Guardian Registration</h3>
              </div>

              <div className="secure-badge">
                <ShieldCheck size={16} />
                <span>Encrypted Record</span>
              </div>
            </div>

            <form className="professional-form" onSubmit={handleSubmit}>
              {/* SECTION 1: CHILD INFORMATION */}
              <div className="form-section">
                <div className="form-section-heading">
                  <div className="section-icon bg-emerald">
                    <User size={18} />
                  </div>
                  <div>
                    <h4>1. Child Basic Information</h4>
                    <p>Enter official child identification and demographic details.</p>
                  </div>
                </div>

                <div className="form-grid">
                  {/* CHILD NAME */}
                  <div className="form-field">
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <label htmlFor="childName">
                        Child Full Name <span className="req-star">*</span>
                      </label>
                      <VoiceInputButton
                        fieldName="Child Name"
                        onSpeechResult={(val) => setForm((prev) => ({ ...prev, childName: val }))}
                      />
                    </div>
                    <div className="input-wrapper">
                      <User size={18} className="field-icon" />
                      <input
                        id="childName"
                        type="text"
                        name="childName"
                        value={form.childName}
                        onChange={handleChange}
                        placeholder="e.g. Aarav Sharma"
                        required
                      />
                    </div>
                  </div>

                  {/* AGE IN MONTHS */}
                  <div className="form-field">
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <label htmlFor="age">
                        Age (in Months) <span className="req-star">*</span>
                      </label>
                      <VoiceInputButton
                        fieldName="Age"
                        onSpeechResult={(val) => setForm((prev) => ({ ...prev, age: val.replace(/\D/g, "") }))}
                      />
                    </div>
                    <div className="input-wrapper">
                      <Calendar size={18} className="field-icon" />
                      <input
                        id="age"
                        type="number"
                        name="age"
                        min="0"
                        max="60"
                        value={form.age}
                        onChange={handleChange}
                        placeholder="e.g. 24"
                        required
                      />
                    </div>
                    <small className="field-hint">Range: 0 to 60 months (0-5 years)</small>
                  </div>

                  {/* GENDER SELECTION TILES */}
                  <div className="form-field full-width">
                    <label>
                      Gender <span className="req-star">*</span>
                    </label>
                    <div className="gender-cards-grid">
                      <button
                        type="button"
                        className={`gender-tile ${form.gender === "Male" ? "active" : ""}`}
                        onClick={() => setGender("Male")}
                      >
                        <span>Boy (Male)</span>
                        {form.gender === "Male" && <Check size={16} className="tile-check" />}
                      </button>

                      <button
                        type="button"
                        className={`gender-tile ${form.gender === "Female" ? "active" : ""}`}
                        onClick={() => setGender("Female")}
                      >
                        <span>Girl (Female)</span>
                        {form.gender === "Female" && <Check size={16} className="tile-check" />}
                      </button>

                      <button
                        type="button"
                        className={`gender-tile ${form.gender === "Other" ? "active" : ""}`}
                        onClick={() => setGender("Other")}
                      >
                        <span>Other</span>
                        {form.gender === "Other" && <Check size={16} className="tile-check" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 2: GROWTH & ANTHROPOMETRICS */}
              <div className="form-section">
                <div className="form-section-heading">
                  <div className="section-icon bg-teal">
                    <Weight size={18} />
                  </div>
                  <div>
                    <h4>2. Growth & Physical Measurements</h4>
                    <p>Record accurate weight and height for WHO z-score scoring.</p>
                  </div>
                </div>

                <div className="form-grid">
                  {/* WEIGHT */}
                  <div className="form-field">
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <label htmlFor="weight">
                        Weight (kg) <span className="req-star">*</span>
                      </label>
                      <VoiceInputButton
                        fieldName="Weight"
                        onSpeechResult={(val) => setForm((prev) => ({ ...prev, weight: val }))}
                      />
                    </div>
                    <div className="input-wrapper">
                      <Weight size={18} className="field-icon" />
                      <input
                        id="weight"
                        type="number"
                        step="0.1"
                        min="0"
                        name="weight"
                        value={form.weight}
                        onChange={handleChange}
                        placeholder="e.g. 11.5"
                        required
                      />
                      <span className="unit-badge">kg</span>
                    </div>
                  </div>

                  {/* HEIGHT */}
                  <div className="form-field">
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <label htmlFor="height">
                        Height (cm) <span className="req-star">*</span>
                      </label>
                      <VoiceInputButton
                        fieldName="Height"
                        onSpeechResult={(val) => setForm((prev) => ({ ...prev, height: val }))}
                      />
                    </div>
                    <div className="input-wrapper">
                      <Ruler size={18} className="field-icon" />
                      <input
                        id="height"
                        type="number"
                        step="0.1"
                        min="0"
                        name="height"
                        value={form.height}
                        onChange={handleChange}
                        placeholder="e.g. 85.0"
                        required
                      />
                      <span className="unit-badge">cm</span>
                    </div>
                  </div>
                </div>

                {/* LIVE ANTHROPOMETRIC MEASUREMENT FEEDBACK WIDGET */}
                {growthHint && (
                  <motion.div
                    className={`growth-feedback-widget hint-${growthHint.type}`}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                  >
                    <Activity size={18} />
                    <span>{growthHint.text}</span>
                  </motion.div>
                )}
              </div>

              {/* SECTION 3: PARENT / GUARDIAN & SOCIO-DEMOGRAPHICS */}
              <div className="form-section">
                <div className="form-section-heading">
                  <div className="section-icon bg-amber">
                    <Users size={18} />
                  </div>
                  <div>
                    <h4>3. Parent / Guardian & Socio-Demographic Details</h4>
                    <p>Required fields for Random Forest socioeconomic features (v012, v106, v190).</p>
                  </div>
                </div>

                <div className="form-grid">
                  {/* MOTHER / GUARDIAN NAME */}
                  <div className="form-field">
                    <label htmlFor="motherName">
                      Parent / Guardian Name
                    </label>
                    <div className="input-wrapper">
                      <Users size={18} className="field-icon" />
                      <input
                        id="motherName"
                        type="text"
                        name="motherName"
                        value={form.motherName}
                        onChange={handleChange}
                        placeholder="e.g. Sunita Sharma"
                      />
                    </div>
                  </div>

                  {/* MOTHER AGE */}
                  <div className="form-field">
                    <label htmlFor="motherAge">
                      Mother Age (years)
                    </label>
                    <div className="input-wrapper">
                      <Calendar size={18} className="field-icon" />
                      <input
                        id="motherAge"
                        type="number"
                        name="motherAge"
                        min="15"
                        max="60"
                        value={form.motherAge}
                        onChange={handleChange}
                        placeholder="e.g. 25"
                      />
                    </div>
                  </div>

                  {/* MOTHER EDUCATION LEVEL */}
                  <div className="form-field">
                    <label htmlFor="motherEducation">
                      Mother Education Level
                    </label>
                    <div className="input-wrapper">
                      <select
                        id="motherEducation"
                        name="motherEducation"
                        value={form.motherEducation}
                        onChange={handleChange}
                        className="custom-select"
                      >
                        <option value="0">No Education</option>
                        <option value="1">Primary Education</option>
                        <option value="2">Secondary Education</option>
                        <option value="3">Higher Education</option>
                      </select>
                    </div>
                  </div>

                  {/* HOUSEHOLD WEALTH INDEX */}
                  <div className="form-field">
                    <label htmlFor="wealthIndex">
                      Household Wealth Index
                    </label>
                    <div className="input-wrapper">
                      <select
                        id="wealthIndex"
                        name="wealthIndex"
                        value={form.wealthIndex}
                        onChange={handleChange}
                        className="custom-select"
                      >
                        <option value="1">1 - Poorest</option>
                        <option value="2">2 - Poorer</option>
                        <option value="3">3 - Middle</option>
                        <option value="4">4 - Richer</option>
                        <option value="5">5 - Richest</option>
                      </select>
                    </div>
                  </div>

                  {/* PHONE NUMBER */}
                  <div className="form-field">
                    <label htmlFor="phone">
                      Contact Phone Number
                    </label>
                    <div className="input-wrapper">
                      <Phone size={18} className="field-icon" />
                      <input
                        id="phone"
                        type="tel"
                        name="phone"
                        maxLength="10"
                        value={form.phone}
                        onChange={(e) =>
                          setForm({ ...form, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })
                        }
                        placeholder="10-digit mobile number"
                      />
                    </div>
                  </div>

                  {/* LOCATION */}
                  <div className="form-field">
                    <label htmlFor="location">
                      Health Center / Village Location
                    </label>
                    <div className="input-wrapper">
                      <MapPin size={18} className="field-icon" />
                      <input
                        id="location"
                        type="text"
                        name="location"
                        value={form.location}
                        onChange={handleChange}
                        placeholder="e.g. Ward 4 / PHC Center"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* SUCCESS / ERROR ALERTS */}
              {message && (
                <div className={`registration-alert ${isError ? "alert-error" : "alert-success"}`}>
                  {isError ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
                  <span>{message}</span>
                </div>
              )}

              {/* LIVE RANDOM FOREST PREDICTION RESULT DISPLAY */}
              {predictionResult && (
                <motion.div
                  className="prediction-result-display glass-card"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{
                    margin: "20px 0",
                    padding: "20px",
                    borderRadius: "12px",
                    background: "rgba(15, 23, 42, 0.6)",
                    border: "1px solid rgba(255, 255, 255, 0.1)"
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "15px" }}>
                    <Brain size={24} style={{ color: "#38bdf8" }} />
                    <h3 style={{ margin: 0, fontSize: "1.2rem", color: "#f8fafc" }}>Random Forest Prediction Output</h3>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "15px", marginBottom: "15px" }}>
                    <div style={{ background: "rgba(255, 255, 255, 0.05)", padding: "12px", borderRadius: "8px" }}>
                      <span style={{ fontSize: "0.85rem", color: "#94a3b8", display: "block" }}>Risk Category</span>
                      <strong style={{
                        fontSize: "1.3rem",
                        color: (predictionResult.predicted_risk || predictionResult.risk_category) === "High Risk" ? "#ef4444" : (predictionResult.predicted_risk || predictionResult.risk_category) === "Moderate Risk" ? "#f59e0b" : "#10b981"
                      }}>
                        {predictionResult.predicted_risk || predictionResult.risk_category || "Evaluated"}
                      </strong>
                    </div>

                    <div style={{ background: "rgba(255, 255, 255, 0.05)", padding: "12px", borderRadius: "8px" }}>
                      <span style={{ fontSize: "0.85rem", color: "#94a3b8", display: "block" }}>Model Prediction Confidence</span>
                      <strong style={{ fontSize: "1.3rem", color: "#38bdf8" }}>
                        {predictionResult.model_confidence || predictionResult.confidence_percentage || predictionResult.confidence || 0}%
                      </strong>
                    </div>

                    <div style={{ background: "rgba(255, 255, 255, 0.05)", padding: "12px", borderRadius: "8px" }}>
                      <span style={{ fontSize: "0.85rem", color: "#94a3b8", display: "block" }}>Model Algorithm</span>
                      <strong style={{ fontSize: "1.1rem", color: "#cbd5e1" }}>
                        Random Forest Classifier
                      </strong>
                    </div>
                  </div>

                  {predictionResult.recommended_intervention && (
                    <div style={{ background: "rgba(56, 189, 248, 0.1)", borderLeft: "4px solid #38bdf8", padding: "12px", borderRadius: "4px", margin: "10px 0" }}>
                      <span style={{ fontSize: "0.85rem", color: "#38bdf8", fontWeight: "bold", display: "block" }}>Recommended Intervention:</span>
                      <p style={{ margin: "4px 0 0 0", color: "#f1f5f9", fontSize: "0.95rem" }}>
                        {predictionResult.recommended_intervention}
                      </p>
                    </div>
                  )}

                  <div style={{ display: "flex", gap: "10px", marginTop: "15px" }}>
                    <button
                      type="button"
                      onClick={() => navigate(`/nutrition-planner?childId=${predictionResult.case_id || ""}`)}
                      style={{
                        background: "#0d9488",
                        color: "#ffffff",
                        border: "none",
                        padding: "10px 18px",
                        borderRadius: "8px",
                        fontWeight: "bold",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "8px"
                      }}
                    >
                      <Brain size={18} /> Create Nutrition Plan
                    </button>
                  </div>
                </motion.div>
              )}


              {/* FORM ACTIONS */}
              <div className="form-actions-bar">
                <div className="privacy-note">
                  <ShieldCheck size={16} className="text-emerald" />
                  <span>Clinical records are saved under WHO data encryption standards.</span>
                </div>

                <button
                  type="submit"
                  className="submit-registration-btn glow-effect"
                  disabled={loading}
                >
                  {loading ? (
                    <span>Analyzing child's health information...</span>
                  ) : (
                    <>
                      <span>Submit & Evaluate Risk</span>
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </main>
    </div>
  );
}

export default ChildRegistration;