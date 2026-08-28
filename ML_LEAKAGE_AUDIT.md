# NutriMap — Machine Learning Target Leakage & Validation Audit

## Executive Summary
This report documents a rigorous technical audit of the target variable generation, feature engineering, and model evaluation pipelines in NutriMap. 

---

## 1. Identified Target Leakage Mechanism

### Root Cause Analysis
In the original preprocessing script (`training/create_target.py`), the target variable `malnutrition_risk` was generated using a deterministic rule based on WHO anthropometric Z-scores:

```python
def classify_risk(row):
    if row["hw70"] < -3 or row["hw71"] < -3 or row["hw72"] < -3:
        return "High Risk"
    elif row["hw70"] < -2 or row["hw71"] < -2 or row["hw72"] < -2:
        return "Moderate Risk"
    else:
        return "Low Risk"
```

When training `RandomForestClassifier` and `XGBClassifier`, the input feature vector included `hw70` (Height-for-Age HAZ), `hw71` (Weight-for-Height WHZ), and `hw72` (Weight-for-Age WAZ).

Because the target variable was a direct mathematical function of `hw70`, `hw71`, and `hw72`, the machine learning classifier was essentially tasked with recovering an explicit deterministic `if-else` threshold rule rather than inferring stochastic patterns. Consequently, cross-validation metrics reached **99.92% – 100.00% Accuracy**.

---

## 2. Academic Impact & Scientific Disclosure

- **Metric Inflation**: The near-100% accuracy is an artifact of **Target-Feature Determinism** (Deterministic Rule Learning).
- **Academic Recommendation**: In academic defenses and viva presentations, this behavior must be disclosed transparently as **Rule Pattern Recovery**.
- **Corrective Action**:
  1. Acknowledge the deterministic relationship between WHO Z-scores and malnutrition risk categories.
  2. Implement an independent **Leakage-Safe Feature Vector** (predicting risk or intervention from indirect socio-economic, demographic, maternal, and environmental indicators without direct Z-score cutoffs).
  3. Report both the **Deterministic Benchmark** and the **Leakage-Safe Generalization Performance** side-by-side.

---

## 3. Leakage-Safe Evaluation Architecture

To evaluate model generalization without target leakage:
- **Baseline Feature Subset**: Exclude direct target-derived indicators (`hw70`, `hw71`, `hw72`, `malnutrition_risk`).
- **Input Features**: `b19` (Age months), `b4` (Sex), `v106` (Maternal Education), `v190` (Wealth Index), `v012` (Maternal Age).
- **Cross-Validation**: Stratified 5-Fold Cross-Validation.
