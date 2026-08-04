"""
============================================================
Create Intervention Dataset
Major Project: Malnutrition Risk Mapping & Intervention

Purpose:
Generate intervention labels based on predicted
malnutrition risk and child growth indicators.

Output:
dataset/intervention_dataset.csv
============================================================
"""

import os
import pandas as pd


# ==========================================================
# Intervention Classes
# ==========================================================

GROWTH_MONITORING = 0
NUTRITION_COUNSELLING = 1
ICDS_SUPPLEMENTARY_NUTRITION = 2
THERAPEUTIC_FEEDING = 3
HOSPITAL_REFERRAL = 4


INTERVENTION_LABELS = {

    GROWTH_MONITORING:
        "Growth Monitoring",

    NUTRITION_COUNSELLING:
        "Nutrition Counselling",

    ICDS_SUPPLEMENTARY_NUTRITION:
        "ICDS Supplementary Nutrition",

    THERAPEUTIC_FEEDING:
        "Therapeutic Feeding",

    HOSPITAL_REFERRAL:
        "Hospital Referral & Intensive Follow-up"
}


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
    "final_dataset.csv"
)


OUTPUT_PATH = os.path.join(
    BASE_DIR,
    "dataset",
    "intervention_dataset.csv"
)



# ==========================================================
# Load Dataset
# ==========================================================

def load_dataset():

    print("\n" + "=" * 70)
    print("LOADING FINAL DATASET")
    print("=" * 70)


    if not os.path.exists(DATASET_PATH):

        raise FileNotFoundError(
            f"Dataset not found: {DATASET_PATH}"
        )


    df = pd.read_csv(DATASET_PATH)


    print("\nDataset Loaded Successfully!")
    print(f"Dataset Shape : {df.shape}")


    print("\nMalnutrition Risk Values:")
    print(df["malnutrition_risk"].unique())


    print("\nRisk Count:")
    print(df["malnutrition_risk"].value_counts())


    return df


# ==========================================================
# Dataset Validation
# ==========================================================

def validate_dataset(df):

    required_columns = [

        "malnutrition_risk",
        "hw70",
        "hw71",
        "hw72"

    ]


    for column in required_columns:

        if column not in df.columns:

            raise Exception(
                f"Missing required column: {column}"
            )


    print("\nDataset Validation Completed!")



# ==========================================================
# Intervention Recommendation Logic
# ==========================================================

def assign_intervention(row):

    risk = row["malnutrition_risk"]

    haz = row["hw70"]   # Height-for-age Z score
    waz = row["hw71"]   # Weight-for-age Z score
    whz = row["hw72"]   # Weight-for-height Z score


    # ------------------------------------------------------
    # HIGH RISK CHILDREN
    # ------------------------------------------------------

    if risk == "High Risk":

        # Severe stunting or severe underweight
        if haz <= -3 or waz <= -3:

            return HOSPITAL_REFERRAL


        # Severe wasting
        elif whz <= -3:

            return THERAPEUTIC_FEEDING


        else:

            return ICDS_SUPPLEMENTARY_NUTRITION



    # ------------------------------------------------------
    # MODERATE RISK CHILDREN
    # ------------------------------------------------------

    elif risk == "Moderate Risk":

        if whz <= -2:

            return ICDS_SUPPLEMENTARY_NUTRITION


        else:

            return NUTRITION_COUNSELLING



    # ------------------------------------------------------
    # LOW RISK CHILDREN
    # ------------------------------------------------------

    elif risk == "Low Risk":

        return GROWTH_MONITORING


    else:

        return NUTRITION_COUNSELLING


# ==========================================================
# Create Intervention Column
# ==========================================================

def create_intervention_dataset(df):

    print("\nCreating Intervention Labels...")


    # Create numeric intervention class
    df["intervention_prediction"] = df.apply(
        assign_intervention,
        axis=1
    )


    # Create readable intervention name
    df["intervention_name"] = (
        df["intervention_prediction"]
        .map(INTERVENTION_LABELS)
    )


    return df

# ==========================================================
# Save Dataset
# ==========================================================

def save_dataset(df):


    df.to_csv(
        OUTPUT_PATH,
        index=False
    )


    print("\nIntervention Dataset Created Successfully!")

    print("\nSaved Location:")
    print(OUTPUT_PATH)



    print("\nIntervention Distribution:")


    distribution = (
    df["intervention_name"]
    .value_counts()
    )



    print(distribution)
    print("\nDataset Columns:")
    print(df.columns.tolist())



# ==========================================================
# Main Function
# ==========================================================

def main():


    df = load_dataset()


    validate_dataset(df)


    df = create_intervention_dataset(df)


    save_dataset(df)



# ==========================================================
# Program Execution
# ==========================================================

if __name__ == "__main__":

    main()