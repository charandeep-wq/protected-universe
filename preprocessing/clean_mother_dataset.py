import pandas as pd
import numpy as np

print("=" * 70)
print("CLEANING DHS MOTHER DATASET (MEMORY EFFICIENT)")
print("=" * 70)

# File path
file_path = "dataset/IAIR7EFL.DTA"

# Columns required for the project
required_columns = [
    "caseid",
    "v012",   # Mother's age
    "v106",   # Mother's education
    "v190",   # Wealth index
    "v445",   # BMI
    "v201",   # Number of children
    "v714"    # Working status
]

chunks = []
chunk_number = 1

try:
    # Read dataset in chunks
    reader = pd.read_stata(
        file_path,
        convert_categoricals=False,
        chunksize=10000
    )

    for chunk in reader:

        print(f"Processing Chunk {chunk_number} ...")

        # Keep only available columns
        available = [c for c in required_columns if c in chunk.columns]

        chunk = chunk[available].copy()

        # Replace DHS missing codes
        chunk.replace(
            [9996, 9997, 9998, 9999],
            np.nan,
            inplace=True
        )

        # Fill missing numeric values
        for col in chunk.columns:
            if pd.api.types.is_numeric_dtype(chunk[col]):
                chunk[col] = chunk[col].fillna(chunk[col].median())

        chunks.append(chunk)

        chunk_number += 1

    # Merge all chunks
    mother_df = pd.concat(chunks, ignore_index=True)

    # Remove duplicate records
    mother_df.drop_duplicates(inplace=True)

    print("\nDataset Shape")
    print(mother_df.shape)

    print("\nMissing Values")
    print(mother_df.isnull().sum())

    # Save cleaned dataset
    mother_df.to_csv(
        "dataset/clean_mother_dataset.csv",
        index=False
    )

    print("\nSUCCESS!")
    print("Clean Mother Dataset Saved")
    print("Location : dataset/clean_mother_dataset.csv")

except Exception as e:
    print("\nERROR")
    print(e)