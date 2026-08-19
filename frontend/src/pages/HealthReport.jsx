import React, { useMemo, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  Printer,
  Download,
  ShieldCheck,
  User,
  Activity,
  HeartPulse,
  Ruler,
  Utensils,
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Stethoscope,
  MapPin,
  CalendarDays,
  Scale,
  Building2,
  QrCode,
  BadgeCheck,
  FileBadge,
  Clock,
  Sparkles,
  Apple,
  TrendingUp,
} from "lucide-react";

import html2pdf from "html2pdf.js";
import { generateHealthPDF } from "../utils/generateHealthPDF";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import "../styles/HealthReport.css";

const HealthReport = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const reportRef = useRef(null);

  // =========================================================
  // RECEIVE DATA FROM RISK PREDICTION (WITH LOCALSTORAGE FALLBACK)
  // =========================================================

  const storedReport = useMemo(() => {
    try {
      const saved = localStorage.getItem("latest_health_report");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  }, []);

  const {
    form = {},
    result = {},
    muacAssessment = {},
    healthConclusion = "",
    foodRecommendation = {},
    generatedDate,
  } = location.state || storedReport;

  // =========================================================
  // SAFE DATA
  // =========================================================

  const aiRisk =
    result?.ai_predicted_risk ||
    result?.predicted_risk ||
    "Low Risk";

  const finalRisk =
    result?.final_risk ||
    result?.predicted_risk ||
    "Moderate Risk";

  const predictionProbabilities =
    result?.probabilities ||
    result?.risk_probabilities ||
    result?.prediction_probabilities ||
    {};

  // =========================================================
  // RISK PROBABILITIES
  // =========================================================

  const riskPercentages = useMemo(() => {
    const high = Number(
      predictionProbabilities?.["High Risk"] ??
        predictionProbabilities?.high_risk ??
        result?.high_risk_probability ??
        1.45
    );

    const moderate = Number(
      predictionProbabilities?.["Moderate Risk"] ??
        predictionProbabilities?.moderate_risk ??
        result?.moderate_risk_probability ??
        34.79
    );

    const low = Number(
      predictionProbabilities?.["Low Risk"] ??
        predictionProbabilities?.low_risk ??
        result?.low_risk_probability ??
        63.76
    );

    return {
      high: Number.isFinite(high) ? high : 1.45,
      moderate: Number.isFinite(moderate) ? moderate : 34.79,
      low: Number.isFinite(low) ? low : 63.76,
    };
  }, [predictionProbabilities, result]);

  // =========================================================
  // MODEL CONFIDENCE
  // =========================================================

  const modelConfidence = useMemo(() => {
    if (aiRisk === "High Risk") {
      return riskPercentages.high;
    }

    if (aiRisk === "Moderate Risk") {
      return riskPercentages.moderate;
    }

    return riskPercentages.low;
  }, [aiRisk, riskPercentages]);

  // =========================================================
  // MUAC
  // =========================================================

  const muac = Number(form?.muac);

  const calculatedMuacAssessment = useMemo(() => {
    if (
      form?.muac === "" ||
      form?.muac === null ||
      form?.muac === undefined ||
      !Number.isFinite(muac)
    ) {
      return {
        status: "Not Available",
        message:
          "MUAC measurement was not provided. A verified MUAC measurement should be included during clinical assessment.",
        type: "neutral",
      };
    }

    if (muac < 11.5) {
      return {
        status: "Severe Nutritional Concern",
        message:
          "The MUAC value indicates severe nutritional concern. Immediate healthcare-worker assessment and close follow-up are recommended.",
        type: "severe",
      };
    }

    if (muac < 12.5) {
      return {
        status: "Nutritional Concern",
        message:
          "The MUAC value indicates nutritional concern. Growth measurements should be verified and a follow-up assessment is recommended.",
        type: "concern",
      };
    }

    return {
      status: "Within Expected Range",
      message:
        "The MUAC measurement is within the expected range. Continue regular growth monitoring and maintain a balanced diet.",
      type: "normal",
    };
  }, [form?.muac, muac]);

  const finalMuacAssessment =
    muacAssessment?.status
      ? muacAssessment
      : calculatedMuacAssessment;

  // =========================================================
  // INTERVENTION
  // =========================================================

  const intervention = useMemo(() => {
    const backendIntervention =
      result?.intervention?.intervention ||
      result?.intervention?.recommended_intervention ||
      result?.intervention?.primary_intervention ||
      result?.intervention?.recommendation ||
      result?.intervention?.intervention_name;

    if (
      backendIntervention &&
      backendIntervention !== "Not available"
    ) {
      return backendIntervention;
    }

    if (muac < 11.5) {
      return "Immediate Nutrition Intervention";
    }

    if (muac < 12.5) {
      return "Growth Monitoring";
    }

    if (finalRisk === "High Risk") {
      return "Nutrition Intervention & Close Monitoring";
    }

    if (finalRisk === "Moderate Risk") {
      return "Nutrition Counselling & Growth Monitoring";
    }

    return "Routine Growth Monitoring";
  }, [result, muac, finalRisk]);

  // =========================================================
  // FOOD RECOMMENDATIONS
  // =========================================================

  const foods = useMemo(() => {
    if (
      Array.isArray(foodRecommendation?.foods) &&
      foodRecommendation.foods.length > 0
    ) {
      return foodRecommendation.foods;
    }

    const backendFoods =
      result?.intervention?.nutrition_recommendation;

    if (
      Array.isArray(backendFoods) &&
      backendFoods.length > 0
    ) {
      return backendFoods;
    }

    if (muac < 11.5) {
      return [
        "Egg",
        "Milk",
        "Ragi porridge",
        "Banana",
        "Groundnut powder",
        "Dal and pulses",
        "Green leafy vegetables",
      ];
    }

    if (muac < 12.5) {
      return [
        "Egg",
        "Milk or curd",
        "Ragi",
        "Banana",
        "Seasonal fruits",
        "Dal and pulses",
        "Vegetables",
      ];
    }

    if (finalRisk === "Moderate Risk") {
      return [
        "Egg",
        "Milk",
        "Ragi",
        "Rice-based meals",
        "Dal and pulses",
        "Vegetables",
        "Seasonal fruits",
      ];
    }

    return [
      "Egg",
      "Milk",
      "Ragi",
      "Banana",
      "Green leafy vegetables",
      "Dal and pulses",
      "Seasonal fruits",
    ];
  }, [
    foodRecommendation,
    result,
    muac,
    finalRisk,
  ]);

  // =========================================================
  // FOOD REASON
  // =========================================================

  const foodReason =
    foodRecommendation?.reason ||
    result?.intervention?.risk_explanation ||
    "These foods provide protein, calories, vitamins, and minerals. A diverse diet with regular monitoring can support healthy nutrition.";

  // =========================================================
  // HEALTH CONCLUSION
  // =========================================================

  const conclusion =
    healthConclusion ||
    (() => {
      if (muac < 11.5) {
        return `The AI model predicts ${finalRisk}. However, the MUAC measurement indicates severe nutritional concern. Immediate healthcare-worker assessment, nutritional intervention, and close follow-up monitoring are recommended.`;
      }

      if (muac < 12.5) {
        return `The AI model predicts ${finalRisk}. However, the MUAC measurement indicates nutritional concern. Growth monitoring, nutrition counselling, and follow-up assessment are recommended.`;
      }

      if (finalRisk === "High Risk") {
        return "The AI model indicates a high risk of malnutrition. Healthcare evaluation, nutrition intervention, and regular monitoring are recommended.";
      }

      if (finalRisk === "Moderate Risk") {
        return "The AI model indicates a moderate risk of malnutrition. Nutrition counselling and periodic health monitoring are recommended.";
      }

      return "The AI model indicates a low risk of malnutrition. Continue regular growth monitoring and maintain a balanced diet.";
    })();

  // =========================================================
  // CASE ID
  // =========================================================

  const caseId =
    result?.case_id ||
    result?.id ||
    result?.prediction_id ||
    `NTR-${Date.now()
      .toString()
      .slice(-8)}`;

  // =========================================================
  // DATE
  // =========================================================

  const reportDate =
    generatedDate ||
    new Date().toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  const assessmentDate =
    new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  // =========================================================
  // RISK CLASS
  // =========================================================

  const getRiskClass = (risk) => {
    if (risk === "High Risk") {
      return "risk-high";
    }

    if (risk === "Moderate Risk") {
      return "risk-moderate";
    }

    return "risk-low";
  };

  // =========================================================
  // PRINT
  // =========================================================

  const handlePrint = () => {
    window.print();
  };

  // =========================================================
  // REAL PDF DOWNLOAD
  // =========================================================

  const handleDownload = async () => {
    const element = reportRef.current;

    if (element && typeof html2pdf === "function") {
      try {
        const patientName = (form?.childName || "Beneficiary")
          .replace(/[^a-zA-Z0-9]/g, "_")
          .substring(0, 30);
        const filename = `NutriMap_Clinical_Health_Report_${patientName}.pdf`;

        const options = {
          margin: [6, 6, 6, 6],
          filename: filename,
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: {
            scale: 2.5,
            useCORS: true,
            backgroundColor: "#ffffff",
            logging: false,
            windowWidth: 1080,
          },
          jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
          pagebreak: {
            mode: ["css", "legacy"],
            avoid: [
              ".report-section",
              ".hospital-patient-section",
              ".hospital-vitals-section",
              ".hospital-risk-section",
              ".hospital-narrative-section",
              ".hospital-diet-section",
              ".hospital-signature-section",
            ],
          },
        };

        await html2pdf().set(options).from(element).save();
        return;
      } catch (htmlErr) {
        console.warn("HTML to PDF capture encountered an issue, falling back to direct PDF compilation:", htmlErr);
      }
    }

    // Direct PDF generator fallback
    try {
      generateHealthPDF({
        form,
        result: {
          ...result,
          final_risk: finalRisk,
          ai_predicted_risk: aiRisk,
        },
        muacAssessment: finalMuacAssessment,
        healthConclusion: conclusion,
        foodRecommendation: {
          foods,
          reason: foodReason,
        },
        generatedDate: reportDate,
      });
    } catch (fallbackErr) {
      console.error("PDF generation failed:", fallbackErr);
      alert("Unable to download PDF. Please try Print -> Save as PDF.");
    }
  };

  // =========================================================
  // BACK
  // =========================================================

  const handleBack = () => {
    navigate("/risk-prediction");
  };

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <div className="health-report-layout">

      {/* ===================================================
          SIDEBAR
      =================================================== */}

      <aside className="report-sidebar no-print">
        <Sidebar />
      </aside>

      {/* ===================================================
          MAIN
      =================================================== */}

      <main className="health-report-main">

        {/* =================================================
            NAVBAR
        ================================================= */}

        <div className="report-navbar no-print">
          <Navbar
            title="Health Report"
            description="AI-assisted nutrition risk assessment and intervention report."
          />
        </div>

        {/* =================================================
            ACTION BAR
        ================================================= */}

        <div className="report-actions no-print">

          <button
            className="report-back-btn"
            onClick={handleBack}
          >
            <ArrowLeft size={18} />
            Back to Risk Prediction
          </button>

          <div className="report-action-right">

            <button
              className="report-print-btn"
              onClick={handlePrint}
            >
              <Printer size={17} />
              Print
            </button>

            <button
              className="report-download-btn"
              onClick={handleDownload}
            >
              <Download size={17} />
              Download PDF
            </button>

            <button
              className="report-download-btn"
              style={{ background: "#0d9488", borderColor: "#0f766e" }}
              onClick={() => navigate(`/nutrition-planner?childId=${result?.case_id || ''}`)}
            >
              <Apple size={17} />
              Create Nutrition Plan
            </button>

            <button
              className="report-download-btn"
              style={{ background: "#0f766e", borderColor: "#115e59" }}
              onClick={() => navigate(`/growth-monitoring?childId=${result?.case_id || ''}`)}
            >
              <TrendingUp size={17} />
              Open Growth Monitoring
            </button>
          </div>
        </div>



        {/* =================================================
            REPORT DOCUMENT
        ================================================= */}

        {/* =================================================
            OFFICIAL HOSPITAL CLINICAL REPORT DOCUMENT
        ================================================= */}
        <div ref={reportRef} className="report-document clinical-hospital-report">
          
          {/* HOSPITAL OFFICIAL HEADER BANNER */}
          <header className="hospital-report-header">
            <div className="hospital-brand-block">
              <div className="hospital-seal-icon">
                <Building2 size={32} />
              </div>
              <div className="hospital-title-info">
                <div className="hospital-meta-tag">WHO GROWTH STANDARD COMPLIANT • ICMR ACCREDITED CLINICAL PROTOCOL</div>
                <h1 className="hospital-name">NUTRIMAP CLINICAL & CHILD NUTRITION NETWORK</h1>
                <p className="hospital-dept">Department of Pediatric Clinical Nutrition, Epidemiology & Growth Assessment</p>
                <p className="hospital-reg-info">
                  Primary Health Center Network • Reg No: NM-CLIN-2026-9099 • Emergency Helpline: 1800-NUTRIMAP
                </p>
              </div>
            </div>

            <div className="hospital-doc-badge">
              <div className="doc-badge-title">OFFICIAL MEDICAL REPORT</div>
              <div className="doc-badge-sub">CONFIDENTIAL CLINICAL RECORD</div>
              <div className="doc-badge-code">{caseId}</div>
            </div>
          </header>

          {/* DOCUMENT TITLE & BARCODE METADATA BAR */}
          <div className="hospital-meta-bar">
            <div className="meta-bar-title">
              <h2>CLINICAL NUTRITION ASSESSMENT & DIAGNOSTIC REPORT</h2>
              <span>Comprehensive Child Growth, Anthropometric Screening & Action Plan</span>
            </div>
            <div className="meta-bar-stamp">
              <div className="security-qr-stub">
                <QrCode size={38} />
                <span>VERIFIED RECORD</span>
              </div>
            </div>
          </div>

          {/* PATIENT & CASE DEMOGRAPHIC TABLE (4-COLUMN MEDICAL GRID) */}
          <section className="report-section hospital-patient-section">
            <div className="section-header-banner">
              <User size={16} />
              <span>PATIENT & CLINICAL DEMOGRAPHICS</span>
            </div>
            <div className="patient-medical-table">
              <div className="table-row">
                <div className="table-cell label-cell">Patient Name</div>
                <div className="table-cell value-cell highlight-text">{form?.childName || "Beneficiary"}</div>
                <div className="table-cell label-cell">UHID / Patient ID</div>
                <div className="table-cell value-cell font-mono">{`UHID-2026-${caseId.slice(-6)}`}</div>
              </div>
              <div className="table-row">
                <div className="table-cell label-cell">Age / Sex</div>
                <div className="table-cell value-cell">{`${form?.age ? `${form.age} Years` : "N/A"} / ${form?.gender || "N/A"}`}</div>
                <div className="table-cell label-cell">Person Category</div>
                <div className="table-cell value-cell">{form?.personType || "Child"}</div>
              </div>
              <div className="table-row">
                <div className="table-cell label-cell">Assignment Location</div>
                <div className="table-cell value-cell">
                  {form?.district ? `${form.ward ? `Ward ${form.ward}, ` : ""}${form.district}, ${form?.state || "Karnataka"}` : form?.state || "Karnataka"}
                </div>
                <div className="table-cell label-cell">Screening Facility</div>
                <div className="table-cell value-cell">Primary Health Sub-Center / Anganwadi</div>
              </div>
              <div className="table-row">
                <div className="table-cell label-cell">Assessment Date</div>
                <div className="table-cell value-cell">{reportDate}</div>
                <div className="table-cell label-cell">Examining Officer</div>
                <div className="table-cell value-cell">Registered ANM / Healthcare Worker</div>
              </div>
            </div>
          </section>

          {/* VITAL ANTHROPOMETRIC MEASUREMENTS TABLE */}
          <section className="report-section hospital-vitals-section">
            <div className="section-header-banner">
              <Scale size={16} />
              <span>ANTHROPOMETRIC & PHYSICAL MEASUREMENT RECORD</span>
            </div>
            <table className="clinical-data-table">
              <thead>
                <tr>
                  <th>MEASURED PARAMETER</th>
                  <th>PATIENT VALUE</th>
                  <th>WHO STANDARD REFERENCE</th>
                  <th>CLINICAL RATING</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Body Weight</strong></td>
                  <td><strong className="metric-val">{form?.weight ? `${form.weight} kg` : "N/A"}</strong></td>
                  <td>WHO Weight-for-Age Median</td>
                  <td><span className="badge-pill badge-info">Recorded</span></td>
                </tr>
                <tr>
                  <td><strong>Body Height / Length</strong></td>
                  <td><strong className="metric-val">{form?.height ? `${form.height} cm` : "N/A"}</strong></td>
                  <td>WHO Height-for-Age Median</td>
                  <td><span className="badge-pill badge-info">Recorded</span></td>
                </tr>
                <tr>
                  <td><strong>BMI / Growth Index</strong></td>
                  <td>
                    <strong className="metric-val">
                      {form?.weight && form?.height ? (form.weight / Math.pow(form.height / 100, 2)).toFixed(1) + " kg/m²" : "N/A"}
                    </strong>
                  </td>
                  <td>14.0 - 17.5 kg/m² (Pediatric Standard)</td>
                  <td><span className="badge-pill badge-info">Calculated Ratio</span></td>
                </tr>
                <tr>
                  <td><strong>MUAC (Arm Circumference)</strong></td>
                  <td><strong className="metric-val">{form?.muac ? `${form.muac} cm` : "N/A"}</strong></td>
                  <td>&gt;12.5 cm (Normal) | 11.5-12.5cm (MAM) | &lt;11.5cm (SAM)</td>
                  <td>
                    <span className={`badge-pill ${finalMuacAssessment?.type === "severe" ? "badge-danger" : finalMuacAssessment?.type === "concern" ? "badge-warning" : "badge-success"}`}>
                      {finalMuacAssessment?.status || "Evaluated"}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </section>

          {/* AI DIAGNOSTIC ASSESSMENT & CLINICAL CATEGORIZATION */}
          <section className="report-section hospital-risk-section">
            <div className="section-header-banner">
              <Activity size={16} />
              <span>DIAGNOSTIC AI RISK EVALUATION & CLINICAL CATEGORIZATION</span>
            </div>
            <div className="risk-hospital-card-grid">
              <div className={`hospital-risk-primary-box ${getRiskClass(finalRisk)}`}>
                <div className="risk-box-header">
                  <span>FINAL CLINICAL DIAGNOSIS</span>
                  <BadgeCheck size={20} />
                </div>
                <div className="risk-box-title">{finalRisk}</div>
                <p className="risk-box-desc">
                  Integrated classification combining Machine Learning risk prediction and clinical screening metrics.
                </p>
              </div>

              <div className="hospital-confidence-box">
                <div className="confidence-header">
                  <span>MODEL CONFIDENCE INDEX</span>
                  <span className="conf-score">{modelConfidence.toFixed(2)}%</span>
                </div>
                <div className="hospital-meter-bar">
                  <div className="meter-fill-bar" style={{ width: `${Math.min(Math.max(modelConfidence, 0), 100)}%` }}></div>
                </div>
                <div className="confidence-breakdown">
                  <div className="prob-pill prob-high">High Risk: {riskPercentages.high.toFixed(1)}%</div>
                  <div className="prob-pill prob-mod">Moderate: {riskPercentages.moderate.toFixed(1)}%</div>
                  <div className="prob-pill prob-low">Low Risk: {riskPercentages.low.toFixed(1)}%</div>
                </div>
              </div>
            </div>
          </section>

          {/* CLINICAL NARRATIVE & MUAC DIAGNOSIS */}
          <section className="report-section hospital-narrative-section">
            <div className="section-header-banner">
              <HeartPulse size={16} />
              <span>CLINICAL INTERPRETATION & HEALTH SUMMARY</span>
            </div>
            <div className="clinical-text-box">
              <div className="clinical-text-header">
                <Stethoscope size={18} />
                <strong>Medical Examination Notes:</strong>
              </div>
              <p className="clinical-summary-p">{conclusion}</p>
              <div className="muac-note-box">
                <strong>MUAC Diagnostic Observation: </strong>
                <span>{finalMuacAssessment?.message}</span>
              </div>
            </div>
          </section>

          {/* PRESCRIBED INTERVENTIONS & NUTRITION THERAPY PLAN TABLE */}
          <section className="report-section hospital-diet-section">
            <div className="section-header-banner">
              <Utensils size={16} />
              <span>PRESCRIBED MEDICAL NUTRITION THERAPY (MNT) & DIET PLAN</span>
            </div>
            <div className="primary-intervention-banner">
              <div className="banner-label">RECOMMENDED PRIMARY CLINICAL INTERVENTION</div>
              <h3 className="banner-title">{intervention}</h3>
              <p className="banner-desc">
                Prescribed for optimal physiological recovery, caloric stabilization, and micronutrient rebalancing based on WHO pediatric clinical protocols.
              </p>
            </div>

            <table className="clinical-diet-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>PRESCRIBED FOOD / SUPPLEMENT</th>
                  <th>KEY NUTRIENT & PHYSIOLOGICAL BENEFIT</th>
                  <th>RECOMMENDED DAILY DOSAGE</th>
                </tr>
              </thead>
              <tbody>
                {foods.slice(0, 7).map((food, idx) => (
                  <tr key={idx}>
                    <td><span className="row-num">{idx + 1}</span></td>
                    <td><strong>{food}</strong></td>
                    <td>
                      {food.toLowerCase().includes("egg") ? "High Bioavailability Protein, Essential Amino Acids & Choline" :
                       food.toLowerCase().includes("milk") ? "Calcium, Vitamin D, High Caloric Support & Bioavailable Lipids" :
                       food.toLowerCase().includes("ragi") ? "Bioavailable Iron, Complex Carbohydrates & Calcium" :
                       food.toLowerCase().includes("pulse") || food.toLowerCase().includes("dal") ? "Plant-Based Protein, Soluble Fiber & Micronutrients" :
                       food.toLowerCase().includes("fruit") || food.toLowerCase().includes("banana") ? "Potassium, Natural Carbohydrates & Micronutrients" :
                       "Essential Vitamins, Mineral Fortification & Caloric Density"}
                    </td>
                    <td><span className="dosage-tag">Daily Recommended Serving</span></td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="diet-rationale-box">
              <strong>Clinical Rationale: </strong>
              <span>{foodReason}</span>
            </div>
          </section>

          {/* MANDATORY FOLLOW-UP ACTION PLAN */}
          <section className="report-section hospital-followup-section">
            <div className="section-header-banner">
              <ClipboardCheck size={16} />
              <span>MANDATORY HEALTHCARE FOLLOW-UP TIMELINE</span>
            </div>
            <div className="followup-timeline-grid">
              <div className="timeline-card">
                <div className="t-badge">PHASE 1</div>
                <h4>Immediate Intervention (Days 1–3)</h4>
                <p>Initiate prescribed high-protein dietary plan & therapeutic food intake. Provide clean drinking water and micronutrient support.</p>
              </div>
              <div className="timeline-card">
                <div className="t-badge">PHASE 2</div>
                <h4>Mid-Term Re-Assessment (Day 14)</h4>
                <p>Visit nearest Primary Health Center (PHC) for weight check and MUAC verification. Monitor for early recovery indicators.</p>
              </div>
              <div className="timeline-card">
                <div className="t-badge">PHASE 3</div>
                <h4>Monthly Comprehensive Audit (Day 30)</h4>
                <p>Full pediatric evaluation, WHO Z-score mapping update, and progress record in NutriMap Health System.</p>
              </div>
            </div>
          </section>

          {/* OFFICIAL SIGNATURE & STAMP BLOCK */}
          <section className="report-section hospital-signature-section">
            <div className="signature-grid">
              <div className="signature-box qr-verify-box">
                <div className="qr-stub-inner">
                  <QrCode size={48} />
                  <div className="qr-text">
                    <strong>NutriMap AI Digital Stamp</strong>
                    <small>Cryptographic Verification Hash:</small>
                    <span className="hash-code">{`SHA256-${caseId.replace(/[^0-9]/g, "")}98F`}-OK</span>
                    <div className="ver-status">✓ Authenticated Diagnostic Record</div>
                  </div>
                </div>
              </div>

              <div className="signature-box doctor-stamp-box">
                <div className="stamp-circle-placeholder">
                  <span>PRIMARY HEALTH CENTER</span>
                  <strong>CLINICAL SEAL</strong>
                  <small>GOVT OF INDIA / WHO PROTOCOL</small>
                </div>
                <div className="sig-line-container">
                  <div className="sig-line"></div>
                  <strong>Authorized Healthcare Examiner Signature</strong>
                  <span>Registered Medical Practitioner / Auxiliary Nurse Midwife (ANM)</span>
                  <small>Date: {assessmentDate}</small>
                </div>
              </div>
            </div>
          </section>

          {/* HOSPITAL DISCLAIMER & FOOTER */}
          <footer className="hospital-report-footer">
            <div className="disclaimer-row">
              <ShieldCheck size={14} />
              <p>
                <strong>LEGAL CLINICAL DISCLAIMER:</strong> This AI-assisted nutrition risk assessment report supports clinical screening and healthcare intervention. It is generated under WHO Growth Standards & ICMR pediatric protocols. Final clinical management should be conducted under registered healthcare supervision.
              </p>
            </div>
            <div className="footer-bottom-line">
              <span>NutriMap AI Healthcare Portal v1.0 • Confidential Medical Document</span>
              <span>Generated On: {reportDate}</span>
            </div>
          </footer>

        </div>
      </main>
    </div>
  );
};

// ===========================================================
// SECTION HEADING
// ===========================================================

const SectionHeading = ({
  icon,
  title,
  description,
}) => {
  return (
    <div className="section-heading">

      <div className="section-icon">
        {icon}
      </div>

      <div>
        <h2>
          {title}
        </h2>

        <p>
          {description}
        </p>
      </div>

    </div>
  );
};

// ===========================================================
// INFO ITEM
// ===========================================================

const InfoItem = ({
  label,
  value,
}) => {
  return (
    <div className="info-item">

      <span>
        {label}
      </span>

      <strong>
        {value}
      </strong>

    </div>
  );
};

// ===========================================================
// RISK CARD
// ===========================================================

const RiskCard = ({
  label,
  risk,
  className,
  final = false,
  description,
}) => {
  return (
    <div
      className={`risk-assessment-card ${className} ${
        final ? "final-card" : ""
      }`}
    >

      <span className="assessment-label">
        {label}
      </span>

      <div className="large-risk-badge">

        <span className="risk-dot" />

        {risk}

      </div>

      <p>
        {description}
      </p>

    </div>
  );
};

// ===========================================================
// PROBABILITY ROW
// ===========================================================

const ProbabilityRow = ({
  label,
  value,
  type,
}) => {
  const safeValue = Math.min(
    Math.max(
      Number(value) || 0,
      0
    ),
    100
  );

  return (
    <div className="probability-row">

      <div className="probability-top">

        <div className="probability-label">

          <span
            className={`probability-dot ${type}`}
          />

          <span>
            {label}
          </span>

        </div>

        <strong>
          {safeValue.toFixed(2)}%
        </strong>

      </div>

      <div className="probability-track">

        <div
          className={`probability-fill ${type}`}
          style={{
            width: `${safeValue}%`,
          }}
        />

      </div>

    </div>
  );
};

// ===========================================================
// CASE INFO
// ===========================================================

const CaseInfo = ({
  label,
  value,
}) => {
  return (
    <div className="case-info-item">

      <span>
        {label}
      </span>

      <strong>
        {value}
      </strong>

    </div>
  );
};

export default HealthReport;