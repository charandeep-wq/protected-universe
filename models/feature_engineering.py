"""
============================================================
FEATURE ENGINEERING

Major Project:
Malnutrition Risk Mapping & Intervention Recommender

Purpose:
Create meaningful health, nutrition, age, and socioeconomic
features from the original ML dataset.

Input:
dataset/ml_dataset.csv

Output:
dataset/engineered_ml_dataset.csv
============================================================
"""

import os
import pandas as pd


# ==========================================================
# PROJECT PATHS
# ==========================================================

BASE_DIR = os.path.dirname(
    os.path.dirname(
        os.path.abspath(__file__)
    )
)

INPUT_PATH = os.path.join(
    BASE_DIR,
    "dataset",
    "ml_dataset.csv"
)

OUTPUT_PATH = os.path.join(
    BASE_DIR,
    "dataset",
    "engineered_ml_dataset.csv"
)


# ==========================================================
# LOAD DATASET
# ==========================================================

def load_dataset():

    print("\n" + "=" * 70)
    print("LOADING ORIGINAL ML DATASET")
    print("=" * 70)

    if not os.path.exists(INPUT_PATH):

        raise FileNotFoundError(
            f"\nDataset not found:\n{INPUT_PATH}"
        )

    df = pd.read_csv(INPUT_PATH)

    print("\nDataset loaded successfully!")

    print(f"Original dataset shape: {df.shape}")

    return df


# ==========================================================
# CREATE ENGINEERED FEATURES
# ==========================================================

def create_features(df):

    print("\n" + "=" * 70)
    print("CREATING ENGINEERED FEATURES")
    print("=" * 70)

    df = df.copy()

    # ------------------------------------------------------
    # 1. CHILD AGE GROUP
    # b19 = child's age in months
    # ------------------------------------------------------

    df["child_age_group"] = pd.cut(

        df["b19"],

        bins=[-1, 11, 23, 59],

        labels=[0, 1, 2]

    ).astype(int)

    # 0 = 0–11 months
    # 1 = 12–23 months
    # 2 = 24–59 months


    # ------------------------------------------------------
    # 2. MATERNAL AGE GROUP
    # v012 = mother's age
    # ------------------------------------------------------

    df["maternal_age_group"] = pd.cut(

        df["v012"],

        bins=[0, 19, 34, 100],

        labels=[0, 1, 2]

    ).astype(int)

    # 0 = below 20 years
    # 1 = 20–34 years
    # 2 = 35 years and above


    # ------------------------------------------------------
    # 3. STUNTING INDICATOR
    # hw70 = height-for-age Z-score
    # ------------------------------------------------------

    df["stunting_indicator"] = (

        df["hw70"] < -2

    ).astype(int)


    # ------------------------------------------------------
    # 4. WASTING INDICATOR
    # hw71 = weight-for-height Z-score
    # ------------------------------------------------------

    df["wasting_indicator"] = (

        df["hw71"] < -2

    ).astype(int)


    # ------------------------------------------------------
    # 5. UNDERWEIGHT INDICATOR
    # hw72 = weight-for-age Z-score
    # ------------------------------------------------------

    df["underweight_indicator"] = (

        df["hw72"] < -2

    ).astype(int)


    # ------------------------------------------------------
    # 6. NUTRITIONAL PROBLEM COUNT
    # Number of nutrition indicators below -2
    # ------------------------------------------------------

    df["nutrition_problem_count"] = (

        df["stunting_indicator"]

        + df["wasting_indicator"]

        + df["underweight_indicator"]

    )


    # ------------------------------------------------------
    # 7. AVERAGE NUTRITION SCORE
    # ------------------------------------------------------

    df["average_nutrition_score"] = (

        df["hw70"]

        + df["hw71"]

        + df["hw72"]

    ) / 3


    # ------------------------------------------------------
    # 8. MINIMUM NUTRITION Z-SCORE
    # ------------------------------------------------------

    df["minimum_nutrition_score"] = (

        df[["hw70", "hw71", "hw72"]]

        .min(axis=1)

    )


    # ------------------------------------------------------
    # 9. SEVERE MALNUTRITION INDICATOR
    # Any nutritional Z-score below -3
    # ------------------------------------------------------

    df["severe_malnutrition_indicator"] = (

        (
            df["hw70"] < -3
        )

        |

        (
            df["hw71"] < -3
        )

        |

        (
            df["hw72"] < -3
        )

    ).astype(int)


    # ------------------------------------------------------
    # 10. SOCIOECONOMIC SCORE
    # v106 = maternal education
    # v190 = wealth index
    # ------------------------------------------------------

    df["socioeconomic_score"] = (

        df["v106"]

        + df["v190"]

    )


    # ------------------------------------------------------
    # 11. CHILD SEX
    # b4 values are already numeric
    # ------------------------------------------------------

    df["male_child"] = (

        df["b4"] == 1

    ).astype(int)


    print("\nEngineered features created successfully!")

    print("\nNew features:")

    new_features = [

        "child_age_group",

        "maternal_age_group",

        "stunting_indicator",

        "wasting_indicator",

        "underweight_indicator",

        "nutrition_problem_count",

        "average_nutrition_score",

        "minimum_nutrition_score",

        "severe_malnutrition_indicator",

        "socioeconomic_score",

        "male_child"

    ]

    for feature in new_features:

        print(f"✓ {feature}")

    return df


# ==========================================================
# VALIDATE ENGINEERED DATASET
# ==========================================================

def validate_dataset(df):

    print("\n" + "=" * 70)
    print("VALIDATING ENGINEERED DATASET")
    print("=" * 70)

    print(f"\nDataset shape: {df.shape}")

    print("\nMissing values:")

    print(df.isnull().sum())

    if df.isnull().sum().sum() > 0:

        raise ValueError(
            "\nEngineered dataset contains missing values."
        )

    print("\nValidation completed successfully!")


# ==========================================================
# SAVE ENGINEERED DATASET
# ==========================================================

def save_dataset(df):

    print("\n" + "=" * 70)
    print("SAVING ENGINEERED DATASET")
    print("=" * 70)

    df.to_csv(

        OUTPUT_PATH,

        index=False

    )

    print("\nEngineered dataset saved successfully!")

    print(f"\nLocation:\n{OUTPUT_PATH}")

    print(f"\nFinal dataset shape: {df.shape}")


# ==========================================================
# MAIN FUNCTION
# ==========================================================

def main():

    print("\n" + "=" * 70)

    print(
        "MALNUTRITION FEATURE ENGINEERING"
    )

    print("=" * 70)

    # Load original dataset

    df = load_dataset()

    # Create new features

    engineered_df = create_features(df)

    # Validate dataset

    validate_dataset(engineered_df)

    # Save dataset

    save_dataset(engineered_df)

    print("\n" + "=" * 70)

    print(
        "FEATURE ENGINEERING COMPLETED SUCCESSFULLY"
    )

    print("=" * 70)


# ==========================================================
# EXECUTE PROGRAM
# ==========================================================

if __name__ == "__main__":

    main()