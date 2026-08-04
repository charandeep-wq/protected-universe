"""
============================================================
Train XGBoost Intervention Recommendation Model

Major Project:
Malnutrition Risk Mapping & Intervention Recommender

Purpose:
Train an XGBoost classifier to recommend appropriate
nutrition interventions based on child health,
maternal characteristics, and malnutrition risk.

Input:
dataset/intervention_dataset.csv

Output:
saved_models/xgboost_model.pkl
saved_models/risk_mapping.pkl
saved_models/model_info.pkl
============================================================
"""
import os
import joblib
import pandas as pd
import time
import matplotlib.pyplot as plt
import seaborn as sns

from sklearn import metrics
from xgboost import XGBClassifier

from sklearn.model_selection import train_test_split

from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    classification_report,
    confusion_matrix
)


# ==========================================================
# Project Paths
# ==========================================================

BASE_DIR = os.path.dirname(
    os.path.dirname(
        os.path.abspath(__file__)
    )
)

DATASET_PATH = os.path.join(
    BASE_DIR,
    "dataset",
    "intervention_dataset.csv"
)

MODEL_DIR = os.path.join(
    BASE_DIR,
    "saved_models"
)

MODEL_PATH = os.path.join(
    MODEL_DIR,
    "xgboost_model.pkl"
)

RISK_MAPPING_PATH = os.path.join(
    MODEL_DIR,
    "risk_mapping.pkl"
)

MODEL_INFO_PATH = os.path.join(
    MODEL_DIR,
    "model_info.pkl"
)


# ==========================================================
# Risk Mapping
# ==========================================================

RISK_MAPPING = {

    "Low Risk": 0,

    "Moderate Risk": 1,

    "High Risk": 2

}
# ==========================================================
# Intervention Mapping
# ==========================================================

INTERVENTION_MAPPING = {

    0: "Growth Monitoring",

    1: "Nutrition Counselling",

    2: "ICDS Supplementary Nutrition",

    3: "Therapeutic Feeding",

    4: "Hospital Referral"

}


# ==========================================================
# Load Dataset
# ==========================================================

def load_dataset():

    print("\n" + "=" * 70)
    print("LOADING INTERVENTION DATASET")
    print("=" * 70)

    if not os.path.exists(DATASET_PATH):

        raise FileNotFoundError(
            f"Dataset not found:\n{DATASET_PATH}"
        )

    df = pd.read_csv(DATASET_PATH)

    print("\nDataset Loaded Successfully!")

    print(f"Dataset Shape : {df.shape}")

    return df


# ==========================================================
# Validate Dataset
# ==========================================================

def validate_dataset(df):

    print("\n" + "=" * 70)
    print("VALIDATING INTERVENTION DATASET")
    print("=" * 70)

    required_columns = [

        "b19",
        "b4",
        "hw70",
        "hw71",
        "hw72",
        "v106",
        "v190",
        "v012",
        "malnutrition_risk",
        "intervention_prediction"

    ]

    missing_columns = [

        column

        for column in required_columns

        if column not in df.columns

    ]

    if missing_columns:

        raise ValueError(

            f"Missing Required Columns:\n{missing_columns}"

        )

    # Check missing values

    if df[required_columns].isnull().sum().sum() > 0:

        raise ValueError(

            "Dataset contains missing values."

        )

    # Check intervention classes

    expected_classes = {0, 1, 2, 3, 4}

    actual_classes = set(
        df["intervention_prediction"].unique()
    )

    if actual_classes != expected_classes:

        raise ValueError(

            f"Unexpected intervention classes: "
            f"{actual_classes}"

        )

    print("\nDataset Validation Completed Successfully!")

    print(
        "\nIntervention Classes Found:"
    )

    print(
        sorted(actual_classes)
    )
# ==========================================================
# Prepare Features
# ==========================================================

