import pandas as pd
import matplotlib.pyplot as plt

# Load dataset
df = pd.read_csv("dataset/final_dataset.csv")

print("="*60)
print("DATASET INFORMATION")
print("="*60)

print("\nShape of Dataset:")
print(df.shape)

print("\nColumns:")
print(df.columns)

print("\nFirst 5 Records:")
print(df.head())

print("\nMissing Values:")
print(df.isnull().sum())

print("\nStatistical Summary:")
print(df.describe())

print("\nRisk Distribution:")
print(df["malnutrition_risk"].value_counts())

# -------------------------
# Graph 1
# Risk Distribution
# -------------------------

plt.figure(figsize=(8,5))
df["malnutrition_risk"].value_counts().plot(kind="bar")

plt.title("Malnutrition Risk Distribution")
plt.xlabel("Risk Category")
plt.ylabel("Number of Children")

plt.tight_layout()
plt.show()
