"""
============================================================
Random Forest Training
Major Project: Malnutrition Risk Mapping & Intervention
============================================================
"""

import os
import joblib
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split

from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
    classification_report
)

# ==========================================================
# Project Paths
# ==========================================================

# Project Root Directory
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Dataset Path
DATASET_PATH = os.path.join(
    BASE_DIR,
    "dataset",
    "engineered_ml_dataset.csv"
)

# Saved Model Folder
MODEL_FOLDER = os.path.join(
    BASE_DIR,
    "models",
    "engineered_models"
)

# Random Forest Model Path
MODEL_PATH = os.path.join(
    MODEL_FOLDER,
    "random_forest_model.pkl"
)


# Additional Output Files

METRICS_PATH = os.path.join(
    MODEL_FOLDER,
    "metrics.txt"
)

CM_PATH = os.path.join(
    MODEL_FOLDER,
    "confusion_matrix.csv"
)

CM_IMAGE_PATH = os.path.join(
    MODEL_FOLDER,
    "confusion_matrix.png"
)

FEATURE_PATH = os.path.join(
    MODEL_FOLDER,
    "feature_importance.csv"
)

FEATURE_IMAGE_PATH = os.path.join(
    MODEL_FOLDER,
    "feature_importance.png"
)

INFO_PATH = os.path.join(
    MODEL_FOLDER,
    "model_info.pkl"
)

REPORT_PATH = os.path.join(
    MODEL_FOLDER,
    "classification_report.txt"
)


# Create Folder if it doesn't exist
os.makedirs(MODEL_FOLDER, exist_ok=True)

# Create Folder if it doesn't exist
os.makedirs(MODEL_FOLDER, exist_ok=True)
# ==========================================================
# Load Dataset
# ==========================================================

def load_dataset():

    print("=" * 70)
    print("LOADING ML DATASET")
    print("=" * 70)

    # Check whether dataset exists
    if not os.path.exists(DATASET_PATH):
        raise FileNotFoundError(f"\nDataset not found: {DATASET_PATH}")

    try:
        df = pd.read_csv(DATASET_PATH)

        print("\nDataset Loaded Successfully!")

        print(f"\nDataset Shape : {df.shape}")

        print("\nColumns:")
        print(df.columns.tolist())

        print("\nMissing Values:")
        print(df.isnull().sum())

        print("\nDuplicate Rows:")
        print(df.duplicated().sum())

        return df

    except Exception as e:
        print(f"\nError while loading dataset: {e}")
        raise
# ==========================================================
# Split Dataset
# ==========================================================

def split_dataset(df):

    print("\n" + "=" * 70)
    print("SPLITTING DATASET")
    print("=" * 70)

    # Features (Input)
    X = df.drop(columns=["malnutrition_risk"])

    # Target (Output)
    y = df["malnutrition_risk"]

    print(f"\nTotal Samples : {len(df)}")
    print(f"Number of Features : {X.shape[1]}")

    # Train-Test Split
    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.20,
        random_state=42,
        stratify=y,
        shuffle=True
    )

    print(f"\nTraining Samples : {len(X_train)}")
    print(f"Testing Samples  : {len(X_test)}")

    return X_train, X_test, y_train, y_test
# ==========================================================
# Train Random Forest Model
# ==========================================================

def train_model(X_train, y_train):

    print("\n" + "=" * 70)
    print("TRAINING RANDOM FOREST MODEL")
    print("=" * 70)

    # Initialize Random Forest Classifier
    model = RandomForestClassifier(
        n_estimators=200,
        criterion="gini",
        max_depth=10,
        min_samples_split=2,
        min_samples_leaf=1,
        random_state=42,
        n_jobs=-1
    )

    # Train the model
    model.fit(X_train, y_train)

    print("\nRandom Forest Model Trained Successfully!")

    print("\nModel Parameters:")
    print(f"Number of Trees      : {model.n_estimators}")
    print(f"Criterion            : {model.criterion}")
    print(f"Maximum Depth        : {model.max_depth}")
    print(f"Minimum Split Samples: {model.min_samples_split}")

    return model
# ==========================================================
# Evaluate Model
# ==========================================================