def prepare_data(df):

    print("\n" + "=" * 70)
    print("PREPARING FEATURES")
    print("=" * 70)

    # ======================================================
    # Select Input Features
    # ======================================================

    feature_columns = [

        "b19",
        "b4",
        "hw70",
        "hw71",
        "hw72",
        "v106",
        "v190",
        "v012",
        "malnutrition_risk"

    ]

    X = df[feature_columns].copy()

    # ======================================================
    # Select Target
    # ======================================================

    y = df[
        "intervention_prediction"
    ].copy()

    # Number of intervention classes

    num_classes = y.nunique()

    # ======================================================
    # Convert Malnutrition Risk to Numeric
    # ======================================================

    X["malnutrition_risk"] = (

        X["malnutrition_risk"]

        .map(RISK_MAPPING)

    )

    # Check for unexpected risk values

    if X["malnutrition_risk"].isnull().sum() > 0:

        invalid_risks = (

            df.loc[

                X["malnutrition_risk"].isnull(),

                "malnutrition_risk"

            ]

            .unique()

        )

        raise ValueError(

            f"Unexpected malnutrition risk values: "

            f"{invalid_risks}"

        )

    # ======================================================
    # Convert Categorical Features to Numeric
    # ======================================================

    categorical_columns = [

        "b4",

        "v106",

        "v190"

    ]

    for column in categorical_columns:

        X[column] = (

            pd.to_numeric(

                X[column],

                errors="coerce"

            )

            .fillna(0)

            .astype(int)

        )

    # ======================================================
    # Fill Missing Values in Numeric Columns
    # ======================================================

    for column in X.columns:

        if pd.api.types.is_numeric_dtype(

            X[column]

        ):

            X[column] = (

                X[column]

                .fillna(

                    X[column].median()

                )

            )

    # ======================================================
    # Final Validation
    # ======================================================

    # Check input features for missing values

    if X.isnull().sum().sum() > 0:

        missing_features = (

            X.isnull()

            .sum()

        )

        raise ValueError(

            "Input features still contain "

            f"missing values:\n{missing_features}"

        )

    # Check target for missing values

    if y.isnull().sum() > 0:

        raise ValueError(

            "Target variable contains missing values."

        )

    # Check that all input features are numeric

    non_numeric_columns = [

        column

        for column in X.columns

        if not pd.api.types.is_numeric_dtype(

            X[column]

        )

    ]

    if non_numeric_columns:

        raise ValueError(

            "Non-numeric input columns found: "

            f"{non_numeric_columns}"

        )

    # Check intervention classes

    expected_classes = {

        0, 1, 2, 3, 4

    }

    actual_classes = set(

        y.unique()

    )

    if actual_classes != expected_classes:

        raise ValueError(

            "Unexpected intervention classes.\n"

            f"Expected: {expected_classes}\n"

            f"Found: {actual_classes}"

        )

    # Check the number of features

    if X.shape[1] != 9:

        raise ValueError(

            "Expected 9 input features, "

            f"but found {X.shape[1]}."

        )

    # ======================================================
    # Print Final Information
    # ======================================================

    print(

        "\nFeatures Prepared Successfully!"

    )

    print(

        f"\nNumber of Input Features: "

        f"{X.shape[1]}"

    )

    print(

        "\nInput Features:"

    )

    print(

        X.columns.tolist()

    )

    print(

        "\nTarget Variable:"

    )

    print(

        "intervention_prediction"

    )

    print(

        f"\nNumber of Intervention Classes: "

        f"{num_classes}"

    )

    print(

        f"\nIntervention Classes: "

        f"{sorted(actual_classes)}"

    )

    print(

        f"\nFeature Shape: "

        f"{X.shape}"

    )

    print(

        f"Target Shape: "

        f"{y.shape}"

    )

    print(

        "\nFinal Feature Validation "

        "Completed Successfully!"

    )

    # ======================================================
    # Return Prepared Data
    # ======================================================

    return (

        X,

        y,

        feature_columns,

        num_classes

    )
def split_dataset(X, y):

    print("\nSplitting Dataset...")

    X_train, X_test, y_train, y_test = train_test_split(

        X,
        y,

        test_size=0.20,

        random_state=42,

        stratify=y

    )

    print(f"\nTraining Samples : {X_train.shape[0]}")
    print(f"Testing Samples  : {X_test.shape[0]}")

    return X_train, X_test, y_train, y_test


# ==========================================================
# Build XGBoost Model
# ==========================================================

