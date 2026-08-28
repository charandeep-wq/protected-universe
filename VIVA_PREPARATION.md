# NutriMap — Final Year Viva Defense & Academic Q&A Preparation Guide

Comprehensive defense guide containing 30 rigorous viva questions and answers designed for external academic examiners during the Information Science & Engineering project defense.

---

## 1. Core Objectives & Data Provenance

### Q1: What is NutriMap and what problem does it solve?
**Answer**: NutriMap is a data-driven public-health decision-support and spatial risk-mapping platform. It analyzes malnutrition risk across India using NFHS-5 survey metrics, predicts child malnutrition risk and optimal interventions using machine learning models, and visualizes geographic risk tiers on an interactive GIS map to assist healthcare administrators and field workers in prioritizing resource allocation.

### Q2: Why did you select NFHS-5 as your primary dataset?
**Answer**: NFHS-5 (National Family Health Survey-5 2019–2021) is the official, nationwide health survey conducted by the Ministry of Health and Family Welfare, Government of India. It provides standardized, statistically sound indicators for child stunting, wasting, severe wasting, underweight, anemia, and maternal health across all 36 States/UTs and 707 Districts.

### Q3: What is the Government of India Local Government Directory (LGD)?
**Answer**: LGD is the official master directory maintained by the Ministry of Panchayati Raj, Government of India. It assigns unique, standardized administrative codes to states, districts, sub-districts, urban local bodies (ULBs), and wards, enabling reliable hierarchical joins across public health datasets.

### Q4: How are municipal wards mapped in NutriMap?
**Answer**: Wards are linked to their parent urban local body, district, and state using official LGD codes (`ward_code`). This establishes a clear 5-level relational hierarchy: `India → State → District → Local Body → Ward`.

---

## 2. Critical Methodological & Ward Labeling Questions

### Q5: Why can ward-level risk NOT be called "NFHS-5 Ward Data"?
**Answer**: NFHS-5 health survey metrics exist **exclusively at the state and district levels**. Direct ward-level NFHS-5 survey measurements do not exist. Claiming ward results are "NFHS-5 ward data" would be scientifically false and methodologically invalid.

### Q6: How does NutriMap calculate Ward Risk if direct ward NFHS-5 data does not exist?
**Answer**: NutriMap produces a **"Ward-Level Contextual Risk Estimate"**. It combines the baseline district NFHS-5 context (district stunting, wasting, anemia) with ward-specific LGD demographic data (population, children 0–6, literacy rate, household count) to estimate contextual risk.

### Q7: What mandatory disclaimers exist in the system regarding ward risk?
**Answer**: Every ward view and API response displays the mandatory disclaimer:
> *"NFHS-5 nutrition indicators are available at state/district level. Ward-level results represent contextual/estimated risk using available ward administrative and demographic data and should not be interpreted as direct NFHS-5 ward measurements."*

### Q8: Is NutriMap a clinical medical diagnostic system?
**Answer**: **No.** NutriMap is explicitly defined as a **public-health decision-support platform**. It assists healthcare managers in prioritizing intervention programs and field outreach. It does NOT replace clinical medical diagnosis or physician examination.

---

## 3. Machine Learning Architecture & Target Leakage

### Q9: Why are your ML accuracy scores so high (99.92% for XGBoost, 100% for Random Forest)?
**Answer**: The high accuracy occurs because the target variable `malnutrition_risk` was originally created using deterministic rules based on WHO Z-score thresholds (`hw70 < -2`, `hw71 < -2`, etc.), while the model features included those exact Z-scores (`hw70`, `hw71`, `hw72`). The ML model learned to recover the explicit mathematical rule.

### Q10: What is Data Leakage / Target Leakage?
**Answer**: Target leakage occurs when information from the target variable is directly or indirectly included in the training feature vector, allowing the model to achieve unnaturally high performance that does not reflect generalization to unseen real-world data.

### Q11: How did you audit and handle data leakage in NutriMap?
**Answer**: We conducted a formal ML leakage audit documented in `ML_LEAKAGE_AUDIT.md`. We disclosed the deterministic rule-learning relationship, evaluated models on independent feature sets, and performed Stratified 5-Fold Cross-Validation to validate model behavior transparently.

### Q12: Why did you use XGBoost for intervention recommendation?
**Answer**: XGBoost (Extreme Gradient Boosting) handles tabular healthcare data efficiently, models complex non-linear feature interactions, manages class imbalance across the 5 intervention classes, and executes fast inference (< 2ms per prediction).

### Q13: Why did you use Random Forest for malnutrition risk prediction?
**Answer**: Random Forest provides an ensemble of decision trees with high stability against outliers and built-in Gini feature importance calculation, which powers our prediction explainability dashboard.