def evaluate_model(model, X_test, y_test):

    print("\n" + "=" * 70)
    print("MODEL EVALUATION")
    print("=" * 70)

    # Predict Test Data
    y_pred = model.predict(X_test)
    # Prediction probabilities

    probabilities = model.predict_proba(X_test)

    probability_df = pd.DataFrame(
    probabilities
)

    probability_df.to_csv(
    os.path.join(
        MODEL_FOLDER,
        "prediction_probabilities.csv"
    ),
    index=False
)

    # Evaluation Metrics
    accuracy = accuracy_score(y_test, y_pred)
    precision = precision_score(
        y_test,
        y_pred,
        average="weighted",
        zero_division=0
    )

    recall = recall_score(
        y_test,
        y_pred,
        average="weighted",
        zero_division=0
    )

    f1 = f1_score(
        y_test,
        y_pred,
        average="weighted",
        zero_division=0
    )

    # Print Metrics
    print(f"\nAccuracy           : {accuracy:.4f}")
    print(f"Precision          : {precision:.4f}")
    print(f"Recall             : {recall:.4f}")
    print(f"F1 Score           : {f1:.4f}")

    # Confusion Matrix
    cm = confusion_matrix(y_test, y_pred)

    print("\nConfusion Matrix")
    print(cm)

    # Classification Report
    report = classification_report(
        y_test,
        y_pred,
        zero_division=0
    )

    print("\nClassification Report")
    print(report)

    return {
        "accuracy": accuracy,
        "precision": precision,
        "recall": recall,
        "f1_score": f1,
        "confusion_matrix": cm,
        "classification_report": report,
        "predictions": y_pred
    }
# ==========================================================
# Save Model
# ==========================================================

def save_model(model, results, X_train):

    print("\nSaving Random Forest Files")

    # Save model
    joblib.dump(
        model,
        MODEL_PATH
    )


    # Save Metrics

    with open(METRICS_PATH,"w") as f:

        f.write("RANDOM FOREST PERFORMANCE\n")
        f.write("========================\n\n")

        f.write(
            f"Accuracy : {results['accuracy']:.4f}\n"
        )

        f.write(
            f"Precision : {results['precision']:.4f}\n"
        )

        f.write(
            f"Recall : {results['recall']:.4f}\n"
        )

        f.write(
            f"F1 Score : {results['f1_score']:.4f}\n"
        )


    # Save confusion matrix

    cm_df = pd.DataFrame(
    results["confusion_matrix"]
)

    cm_df.to_csv(
    CM_PATH,
    index=False
)


# Save Classification Report

    with open(REPORT_PATH, "w") as f:
        f.write(
            results["classification_report"]
    )

    print("\nClassification Report Saved Successfully!")


    # Confusion matrix image

    plt.figure(figsize=(7,5))

    sns.heatmap(
        cm_df,
        annot=True,
        fmt="d",
        cmap="Blues"
    )

    plt.title(
        "Random Forest Confusion Matrix"
    )

    plt.xlabel(
        "Predicted"
    )

    plt.ylabel(
        "Actual"
    )

    plt.tight_layout()

    plt.savefig(
        CM_IMAGE_PATH,
        dpi=300
    )

    plt.close()


    # Feature Importance

    importance = pd.DataFrame({

        "Feature":X_train.columns,

        "Importance":model.feature_importances_

    })


    importance = importance.sort_values(
        "Importance",
        ascending=False
    )


    importance.to_csv(
        FEATURE_PATH,
        index=False
    )


    plt.figure(figsize=(8,5))

    sns.barplot(
        data=importance,
        x="Importance",
        y="Feature"
    )

    plt.title(
        "Random Forest Feature Importance"
    )

    plt.tight_layout()

    plt.savefig(
        FEATURE_IMAGE_PATH,
        dpi=300
    )

    plt.close()


    # Model information

    model_info = {

        "algorithm":"Random Forest",

        "trees":200,

        "max_depth":10,

        "target":"malnutrition_risk"

    }


    joblib.dump(
        model_info,
        INFO_PATH
    )


    print("\nAll Random Forest Files Saved!")
# ==========================================================
# Main Function
# ==========================================================

def main():

    try:

        # Load Dataset
        df = load_dataset()

        # Split Dataset
        X_train, X_test, y_train, y_test = split_dataset(df)

        # Train Model
        model = train_model(X_train, y_train)

        # Evaluate Model
        results = evaluate_model(
            model,
            X_test,
            y_test
        )

        # Save Model
        save_model(
    model,
    results,
    X_train
)

        print("\n" + "=" * 70)
        print("RANDOM FOREST TRAINING COMPLETED SUCCESSFULLY")
        print("=" * 70)

    except Exception as e:

        print("\n" + "=" * 70)
        print("ERROR DURING MODEL TRAINING")
        print("=" * 70)

        print(f"\nError : {e}")


# ==========================================================
# Run Program
# ==========================================================

if __name__ == "__main__":
    main()