def build_model(num_classes):

    print("\nInitializing XGBoost Model...")

    model = XGBClassifier(

    objective="multi:softprob",

    num_class=num_classes,

    n_estimators=300,

    learning_rate=0.05,

    max_depth=5,

    min_child_weight=3,

    subsample=0.8,

    colsample_bytree=0.8,

    gamma=0.2,

    reg_alpha=0,

    reg_lambda=1,

    tree_method="hist",

    random_state=42,

    eval_metric="mlogloss",

    n_jobs=-1

)
    return model


# ==========================================================
# Train Model
# ==========================================================

def train_model(model, X_train, y_train):

    print("\nTraining XGBoost Model...")
    print("=" * 70)

    # Start timer
    start = time.time()

    model.fit(
        X_train,
        y_train
    )

    # End timer
    end = time.time()

    print("\nTraining Completed Successfully!")
    print(f"Training Time : {end - start:.2f} seconds")

    return model


# ==========================================================
# Evaluate Model
# ==========================================================

def evaluate_model(model, X_test, y_test):

    print("\n" + "=" * 70)
    print("XGBOOST MODEL EVALUATION")
    print("=" * 70)

    # ------------------------------------------------------
    # Make Predictions
    # ------------------------------------------------------

    predictions = model.predict(X_test)

    # Prediction probabilities

    probabilities = model.predict_proba(X_test)

    print("\nPrediction Probability Shape:")

    print(probabilities.shape)


    # ------------------------------------------------------
    # Intervention Class Names
    # ------------------------------------------------------

    intervention_names = [

        "Growth Monitoring",

        "Nutrition Counselling",

        "ICDS Supplementary Nutrition",

        "Therapeutic Feeding",

        "Hospital Referral"

    ]


    # ------------------------------------------------------
    # Save Prediction Probabilities
    # ------------------------------------------------------

    probability_df = pd.DataFrame(

        probabilities,

        columns=intervention_names

    )

    probability_path = os.path.join(

        MODEL_DIR,

        "prediction_probabilities.csv"

    )

    probability_df.to_csv(

        probability_path,

        index=False

    )

    print(

        "\nPrediction probabilities "

        "saved successfully!"

    )


    # ------------------------------------------------------
    # Calculate Evaluation Metrics
    # ------------------------------------------------------

    accuracy = accuracy_score(

        y_test,

        predictions

    )


    precision = precision_score(

        y_test,

        predictions,

        average="weighted",

        zero_division=0

    )


    recall = recall_score(

        y_test,

        predictions,

        average="weighted",

        zero_division=0

    )


    f1 = f1_score(

        y_test,

        predictions,

        average="weighted",

        zero_division=0

    )


    # ------------------------------------------------------
    # Display Metrics
    # ------------------------------------------------------

    print(

        f"\nAccuracy  : {accuracy:.4f}"

    )

    print(

        f"Precision : {precision:.4f}"

    )

    print(

        f"Recall    : {recall:.4f}"

    )

    print(

        f"F1 Score  : {f1:.4f}"

    )


    # ------------------------------------------------------
    # Classification Report
    # ------------------------------------------------------

    report = classification_report(

        y_test,

        predictions,

        labels=[0, 1, 2, 3, 4],

        target_names=intervention_names,

        digits=4,

        zero_division=0

    )


    print(

        "\nClassification Report"

    )

    print(

        "-" * 70

    )

    print(report)


    # Save classification report

    report_path = os.path.join(

        MODEL_DIR,

        "classification_report.txt"

    )


    with open(

        report_path,

        "w",

        encoding="utf-8"

    ) as file:

        file.write(report)


    print(

        "\nClassification report "

        "saved successfully!"

    )


    # ------------------------------------------------------
    # Confusion Matrix
    # ------------------------------------------------------

    cm = confusion_matrix(

        y_test,

        predictions,

        labels=[0, 1, 2, 3, 4]

    )


    print(

        "\nRaw Confusion Matrix:"

    )

    print(cm)


    # Create labeled confusion matrix

    cm_df = pd.DataFrame(

        cm,

        index=intervention_names,

        columns=intervention_names

    )


    print(

        "\nLabeled Confusion Matrix:"

    )

    print(cm_df)


    # ------------------------------------------------------
    # Save Confusion Matrix CSV
    # ------------------------------------------------------

    cm_csv_path = os.path.join(

        MODEL_DIR,

        "confusion_matrix.csv"

    )


    cm_df.to_csv(

        cm_csv_path,

        index=True

    )


    print(

        "\nConfusion matrix CSV "

        "saved successfully!"

    )


    # ------------------------------------------------------
    # Save Confusion Matrix Image
    # ------------------------------------------------------

    plt.figure(

        figsize=(10, 7)

    )


    sns.heatmap(

        cm_df,

        annot=True,

        fmt="d",

        cmap="Blues"

    )


    plt.title(

        "XGBoost Intervention Recommendation "

        "Confusion Matrix"

    )


    plt.xlabel(

        "Predicted Intervention"

    )


    plt.ylabel(

        "Actual Intervention"

    )


    plt.xticks(

        rotation=30,

        ha="right"

    )


    plt.yticks(

        rotation=0

    )


    plt.tight_layout()


    cm_image_path = os.path.join(

        MODEL_DIR,

        "confusion_matrix.png"

    )


    plt.savefig(

        cm_image_path,

        dpi=300,

        bbox_inches="tight"

    )


    plt.close()


    print(

        "\nConfusion matrix image "

        "saved successfully!"

    )


    # ------------------------------------------------------
    # Return Evaluation Results
    # ------------------------------------------------------

    return {

        "accuracy": accuracy,

        "precision": precision,

        "recall": recall,

        "f1_score": f1,

        "confusion_matrix": cm,

        "classification_report": report,

        "predictions": predictions,

        "probabilities": probabilities

    }
