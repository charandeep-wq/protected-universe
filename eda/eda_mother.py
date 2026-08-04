"""
============================================================
EDA - Mother Dataset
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

DATASET_PATH = "dataset/clean_mother_dataset.csv"

OUTPUT_FOLDER = "eda/outputs/mother"
PLOT_FOLDER = "eda/plots/mother"

os.makedirs(OUTPUT_FOLDER, exist_ok=True)
os.makedirs(PLOT_FOLDER, exist_ok=True)

# ==========================================================
# Load Dataset
# ==========================================================

print("=" * 70)
print("LOADING MOTHER DATASET")
print("=" * 70)

df = pd.read_csv(DATASET_PATH)

print("\nDataset Loaded Successfully!")

# ==========================================================
# Dataset Information
# ==========================================================

print("\nShape:", df.shape)

print("\nColumns:")
print(df.columns.tolist())

print("\nMissing Values:")
print(df.isnull().sum())

print("\nDuplicate Rows:")
print(df.duplicated().sum())

print("\nStatistics:")
print(df.describe())

# ==========================================================
# Graphs
# ==========================================================

print("\nGenerating Mother Dataset Graphs...")

# Mother's Age
plot_histogram(
    df["v012"],
    "Mother Age Distribution",
    "Age",
    PLOT_FOLDER,
    "age_distribution.png"
)

# Education
plot_countplot(
    df,
    "v106",
    "Mother Education",
    "Education",
    "Count",
    PLOT_FOLDER,
    "education_distribution.png"
)

# Wealth
plot_countplot(
    df,
    "v190",
    "Wealth Index",
    "Wealth",
    "Count",
    PLOT_FOLDER,
    "wealth_distribution.png"
)

# BMI
plot_histogram(
    df["v445"],
    "BMI Distribution",
    "BMI",
    PLOT_FOLDER,
    "bmi_distribution.png"
)

plot_boxplot(
    df["v445"],
    "BMI Boxplot",
    "BMI",
    PLOT_FOLDER,
    "bmi_boxplot.png"
)

# Number of Children
plot_histogram(
    df["v201"],
    "Number of Children",
    "Children",
    PLOT_FOLDER,
    "children_distribution.png"
)

# Employment
plot_countplot(
    df,
    "v714",
    "Employment Status",
    "Employment",
    "Count",
    PLOT_FOLDER,
    "employment_distribution.png"
)

# Scatter Plot
plot_scatter(
    df["v012"],
    df["v445"],
    "Mother Age vs BMI",
    "Age",
    "BMI",
    PLOT_FOLDER,
    "scatter_age_bmi.png"
)

# Correlation Heatmap
plot_heatmap(
    df,
    "Mother Dataset Correlation",
    PLOT_FOLDER,
    "correlation_heatmap.png"
)

# ==========================================================
# Save Summary
# ==========================================================

summary = os.path.join(
    OUTPUT_FOLDER,
    "mother_summary.txt"
)

with open(summary, "w") as f:

    f.write("=" * 70 + "\n")
    f.write("MOTHER DATASET SUMMARY\n")
    f.write("=" * 70 + "\n\n")

    f.write(f"Shape : {df.shape}\n\n")

    f.write("Columns\n")
    f.write(str(df.columns.tolist()))

    f.write("\n\nMissing Values\n")
    f.write(df.isnull().sum().to_string())

    f.write("\n\nStatistics\n")
    f.write(df.describe().to_string())

print("\n" + "=" * 70)
print("Mother EDA Completed Successfully")
print("=" * 70)