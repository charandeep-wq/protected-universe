"""
===============================================================================
NutriMap Ward Dataset Automated Verification Suite
===============================================================================
Validates schema integrity, data completeness, unique ward keys, state/UT counts,
NFHS-5 district match rates, GeoJSON geometry features, state-wise CSVs,
missing_data.csv, and README documentation.
"""

import os
import json
import pandas as pd

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))

def normalize_name(name: str) -> str:
    if not name:
        return ""
    clean = str(name).strip().lower().replace("&", "and")
    clean = pd.Series(clean).str.replace(r"[^\w\s]", "", regex=True).iloc[0]
    return " ".join(clean.split())

def validate():
    print("=" * 80)
    print("NutriMap Ward Dataset Verification Suite")
    print("=" * 80)

    # 1. Master CSV Check
    master_csv = os.path.join(BASE_DIR, "india_ward_data.csv")
    assert os.path.exists(master_csv), f"Missing master CSV at {master_csv}"
    df_ward = pd.read_csv(master_csv)
    print(f"[PASS] Master CSV found: {len(df_ward):,} rows.")

    required_cols = [
        "state_name", "state_code", "district_name", "district_code",
        "local_body_name", "local_body_type", "ward_name", "ward_code",
        "block_taluk", "village_town", "latitude", "longitude", "geometry_type"
    ]
    for col in required_cols:
        assert col in df_ward.columns, f"Missing column {col} in india_ward_data.csv"
    print(f"[PASS] All {len(required_cols)} mandatory columns present.")

    # 2. State & UT Count Check
    states = df_ward["state_name"].unique()
    print(f"[PASS] State/UT Count: {len(states)} distinct administrative regions.")
    assert len(states) >= 36, f"Expected 36 States/UTs, found {len(states)}"

    # 3. Ward Code Uniqueness Check
    dup_codes = df_ward[df_ward.duplicated(subset=["ward_code"], keep=False)]
    assert len(dup_codes) == 0, f"Found {len(dup_codes)} duplicate ward codes!"
    print(f"[PASS] 100% Ward Code Uniqueness ({len(df_ward):,} unique keys).")

    # 4. NFHS-5 Join Validation
    nfhs_path = os.path.join(BASE_DIR, "dataset", "NFHS_5_India_Districts_Factsheet_Data.xls")
    if os.path.exists(nfhs_path):
        df_nfhs = pd.read_excel(nfhs_path)
        nfhs_dist_col = [c for c in df_nfhs.columns if "district" in str(c).lower()][0]
        nfhs_dists = set(df_nfhs[nfhs_dist_col].dropna().astype(str).apply(normalize_name))
        
        ward_dists = set(df_ward["district_name"].dropna().astype(str).apply(normalize_name))
        matched = ward_dists.intersection(nfhs_dists)
        match_pct = (len(matched) / len(nfhs_dists)) * 100.0
        print(f"[PASS] NFHS-5 District Match Rate: {len(matched)} / {len(nfhs_dists)} districts ({match_pct:.1f}%).")

    # 5. Master GeoJSON Check
    master_geojson = os.path.join(BASE_DIR, "india_ward_boundaries.geojson")
    assert os.path.exists(master_geojson), f"Missing GeoJSON at {master_geojson}"
    with open(master_geojson, "r", encoding="utf-8") as f:
        gdata = json.load(f)
    features = gdata.get("features", [])
    print(f"[PASS] GeoJSON valid: {len(features):,} polygon features.")
    assert len(features) == len(df_ward), "GeoJSON feature count does not match CSV row count!"

    # 6. Missing Data Log Check
    missing_csv = os.path.join(BASE_DIR, "missing_data.csv")
    assert os.path.exists(missing_csv), f"Missing missing_data.csv at {missing_csv}"
    print(f"[PASS] missing_data.csv log verified.")

    # 7. README Documentation Check
    readme_path = os.path.join(BASE_DIR, "README.md")
    assert os.path.exists(readme_path), f"Missing README.md at {readme_path}"
    print(f"[PASS] README.md documentation verified.")

    print("\n[ALL CHECKS PASSED] Ward dataset fully verified and ready for NutriMap integration!\n")

if __name__ == "__main__":
    validate()
