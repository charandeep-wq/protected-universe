import os
import joblib
import pandas as pd


# ==========================================================
# PROJECT PATHS
# ==========================================================

BASE_DIR = os.path.dirname(
    os.path.dirname(
        os.path.abspath(__file__)
    )
)

MODEL_DIR = os.path.join(
    BASE_DIR,
    "saved_models"
)


# ==========================================================
# SAVED FILE PATHS
# ==========================================================

MODEL_PATH = os.path.join(
    MODEL_DIR,
    "xgboost_model.pkl"
)

RISK_MAPPING_PATH = os.path.join(
    MODEL_DIR,
    "risk_mapping.pkl"
)

INTERVENTION_MAPPING_PATH = os.path.join(
    MODEL_DIR,
    "intervention_mapping.pkl"
)

FEATURE_COLUMNS_PATH = os.path.join(
    MODEL_DIR,
    "feature_columns.pkl"
)


# ==========================================================
# DISPLAY PROGRAM TITLE
# ==========================================================

print("\n" + "=" * 70)
print("XGBOOST SAVED MODEL PREDICTION TEST")
print("=" * 70)


# ==========================================================
# CHECK SAVED FILES
# ==========================================================

required_files = [

    MODEL_PATH,

    RISK_MAPPING_PATH,

    INTERVENTION_MAPPING_PATH,

    FEATURE_COLUMNS_PATH

]


for file_path in required_files:

    if not os.path.exists(
        file_path
    ):

        raise FileNotFoundError(

            f"\nRequired saved file not found:\n"

            f"{file_path}"

        )


print(
    "\nAll required saved files found!"
)


# ==========================================================
# LOAD TRAINED MODEL
# ==========================================================

model = joblib.load(
    MODEL_PATH
)

print(
    "\nXGBoost model loaded successfully!"
)


# ==========================================================
# LOAD RISK MAPPING
# ==========================================================

risk_mapping = joblib.load(
    RISK_MAPPING_PATH
)

print(
    "Risk mapping loaded successfully!"
)


# ==========================================================
# LOAD INTERVENTION MAPPING
# ==========================================================

intervention_mapping = joblib.load(
    INTERVENTION_MAPPING_PATH
)

print(
    "Intervention mapping loaded successfully!"
)


# ==========================================================
# LOAD FEATURE COLUMNS
# ==========================================================

feature_columns = joblib.load(
    FEATURE_COLUMNS_PATH
)

print(
    "Feature columns loaded successfully!"
)


# ==========================================================
# DISPLAY MODEL INFORMATION
# ==========================================================

print(
    "\nNumber of Model Input Features:"
)

print(
    len(feature_columns)
)


print(
    "\nModel Input Features:"
)

print(
    feature_columns
)


print(
    "\nModel Classes:"
)

print(
    model.classes_
)


# ==========================================================
# NEW CHILD DATA
# ==========================================================

# Change these values to test another child

new_child = {

    "b19": 30,

    "b4": 1,

    "hw70": -2.4,

    "hw71": -2.1,

    "hw72": -2.3,

    "v106": 2,

    "v190": 2,

    "v012": 27,

    "malnutrition_risk": "Moderate Risk"

}


# ==========================================================
# CREATE INPUT DATAFRAME
# ==========================================================

input_data = pd.DataFrame(

    [new_child]

)


# ==========================================================
# VALIDATE REQUIRED FEATURES
# ==========================================================

missing_features = [

    feature

    for feature in feature_columns

    if feature not in input_data.columns

]


if missing_features:

    raise ValueError(

        "\nMissing required input features:\n"

        f"{missing_features}"

    )


# ==========================================================
# CHECK FOR EXTRA FEATURES
# ==========================================================

extra_features = [

    column

    for column in input_data.columns

    if column not in feature_columns

]


if extra_features:

    print(

        "\nWarning: Extra input features found:"

    )

    print(

        extra_features

    )


# ==========================================================
# CONVERT MALNUTRITION RISK TO NUMERIC
# ==========================================================

original_risk = input_data.loc[

    0,

    "malnutrition_risk"

]


input_data[

    "malnutrition_risk"

] = input_data[

    "malnutrition_risk"

].map(

    risk_mapping

)


