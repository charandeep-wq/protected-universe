import pandas as pd

reader = pd.read_stata(
    "dataset/IAMR7EFL.DTA",
    convert_categoricals=False,
    chunksize=1000
)

first_chunk = next(reader)

print("Total Columns:", len(first_chunk.columns))

print("\nFirst 50 Columns:\n")

for col in first_chunk.columns[:50]:
    print(col)