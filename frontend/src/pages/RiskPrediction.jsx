import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Sparkles,
  Wand2,
  RotateCcw,
  User,
  Baby,
  UserCheck,
  MapPin,
  Activity,
  Scale,
  Ruler,
  HeartPulse,
  Utensils,
  ShieldAlert,
  PieChart,
  CheckCircle2,
  AlertCircle,
  Info,
  ChevronRight,
  Stethoscope,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import VoiceInputButton from "../components/VoiceInputButton";

import "../styles/Form.css";
import "../styles/RiskPrediction.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:9099";

function RiskPrediction() {
  const navigate = useNavigate();

  // =========================================================
  // FORM STATE
  // =========================================================

  const [form, setForm] = useState({
    childName: "",
    personType: "Child",

    age: "",
    gender: "",

    state: "",
    district: "",
    ward: "",

    weight: "",
    height: "",
    muac: "",

    hemoglobin: "",
    dietaryDiversity: "",
    sanitation: "",

    pregnancyStatus: "",
    occupation: "",
  });

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [prediction, setPrediction] = useState(null);

  // =========================================================
  // FORM CHANGE HANDLER
  // =========================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "personType") {
      setForm((previous) => ({
        ...previous,
        personType: value,
        gender: "",
        pregnancyStatus: "",
        occupation: "",
      }));

      return;
    }

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =========================================================
  // PRESET AUTO-FILL SAMPLES
  // =========================================================

  const fillSampleChild = () => {
    setErrorMessage("");
    setForm({
      childName: "Aarav Sharma",
      personType: "Child",
      age: "3.5",
      gender: "Male",
      state: "Karnataka",
      district: "Bengaluru Urban",
      ward: "Ward 12",
      weight: "11.5",
      height: "92.0",
      muac: "12.0",
      hemoglobin: "10.8",
      dietaryDiversity: "4",
      sanitation: "Good",
      pregnancyStatus: "",
      occupation: "",
    });
  };

  const fillSampleMother = () => {
    setErrorMessage("");
    setForm({
      childName: "Priya Patel",
      personType: "Woman",
      age: "26",
      gender: "Female",
      state: "Maharashtra",
      district: "Mumbai Suburban",
      ward: "Sector 4",
      weight: "47.5",
      height: "153.0",
      muac: "21.5",
      hemoglobin: "9.5",
      dietaryDiversity: "5",
      sanitation: "Poor",
      pregnancyStatus: "Pregnant",
      occupation: "Homemaker",
    });
  };

  const resetForm = () => {
    setErrorMessage("");
    setForm({
      childName: "",
      personType: "Child",
      age: "",
      gender: "",
      state: "",
      district: "",
      ward: "",
      weight: "",
      height: "",
      muac: "",
      hemoglobin: "",
      dietaryDiversity: "",
      sanitation: "",
      pregnancyStatus: "",
      occupation: "",
    });
  };

  // =========================================================
  // COMPUTED REAL-TIME BIOMETRICS & METRICS
  // =========================================================

  const bmiData = useMemo(() => {
    const w = parseFloat(form.weight);
    const h = parseFloat(form.height);

    if (w > 0 && h > 0) {
      const hMeters = h / 100;
      const bmi = (w / (hMeters * hMeters)).toFixed(1);
      const val = parseFloat(bmi);

      let status = "Normal";
      let color = "#10b981";

      if (val < 16.0) {
        status = "Severe Thinness";
        color = "#ef4444";
      } else if (val < 18.5) {
        status = "Underweight";
        color = "#f59e0b";
      } else if (val > 25.0) {
        status = "Overweight";
        color = "#3b82f6";
      }

      return { val: bmi, status, color };
    }

    return { val: "--", status: "Enter Wt & Ht", color: "#64748b" };
  }, [form.weight, form.height]);

  const muacPointerPercent = useMemo(() => {
    const val = parseFloat(form.muac);
    if (!val || Number.isNaN(val) || val <= 0) return 0;
    if (val < 11.5) return Math.min(Math.max((val / 11.5) * 30, 5), 30);
    if (val < 12.5) return 30 + ((val - 11.5) / 1.0) * 25;
    return Math.min(55 + ((val - 12.5) / 5) * 40, 95);
  }, [form.muac]);

  const completionPercent = useMemo(() => {
    const required = ["childName", "age", "gender", "weight", "height"];
    const filledRequired = required.filter(
      (key) => form[key] && String(form[key]).trim() !== ""
    ).length;
    const optional = [
      "state",
      "district",
      "ward",
      "muac",
      "hemoglobin",
      "dietaryDiversity",
      "sanitation",
    ];
    const filledOptional = optional.filter(
      (key) => form[key] && String(form[key]).trim() !== ""
    ).length;

    const total = required.length + optional.length;
    return Math.round(((filledRequired * 1.5 + filledOptional) / (required.length * 1.5 + optional.length)) * 100);
  }, [form]);

  const chartData = useMemo(() => {
    return [
      {
        name: "Weight (kg)",
        value: parseFloat(form.weight) || 0,
        fill: "#0f766e",
      },
      {
        name: "Height (cm/10)",
        value: (parseFloat(form.height) || 0) / 10,
        fill: "#0284c7",
      },
      {
        name: "MUAC (cm)",
        value: parseFloat(form.muac) || 0,
        fill: parseFloat(form.muac) < 11.5 ? "#ef4444" : "#f59e0b",
      },
      {
        name: "Hb (g/dL)",
        value: parseFloat(form.hemoglobin) || 0,
        fill: "#7c3aed",
      },
      {
        name: "Diet Diversity",
        value: parseFloat(form.dietaryDiversity) || 0,
        fill: "#10b981",
      },
    ];
  }, [form.weight, form.height, form.muac, form.hemoglobin, form.dietaryDiversity]);

  // =========================================================
  // MUAC ASSESSMENT & HEALTH CONCLUSION
  // =========================================================

  const getMuacAssessment = (muacValue) => {
    const muac = Number(muacValue);

    if (
      muacValue === "" ||
      muacValue === null ||
      muacValue === undefined ||
      Number.isNaN(muac)
    ) {
      return {
        status: "Not Available",
        className: "muac-neutral",
        message:
          "MUAC measurement was not provided. Clinical assessment should include a verified MUAC measurement.",
      };
    }

    if (muac < 11.5) {
      return {
        status: "Severe Nutritional Concern",
        className: "muac-severe",
        message:
          "The MUAC value indicates severe nutritional concern. Immediate healthcare-worker assessment and follow-up are recommended.",
      };
    }

    if (muac < 12.5) {
      return {
        status: "Nutritional Concern",
        className: "muac-concern",
        message:
          "The MUAC value indicates nutritional concern. Growth measurements should be verified and a follow-up assessment is recommended.",
      };
    }

    return {
      status: "Within Expected Range",
      className: "muac-normal",
      message:
        "The MUAC measurement is within the expected range. Continue regular growth monitoring and maintain a balanced diet.",
    };
  };

  const getHealthConclusion = (risk, muacValue) => {
    const muac = Number(muacValue);

    if (
      muacValue !== "" &&
      muacValue !== null &&
      !Number.isNaN(muac) &&
      muac < 11.5
    ) {
      return (
        `The AI model predicts ${risk}. However, the MUAC ` +
        `measurement indicates severe nutritional concern. ` +
        `Immediate healthcare-worker assessment, nutritional ` +
        `intervention, and close follow-up monitoring are recommended.`
      );
    }

    if (
      muacValue !== "" &&
      muacValue !== null &&
      !Number.isNaN(muac) &&
      muac < 12.5
    ) {
      return (
        `The AI model predicts ${risk}. However, the MUAC ` +
        `measurement indicates nutritional concern. Growth monitoring, ` +
        `nutrition counselling, and follow-up assessment are recommended.`
      );
    }

    if (risk === "High Risk") {
      return (
        "The AI model indicates a high risk of malnutrition. " +
        "Healthcare evaluation, nutrition intervention, and regular monitoring are recommended."
      );
    }

    if (risk === "Moderate Risk") {
      return (
        "The AI model indicates a moderate risk of malnutrition. " +
        "Nutrition counselling and periodic health monitoring are recommended."
      );
    }

    return (
      "The AI model indicates a low risk of malnutrition. " +
      "Continue regular growth monitoring and maintain a balanced diet."
    );
  };

  const getFoodRecommendations = (risk, muacValue) => {
    const muac = Number(muacValue);

    if (muacValue !== "" && !Number.isNaN(muac) && muac < 11.5) {
      return {
        foods: [
          "Egg",
          "Milk",
          "Ragi porridge",
          "Banana",
          "Groundnut powder",
          "Dal and pulses",
          "Green leafy vegetables",
          "Energy-rich homemade meals",
        ],
        reason:
          "The MUAC value indicates severe nutritional concern. Protein-rich and energy-dense foods may support nutritional recovery. Healthcare-worker supervision is recommended.",
      };
    }

    if (muacValue !== "" && !Number.isNaN(muac) && muac < 12.5) {
      return {
        foods: [
          "Egg",
          "Milk or curd",
          "Ragi",
          "Banana",
          "Seasonal fruits",
          "Dal and pulses",
          "Vegetables",
          "Nut-based snacks",
        ],
        reason:
          "These foods provide protein, calories, vitamins, and minerals. A diverse diet with regular monitoring can support healthy nutrition.",
      };
    }

    if (risk === "High Risk") {
      return {
        foods: [
          "Egg",
          "Milk",
          "Ragi",
          "Dal",
          "Pulses",
          "Green leafy vegetables",
          "Banana",
          "Protein-rich meals",
        ],
        reason:
          "The individual shows higher malnutrition risk. Protein-rich and energy-dense foods are recommended along with healthcare follow-up.",
      };
    }

    if (risk === "Moderate Risk") {
      return {
        foods: [
          "Egg",
          "Milk",
          "Ragi",
          "Rice-based meals",
          "Dal and pulses",
          "Vegetables",
          "Fruits",
        ],
        reason:
          "These foods support healthy growth and dietary diversity. Regular nutrition monitoring is recommended.",
      };
    }

    return {
      foods: [
        "Egg",
        "Milk",
        "Ragi",
        "Banana",
        "Green leafy vegetables",
        "Dal and pulses",
        "Seasonal fruits",
      ],
      reason:
        "These foods help maintain healthy growth and prevent nutritional deficiency. Continue a balanced and diverse diet with regular health monitoring.",
    };
  };

  const toNumberOrZero = (value) => {
    if (value === "" || value === null || value === undefined) return 0;
    const number = Number(value);
    return Number.isFinite(number) ? number : 0;
  };

  const preparePredictionData = () => {
    const age = toNumberOrZero(form.age);
    const weight = toNumberOrZero(form.weight);
    const height = toNumberOrZero(form.height);
    const muac = toNumberOrZero(form.muac);
    const hemoglobin = toNumberOrZero(form.hemoglobin);

    const b19 = form.personType === "Child" ? Math.min(age * 12, 120) : 120;
    const b4 = form.gender === "Male" ? 1 : 2;

    const hw70 = null;
    const hw71 = null;
    const hw72 = null;

    const v106 = Math.max(0, Math.min(3, toNumberOrZero(form.dietaryDiversity)));
    const v190 = form.sanitation === "Good" ? 3 : 1;
    const v012 = 25;


    return {
      child_name: form.childName,
      person_type: form.personType,

      age,
      gender: form.gender,

      state: form.state,
      district: form.district,
      ward: form.ward,

      pregnancy_status: form.pregnancyStatus,
      occupation: form.occupation,

      weight,
      height,
      muac,
      hemoglobin,

      b19,
      b4,

      hw70,
      hw71,
      hw72,

      v106,
      v190,
      v012,
    };
  };

  const normalizeInterventionResponse = (interventionData) => {
    const recommendedIntervention =
      interventionData?.recommended_intervention ||
      interventionData?.predicted_class ||
      "Not available";

    const confidence = Number(interventionData?.confidence_percentage) || 0;

    const interventionProbabilities =
      interventionData?.intervention_probabilities &&
      typeof interventionData.intervention_probabilities === "object"
        ? interventionData.intervention_probabilities
        : {};

    return {
      recommended_intervention: String(recommendedIntervention),
      confidence_percentage: confidence,
      intervention_probabilities: interventionProbabilities,
    };
  };

  // =========================================================
  // MAIN PREDICTION SUBMISSION
  // =========================================================

  const handlePrediction = async (e) => {
    e.preventDefault();

    setLoading(true);
    setErrorMessage("");

    try {
      const token = localStorage.getItem("malnutrition_token");

      if (!token) {
        throw new Error("Authentication token not found. Please login again.");
      }

      if (!form.childName.trim()) {
        throw new Error("Please enter the person's name.");
      }

      if (!form.age) {
        throw new Error("Please enter age.");
      }

      if (!form.gender) {
        throw new Error("Please select gender.");
      }

      if (!form.weight) {
        throw new Error("Please enter weight.");
      }

      if (!form.height) {
        throw new Error("Please enter height.");
      }

      const predictionData = preparePredictionData();

      // 1. RANDOM FOREST RISK PREDICTION
      const riskResponse = await fetch(`${API_BASE_URL}/predict-risk`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(predictionData),
      });

      const riskData = await riskResponse.json();

      if (!riskResponse.ok) {
        throw new Error(
          riskData?.detail?.message ||
            riskData?.detail ||
            "Risk prediction failed."
        );
      }

      const aiPredictedRisk = riskData.predicted_risk;
      if (!aiPredictedRisk) {
        throw new Error("Random Forest did not return a risk category.");
      }

      // CLINICAL MUAC OVERRIDE
      const muacValue = Number(form.muac);
      let finalRisk = aiPredictedRisk;

      if (form.muac !== "" && Number.isFinite(muacValue) && muacValue > 0) {
        if (muacValue < 11.5) {
          finalRisk = "High Risk";
        } else if (muacValue < 12.5 && aiPredictedRisk === "Low Risk") {
          finalRisk = "Moderate Risk";
        }
      }

      // 2. INTERVENTION PREDICTION
      const interventionPayload = {
        child_name: form.childName || null,
        person_type: form.personType || "Child",
        age: Number(form.age),
        gender: form.gender || null,
        state: form.state || null,
        district: form.district || null,
        ward: form.ward || null,
        pregnancy_status: form.pregnancyStatus || null,
        occupation: form.occupation || null,
        weight: form.weight ? Number(form.weight) : null,
        height: form.height ? Number(form.height) : null,
        muac: form.muac ? Number(form.muac) : null,
        hemoglobin: form.hemoglobin ? Number(form.hemoglobin) : null,
        dietary_diversity: form.dietaryDiversity ? Number(form.dietaryDiversity) : null,
        sanitation: form.sanitation || null,
        b19: form.personType === "Child" ? Math.min(Number(form.age) * 12, 120) : 120,
        b4: form.gender === "Male" ? 1 : 2,
        hw70: null,
        hw71: null,
        hw72: null,
        v106: Math.max(0, Math.min(3, Number(form.dietaryDiversity || 0))),
        v190: form.sanitation === "Good" ? 3 : 1,
        v012: 25,
        malnutrition_risk: finalRisk,

      };

      const interventionResponse = await fetch(`${API_BASE_URL}/predict`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(interventionPayload),
      });

      const interventionData = await interventionResponse.json();

      if (!interventionResponse.ok) {
        throw new Error(
          interventionData?.detail
            ? typeof interventionData.detail === "object"
              ? JSON.stringify(interventionData.detail)
              : String(interventionData.detail)
            : "Intervention prediction failed."
        );
      }

      const normalizedIntervention = normalizeInterventionResponse(interventionData);
      const fallbackFoods = getFoodRecommendations(finalRisk, form.muac);
      const backendFoods = Array.isArray(interventionData?.nutrition_recommendation)
        ? interventionData.nutrition_recommendation
        : [];

      const foodRecommendation = {
        foods: backendFoods.length > 0 ? backendFoods : fallbackFoods.foods,
        reason:
          typeof interventionData?.risk_explanation === "string"
            ? interventionData.risk_explanation
            : fallbackFoods.reason,
      };

      const muacAssessment = getMuacAssessment(form.muac);
      const healthConclusion = getHealthConclusion(finalRisk, form.muac);
      const generatedDate = new Date().toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      });

      const completeResult = {
        ...riskData,
        ai_predicted_risk: aiPredictedRisk,
        final_risk: finalRisk,
        intervention: normalizedIntervention.recommended_intervention,
        intervention_confidence: normalizedIntervention.confidence_percentage,
        intervention_probabilities: normalizedIntervention.intervention_probabilities,
        raw_intervention: normalizedIntervention,
      };

      setPrediction(completeResult);

      const reportPayload = {
        form,
        result: completeResult,
        muacAssessment,
        healthConclusion,
        foodRecommendation,
        generatedDate,
      };

      try {
        localStorage.setItem("latest_health_report", JSON.stringify(reportPayload));
      } catch (err) {
        console.warn("Unable to save report payload to localStorage:", err);
      }

      navigate("/health-report", {
        state: reportPayload,
      });
    } catch (error) {
      console.error("Prediction Error:", error);
      const message = error?.message || "Unable to generate prediction.";
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // RENDER COMPONENT
  // =========================================================

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar
          title="Risk Prediction Engine"
          description="AI-driven multi-parameter malnutrition & clinical risk assessment"
        />

        <div className="rp-dashboard-container">
          {/* HERO HEADER CARD */}
          <motion.div
            className="rp-hero-card"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="rp-hero-top">
              <div className="rp-hero-title-group">
                <div className="rp-hero-badge">
                  <Sparkles size={14} /> AI Health Diagnostics
                </div>
                <h1>Beneficiary Risk Assessment</h1>
                <p>
                  Input beneficiary biometrics and socio-clinical metrics to generate
                  instant AI malnutrition classification, MUAC clinical overrides, and target interventions.
                </p>
              </div>

              <div className="rp-preset-actions">
                <button
                  type="button"
                  className="rp-preset-btn sparkle-btn"
                  onClick={fillSampleChild}
                  title="Auto-fill sample child biometrics"
                >
                  <Wand2 size={16} /> Sample Child Preset
                </button>

                <button
                  type="button"
                  className="rp-preset-btn"
                  onClick={fillSampleMother}
                  title="Auto-fill sample maternal biometrics"
                >
                  <UserCheck size={16} /> Sample Mother Preset
                </button>

                <button
                  type="button"
                  className="rp-reset-btn"
                  onClick={resetForm}
                  title="Reset all form fields"
                >
                  <RotateCcw size={16} />
                </button>
              </div>
            </div>
          </motion.div>

          {/* MAIN GRID CONTENT */}
          <div className="rp-content-grid">
            {/* LEFT: FORM CARD */}
            <motion.div
              className="rp-form-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
            >
              <form onSubmit={handlePrediction}>
                {/* SECTION 1: PERSON TYPE & BASIC INFO */}
                <div className="rp-section-header">
                  <div className="rp-section-icon">
                    <User size={20} />
                  </div>
                  <h3>1. Beneficiary Profile</h3>
                  <span>Select Target Category</span>
                </div>

                <div className="rp-person-toggle-container">
                  <span className="rp-person-toggle-label">Person Category</span>
                  <div className="rp-person-pills">
                    <button
                      type="button"
                      className={`rp-pill-btn ${form.personType === "Child" ? "active" : ""}`}
                      onClick={() => handleChange({ target: { name: "personType", value: "Child" } })}
                    >
                      <Baby size={16} /> Child
                    </button>

                    <button
                      type="button"
                      className={`rp-pill-btn ${form.personType === "Woman" ? "active" : ""}`}
                      onClick={() => handleChange({ target: { name: "personType", value: "Woman" } })}
                    >
                      <User size={16} /> Woman
                    </button>

                    <button
                      type="button"
                      className={`rp-pill-btn ${form.personType === "Man" ? "active" : ""}`}
                      onClick={() => handleChange({ target: { name: "personType", value: "Man" } })}
                    >
                      <UserCheck size={16} /> Man
                    </button>
                  </div>
                </div>

                <div className="rp-fields-grid">
                  {/* NAME */}
                  <div className="rp-field-group">
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <label style={{ margin: 0 }}>
                        Full Name <span style={{ color: "#ef4444" }}>*</span>
                      </label>
                      <VoiceInputButton
                        fieldName="Full Name"
                        onSpeechResult={(text) => handleChange({ target: { name: "childName", value: text } })}
                      />
                    </div>
                    <div className="rp-input-wrapper">
                      <input
                        type="text"
                        name="childName"
                        value={form.childName}
                        onChange={handleChange}
                        placeholder="e.g. Aarav Sharma"
                        required
                      />
                      <div className="rp-input-icon">
                        <User size={18} />
                      </div>
                    </div>
                  </div>

                  {/* AGE */}
                  <div className="rp-field-group">
                    <label>
                      Age <span style={{ color: "#ef4444" }}>*</span>
                      <span className="rp-label-hint">
                        {form.personType === "Child" ? "(Years / Months)" : "(Years)"}
                      </span>
                    </label>
                    <div className="rp-input-wrapper">
                      <input
                        type="number"
                        name="age"
                        min="0"
                        max="100"
                        step="0.1"
                        value={form.age}
                        onChange={handleChange}
                        placeholder="e.g. 3.5"
                        required
                      />
                      <div className="rp-input-icon">
                        <Activity size={18} />
                      </div>
                      <span className="rp-input-unit">Yrs</span>
                    </div>
                  </div>

                  {/* GENDER */}
                  <div className="rp-field-group">
                    <label>
                      Gender <span style={{ color: "#ef4444" }}>*</span>
                    </label>
                    <div className="rp-input-wrapper">
                      <select name="gender" value={form.gender} onChange={handleChange} required>
                        <option value="">Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                      </select>
                      <div className="rp-input-icon">
                        <UserCheck size={18} />
                      </div>
                    </div>
                  </div>

                  {/* PREGNANCY STATUS (FOR WOMAN) */}
                  {form.personType === "Woman" && (
                    <div className="rp-field-group">
                      <label>Pregnancy Status</label>
                      <div className="rp-input-wrapper">
                        <select
                          name="pregnancyStatus"
                          value={form.pregnancyStatus}
                          onChange={handleChange}
                        >
                          <option value="">Select Status</option>
                          <option value="Pregnant">Pregnant</option>
                          <option value="Not Pregnant">Not Pregnant</option>
                        </select>
                        <div className="rp-input-icon">
                          <HeartPulse size={18} />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* OCCUPATION (FOR MAN) */}
                  {form.personType === "Man" && (
                    <div className="rp-field-group">
                      <label>Occupation</label>
                      <div className="rp-input-wrapper">
                        <input
                          type="text"
                          name="occupation"
                          value={form.occupation}
                          onChange={handleChange}
                          placeholder="e.g. Agricultural Worker"
                        />
                        <div className="rp-input-icon">
                          <User size={18} />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* SECTION 2: BIOMETRIC & CLINICAL MEASUREMENTS */}
                <div className="rp-section-header">
                  <div className="rp-section-icon">
                    <Scale size={20} />
                  </div>
                  <h3>2. Biometrics & Clinical Data</h3>
                  <span>Physical Health Metrics</span>
                </div>

                <div className="rp-fields-grid">
                  {/* WEIGHT */}
                  <div className="rp-field-group">
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <label style={{ margin: 0 }}>
                        Weight <span style={{ color: "#ef4444" }}>*</span>
                      </label>
                      <VoiceInputButton
                        fieldName="Weight"
                        onSpeechResult={(val) => handleChange({ target: { name: "weight", value: val } })}
                      />
                    </div>
                    <div className="rp-input-wrapper">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        name="weight"
                        value={form.weight}
                        onChange={handleChange}
                        placeholder="e.g. 11.5"
                        required
                      />
                      <div className="rp-input-icon">
                        <Scale size={18} />
                      </div>
                      <span className="rp-input-unit">kg</span>
                    </div>
                  </div>

                  {/* HEIGHT */}
                  <div className="rp-field-group">
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <label style={{ margin: 0 }}>
                        Height / Stature <span style={{ color: "#ef4444" }}>*</span>
                      </label>
                      <VoiceInputButton
                        fieldName="Height"
                        onSpeechResult={(val) => handleChange({ target: { name: "height", value: val } })}
                      />
                    </div>
                    <div className="rp-input-wrapper">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        name="height"
                        value={form.height}
                        onChange={handleChange}
                        placeholder="e.g. 92.0"
                        required
                      />
                      <div className="rp-input-icon">
                        <Ruler size={18} />
                      </div>
                      <span className="rp-input-unit">cm</span>
                    </div>
                  </div>

                  {/* MUAC */}
                  <div className="rp-field-group">
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <label style={{ margin: 0 }}>
                        MUAC (Arm Circumference)
                      </label>
                      <VoiceInputButton
                        fieldName="MUAC"
                        onSpeechResult={(val) => handleChange({ target: { name: "muac", value: val } })}
                      />
                    </div>
                    <div className="rp-input-wrapper">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        name="muac"
                        value={form.muac}
                        onChange={handleChange}
                        placeholder="e.g. 12.0"
                      />
                      <div className="rp-input-icon">
                        <Stethoscope size={18} />
                      </div>
                      <span className="rp-input-unit">cm</span>
                    </div>
                  </div>

                  {/* HEMOGLOBIN */}
                  <div className="rp-field-group">
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <label style={{ margin: 0 }}>
                        Hemoglobin Level
                      </label>
                      <VoiceInputButton
                        fieldName="Hemoglobin"
                        onSpeechResult={(val) => handleChange({ target: { name: "hemoglobin", value: val } })}
                      />
                    </div>
                    <div className="rp-input-wrapper">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        name="hemoglobin"
                        value={form.hemoglobin}
                        onChange={handleChange}
                        placeholder="e.g. 10.5"
                      />
                      <div className="rp-input-icon">
                        <HeartPulse size={18} />
                      </div>
                      <span className="rp-input-unit">g/dL</span>
                    </div>
                  </div>
                </div>

                {/* SECTION 3: LOCATION & SOCIO-NUTRITIONAL FACTORS */}
                <div className="rp-section-header">
                  <div className="rp-section-icon">
                    <MapPin size={20} />
                  </div>
                  <h3>3. Location & Dietary Context</h3>
                  <span>Environmental Factors</span>
                </div>

                <div className="rp-fields-grid">
                  {/* STATE */}
                  <div className="rp-field-group">
                    <label>State</label>
                    <div className="rp-input-wrapper">
                      <input
                        type="text"
                        name="state"
                        value={form.state}
                        onChange={handleChange}
                        placeholder="e.g. Karnataka"
                      />
                      <div className="rp-input-icon">
                        <MapPin size={18} />
                      </div>
                    </div>
                  </div>

                  {/* DISTRICT */}
                  <div className="rp-field-group">
                    <label>District</label>
                    <div className="rp-input-wrapper">
                      <input
                        type="text"
                        name="district"
                        value={form.district}
                        onChange={handleChange}
                        placeholder="e.g. Bengaluru Urban"
                      />
                      <div className="rp-input-icon">
                        <MapPin size={18} />
                      </div>
                    </div>
                  </div>

                  {/* WARD */}
                  <div className="rp-field-group">
                    <label>Ward / Block</label>
                    <div className="rp-input-wrapper">
                      <input
                        type="text"
                        name="ward"
                        value={form.ward}
                        onChange={handleChange}
                        placeholder="e.g. Ward 12"
                      />
                      <div className="rp-input-icon">
                        <MapPin size={18} />
                      </div>
                    </div>
                  </div>

                  {/* DIETARY DIVERSITY */}
                  <div className="rp-field-group">
                    <label>
                      Dietary Diversity Score
                      <span className="rp-label-hint">(0 to 10 scale)</span>
                    </label>
                    <div className="rp-input-wrapper">
                      <input
                        type="number"
                        min="0"
                        max="10"
                        name="dietaryDiversity"
                        value={form.dietaryDiversity}
                        onChange={handleChange}
                        placeholder="e.g. 5"
                      />
                      <div className="rp-input-icon">
                        <Utensils size={18} />
                      </div>
                    </div>
                  </div>

                  {/* SANITATION */}
                  <div className="rp-field-group">
                    <label>Sanitation Environment</label>
                    <div className="rp-input-wrapper">
                      <select name="sanitation" value={form.sanitation} onChange={handleChange}>
                        <option value="">Select Status</option>
                        <option value="Good">Good (Access to Clean Latrine & Water)</option>
                        <option value="Poor">Poor (Inadequate Water / Sanitation)</option>
                      </select>
                      <div className="rp-input-icon">
                        <ShieldAlert size={18} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* ERROR BANNER */}
                {errorMessage && (
                  <div className="rp-error-banner">
                    <AlertCircle size={20} />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* SUBMIT BUTTON */}
                <button type="submit" className="rp-submit-btn" disabled={loading}>
                  {loading ? (
                    <>
                      <div className="rp-spinner"></div>
                      <span>Analyzing Biometrics with Random Forest AI...</span>
                    </>
                  ) : (
                    <>
                      <span>Generate Health Risk Assessment</span>
                      <ChevronRight size={20} />
                    </>
                  )}
                </button>
              </form>
            </motion.div>

            {/* RIGHT: REAL-TIME ANALYTICS & METRICS SIDEBAR */}
            <div className="rp-metrics-column">
              {/* BMI METRIC CARD */}
              <motion.div
                className="rp-metric-card"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.15 }}
              >
                <div className="rp-card-head">
                  <div className="rp-card-title">
                    <Scale size={18} color="#0f766e" /> Real-time BMI Calculation
                  </div>
                  <span
                    className="rp-card-badge"
                    style={{ background: `${bmiData.color}15`, color: bmiData.color }}
                  >
                    {bmiData.status}
                  </span>
                </div>

                <div className="rp-bmi-box">
                  <div className="rp-bmi-val" style={{ color: bmiData.color }}>
                    {bmiData.val}
                  </div>
                  <div className="rp-bmi-info">
                    <div className="rp-bmi-status">{bmiData.status}</div>
                    <div className="rp-bmi-desc">
                      Computed live from current weight ({form.weight || "0"} kg) and height (
                      {form.height || "0"} cm).
                    </div>
                  </div>
                </div>

                {/* EXPLAINABLE AI (XAI) FEATURE IMPORTANCE CARD */}
                {prediction?.xai_explainability && (
                  <div style={{ marginTop: "16px", padding: "14px", background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "12px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", fontWeight: "700", color: "#166534", marginBottom: "10px" }}>
                      <Brain size={16} /> Explainable AI (XAI) Feature Drivers
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      {Object.entries(prediction.xai_explainability).map(([feature, pct]) => (
                        <div key={feature} style={{ fontSize: "12px" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", color: "#334155", marginBottom: "2px", fontWeight: "600" }}>
                            <span>{feature}</span>
                            <span>{pct}%</span>
                          </div>
                          <div style={{ height: "6px", width: "100%", background: "#cbd5e1", borderRadius: "4px", overflow: "hidden" }}>
                            <div style={{ height: "100%", width: `${pct}%`, background: "linear-gradient(90deg, #059669, #10b981)", borderRadius: "4px" }}></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>

              {/* MUAC CLINICAL GAUGE */}
              <motion.div
                className="rp-metric-card"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
              >
                <div className="rp-card-head">
                  <div className="rp-card-title">
                    <Stethoscope size={18} color="#0284c7" /> MUAC Clinical Gauge
                  </div>
                  <span className="rp-card-badge" style={{ background: "#e0f2fe", color: "#0369a1" }}>
                    WHO Threshold
                  </span>
                </div>

                <div className="rp-muac-gauge-container">
                  <div className="rp-muac-val-display">
                    <div className="rp-muac-num">
                      {form.muac ? `${form.muac} cm` : "Not Entered"}
                    </div>
                    {form.muac ? (
                      parseFloat(form.muac) < 11.5 ? (
                        <span className="rp-muac-pill severe">
                          <AlertCircle size={14} /> Severe (&lt;11.5)
                        </span>
                      ) : parseFloat(form.muac) < 12.5 ? (
                        <span className="rp-muac-pill concern">
                          <Info size={14} /> Concern (11.5-12.4)
                        </span>
                      ) : (
                        <span className="rp-muac-pill normal">
                          <CheckCircle2 size={14} /> Normal (&ge;12.5)
                        </span>
                      )
                    ) : (
                      <span className="rp-muac-pill neutral">Optional Field</span>
                    )}
                  </div>

                  {/* VISUAL TRACK GAUGE */}
                  <div className="rp-muac-track">
                    <div className="rp-muac-seg s1" title="Severe Concern (<11.5cm)"></div>
                    <div className="rp-muac-seg s2" title="Nutritional Concern (11.5-12.4cm)"></div>
                    <div className="rp-muac-seg s3" title="Normal (>=12.5cm)"></div>
                    {form.muac && (
                      <div
                        className="rp-muac-pointer"
                        style={{ left: `${muacPointerPercent}%` }}
                      ></div>
                    )}
                  </div>
                </div>
              </motion.div>

              {/* DATA COMPLETENESS PROGRESS CARD */}
              <motion.div
                className="rp-metric-card"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.25 }}
              >
                <div className="rp-card-head">
                  <div className="rp-card-title">
                    <CheckCircle2 size={18} color="#7c3aed" /> Data Completeness
                  </div>
                  <span className="rp-card-badge" style={{ background: "#f3e8ff", color: "#6b21a8" }}>
                    {completionPercent}% Ready
                  </span>
                </div>

                <div className="rp-progress-bar-bg">
                  <div
                    className="rp-progress-bar-fill"
                    style={{ width: `${completionPercent}%` }}
                  ></div>
                </div>
              </motion.div>

              {/* VISUAL BIOMETRIC DISTRIBUTION CHART */}
              <motion.div
                className="rp-metric-card"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.3 }}
              >
                <div className="rp-card-head">
                  <div className="rp-card-title">
                    <PieChart size={18} color="#f59e0b" /> Biometrics Visualizer
                  </div>
                </div>

                <div className="rp-chart-wrapper">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#64748b" }} />
                      <YAxis tick={{ fontSize: 10, fill: "#64748b" }} />
                      <Tooltip
                        contentStyle={{
                          background: "#ffffff",
                          borderRadius: "12px",
                          border: "1px solid #e2e8f0",
                          boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
                          fontSize: "12px",
                        }}
                      />
                      <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="rp-chart-footer-note">
                  <Info size={14} /> Values update live as biometric metrics are entered.
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default RiskPrediction;
