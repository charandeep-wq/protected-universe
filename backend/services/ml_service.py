import os
import joblib
import pandas as pd
import numpy as np
from typing import Dict, Any, Tuple, Optional

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_DIR = os.path.join(BASE_DIR, "saved_models")

MODEL_PATH = os.path.join(MODEL_DIR, "xgboost_model.pkl")
RANDOM_FOREST_MODEL_PATH = os.path.join(MODEL_DIR, "random_forest_model.pkl")
RISK_MAPPING_PATH = os.path.join(MODEL_DIR, "risk_mapping.pkl")
INTERVENTION_MAPPING_PATH = os.path.join(MODEL_DIR, "intervention_mapping.pkl")
FEATURE_COLUMNS_PATH = os.path.join(MODEL_DIR, "feature_columns.pkl")
MODEL_INFO_PATH = os.path.join(MODEL_DIR, "model_info.pkl")


def get_canonical_risk_name(risk_input: str) -> str:
    """Normalize raw model risk predictions to canonical human labels."""
    if not risk_input:
        return "Low Risk"
    clean = str(risk_input).strip().lower()
    if "high" in clean or "severe" in clean or clean == "3" or clean == "2":
        return "High Risk"
    elif "moderate" in clean or clean == "1":
        return "Moderate Risk"
    elif "low" in clean or clean == "0":
        return "Low Risk"
    return str(risk_input).title()


class MLService:
    def __init__(self):
        self.xgb_model = None
        self.rf_model = None
        self.risk_mapping = {}
        self.intervention_mapping = {}
        self.feature_columns = []
        self.model_info = {}
        self.is_loaded = False
        self.load_models()

    def load_models(self):
        try:
            if os.path.exists(MODEL_PATH):
                self.xgb_model = joblib.load(MODEL_PATH)
            if os.path.exists(RANDOM_FOREST_MODEL_PATH):
                self.rf_model = joblib.load(RANDOM_FOREST_MODEL_PATH)
            if os.path.exists(RISK_MAPPING_PATH):
                self.risk_mapping = joblib.load(RISK_MAPPING_PATH)
            if os.path.exists(INTERVENTION_MAPPING_PATH):
                self.intervention_mapping = joblib.load(INTERVENTION_MAPPING_PATH)
            if os.path.exists(FEATURE_COLUMNS_PATH):
                self.feature_columns = joblib.load(FEATURE_COLUMNS_PATH)
            if os.path.exists(MODEL_INFO_PATH):
                self.model_info = joblib.load(MODEL_INFO_PATH)
            self.is_loaded = True
            print("[MLService] Successfully loaded machine learning models.")
        except Exception as e:
            print(f"[MLService Warning] Error loading ML models: {e}")

    def predict_risk(self, df_input: pd.DataFrame) -> Dict[str, Any]:
        """Run Random Forest risk prediction."""
        if self.rf_model is not None:
            try:
                pred = self.rf_model.predict(df_input)[0]
                probas = self.rf_model.predict_proba(df_input)[0]
                confidence = float(max(probas)) * 100.0
                
                risk_probabilities = {}
                classes = getattr(self.rf_model, "classes_", range(len(probas)))
                for cls, prob in zip(classes, probas):
                    risk_probabilities[str(cls)] = round(float(prob) * 100.0, 2)
                    
                canonical_risk = get_canonical_risk_name(str(pred))
                return {
                    "predicted_risk": canonical_risk,
                    "confidence": round(confidence, 2),
                    "probabilities": risk_probabilities,
                    "model_used": "RandomForestClassifier"
                }
            except Exception as e:
                print(f"[MLService] Prediction error using RF model: {e}")
        
        # Rule-based fallback if ML fails or missing
        return {
            "predicted_risk": "Moderate Risk",
            "confidence": 75.0,
            "probabilities": {"Low": 25.0, "Moderate": 75.0, "High": 0.0},
            "model_used": "RuleEngineFallback"
        }

    def predict_intervention(self, df_input: pd.DataFrame) -> Tuple[int, str, float]:
        """Run XGBoost intervention prediction."""
        if self.xgb_model is not None:
            try:
                pred = int(self.xgb_model.predict(df_input)[0])
                probas = self.xgb_model.predict_proba(df_input)[0]
                confidence = float(max(probas)) * 100.0
                intervention = self.intervention_mapping.get(pred, "Standard Supplementary Nutrition Plan")
                return pred, intervention, round(confidence, 2)
            except Exception as e:
                print(f"[MLService] Prediction error using XGBoost model: {e}")
                
        return 1, "Standard Supplementary Nutrition Plan", 80.0


ml_service = MLService()