# ==========================================================
# Feature Importance
# ==========================================================

def show_feature_importance(model, feature_columns):
    os.makedirs(
    MODEL_DIR,
    exist_ok=True
    )

    print("\n" + "=" * 70)
    print("FEATURE IMPORTANCE")
    print("=" * 70)

    importance = pd.DataFrame({

        "Feature": feature_columns,

        "Importance": model.feature_importances_

    })

    importance = importance.sort_values(

        by="Importance",

        ascending=False

    )

    # Save feature importance
    importance.to_csv(
        os.path.join(
            MODEL_DIR,
            "feature_importance.csv"
        ),
        index=False
    )
    # ======================================================
# Feature Importance Graph
# ======================================================

    plt.figure(figsize=(8,5))

    sns.barplot(
    data=importance,
    x="Importance",
    y="Feature"
)

    plt.title(
    "XGBoost Feature Importance"
)

    plt.tight_layout()

    plt.savefig(
    os.path.join(
        MODEL_DIR,
        "feature_importance.png"
    ),
    dpi=300
)

    plt.close()


    print("\nFeature Importance Graph Saved Successfully!")

    print(importance.to_string(index=False))

    print("\nFeature importance saved successfully!")

    print(
        os.path.join(
            MODEL_DIR,
            "feature_importance.csv"
        )
    )
# ==========================================================
# Save Model
# ==========================================================
def save_model(
    model,
    feature_columns,
    metrics,
    num_classes
):

    print("\n" + "=" * 70)
    print("SAVING MODEL")
    print("=" * 70)

    # Create model directory
    os.makedirs(MODEL_DIR, exist_ok=True)

    # ------------------------------------------------------
    # Save Trained XGBoost Model
    # ------------------------------------------------------

    joblib.dump(
        model,
        MODEL_PATH
    )

    # ------------------------------------------------------
    # Save Risk Mapping
    # ------------------------------------------------------

    joblib.dump(
        RISK_MAPPING,
        RISK_MAPPING_PATH
    )
    # ------------------------------------------------------
