"""
============================================================
NutriMap NFHS-5 Service (District Factsheet Parser & Service)
============================================================
Parses the official NFHS-5 India District Factsheet Excel dataset.
Exposes district-level nutrition, maternal health, child health,
and household sanitation indicators.

IMPORTANT: All indicators provided by this service are STRICTLY
DISTRICT-LEVEL measurements and MUST NOT be presented as ward-level.
"""

import os
import pandas as pd
import numpy as np
from typing import Dict, Any, List, Optional

DEFAULT_NFHS5_PATH = os.path.abspath(
    os.path.join(
        os.path.dirname(__file__),
        "..",
        "..",
        "dataset",
        "NFHS_5_India_Districts_Factsheet_Data.xls"
    )
)

STATE_NAME_MAP = {
    "Maharastra": "Maharashtra",
    "Jammu & Kashmir": "Jammu and Kashmir",
    "Andaman & Nicobar Islands": "Andaman and Nicobar Islands",
    "Andaman & Nicobar": "Andaman and Nicobar Islands",
    "Dadra & Nagar Haveli and Daman & Diu": "Dadra and Nagar Haveli and Daman and Diu",
    "Dadra and Nagar Haveli": "Dadra and Nagar Haveli and Daman and Diu",
    "Daman & Diu": "Dadra and Nagar Haveli and Daman and Diu",
    "Daman and Diu": "Dadra and Nagar Haveli and Daman and Diu",
    "Telengana": "Telangana",
    "The Dadra And Nagar Haveli And Daman And Diu": "Dadra and Nagar Haveli and Daman and Diu",
}

DEFAULT_INDICATOR_WEIGHTS = {
    "stunting_pct": 0.22,
    "underweight_pct": 0.18,
    "wasting_pct": 0.15,
    "severe_wasting_pct": 0.15,
    "child_anemia_pct": 0.10,
    "maternal_bmi_low_pct": 0.05,
    "maternal_anemia_pct": 0.05,
    "inadequate_diet_pct": 0.04,
    "unimproved_sanitation_pct": 0.02,
    "unclean_fuel_pct": 0.02,
    "illiteracy_pct": 0.02
}

def normalize_name(name: str) -> str:
    """Normalize state/district names for resilient join matching."""
    if not name:
        return ""
    clean = str(name).strip().lower()
    clean = clean.replace("&", "and")
    clean = pd.Series(clean).str.replace(r"[^\w\s]", "", regex=True).iloc[0]
    clean = " ".join(clean.split())
    return clean

