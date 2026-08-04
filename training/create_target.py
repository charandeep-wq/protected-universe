import pandas as pd
import numpy as np

# Load cleaned dataset
df = pd.read_csv("dataset/clean_children_dataset.csv")

print("Dataset Loaded Successfully!")
print("Shape:", df.shape)

# Replace DHS missing codes
missing_codes = [9996, 9997, 9998, 9999]

for col in ["hw70", "hw71", "hw72"]:
    df[col] = df[col].replace(missing_codes, np.nan)

# Remove rows where any nutrition score is missing
df = df.dropna(subset=["hw70", "hw71", "hw72"])

# Convert to actual Z-scores
df["hw70"] = df["hw70"] / 100
df["hw71"] = df["hw71"] / 100
df["hw72"] = df["hw72"] / 100

# Create risk category
def classify_risk(row):
    if row["hw70"] < -3 or row["hw71"] < -3 or row["hw72"] < -3:
        return "High Risk"
    elif row["hw70"] < -2 or row["hw71"] < -2 or row["hw72"] < -2:
        return "Moderate Risk"
    else:
        return "Low Risk"

df["malnutrition_risk"] = df.apply(classify_risk, axis=1)

print("\nRisk Distribution")
print(df["malnutrition_risk"].value_counts())

# Save final dataset
df.to_csv("dataset/final_dataset.csv", index=False)

print("\nFinal dataset saved successfully!")
print("Location: dataset/final_dataset.csv")