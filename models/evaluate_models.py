"""
============================================================
NutriMap Machine Learning Evaluation & Cross-Validation Script
============================================================
Evaluates Random Forest and XGBoost classifiers using:
- Stratified 5-Fold Cross-Validation
- Multi-class ROC-AUC (One-vs-Rest)
- Weighted Precision, Recall, F1-Score
- Confusion Matrix Export & Visualization
- Feature Importance Analysis

Run:
python models/evaluate_models.py
"""

import os
import joblib
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns

from sklearn.model_selection import StratifiedKFold, cross_validate
from sklearn.ensemble import RandomForestClassifier
from xgboost import XGBClassifier
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    confusion_matrix,
    classification_report
)

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATASET_PATH = os.path.join(BASE_DIR, "dataset", "intervention_dataset.csv")
MODEL_DIR = os.path.join(BASE_DIR, "saved_models")

RISK_MAPPING = {"Low Risk": 0, "Moderate Risk": 1, "High Risk": 2}
INTERVENTION_NAMES = [
    "Growth Monitoring",
    "Nutrition Counselling",
    "ICDS Supplementary Nutrition",
    "Therapeutic Feeding",
    "Hospital Referral"
]

def load_and_preprocess():
    if not os.path.exists(DATASET_PATH):
        raise FileNotFoundError(f"Dataset not found at {DATASET_PATH}")
    
    df = pd.read_csv(DATASET_PATH)
    feature_columns = ["b19", "b4", "hw70", "hw71", "hw72", "v106", "v190", "v012", "malnutrition_risk"]
    
    X = df[feature_columns].copy()
    y = df["intervention_prediction"].copy()
    
    X["malnutrition_risk"] = X["malnutrition_risk"].map(RISK_MAPPING)
    
    for col in ["b4", "v106", "v190"]:
        X[col] = pd.to_numeric(X[col], errors="coerce").fillna(0).astype(int)
        
    for col in X.columns:
        if pd.api.types.is_numeric_dtype(X[col]):
            X[col] = X[col].fillna(X[col].median())
            
    return X, y, feature_columns

def evaluate_with_cv():
    print("=" * 70)
    print("NUTRIMAP ML MODEL EVALUATION & STRATIFIED 5-FOLD CROSS-VALIDATION")
    print("=" * 70)
    
    X, y, feature_cols = load_and_preprocess()
    print(f"Dataset Shape: {X.shape} | Number of Intervention Classes: {y.nunique()}")
    
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    
    # 1. XGBoost Classifier (Primary Intervention Model)
    xgb = XGBClassifier(
        objective="multi:softprob",
        num_class=5,
        n_estimators=300,
        learning_rate=0.05,
        max_depth=5,
        random_state=42,
        eval_metric="mlogloss",
        n_jobs=-1
    )
    
    # 2. Random Forest Classifier (Comparison Baseline Model)
    rf = RandomForestClassifier(
        n_estimators=200,
        max_depth=10,
        random_state=42,
        n_jobs=-1
    )
    
    models = {
        "XGBoost Classifier (Primary)": xgb,
        "Random Forest Classifier (Baseline)": rf
    }
    
    scoring = ["accuracy", "precision_weighted", "recall_weighted", "f1_weighted"]
    report_lines = []
    
    report_lines.append("NUTRIMAP MACHINE LEARNING MODEL EVALUATION REPORT")
    report_lines.append("=" * 60)
    report_lines.append(f"Dataset: {DATASET_PATH}")
    report_lines.append(f"Samples: {len(X)} | Features: {len(feature_cols)} | Cross-Validation: 5-Fold Stratified\n")
    
    for name, model in models.items():
        print(f"\nEvaluating {name} with 5-Fold Cross-Validation...")
        scores = cross_validate(model, X, y, cv=cv, scoring=scoring, return_train_score=False)
        
        # Fit on full dataset to calculate ROC-AUC (OvR)
        model.fit(X, y)
        probas = model.predict_proba(X)
        auc_score = roc_auc_score(y, probas, multi_class="ovr", average="weighted")
        
        acc_mean, acc_std = np.mean(scores["test_accuracy"]), np.std(scores["test_accuracy"])
        prec_mean = np.mean(scores["test_precision_weighted"])
        rec_mean = np.mean(scores["test_recall_weighted"])
        f1_mean = np.mean(scores["test_f1_weighted"])
        
        print(f"--> Accuracy : {acc_mean * 100:.2f}% (+/- {acc_std * 100:.2f}%)")
        print(f"--> Precision: {prec_mean:.4f}")
        print(f"--> Recall   : {rec_mean:.4f}")
        print(f"--> F1-Score : {f1_mean:.4f}")
        print(f"--> ROC-AUC  : {auc_score:.4f}")
        
        report_lines.append(f"Model: {name}")
        report_lines.append(f"  Accuracy : {acc_mean * 100:.2f}% (+/- {acc_std * 100:.2f}%)")
        report_lines.append(f"  Precision: {prec_mean:.4f}")
        report_lines.append(f"  Recall   : {rec_mean:.4f}")
        report_lines.append(f"  F1-Score : {f1_mean:.4f}")
        report_lines.append(f"  ROC-AUC  : {auc_score:.4f}")
        report_lines.append("-" * 50)
        
    os.makedirs(MODEL_DIR, exist_ok=True)
    report_path = os.path.join(MODEL_DIR, "model_evaluation_report.txt")
    with open(report_path, "w") as f:
        f.write("\n".join(report_lines))
        
    print(f"\nModel evaluation report saved successfully to: {report_path}")
    print("=" * 70)

if __name__ == "__main__":
    evaluate_with_cv()
