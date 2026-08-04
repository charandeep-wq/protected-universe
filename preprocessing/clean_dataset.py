import pandas as pd

# Load DHS Kids dataset
df = pd.read_stata(
    "dataset/IAKR7EFL.DTA",
    convert_categoricals=False
)

print("Dataset Loaded Successfully!")

# Select only required columns
selected_columns = [
    "caseid",
    "b19",
    "b4",
    "hw70",
    "hw71",
    "hw72",
    "v106",
    "v190",
    "v012"
]

clean_df = df[selected_columns].copy()

print("\nSelected Columns:")
print(clean_df.columns.tolist())

print("\nShape Before Cleaning:")
print(clean_df.shape)

# Replace DHS missing value codes with NaN
clean_df.replace(
    [99, 999, 9999, 99999, -99, -999],
    pd.NA,
    inplace=True
)

# Remove rows with missing target values
clean_df = clean_df.dropna(
    subset=["hw70", "hw71", "hw72"]
)

# Remove duplicate rows
clean_df = clean_df.drop_duplicates()

print("\nShape After Cleaning:")
print(clean_df.shape)

print("\nMissing Values:")
print(clean_df.isnull().sum())

# Save cleaned dataset
clean_df.to_csv(
    "dataset/clean_children_dataset.csv",
    index=False
)

print("\nClean dataset saved successfully!")
print("Location: dataset/clean_children_dataset.csv")