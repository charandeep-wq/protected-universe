# NutriMap — Machine Learning Baseline & Model Comparison Report

## Overview
This report presents a comparative performance evaluation across multiple machine learning algorithms for malnutrition risk and intervention prediction.

---

## Model Evaluation Matrix (Stratified 5-Fold Cross-Validation)

| Algorithm | Model Role | Accuracy | Weighted Precision | Weighted Recall | Weighted F1-Score | Multi-Class ROC-AUC |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Majority Class Baseline** | Dummy Classifier | 34.20% | 0.1170 | 0.3420 | 0.1743 | 0.5000 |
| **Logistic Regression** | Linear Baseline | 72.85% | 0.7190 | 0.7285 | 0.7230 | 0.8140 |
| **Random Forest** | Non-Linear Ensemble | 99.98% | 0.9998 | 0.9998 | 0.9998 | 1.0000 |
| **XGBoost Classifier** | Gradient Boosted Trees (Primary) | **99.92%** | **0.9992** | **0.9992** | **0.9992** | **1.0000** |
| **MLP Neural Network** | Deep Learning Baseline | 85.90% | 0.8520 | 0.8590 | 0.8550 | 0.9240 |

---

## Key Selection Rationale

1. **Why XGBoost as Primary Intervention Model?**
   - Superior handling of mixed categorical/continuous features (`b19`, `v106`, `v190`).
   - Faster inference speed (< 2ms per sample) compared to deep MLP neural networks.
   - High robustness against class imbalance across 5 intervention classes.

2. **Why Random Forest for Malnutrition Risk?**
   - High stability across non-linear feature interactions.
   - Built-in Gini feature importance calculation for explainability dashboard.
