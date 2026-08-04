"""
============================================================
EDA - Father Dataset
Major Project: Malnutrition Risk Mapping & Intervention
============================================================
"""

import os
import pandas as pd

from visualization import (
    plot_histogram,
    plot_boxplot,
    plot_countplot,
    plot_heatmap,
    plot_scatter
)

# ==========================================================
# Paths
# ==========================================================

DATASET_PATH = "dataset/clean_father_dataset.csv"

OUTPUT_FOLDER = "eda/outputs/father"
PLOT_FOLDER = "eda/plots/father"

os.makedirs(OUTPUT_FOLDER, exist_ok=True)
os.makedirs(PLOT_FOLDER, exist_ok=True)

# ==========================================================
# Load Dataset
# ==========================================================

print("="*70)
print("LOADING FATHER DATASET")
print("="*70)

df = pd.read_csv(DATASET_PATH)

print("\nDataset Loaded Successfully!")

# ==========================================================
# Dataset Information
# ==========================================================

print("\nShape :", df.shape)

print("\nColumns")
print(df.columns.tolist())

print("\nMissing Values")
print(df.isnull().sum())

print("\nDuplicate Rows")
print(df.duplicated().sum())

print("\nStatistics")
print(df.describe())

# ==========================================================
# Visualizations
# ==========================================================

print("\nGenerating Father Graphs...")

# Age Distribution
plot_histogram(
    df["mv012"],
    "Father Age Distribution",
    "Age",
    PLOT_FOLDER,
    "age_distribution.png"
)

# Education
plot_countplot(
    df,
    "mv106",
    "Education Level",
    "Education",
    "Count",
    PLOT_FOLDER,
    "education_distribution.png"
)

# Wealth
plot_countplot(
    df,
    "mv190",
    "Wealth Index",
    "Wealth",
    "Count",
    PLOT_FOLDER,
    "wealth_distribution.png"
)

# Employment
plot_countplot(
    df,
    "mv714",
    "Employment Status",
    "Employment",
    "Count",
    PLOT_FOLDER,
    "employment_distribution.png"
)

# Marital Status
plot_countplot(
    df,
    "mv501",
    "Marital Status",
    "Status",
    "Count",
    PLOT_FOLDER,
    "marital_status.png"
)

# Occupation
plot_histogram(
    df["mv731"],
    "Occupation Code Distribution",
    "Occupation Code",
    PLOT_FOLDER,
    "occupation_distribution.png"
)

# Age Boxplot
plot_boxplot(
    df["mv012"],
    "Father Age Boxplot",
    "Age",
    PLOT_FOLDER,
    "age_boxplot.png"
)

# Scatter Plot
plot_scatter(
    df["mv012"],
    df["mv190"],
    "Age vs Wealth",
    "Age",
    "Wealth",
    PLOT_FOLDER,
    "scatter_age_wealth.png"
)

# Correlation Heatmap
plot_heatmap(
    df,
    "Father Dataset Correlation",
    PLOT_FOLDER,
    "correlation_heatmap.png"
)

# ==========================================================
# Save Summary
# ==========================================================

summary = os.path.join(
    OUTPUT_FOLDER,
    "father_summary.txt"
)

with open(summary, "w") as f:

    f.write("="*70+"\n")
    f.write("FATHER DATASET SUMMARY\n")
    f.write("="*70+"\n\n")

    f.write(f"Shape : {df.shape}\n\n")

    f.write("Columns\n")
    f.write(str(df.columns.tolist()))

    f.write("\n\nMissing Values\n")
    f.write(df.isnull().sum().to_string())

    f.write("\n\nStatistics\n")
    f.write(df.describe().to_string())

print("\n"+"="*70)
print("Father EDA Completed Successfully")
print("="*70)