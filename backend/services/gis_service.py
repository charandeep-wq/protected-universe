"""
============================================================
NutriMap GIS Boundary Layer Service
============================================================
Handles Spatial GIS boundaries (GeoJSON / Shapefiles) for:
- India States (india_states.geojson)
- India Districts (india_districts.geojson)
- India Wards (india_wards.geojson)

Links geometry using official ward_code, district_name, or state_name.
"""

import os
import json
from typing import Dict, Any, Optional

GIS_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "data", "gis")
)

class GISService:
    def __init__(self, gis_dir: str = GIS_DIR):
        self.gis_dir = gis_dir

    def get_geojson_features(self, level: str = "state", state_filter: Optional[str] = None) -> Dict[str, Any]:
        """Fetch GeoJSON boundary layer for requested level."""
        level_clean = level.lower().strip()
        
        # Candidate filenames for requested level
        candidates = []
        if level_clean == "ward":
            candidates = ["india_ward_boundaries.geojson", "india_wards.geojson"]
        elif level_clean == "district":
            candidates = ["india_districts.geojson", "india_ward_boundaries.geojson"]
        else:
            candidates = ["india_states.geojson", "india_ward_boundaries.geojson"]

        target_file = None
        for cand in candidates:
            fp = os.path.join(self.gis_dir, cand)
            if os.path.exists(fp):
                target_file = fp
                break

        if not target_file:
            return {
                "type": "FeatureCollection",
                "level": level_clean,
                "status": "GIS boundary layer file not found in backend/data/gis/",
                "features": []
            }

        try:
            with open(target_file, "r", encoding="utf-8") as f:
                data = json.load(f)

            if state_filter and "features" in data:
                norm_st = state_filter.strip().lower()
                filtered_features = []
                for feat in data["features"]:
                    props = feat.get("properties", {})
                    st_val = (props.get("state_name") or props.get("state") or props.get("st_nm") or "").strip().lower()
                    if norm_st in st_val or st_val in norm_st:
                        filtered_features.append(feat)
                data["features"] = filtered_features

            return data

        except Exception as e:
            return {
                "type": "FeatureCollection",
                "level": level_clean,
                "error": str(e),
                "features": []
            }


gis_service = GISService()
