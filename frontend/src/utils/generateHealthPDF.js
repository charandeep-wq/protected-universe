import jsPDF from "jspdf";

export function generateHealthPDF(reportData = {}) {
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 18;
  let y = 45;

  const {
    form = {},
    result = {},
    muacAssessment = {},
    healthConclusion = "",
    foodRecommendation = {},
    generatedDate = "",
  } = reportData;

  const checkPage = (space = 20) => {
    if (y + space > pageHeight - 20) {
      pdf.addPage();
      y = 25;
    }
  };

  const addSection = (title) => {
    checkPage(25);
    pdf.setFillColor(15, 118, 110);
    pdf.roundedRect(margin, y, pageWidth - margin * 2, 9, 2, 2, "F");
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(11);
    pdf.setFont("helvetica", "bold");
    pdf.text(title, margin + 4, y + 6);
    y += 15;
    pdf.setTextColor(40, 40, 40);
  };

  const addField = (label, value) => {
    checkPage(12);
    pdf.setFontSize(9.5);
    pdf.setFont("helvetica", "bold");
    pdf.text(label, margin, y);

    pdf.setFont("helvetica", "normal");
    const safeValue = String(value !== undefined && value !== null && value !== "" ? value : "Not Available");
    const lines = pdf.splitTextToSize(safeValue, pageWidth - margin * 2 - 45);
    pdf.text(lines, margin + 45, y);
    y += lines.length * 5 + 3;
  };

  const addParagraph = (text) => {
    const safeText = String(text || "");
    if (!safeText.trim()) return;

    const lines = pdf.splitTextToSize(safeText, pageWidth - margin * 2);
    checkPage(lines.length * 5 + 6);
    pdf.setFontSize(9);
    pdf.setFont("helvetica", "normal");
    pdf.text(lines, margin, y);
    y += lines.length * 5 + 6;
  };

  // =============================
  // HEADER BANNER
  // =============================
  pdf.setFillColor(15, 118, 110);
  pdf.rect(0, 0, pageWidth, 35, "F");
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(18);
  pdf.setFont("helvetica", "bold");
  pdf.text("NUTRIMAP AI CLINICAL REPORT", margin, 15);

  pdf.setFontSize(9);
  pdf.setFont("helvetica", "normal");
  pdf.text("Child Nutrition Screening & Intervention Recommendation Engine", margin, 22);
  pdf.text("OFFICIAL HEALTHCARE DECISION SUPPORT DOCUMENT", margin, 29);

  // =============================
  // PERSON DETAILS
  // =============================
  addSection("PATIENT & BENEFICIARY INFORMATION");

  addField("Name:", form.childName || form.person_name || "Beneficiary");
  addField("Age:", form.age ? `${form.age} Years` : form.age_months ? `${form.age_months} Months` : "N/A");
  addField("Gender:", form.gender || "Not Specified");
  addField("Category:", form.personType || form.person_type || "Child");
  addField("State:", form.state || "Karnataka");
  addField("District:", form.district || "Not Provided");
  addField("Ward / Sub-center:", form.ward || "Not Provided");
  addField("Weight:", form.weight || form.weight_kg ? `${form.weight || form.weight_kg} kg` : "N/A");
  addField("Height:", form.height || form.height_cm ? `${form.height || form.height_cm} cm` : "N/A");
  addField("MUAC:", form.muac || form.muac_cm ? `${form.muac || form.muac_cm} cm` : "Not Provided");

  // =============================
  // AI RESULT
  // =============================
  addSection("AI DIAGNOSTIC RISK EVALUATION");

  const predictedRisk =
    result.final_risk ||
    result.predicted_risk ||
    result.ai_predicted_risk ||
    result.risk_category ||
    result.malnutrition_risk ||
    "Low Risk";

  addField("Malnutrition Risk Status:", predictedRisk);

  const confidenceVal =
    result.confidence_percentage ??
    result.confidence ??
    result.intervention_confidence ??
    0;

  addField("Model Confidence:", `${Number(confidenceVal).toFixed(2)}%`);

  const probs =
    result.risk_probabilities ||
    result.probabilities ||
    result.prediction_probabilities ||
    {};

  const highProb = probs["High Risk"] ?? probs.high_risk ?? result.high_risk_probability ?? 0;
  const modProb = probs["Moderate Risk"] ?? probs.moderate_risk ?? result.moderate_risk_probability ?? 0;
  const lowProb = probs["Low Risk"] ?? probs.low_risk ?? result.low_risk_probability ?? 0;

  addField("High Risk Probability:", `${Number(highProb).toFixed(2)}%`);
  addField("Moderate Risk Probability:", `${Number(modProb).toFixed(2)}%`);
  addField("Low Risk Probability:", `${Number(lowProb).toFixed(2)}%`);

  // =============================
  // CONCLUSION
  // =============================
  addSection("FINAL HEALTH CONCLUSION");

  const conclusionText =
    healthConclusion ||
    `The evaluation indicates a ${predictedRisk} classification based on anthropometric variables and machine learning prediction models.`;

  addParagraph(conclusionText);

  // =============================
  // MUAC OBSERVATION
  // =============================
  addSection("CLINICAL MUAC OBSERVATION");

  addField("MUAC Assessment Status:", muacAssessment.status || "Evaluated");
  addField("MUAC Reading:", form.muac || form.muac_cm ? `${form.muac || form.muac_cm} cm` : "Not Provided");

  if (muacAssessment.message) {
    addParagraph(muacAssessment.message);
  }

  // =============================
  // INTERVENTION
  // =============================
  addSection("RECOMMENDED NUTRITIONAL & CLINICAL ACTION");

  const primaryIntervention =
    typeof result.intervention === "string"
      ? result.intervention
      : result.intervention?.recommended_intervention ||
        result.intervention?.intervention ||
        result.recommended_intervention ||
        "Routine Growth Monitoring & Dietary Support";

  addField("Primary Strategy:", primaryIntervention);

  addParagraph(`
Suggested Action Items:
• Conduct regular anthropometric growth monitoring
• Maintain age-appropriate dietary diversity and balanced nutrition
• Ensure routine micronutrient supplementation where indicated
• Follow up with registered Anganwadi / Primary Health Center worker
  `);

  // =============================
  // FOOD RECOMMENDATIONS
  // =============================
  addSection("RECOMMENDED FOODS & NUTRITION PLAN");

  const foodsText = Array.isArray(foodRecommendation.foods)
    ? foodRecommendation.foods.join(", ")
    : typeof foodRecommendation.foods === "string"
    ? foodRecommendation.foods
    : Array.isArray(result.intervention?.nutrition_recommendation)
    ? result.intervention.nutrition_recommendation.join(", ")
    : "Egg, Milk, Ragi, Banana, Dal, Green leafy vegetables, Groundnut powder";

  addField("Recommended Foods:", foodsText);

  const foodsReasonText =
    foodRecommendation.reason ||
    result.intervention?.risk_explanation ||
    "These energy-dense and protein-rich foods support healthy pediatric growth and prevent nutritional deficits.";

  addParagraph(foodsReasonText);

  // =============================
  // REPORT INFO
  // =============================
  addSection("DOCUMENT REGISTRATION METADATA");

  const caseIdText =
    result.case_id ||
    result.id ||
    result.intervention?.case_id ||
    `NTR-${Date.now().toString().slice(-8)}`;

  addField("Case Reference ID:", caseIdText);
  addField("Generated Date:", generatedDate || new Date().toLocaleString("en-IN"));

  // =============================
  // DISCLAIMER
  // =============================
  addSection("HEALTHCARE DISCLAIMER");
  addParagraph(
    "This AI-generated report supports nutritional screening and clinical decision support. Clinical verification by a registered medical professional or healthcare worker is recommended."
  );

  // FOOTER PAGE NUMBERS
  const totalPages = pdf.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    pdf.setPage(i);
    pdf.setFontSize(8);
    pdf.setTextColor(100, 116, 139);
    pdf.text(`NutriMap Clinical AI Report | Case: ${caseIdText} | Page ${i}/${totalPages}`, margin, pageHeight - 10);
  }

  const filename = (form.childName || form.person_name || "Beneficiary")
    .replace(/\s+/g, "_")
    .substring(0, 30);

  pdf.save(`NutriMap_Health_Report_${filename}.pdf`);
}