class NFHS5Service:
    def __init__(self, dataset_path: str = DEFAULT_NFHS5_PATH):
        self.dataset_path = os.path.abspath(dataset_path)
        self.district_df: Optional[pd.DataFrame] = None
        self.state_df: Optional[pd.DataFrame] = None
        self.weights = DEFAULT_INDICATOR_WEIGHTS.copy()
        self._load_dataset()

    def _find_col(self, df: pd.DataFrame, keywords: List[str], fallback_idx: int) -> str:
        for col in df.columns:
            c_lower = str(col).lower()
            if all(kw.lower() in c_lower for kw in keywords):
                return col
        return df.columns[fallback_idx]

    def _load_dataset(self):
        if not os.path.exists(self.dataset_path):
            raise FileNotFoundError(f"NFHS-5 Factsheet dataset not found at {self.dataset_path}")

        raw_df = pd.read_excel(self.dataset_path)

        col_dist = self._find_col(raw_df, ["district"], 0)
        col_state = self._find_col(raw_df, ["state"], 1)

        col_stunting = self._find_col(raw_df, ["under 5", "stunted"], 77)
        col_wasting = self._find_col(raw_df, ["under 5", "wasted"], 78)
        col_severe_wasting = self._find_col(raw_df, ["severely wasted"], 79)
        col_underweight = self._find_col(raw_df, ["under 5", "underweight"], 80)
        col_child_anemia = self._find_col(raw_df, ["children", "anaemic"], 85)
        col_maternal_bmi = self._find_col(raw_df, ["women", "bmi", "18.5"], 82)
        col_maternal_anemia = self._find_col(raw_df, ["pregnant", "anaemic"], 87)
        col_adequate_diet = self._find_col(raw_df, ["adequate diet"], 76)
        col_water = self._find_col(raw_df, ["drinking-water"], 12)
        col_sanitation = self._find_col(raw_df, ["sanitation"], 13)
        col_fuel = self._find_col(raw_df, ["cooking"], 14)
        col_literacy = self._find_col(raw_df, ["literate"], 18)

        df = pd.DataFrame()
        df["district_name"] = raw_df[col_dist].astype(str).str.strip()
        df["state_name"] = raw_df[col_state].astype(str).str.strip().replace(STATE_NAME_MAP)
        df["norm_district"] = df["district_name"].apply(normalize_name)
        df["norm_state"] = df["state_name"].apply(normalize_name)

        def clean_num(series):
            return pd.to_numeric(series.astype(str).str.replace(r"[^\d.]", "", regex=True), errors="coerce")

        df["stunting_pct"] = clean_num(raw_df[col_stunting])
        df["wasting_pct"] = clean_num(raw_df[col_wasting])
        df["severe_wasting_pct"] = clean_num(raw_df[col_severe_wasting])
        df["underweight_pct"] = clean_num(raw_df[col_underweight])
        df["child_anemia_pct"] = clean_num(raw_df[col_child_anemia])
        df["maternal_bmi_low_pct"] = clean_num(raw_df[col_maternal_bmi])
        df["maternal_anemia_pct"] = clean_num(raw_df[col_maternal_anemia])
        
        diet = clean_num(raw_df[col_adequate_diet])
        df["adequate_diet_pct"] = diet
        df["inadequate_diet_pct"] = (100.0 - diet).clip(lower=0.0, upper=100.0)

        df["improved_water_pct"] = clean_num(raw_df[col_water])
        df["improved_sanitation_pct"] = clean_num(raw_df[col_sanitation])
        df["clean_fuel_pct"] = clean_num(raw_df[col_fuel])
        df["female_literacy_pct"] = clean_num(raw_df[col_literacy])

        df["unimproved_sanitation_pct"] = (100.0 - df["improved_sanitation_pct"]).clip(lower=0.0, upper=100.0)
        df["unclean_fuel_pct"] = (100.0 - df["clean_fuel_pct"]).clip(lower=0.0, upper=100.0)
        df["illiteracy_pct"] = (100.0 - df["female_literacy_pct"]).clip(lower=0.0, upper=100.0)

        num_cols = [
            "stunting_pct", "wasting_pct", "severe_wasting_pct", "underweight_pct",
            "child_anemia_pct", "maternal_bmi_low_pct", "maternal_anemia_pct",
            "inadequate_diet_pct", "improved_water_pct", "improved_sanitation_pct",
            "clean_fuel_pct", "female_literacy_pct", "unimproved_sanitation_pct",
            "unclean_fuel_pct", "illiteracy_pct"
        ]

        # Impute missing values with state median then national median
        for c in num_cols:
            df[c] = df.groupby("state_name")[c].transform(lambda grp: grp.fillna(grp.median()))
            nat_med = df[c].median()
            df[c] = df[c].fillna(nat_med if pd.notna(nat_med) else 25.0)

        # Composite score calculation (0 - 100)
        norm_scores = pd.DataFrame()
        weighted_cols = list(self.weights.keys())
        for c in weighted_cols:
            c_min, c_max = df[c].min(), df[c].max()
            if c_max > c_min:
                norm_scores[c + "_norm"] = ((df[c] - c_min) / (c_max - c_min)) * 100.0
            else:
                norm_scores[c + "_norm"] = df[c]

        raw_score = np.zeros(len(df))
        for c, weight in self.weights.items():
            raw_score += norm_scores[c + "_norm"].values * weight

        s_min, s_max = raw_score.min(), raw_score.max()
        final_scores = ((raw_score - s_min) / (s_max - s_min)) * 100.0 if s_max > s_min else raw_score
        df["risk_score"] = np.round(final_scores, 1)

        def categorize(score):
            if score <= 20.0:
                return "LOW"
            elif score <= 35.0:
                return "MODERATE"
            elif score <= 50.0:
                return "HIGH"
            else:
                return "SEVERE"

        df["risk_category"] = df["risk_score"].apply(categorize)
        df["risk_rank"] = df["risk_score"].rank(ascending=False, method="min").astype(int)

        self.district_df = df

        # State aggregation
        state_agg = df.groupby("state_name").agg({
            "stunting_pct": "mean",
            "wasting_pct": "mean",
            "severe_wasting_pct": "mean",
            "underweight_pct": "mean",
            "child_anemia_pct": "mean",
            "maternal_bmi_low_pct": "mean",
            "maternal_anemia_pct": "mean",
            "inadequate_diet_pct": "mean",
            "improved_water_pct": "mean",
            "improved_sanitation_pct": "mean",
            "clean_fuel_pct": "mean",
            "female_literacy_pct": "mean",
            "risk_score": "mean",
            "district_name": "count"
        }).reset_index()

        state_agg["risk_score"] = np.round(state_agg["risk_score"], 1)
        state_agg["risk_category"] = state_agg["risk_score"].apply(categorize)
        state_agg["risk_rank"] = state_agg["risk_score"].rank(ascending=False, method="min").astype(int)
        state_agg["norm_state"] = state_agg["state_name"].apply(normalize_name)
        state_agg.rename(columns={"district_name": "district_count"}, inplace=True)

        self.state_df = state_agg

    def get_district_record(self, district_name: str, state_name: Optional[str] = None) -> Optional[Dict[str, Any]]:
        """Match district by name and optional state name."""
        if self.district_df is None:
            return None
        
        norm_dist = normalize_name(district_name)
        sub = self.district_df[self.district_df["norm_district"] == norm_dist]

        if sub.empty:
            # Partial search
            sub = self.district_df[self.district_df["norm_district"].str.contains(norm_dist)]

        if state_name and not sub.empty:
            norm_st = normalize_name(state_name)
            st_sub = sub[sub["norm_state"] == norm_st]
            if not st_sub.empty:
                sub = st_sub

        if not sub.empty:
            return sub.iloc[0].to_dict()
        return None

    def get_all_districts(self, state_name: Optional[str] = None) -> List[Dict[str, Any]]:
        if self.district_df is None:
            return []
        df = self.district_df.copy()
        if state_name:
            norm_st = normalize_name(state_name)
            df = df[df["norm_state"] == norm_st]
        
        return df.to_dict(orient="records")

    def get_all_states(self) -> List[Dict[str, Any]]:
        if self.state_df is None:
            return []
        return self.state_df.to_dict(orient="records")


nfhs5_service = NFHS5Service()
