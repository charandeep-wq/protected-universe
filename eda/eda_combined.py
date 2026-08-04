"""
============================================================
COMBINED EDA
Major Project: Malnutrition Risk Mapping & Intervention
============================================================
"""

import os
import pandas as pd

from visualization import (
    plot_histogram,
    plot_countplot,
    plot_heatmap,
    plot_scatter
)

# ==========================================================
# Paths
# ==========================================================

DATASET_PATH = "dataset/final_dataset.csv"

OUTPUT_FOLDER = "eda/outputs/combined"
PLOT_FOLDER = "eda/plots/combined"

os.makedirs(OUTPUT_FOLDER, exist_ok=True)
os.makedirs(PLOT_FOLDER, exist_ok=True)


# ==========================================================
# Load Dataset
# ==========================================================

print("="*70)
print("LOADING FINAL COMBINED DATASET")
print("="*70)

df = pd.read_csv(DATASET_PATH)

print("\nDataset Loaded Successfully")


# ==========================================================
# Dataset Overview
# ==========================================================

print("\nDataset Shape:")
print(df.shape)

print("\nColumns:")
print(df.columns.tolist())

print("\nMissing Values:")
print(df.isnull().sum())

print("\nDuplicate Rows:")
print(df.duplicated().sum())


print("\nStatistical Summary:")
print(df.describe())


# ==========================================================
# Target Variable Analysis
# ==========================================================

print("\nRisk Distribution")

if "malnutrition_risk" in df.columns:

    print(df["malnutrition_risk"].value_counts())


    plot_countplot(
        df,
        "malnutrition_risk",
        "Malnutrition Risk Distribution",
        "Risk Category",
        "Number of Children",
        PLOT_FOLDER,
        "risk_distribution.png"
    )


# ==========================================================
# Child Information
# ==========================================================


# Age Distribution

if "b19" in df.columns:

    plot_histogram(
        df["b19"],
        "Child Age Distribution",
        "Age in Months",
        PLOT_FOLDER,
        "child_age_distribution.png"
    )


# Gender Distribution

if "b4" in df.columns:

    plot_countplot(
        df,
        "b4",
        "Child Gender Distribution",
        "Gender",
        "Count",
        PLOT_FOLDER,
        "gender_distribution.png"
    )



# ==========================================================
# Mother Information
# ==========================================================


# Education

if "v106" in df.columns:

    plot_countplot(
        df,
        "v106",
        "Mother Education Distribution",
        "Education Level",
        "Count",
        PLOT_FOLDER,
        "mother_education.png"
    )


# Wealth

if "v190" in df.columns:

    plot_countplot(
        df,
        "v190",
        "Household Wealth Distribution",
        "Wealth Index",
        "Count",
        PLOT_FOLDER,
        "wealth_distribution.png"
    )



# ==========================================================
# Nutrition Indicators
# ==========================================================


# Height for Age

if "hw70" in df.columns:

    plot_histogram(
        df["hw70"],
        "Height For Age Z Score",
        "HAZ",
        PLOT_FOLDER,
        "haz_distribution.png"
    )


# Weight for Age

if "hw71" in df.columns:

    plot_histogram(
        df["hw71"],
        "Weight For Age Z Score",
        "WAZ",
        PLOT_FOLDER,
        "waz_distribution.png"
    )


# Weight for Height

if "hw72" in df.columns:

    plot_histogram(
        df["hw72"],
        "Weight For Height Z Score",
        "WHZ",
        PLOT_FOLDER,
        "whz_distribution.png"
    )



# ==========================================================
# Relationship Analysis
# ==========================================================


numeric_df = df.select_dtypes(
    include=['int64','float64']
)


plot_heatmap(
    numeric_df,
    "Combined Dataset Correlation Heatmap",
    PLOT_FOLDER,
    "correlation_heatmap.png"
)



# HAZ vs WAZ relationship

if "hw70" in df.columns and "hw71" in df.columns:

    plot_scatter(
        df["hw70"],
        df["hw71"],
        "HAZ vs WAZ Relationship",
        "HAZ",
        "WAZ",
        PLOT_FOLDER,
        "scatter_haz_waz.png"
    )


# ==========================================================
# Save Report
# ==========================================================


summary_file = os.path.join(
    OUTPUT_FOLDER,
    "combined_summary.txt"
)


with open(summary_file,"w") as f:

    f.write("="*70+"\n")
    f.write("COMBINED DATASET EDA REPORT\n")
    f.write("="*70+"\n\n")


    f.write(
        f"Dataset Shape : {df.shape}\n\n"
    )


    f.write(
        "Columns:\n"
    )

    f.write(
        str(df.columns.tolist())
    )


    f.write("\n\nMissing Values:\n")

    f.write(
        df.isnull().sum().to_string()
    )


    f.write("\n\nStatistics:\n")

    f.write(
        df.describe().to_string()
    )


print("\n"+"="*70)
print("COMBINED EDA COMPLETED SUCCESSFULLY")
print("="*70)