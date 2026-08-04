"""
============================================================
Exploratory Data Analysis (EDA) - Children Dataset
Major Project:
Malnutrition Risk Mapping & Intervention Recommender
============================================================
Author : Charandeep K S
============================================================
"""

import os
import pandas as pd
import os
import pandas as pd

from visualization import (
    plot_bar_chart,
    plot_pie_chart,
    plot_histogram,
    plot_boxplot,
    plot_scatter,
    plot_countplot,
    plot_heatmap
)

# ---------------------------------------------------------
# Load Dataset
# ---------------------------------------------------------

DATASET_PATH = "dataset/final_dataset.csv"

OUTPUT_FOLDER = "eda/outputs/children"
PLOT_FOLDER = "eda/plots/children"

os.makedirs(OUTPUT_FOLDER, exist_ok=True)
os.makedirs(PLOT_FOLDER, exist_ok=True)

print("=" * 70)
print("LOADING CHILDREN DATASET")
print("=" * 70)

df = pd.read_csv(DATASET_PATH)

print("\nDataset Loaded Successfully!")

# ---------------------------------------------------------
# Dataset Shape
# ---------------------------------------------------------

print("\n" + "=" * 70)
print("DATASET SHAPE")
print("=" * 70)

print(df.shape)

# ---------------------------------------------------------
# Column Names
# ---------------------------------------------------------

print("\n" + "=" * 70)
print("COLUMN NAMES")
print("=" * 70)

for column in df.columns:
    print(column)

# ---------------------------------------------------------
# Dataset Information
# ---------------------------------------------------------

print("\n" + "=" * 70)
print("DATASET INFORMATION")
print("=" * 70)

df.info()

# ---------------------------------------------------------
# Missing Values
# ---------------------------------------------------------

print("\n" + "=" * 70)
print("MISSING VALUES")
print("=" * 70)

print(df.isnull().sum())

# ---------------------------------------------------------
# Duplicate Records
# ---------------------------------------------------------

print("\n" + "=" * 70)
print("DUPLICATE RECORDS")
print("=" * 70)

print(df.duplicated().sum())

# ---------------------------------------------------------
# Data Types
# ---------------------------------------------------------

print("\n" + "=" * 70)
print("DATA TYPES")
print("=" * 70)

print(df.dtypes)

# ---------------------------------------------------------
# Statistical Summary
# ---------------------------------------------------------

print("\n" + "=" * 70)
print("STATISTICAL SUMMARY")
print("=" * 70)

print(df.describe())

# ---------------------------------------------------------
# Risk Distribution
# ---------------------------------------------------------

print("\n" + "=" * 70)
print("RISK DISTRIBUTION")
print("=" * 70)

print(df["malnutrition_risk"].value_counts())
# =========================================================
# VISUALIZATION SECTION
# =========================================================

print("\nGenerating Graphs...")

# ---------------------------------------------------------
# Risk Distribution (Bar)
# ---------------------------------------------------------

risk_counts = df["malnutrition_risk"].value_counts()

plot_bar_chart(
    data=risk_counts,
    title="Malnutrition Risk Distribution",
    xlabel="Risk Category",
    ylabel="Number of Children",
    save_folder=PLOT_FOLDER,
    file_name="risk_distribution.png"
)

# ---------------------------------------------------------
# Risk Distribution (Pie)
# ---------------------------------------------------------

plot_pie_chart(
    data=risk_counts,
    title="Malnutrition Risk Percentage",
    save_folder=PLOT_FOLDER,
    file_name="risk_pie_chart.png"
)

# ---------------------------------------------------------
# Age Distribution
# ---------------------------------------------------------

plot_histogram(
    column=df["b19"],
    title="Child Age Distribution",
    xlabel="Age (Months)",
    save_folder=PLOT_FOLDER,
    file_name="age_distribution.png"
)

# ---------------------------------------------------------
# Gender Distribution
# ---------------------------------------------------------

plot_countplot(
    dataframe=df,
    column="b4",
    title="Gender Distribution",
    xlabel="Gender",
    ylabel="Count",
    save_folder=PLOT_FOLDER,
    file_name="gender_distribution.png"
)