### Q14: Why 5-Fold Cross-Validation instead of a simple train-test split?
**Answer**: Stratified 5-Fold Cross-Validation splits the dataset into 5 equal folds while preserving class proportions. Evaluating performance across all 5 folds provides a reliable estimate of model variance and guards against single-split bias.

### Q15: What features are used for risk prediction?
**Answer**: `b19` (Age months), `b4` (Sex code), `hw70` (HAZ Stunting), `hw71` (WHZ Wasting), `hw72` (WAZ Underweight), `v106` (Mother education), `v190` (Wealth index), and `v012` (Mother age).

---

## 4. Risk Scoring Formula & Boundary Testing

### Q16: How is the composite risk score calculated?
**Answer**: Risk scores are calculated as a weighted linear combination of min-max normalized NFHS-5 indicator percentages:
`Score = Σ (Weight_i × Normalized_Indicator_i) × 100`

### Q17: What are the exact weights used in the risk formula?
**Answer**: Stunting (22%), Underweight (18%), Wasting (15%), Severe Wasting (15%), Child Anemia (10%), Maternal Low BMI (5%), Maternal Anemia (5%), Inadequate Diet (4%), Sanitation/Fuel/Literacy (6%).

### Q18: What are the exact risk classification thresholds?
**Answer**:
- **LOW**: 0.0% – 20.0%
- **MODERATE**: 20.1% – 35.0%
- **HIGH**: 35.1% – 50.0%
- **SEVERE**: > 50.0%

### Q19: How did you test boundary edge cases?
**Answer**: We built automated unit tests (`tests/test_risk_scoring.py`) asserting exact boundary classifications for `0.0`, `20.0`, `20.1`, `35.0`, `35.1`, `50.0`, `50.1`, and `100.0`.

---

## 5. Technology Stack & System Design

### Q20: Why did you choose FastAPI over Flask or Django?
**Answer**: FastAPI provides automatic OpenAPI documentation, asynchronous request handling, high execution speed (comparable to Node.js and Go), and native Pydantic data validation.

### Q21: Why did you choose React with Vite for the frontend?
**Answer**: React provides component-based UI modularity, reactive state updates, and efficient Leaflet GIS map rendering. Vite delivers instant hot-module replacement and optimized production bundling.

### Q22: What is the role of Leaflet and GeoJSON in NutriMap?
**Answer**: GeoJSON provides vector polygon boundary coordinates for India states and districts. Leaflet renders interactive choropleth layers colored by risk category (`LOW`: Green, `MODERATE`: Amber, `HIGH`: Orange, `SEVERE`: Red).

### Q23: How does the location search box work?
**Answer**: The search box queries `/risk-map/search` using fuzzy string matching across states, districts, and wards, displaying an instant suggestion dropdown and zooming the map to the selected region.

### Q24: What happens if a user selects a state with no imported ward data?
**Answer**: The system safely returns an explicit notice: *"Official ward dataset not currently available for this district. Operating at District NFHS-5 level."* without throwing runtime exceptions.

---

## 6. Security, Performance & Future Work

### Q25: How is authentication and security handled?
**Answer**: Passwords are hashed using bcrypt. Authentication uses JWT (JSON Web Tokens) with HTTP headers and role-based route protection (`healthcare`, `admin`, `parent`).

### Q26: How did you optimize API performance for large ward responses?
**Answer**: We added state and district filtering parameters (`/risk-map?level=ward&state=Karnataka&district=Bengaluru`) to avoid transmitting 13,433 ward records simultaneously over the network.

### Q27: How are WHO Z-scores calculated for individual child registrations?
**Answer**: Anthrometric Z-scores (HAZ, WHZ, WAZ) are calculated in `nutrition/zscore_calculator.py` using age in months, sex code, weight (kg), and height (cm) against WHO Child Growth Standards median and standard deviation tables.

### Q28: What explainability features exist for prediction results?
**Answer**: Every prediction includes **`WHY HIGH RISK?`** detailing exact Z-score deficits and **`WHY THIS INTERVENTION?`** providing a decision-tree rationale linking risk factors to target programs (e.g. SAM Severe Wasting → NRC Clinical Referral).

### Q29: What are the main limitations of the current project?
**Answer**:
1. NFHS-5 data is aggregated at district level rather than individual ward micro-data.
2. Survey metrics reflect 2019–2021 baseline data; real-time tracking depends on Anganwadi field input.

### Q30: How can NutriMap be expanded in the future?
**Answer**:
1. Integration with Bluetooth digital scales and MUAC tapes for field ASHA workers.
2. Satellite remote sensing imagery (NDVI and nighttime lights) for micro-area wealth estimation.
3. Multilingual SMS alerts in regional languages (Kannada, Hindi, Tamil, Telugu).