# Save Intervention Mapping
# ------------------------------------------------------

    INTERVENTION_MAPPING_PATH = os.path.join(
    MODEL_DIR,
    "intervention_mapping.pkl"
    )

    joblib.dump(
        INTERVENTION_MAPPING,
        INTERVENTION_MAPPING_PATH
    )

    # ------------------------------------------------------
    # Save Feature Columns
    # ------------------------------------------------------

    FEATURE_COLUMNS_PATH = os.path.join(
        MODEL_DIR,
        "feature_columns.pkl"
    )

    joblib.dump(
        feature_columns,
        FEATURE_COLUMNS_PATH
    )

    # ------------------------------------------------------
    # Save Model Information
    # ------------------------------------------------------

    model_info = {

        "model_name": "XGBoost Intervention Recommendation",

        "algorithm": "XGBClassifier",

        "version": "1.0",

        "target_column": "intervention_prediction",

        "feature_columns": feature_columns,

        "num_classes": num_classes,

        "n_estimators": 300,

        "max_depth": 5,

        "learning_rate": 0.05,

        "subsample": 0.8,

        "colsample_bytree": 0.8,

        "random_state": 42,

        "eval_metric": "mlogloss"

    }

    joblib.dump(
        model_info,
        MODEL_INFO_PATH
    )

    # ------------------------------------------------------
    # Save Model Metrics
    # ------------------------------------------------------

    METRICS_PATH = os.path.join(
        MODEL_DIR,
        "metrics.txt"
    )

    with open(METRICS_PATH, "w") as file:

        file.write("=" * 60 + "\n")
        file.write("XGBOOST MODEL PERFORMANCE\n")
        file.write("=" * 60 + "\n\n")

        file.write(f"Accuracy  : {metrics['accuracy']:.4f}\n")
        file.write(f"Precision : {metrics['precision']:.4f}\n")
        file.write(f"Recall    : {metrics['recall']:.4f}\n")
        file.write(f"F1 Score  : {metrics['f1_score']:.4f}\n")
    # ======================================================
# Performance Graph
# ======================================================

    metric_names = [
    "Accuracy",
    "Precision",
    "Recall",
    "F1 Score"
        ]

    metric_values = [
    metrics["accuracy"],
    metrics["precision"],
    metrics["recall"],
    metrics["f1_score"]
        ]


    plt.figure(figsize=(7,5))

    plt.bar(
    metric_names,
    metric_values
    )

    plt.ylim(0,1)

    plt.title(
    "XGBoost Model Performance"
    )

    plt.ylabel(
    "Score"
    )

    for i,v in enumerate(metric_values):
        plt.text(
            i,
            v+0.02,
            f"{v:.3f}",
            ha="center"
        )


    plt.tight_layout()

    plt.savefig(
    os.path.join(
        MODEL_DIR,
        "model_performance.png"
    ),
    dpi=300,
    bbox_inches="tight"
)

    plt.close()
    print(
    "\nModel performance graph "
    "saved successfully!"
)
    # ======================================================
# Display Model Performance Graph Path
# ======================================================

    PERFORMANCE_GRAPH_PATH = os.path.join(
    MODEL_DIR,
    "model_performance.png"
)

    print(
    f"\nModel Performance Graph:\n"
    f"{PERFORMANCE_GRAPH_PATH}"
)


    # ------------------------------------------------------
    # Display Saved Files
    # ------------------------------------------------------

    print("\nModel Saved Successfully!")

    print(f"\nModel Path:\n{MODEL_PATH}")

    print(f"\nRisk Mapping:\n{RISK_MAPPING_PATH}")
    print(
    f"\nIntervention Mapping:\n{INTERVENTION_MAPPING_PATH}"
)

    print(f"\nFeature Columns:\n{FEATURE_COLUMNS_PATH}")

    print(f"\nModel Information:\n{MODEL_INFO_PATH}")

    print(f"\nMetrics:\n{METRICS_PATH}")
# ==========================================================
# Main Function
# ==========================================================

def main():

    print("\n")
    print("=" * 70)
    print("XGBOOST INTERVENTION RECOMMENDATION MODEL")
    print("=" * 70)

    # Load Dataset
    df = load_dataset()

    # Validate Dataset
    validate_dataset(df)

    # Prepare Features
    X, y, feature_columns, num_classes = prepare_data(df)

    X_train, X_test, y_train, y_test = split_dataset(X, y)

    model = build_model(num_classes)
    # Train Model
    model = train_model(
        model,
        X_train,
        y_train
    )

    # Evaluate Model
    metrics = evaluate_model(
    model,
    X_test,
    y_test
    )

# Show Feature Importance
    show_feature_importance(
    model,
    feature_columns
    )

# Save Model and Metrics
    # Save Model and Metrics
    save_model(
    model,
    feature_columns,
    metrics,
    num_classes
)
    print("\n" + "=" * 70)
    print("XGBOOST TRAINING COMPLETED SUCCESSFULLY")
    print("=" * 70)


# ==========================================================
# Execute Program
# ==========================================================

if __name__ == "__main__":

    main()