# ---------------------------------------------------------
# Mother's Education
# ---------------------------------------------------------

plot_countplot(
    dataframe=df,
    column="v106",
    title="Mother Education Level",
    xlabel="Education",
    ylabel="Count",
    save_folder=PLOT_FOLDER,
    file_name="education_distribution.png"
)

# ---------------------------------------------------------
# Wealth Index
# ---------------------------------------------------------

plot_countplot(
    dataframe=df,
    column="v190",
    title="Household Wealth Index",
    xlabel="Wealth Index",
    ylabel="Count",
    save_folder=PLOT_FOLDER,
    file_name="wealth_distribution.png"
)

# ---------------------------------------------------------
# HAZ
# ---------------------------------------------------------

plot_histogram(
    column=df["hw70"],
    title="Height-for-Age Z Score",
    xlabel="HAZ",
    save_folder=PLOT_FOLDER,
    file_name="haz_histogram.png"
)

plot_boxplot(
    column=df["hw70"],
    title="HAZ Boxplot",
    ylabel="HAZ",
    save_folder=PLOT_FOLDER,
    file_name="haz_boxplot.png"
)

# ---------------------------------------------------------
# WAZ
# ---------------------------------------------------------

plot_histogram(
    column=df["hw71"],
    title="Weight-for-Age Z Score",
    xlabel="WAZ",
    save_folder=PLOT_FOLDER,
    file_name="waz_histogram.png"
)

plot_boxplot(
    column=df["hw71"],
    title="WAZ Boxplot",
    ylabel="WAZ",
    save_folder=PLOT_FOLDER,
    file_name="waz_boxplot.png"
)

# ---------------------------------------------------------
# WHZ
# ---------------------------------------------------------

plot_histogram(
    column=df["hw72"],
    title="Weight-for-Height Z Score",
    xlabel="WHZ",
    save_folder=PLOT_FOLDER,
    file_name="whz_histogram.png"
)

plot_boxplot(
    column=df["hw72"],
    title="WHZ Boxplot",
    ylabel="WHZ",
    save_folder=PLOT_FOLDER,
    file_name="whz_boxplot.png"
)

# ---------------------------------------------------------
# Scatter Plot
# ---------------------------------------------------------

plot_scatter(
    x=df["hw70"],
    y=df["hw71"],
    title="HAZ vs WAZ",
    xlabel="HAZ",
    ylabel="WAZ",
    save_folder=PLOT_FOLDER,
    file_name="scatter_haz_waz.png"
)

# ---------------------------------------------------------
# Correlation Heatmap
# ---------------------------------------------------------

plot_heatmap(
    dataframe=df,
    title="Correlation Heatmap",
    save_folder=PLOT_FOLDER,
    file_name="correlation_heatmap.png"
)

print("\nAll graphs generated successfully.")

# ---------------------------------------------------------
# Save Summary Report
# ---------------------------------------------------------

summary_file = os.path.join(
    OUTPUT_FOLDER,
    "children_summary.txt"
)

with open(summary_file, "w") as report:

    report.write("=" * 70 + "\n")
    report.write("CHILDREN DATASET SUMMARY\n")
    report.write("=" * 70 + "\n\n")

    report.write(f"Dataset Shape : {df.shape}\n\n")

    report.write("Columns\n")
    report.write("----------------------\n")

    for column in df.columns:
        report.write(column + "\n")

    report.write("\n")

    report.write("Missing Values\n")
    report.write("----------------------\n")
    report.write(df.isnull().sum().to_string())

    report.write("\n\n")

    report.write("Duplicate Records\n")
    report.write("----------------------\n")
    report.write(str(df.duplicated().sum()))

    report.write("\n\n")

    report.write("Statistical Summary\n")
    report.write("----------------------\n")
    report.write(df.describe().to_string())

    report.write("\n\n")

    report.write("Risk Distribution\n")
    report.write("----------------------\n")
    report.write(df["malnutrition_risk"].value_counts().to_string())

print("\n")
print("=" * 70)
print("SUMMARY REPORT SAVED SUCCESSFULLY")
print(summary_file)
print("=" * 70)