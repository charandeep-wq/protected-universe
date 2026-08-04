import { useState } from "react";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import "../styles/Form.css";

function RiskPrediction() {
  const [form, setForm] = useState({
    childName: "",
    age: "",
    gender: "",
    weight: "",
    height: "",
    muac: "",
    hemoglobin: "",
    dietaryDiversity: "",
    sanitation: "",
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // ==========================================
  // MUAC CLINICAL OBSERVATION
  // ==========================================

  const getMuacAssessment = (muacValue) => {
    const muac = Number(muacValue);

    if (!muacValue || Number.isNaN(muac)) {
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
          "The MUAC value indicates severe nutritional concern. Immediate clinical assessment and healthcare-worker follow-up are recommended.",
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

  // ==========================================
  // HEALTH CONCLUSION
  // ==========================================

  const getHealthConclusion = (risk, muacValue) => {
    const muac = Number(muacValue);

    if (risk === "Low Risk" && muacValue && muac < 12.5) {
      return (
        "The AI model indicates a low overall malnutrition risk. " +
        "However, the MUAC measurement shows a nutritional concern. " +
        "Healthcare verification, growth monitoring, and a follow-up assessment are recommended."
      );
    }

    if (risk === "Low Risk") {
      return (
        "Based on the available health parameters, the individual currently shows a low risk of malnutrition. " +
        "Continue regular growth monitoring and maintain a balanced, diverse diet."
      );
    }

    if (risk === "Moderate Risk") {
      return (
        "The AI model indicates a moderate risk of malnutrition. " +
        "A healthcare-worker assessment, nutrition counselling, and regular follow-up are recommended."
      );
    }

    if (risk === "High Risk") {
      return (
        "The AI model indicates a high risk of malnutrition. " +
        "Prompt clinical verification and an appropriate nutrition intervention are recommended."
      );
    }

    return (
      "The prediction has been generated using the available health parameters. " +
      "The result should be reviewed together with a healthcare professional's clinical assessment."
    );
  };

  // ==========================================
  // FOOD RECOMMENDATIONS
  // TEMPORARY FRONTEND LOGIC
  // ==========================================

  const getFoodRecommendations = (risk) => {
    if (risk === "High Risk") {
      return {
        foods: [
          "Egg",
          "Milk or curd",
          "Ragi",
          "Banana",
          "Green leafy vegetables",
          "Pulses and lentils",
        ],
        reason:
          "These nutrient-rich foods can support energy intake, growth, and nutritional recovery. A healthcare professional should guide the final diet plan.",
      };
    }

    if (risk === "Moderate Risk") {
      return {
        foods: [
          "Egg",
          "Milk",
          "Ragi",
          "Banana",
          "Green leafy vegetables",
          "Dal and pulses",
        ],
        reason:
          "These foods provide protein, energy, vitamins, minerals, and dietary diversity to support healthy growth.",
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
      ],
      reason:
        "These foods support healthy growth and help maintain a balanced and diverse diet.",
    };
  };

  // ==========================================
  // RISK STYLE
  // ==========================================

  const getRiskClass = (risk) => {
    if (risk === "High Risk") {
      return "risk-high";
    }

    if (risk === "Moderate Risk") {
      return "risk-moderate";
    }

    return "risk-low";
  };

  // ==========================================
  // PREDICTION API CALL
  // ==========================================

  const handlePrediction = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      const token = localStorage.getItem("malnutrition_token");

      const predictionData = {
        child_name: form.childName,
        age: Number(form.age),
        gender: form.gender,

        b19: Number(form.age) * 12,

        b4: form.gender === "Male" ? 1 : 2,

        weight: Number(form.weight),
        height: Number(form.height),
        muac: Number(form.muac),
        hemoglobin: Number(form.hemoglobin),

        hw70: -1.5,
        hw71: -2,
        hw72: -1,

        v106: Number(form.dietaryDiversity),

        v190: form.sanitation === "Good" ? 1 : 2,

        v012: 25,
      };

      const response = await fetch(
        "http://localhost:9099/predict-risk",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify(predictionData),
        }
      );

      const data = await response.json();

      console.log("RISK RESPONSE:", data);

      if (!response.ok) {
        throw new Error(
          data.detail
            ? JSON.stringify(data.detail)
            : "Risk prediction failed"
        );
      }

      // ======================================
      // INTERVENTION API
      // ======================================

      const interventionResponse = await fetch(
        "http://localhost:9099/predict",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            ...predictionData,
            malnutrition_risk: data.predicted_risk,
          }),
        }
      );

      const interventionData =
        await interventionResponse.json();

      if (!interventionResponse.ok) {
        throw new Error(
          interventionData.detail
            ? JSON.stringify(interventionData.detail)
            : "Intervention prediction failed"
        );
      }

      console.log(
        "INTERVENTION RESPONSE:",
        interventionData
      );

      setResult({
        ...data,
        intervention: interventionData,
      });
    } catch (error) {
      console.error(
        "Prediction Error:",
        error
      );

      alert(
        "Prediction failed: " +
        error.message
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // RESULT DATA
  // ==========================================

  const muacAssessment = result
    ? getMuacAssessment(form.muac)
    : null;

  const foodRecommendation = result
    ? getFoodRecommendations(
        result.predicted_risk
      )
    : null;

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar
          title="Risk Prediction"
          description="Predict malnutrition risk using machine learning model."
        />

        <div className="form-page-card">
          <div className="form-title">
            <p>AI HEALTH ANALYSIS</p>

            <h2>Child Risk Prediction</h2>
          </div>

          <form
            className="professional-form"
            onSubmit={handlePrediction}
          >
            <div className="form-grid">
              <div>
                <label>Child Name</label>

                <input
                  type="text"
                  name="childName"
                  value={form.childName}
                  onChange={handleChange}
                  placeholder="Enter child name"
                  required
                />
              </div>

              <div>
                <label>Age (Years)</label>

                <input
                  type="number"
                  name="age"
                  min="0"
                  max="5"
                  step="0.1"
                  value={form.age}
                  onChange={handleChange}
                  placeholder="Enter age in years"
                  required
                />
              </div>

              <div>
                <label>Gender</label>

                <select
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  required
                >
                  <option value="">
                    Select Gender
                  </option>

                  <option value="Male">
                    Male
                  </option>

                  <option value="Female">
                    Female
                  </option>
                </select>
              </div>

              <div>
                <label>Weight (Kg)</label>

                <input
                  type="number"
                  step="0.1"
                  name="weight"
                  value={form.weight}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label>Height (cm)</label>

                <input
                  type="number"
                  step="0.1"
                  name="height"
                  value={form.height}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label>MUAC (cm)</label>

                <input
                  type="number"
                  step="0.1"
                  name="muac"
                  value={form.muac}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label>Hemoglobin Level</label>

                <input
                  type="number"
                  step="0.1"
                  name="hemoglobin"
                  value={form.hemoglobin}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label>
                  Dietary Diversity Score
                </label>

                <input
                  type="number"
                  name="dietaryDiversity"
                  value={form.dietaryDiversity}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label>
                  Sanitation Status
                </label>

                <select
                  name="sanitation"
                  value={form.sanitation}
                  onChange={handleChange}
                >
                  <option value="">
                    Select
                  </option>

                  <option value="Good">
                    Good
                  </option>

                  <option value="Poor">
                    Poor
                  </option>
                </select>
              </div>
            </div>

            <button
              className="form-submit"
              disabled={loading}
            >
              {loading
                ? "Analyzing Health Data..."
                : "Generate Health Assessment"}
            </button>
          </form>

          {result && (
            <div className="health-report">
              {/* REPORT HEADER */}

              <div className="health-report-header">
                <p>NUTRIMAP AI</p>

                <h2>
                  Health Assessment Report
                </h2>

                <span>
                  AI-assisted nutrition risk screening
                </span>
              </div>

              {/* PATIENT INFORMATION */}

              <section className="report-section">
                <h3>
                  Patient Information
                </h3>

                <div className="patient-info-grid">
                  <div>
                    <span>Name</span>

                    <strong>
                      {form.childName}
                    </strong>
                  </div>

                  <div>
                    <span>Age</span>

                    <strong>
                      {form.age} Years
                    </strong>
                  </div>

                  <div>
                    <span>Gender</span>

                    <strong>
                      {form.gender}
                    </strong>
                  </div>

                  <div>
                    <span>Weight</span>

                    <strong>
                      {form.weight} kg
                    </strong>
                  </div>

                  <div>
                    <span>Height</span>

                    <strong>
                      {form.height} cm
                    </strong>
                  </div>

                  <div>
                    <span>MUAC</span>

                    <strong>
                      {form.muac
                        ? `${form.muac} cm`
                        : "Not provided"}
                    </strong>
                  </div>
                </div>
              </section>

              {/* AI RISK ASSESSMENT */}

              <section className="report-section">
                <h3>
                  AI Risk Assessment
                </h3>

                <div className="risk-summary">
                  <div>
                    <span>
                      Overall Nutrition Status
                    </span>

                    <div
                      className={`risk-badge ${getRiskClass(
                        result.predicted_risk
                      )}`}
                    >
                      {result.predicted_risk}
                    </div>
                  </div>

                  <div>
                    <span>
                      Prediction Confidence
                    </span>

                    <strong className="confidence-value">
                      {Number(
                        result.confidence_percentage
                      ).toFixed(2)}
                      %
                    </strong>
                  </div>
                </div>
              </section>

              {/* HEALTH CONCLUSION */}

              <section className="report-section">
                <h3>
                  Final Health Conclusion
                </h3>

                <div className="conclusion-box">
                  <p>
                    {getHealthConclusion(
                      result.predicted_risk,
                      form.muac
                    )}
                  </p>
                </div>
              </section>

              {/* MUAC OBSERVATION */}

              <section className="report-section">
                <h3>
                  Clinical Observation
                </h3>

                <div
                  className={`clinical-observation ${muacAssessment.className}`}
                >
                  <div className="clinical-title">
                    <span>
                      MUAC Assessment
                    </span>

                    <strong>
                      {muacAssessment.status}
                    </strong>
                  </div>

                  <p>
                    <strong>
                      MUAC:
                    </strong>

                    {form.muac
                      ? ` ${form.muac} cm`
                      : " Not provided"}
                  </p>

                  <p>
                    {muacAssessment.message}
                  </p>
                </div>
              </section>

              {/* RECOMMENDED INTERVENTION */}

              <section className="report-section">
                <h3>
                  Recommended Action
                </h3>

                <div className="recommendation-box">
                  <p>
                    <span>
                      Primary Intervention
                    </span>

                    <strong>
                      {
                        result.intervention
                          ?.recommended_intervention
                      }
                    </strong>
                  </p>

                  <div className="action-list">
                    <h4>
                      Suggested Activities
                    </h4>

                    <ul>
                      <li>
                        Monitor weight and height regularly
                      </li>

                      <li>
                        Verify the MUAC measurement
                      </li>

                      <li>
                        Maintain a balanced and diverse diet
                      </li>

                      <li>
                        Schedule a follow-up health assessment
                      </li>
                    </ul>
                  </div>
                </div>
              </section>

              {/* FOOD RECOMMENDATIONS */}

              <section className="report-section">
                <h3>
                  Food Recommendations
                </h3>

                <div className="food-recommendation-box">
                  <h4>
                    Recommended Foods
                  </h4>

                  <div className="food-list">
                    {foodRecommendation.foods.map(
                      (food) => (
                        <span
                          key={food}
                          className="food-item"
                        >
                          {food}
                        </span>
                      )
                    )}
                  </div>

                  <p>
                    <strong>
                      Why these foods?
                    </strong>

                    <br />

                    {foodRecommendation.reason}
                  </p>
                </div>
              </section>

              {/* RISK PROBABILITIES */}

              <section className="report-section">
                <h3>
                  Risk Probability Details
                </h3>

                <div className="probability-grid">
                  <div>
                    <span>
                      High Risk
                    </span>

                    <strong>
                      {
                        result.risk_probabilities
                          ?.["High Risk"]
                      }
                      %
                    </strong>
                  </div>

                  <div>
                    <span>
                      Moderate Risk
                    </span>

                    <strong>
                      {
                        result.risk_probabilities
                          ?.["Moderate Risk"]
                      }
                      %
                    </strong>
                  </div>

                  <div>
                    <span>
                      Low Risk
                    </span>

                    <strong>
                      {
                        result.risk_probabilities
                          ?.["Low Risk"]
                      }
                      %
                    </strong>
                  </div>
                </div>
              </section>

              {/* CASE INFORMATION */}

              <section className="report-section case-section">
                <h3>
                  Report Information
                </h3>

                <p>
                  <span>
                    Case ID:
                  </span>

                  <strong>
                    {
                      result.intervention
                        ?.case_id
                    }
                  </strong>
                </p>

                <p className="report-note">
                  This AI-generated assessment is intended
                  to support nutrition screening and
                  healthcare decision-making. It should be
                  reviewed together with clinical
                  examination and professional healthcare
                  advice.
                </p>
              </section>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default RiskPrediction;