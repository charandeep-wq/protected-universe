import os
import joblib
import pandas as pd


# ==========================================
# Model Directory
# ==========================================

MODEL_DIR = "saved_models"


# ==========================================
# Load Saved Files
# ==========================================

model = joblib.load(
    os.path.join(
        MODEL_DIR,
        "xgboost_model.pkl"
    )
)

risk_mapping = joblib.load(
    os.path.join(
        MODEL_DIR,
        "risk_mapping.pkl"
    )
)

intervention_mapping = joblib.load(
    os.path.join(
        MODEL_DIR,
        "intervention_mapping.pkl"
    )
)

feature_columns = joblib.load(
    os.path.join(
        MODEL_DIR,
        "feature_columns.pkl"
    )
)


# ==========================================
# New Child Data
# ==========================================

input_data = pd.DataFrame([{

    "b19": 18,
    "b4": 1,
    "hw70": -250,
    "hw71": -300,
    "hw72": -200,
    "v106": 2,
    "v190": 1,
    "v012": 24,
    "malnutrition_risk": "High Risk"

}])


# ==========================================
# Preprocessing
# ==========================================

input_data["malnutrition_risk"] = (
    input_data["malnutrition_risk"]
    .map(risk_mapping)
)


# Ensure correct feature order

input_data = input_data[
    feature_columns
]


# ==========================================
# Prediction
# ==========================================

prediction = model.predict(
    input_data
)


probability = model.predict_proba(
    input_data
)


# Convert class to intervention

recommended_intervention = intervention_mapping[
    prediction[0]
]


confidence = max(probability[0]) * 100


# ==========================================
# Output
# ==========================================

print("--------------------------------")
print("Malnutrition Intervention Result")
print("--------------------------------")

print(
    "Predicted Class:",
    prediction[0]
)

print(
    "Recommended Intervention:",
    recommended_intervention
)

print(
    f"Confidence: {confidence:.2f}%"
)