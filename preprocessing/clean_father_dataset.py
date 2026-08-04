import pandas as pd
import numpy as np

print("=" * 70)
print("CLEANING DHS FATHER DATASET (MEMORY EFFICIENT)")
print("=" * 70)

# File path
file_path = "dataset/IAMR7EFL.DTA"

# Required columns
required_columns = [
    "caseid",   # Father's ID
    "mv012",    # Father's age
    "mv106",    # Father's education
    "mv190",    # Wealth index
    "mv714",    # Working status
    "mv731",    # Occupation
    "mv501"     # Marital status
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

        print(f"Processing Chunk {chunk_number}...")

        # Keep only available columns
        available = [col for col in required_columns if col in chunk.columns]
        chunk = chunk[available].copy()

        # Replace DHS missing codes
        chunk.replace(
            [9996, 9997, 9998, 9999],
            np.nan,
            inplace=True
        )

        # Fill missing numeric values with median
        for col in chunk.columns:
            if pd.api.types.is_numeric_dtype(chunk[col]):
                chunk[col] = chunk[col].fillna(chunk[col].median())

        chunks.append(chunk)
        chunk_number += 1

    # Merge all chunks
    father_df = pd.concat(chunks, ignore_index=True)

    # Remove duplicate rows
    father_df.drop_duplicates(inplace=True)

    print("\nDataset Shape:")
    print(father_df.shape)

    print("\nMissing Values:")
    print(father_df.isnull().sum())

    # Save cleaned dataset
    father_df.to_csv(
        "dataset/clean_father_dataset.csv",
        index=False
    )

    print("\n" + "=" * 70)
    print("SUCCESS!")
    print("Father dataset cleaned successfully.")
    print("Saved as: dataset/clean_father_dataset.csv")
    print("=" * 70)

except Exception as e:
    print("\nERROR:")
    print(e)