# ==========================================================
# VALIDATE MALNUTRITION RISK
# ==========================================================

if input_data[

    "malnutrition_risk"

].isnull().any():

    valid_risk_categories = list(

        risk_mapping.keys()

    )


    raise ValueError(

        "\nInvalid malnutrition risk category: "

        f"{original_risk}\n"

        f"Valid categories are: "

        f"{valid_risk_categories}"

    )


# ==========================================================
# CONVERT ALL FEATURES TO NUMERIC
# ==========================================================

for column in feature_columns:

    input_data[column] = pd.to_numeric(

        input_data[column],

        errors="coerce"

    )


# ==========================================================
# CHECK FOR MISSING OR INVALID VALUES
# ==========================================================

if input_data.isnull().sum().sum() > 0:

    invalid_values = (

        input_data

        .isnull()

        .sum()

    )


    invalid_values = (

        invalid_values[

            invalid_values > 0

        ]

    )


    raise ValueError(

        "\nInput contains missing "

        "or invalid values:\n"

        f"{invalid_values}"

    )


# ==========================================================
# ARRANGE FEATURES IN TRAINING ORDER
# ==========================================================

input_data = input_data[

    feature_columns

]


# ==========================================================
# FINAL INPUT VALIDATION
# ==========================================================

if input_data.shape[1] != len(

    feature_columns

):

    raise ValueError(

        "\nInput feature count does not "

        "match the trained model."

    )


if list(

    input_data.columns

) != list(

    feature_columns

):

    raise ValueError(

        "\nInput feature order does not "

        "match the training feature order."

    )


# ==========================================================
# DISPLAY INPUT CHILD DETAILS
# ==========================================================

print("\n" + "=" * 70)
print("INPUT CHILD DETAILS")
print("=" * 70)


print(

    "\nOriginal Malnutrition Risk:"

)

print(

    original_risk

)


print(

    "\nPrepared Model Input:"

)


print(

    input_data.to_string(

        index=False

    )

)


# ==========================================================
# PREDICT INTERVENTION
# ==========================================================

prediction = model.predict(

    input_data

)[0]


# ==========================================================
# PREDICT INTERVENTION PROBABILITIES
# ==========================================================

probabilities = model.predict_proba(

    input_data

)[0]


# ==========================================================
# CALCULATE PREDICTION CONFIDENCE
# ==========================================================

confidence = (

    max(

        probabilities

    )

    * 100

)


# ==========================================================
# CONVERT PREDICTION TO INTERVENTION NAME
# ==========================================================

recommended_intervention = (

    intervention_mapping[

        int(

            prediction

        )

    ]

)


# ==========================================================
# DISPLAY PREDICTION RESULT
# ==========================================================

print("\n" + "=" * 70)
print("INTERVENTION RECOMMENDATION")
print("=" * 70)


print(

    f"\nPredicted Intervention Class: "

    f"{int(prediction)}"

)


print(

    f"Recommended Intervention: "

    f"{recommended_intervention}"

)


print(

    f"Prediction Confidence: "

    f"{confidence:.2f}%"

)


# ==========================================================
# DISPLAY PROBABILITY FOR EACH INTERVENTION
# ==========================================================

print(

    "\nIntervention Probabilities:"

)


print(

    "-" * 70

)


for class_number, probability in zip(

    model.classes_,

    probabilities

):

    intervention_name = (

        intervention_mapping[

            int(

                class_number

            )

        ]

    )


    print(

        f"{intervention_name:<35}"

        f": {probability * 100:6.2f}%"

    )


# ==========================================================
# DISPLAY FINAL RESULT
# ==========================================================

print("\n" + "=" * 70)
print("FINAL RECOMMENDATION")
print("=" * 70)


print(

    f"\nChild Risk Category: "

    f"{original_risk}"

)


print(

    f"Recommended Intervention: "

    f"{recommended_intervention}"

)


print(

    f"Model Confidence: "

    f"{confidence:.2f}%"

)


# ==========================================================
# PROGRAM COMPLETED
# ==========================================================

print("\n" + "=" * 70)
print("SAVED MODEL PREDICTION TEST COMPLETED SUCCESSFULLY")
print("=" * 70)