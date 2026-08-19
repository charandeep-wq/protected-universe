"""
============================================================
NutriMap Child Growth Report PDF Generator
============================================================
Generates printable, production-grade PDF reports for child
growth monitoring sessions, Z-scores, longitudinal trends, and
XGBoost intervention recommendations using FPDF.
"""

from fpdf import FPDF
from datetime import datetime
from typing import Dict, Any, List

class GrowthReportPDF(FPDF):
    def header(self):
        self.set_font("Helvetica", "B", 16)
        self.set_text_color(15, 118, 110) # Teal #0f766e
        self.cell(0, 10, "NUTRIMAP CHILD GROWTH MONITORING REPORT", ln=True, align="C")
        self.set_font("Helvetica", "I", 9)
        self.set_text_color(100, 116, 139)
        self.cell(0, 5, "Healthcare Decision Support Platform | Malnutrition Risk & Growth Tracking", ln=True, align="C")
        self.line(10, 27, 200, 27)
        self.ln(6)

    def footer(self):
        self.set_y(-18)
        self.line(10, self.get_y(), 200, self.get_y())
        self.set_font("Helvetica", "I", 8)
        self.set_text_color(148, 163, 184)
        self.cell(0, 5, "Notice: This report is intended to support healthcare decision-making and does not replace professional medical diagnosis.", ln=True, align="C")
        self.cell(0, 5, f"Page {self.page_no()}/{{nb}} | Generated on {datetime.utcnow().strftime('%d %b %Y, %H:%M UTC')}", align="C")

def generate_growth_report_pdf(child_data: Dict[str, Any], measurements: List[Dict[str, Any]], summary_trend: Dict[str, Any]) -> bytes:
    """Generate PDF bytes for child growth report."""
    pdf = GrowthReportPDF()
    pdf.alias_nb_pages()
    pdf.add_page()
    pdf.set_auto_page_break(auto=True, margin=20)

    # 1. CHILD PROFILE SECTION
    pdf.set_font("Helvetica", "B", 12)
    pdf.set_text_color(15, 23, 42)
    pdf.cell(0, 8, "1. Child Information Profile", ln=True)
    pdf.set_font("Helvetica", "", 10)

    pdf.cell(95, 6, f"Child Name: {child_data.get('person_name', 'N/A')}")
    pdf.cell(95, 6, f"Case ID: {child_data.get('case_id', 'N/A')}", ln=True)
    pdf.cell(95, 6, f"Gender: {child_data.get('gender', 'N/A')}")
    pdf.cell(95, 6, f"Age (Months): {child_data.get('age_months', 'N/A')}", ln=True)
    pdf.cell(95, 6, f"Malnutrition Risk: {child_data.get('risk_category', 'N/A')}")
    pdf.cell(95, 6, f"AI Recommended Intervention: {child_data.get('intervention', 'N/A')}", ln=True)
    pdf.cell(95, 6, f"District / Location: {child_data.get('district', 'N/A')}")
    pdf.cell(95, 6, f"Model Confidence: {child_data.get('confidence', 'N/A')}%", ln=True)

    pdf.ln(6)

    # 2. LATEST GROWTH MEASUREMENT & Z-SCORES
    pdf.set_font("Helvetica", "B", 12)
    pdf.cell(0, 8, "2. Latest Assessment & WHO Growth Z-Scores", ln=True)
    pdf.set_font("Helvetica", "", 10)

    latest = measurements[-1] if measurements else {}
    pdf.cell(63, 6, f"Weight: {latest.get('weight_kg', 'Not Available')} kg")
    pdf.cell(63, 6, f"Height: {latest.get('height_cm', 'Not Available')} cm")
    pdf.cell(63, 6, f"MUAC: {latest.get('muac_cm', 'Not Available')} cm", ln=True)

    pdf.cell(63, 6, f"Weight-for-Age (WAZ): {latest.get('waz', 'N/A')} SD")
    pdf.cell(63, 6, f"Height-for-Age (HAZ): {latest.get('haz', 'N/A')} SD")
    pdf.cell(63, 6, f"Weight-for-Height (WHZ): {latest.get('whz', 'N/A')} SD", ln=True)
    pdf.cell(95, 6, f"BMI: {latest.get('bmi', 'N/A')} kg/m2")
    pdf.cell(95, 6, f"Growth Status: {summary_trend.get('status', 'Stable')}", ln=True)

    pdf.ln(6)

    # 3. LONGITUDINAL MEASUREMENT HISTORY TABLE
    pdf.set_font("Helvetica", "B", 12)
    pdf.cell(0, 8, "3. Historical Growth Measurements", ln=True)
    
    # Table Header
    pdf.set_font("Helvetica", "B", 9)
    pdf.set_fill_color(241, 245, 249)
    pdf.cell(30, 7, "Date", 1, 0, "C", True)
    pdf.cell(25, 7, "Age (Mo)", 1, 0, "C", True)
    pdf.cell(25, 7, "Weight (kg)", 1, 0, "C", True)
    pdf.cell(25, 7, "Height (cm)", 1, 0, "C", True)
    pdf.cell(25, 7, "MUAC (cm)", 1, 0, "C", True)
    pdf.cell(30, 7, "WAZ / HAZ", 1, 0, "C", True)
    pdf.cell(30, 7, "Status", 1, 1, "C", True)

    pdf.set_font("Helvetica", "", 9)
    for m in measurements:
        pdf.cell(30, 6, str(m.get("measurement_date", ""))[:10], 1, 0, "C")
        pdf.cell(25, 6, str(m.get("age_months", "N/A")), 1, 0, "C")
        pdf.cell(25, 6, str(m.get("weight_kg", "N/A")), 1, 0, "C")
        pdf.cell(25, 6, str(m.get("height_cm", "N/A")), 1, 0, "C")
        pdf.cell(25, 6, str(m.get("muac_cm", "N/A")), 1, 0, "C")
        z_str = f"{m.get('waz', '-')}/{m.get('haz', '-')}"
        pdf.cell(30, 6, z_str, 1, 0, "C")
        pdf.cell(30, 6, str(m.get("growth_status", "Stable")), 1, 1, "C")

    pdf.ln(6)

    # 4. HEALTHCARE ALERTS & RECOMMENDATIONS
    pdf.set_font("Helvetica", "B", 12)
    pdf.cell(0, 8, "4. Decision-Support Alerts & Recommended Actions", ln=True)
    pdf.set_font("Helvetica", "", 10)

    alerts = summary_trend.get("alerts", [])
    if not alerts:
        pdf.cell(0, 6, "No high-risk growth alerts detected. Continue routine Anganwadi monitoring.", ln=True)
    else:
        for alert in alerts:
            pdf.cell(0, 6, f"- {alert}", ln=True)

    return bytes(pdf.output())
