"""
============================================================
NutriMap NFHS-5 & Ward GIS Risk Mapping API Router
============================================================
FastAPI routes for serving state, district, local body, and ward level
malnutrition risk mapping datasets, statistics, GIS GeoJSON, and admin
LGD ward dataset import pipeline.
"""

import os
import tempfile
from fastapi import APIRouter, Query, HTTPException, Depends, UploadFile, File
from typing import Optional, Dict, Any
from sqlalchemy.orm import Session

from database.models import User
from dependencies import require_head_admin
from database.connection import get_db
from services.risk_mapping_service import risk_mapping_service, DEFAULT_INDICATOR_WEIGHTS
from services.ward_service import ward_service
from services.gis_service import gis_service

router = APIRouter(prefix="", tags=["GIS Risk Mapping"])

@router.get("/risk-map")
def get_risk_map_data(
    level: str = Query("state", description="Geographical level: 'state', 'district', 'local_body', or 'ward'"),
    risk_level: str = Query("all", description="Filter by risk category: 'all', 'low', 'moderate', 'high', 'severe', 'insufficient_data'"),
    indicator: str = Query("all", description="Indicator filter"),
    search: str = Query("", description="Search term"),
    db: Session = Depends(get_db)
) -> Dict[str, Any]:
    """Fetch NFHS-5 & Ward geographical risk map data across India."""
    try:
        return risk_mapping_service.get_risk_map_data(
            level=level,
            risk_level=risk_level,
            indicator=indicator,
            search=search,
            db=db
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail={"success": False, "message": "Failed to load risk mapping data.", "error": str(e)}
        )

@router.get("/risk-map/india")
def get_india_overview(db: Session = Depends(get_db)) -> Dict[str, Any]:
    """Fetch nationwide overview statistics computed dynamically from database."""
    try:
        return risk_mapping_service.get_india_overview(db=db)
    except Exception as e:
        raise HTTPException(status_code=500, detail={"success": False, "message": str(e)})

@router.get("/risk-map/search")
def search_risk_map_locations(
    q: str = Query("", description="Search term for state, district, or ward"),
    db: Session = Depends(get_db)
) -> Dict[str, Any]:
    """Hierarchical search for states, districts, and wards."""
    try:
        results = risk_mapping_service.search_locations(query=q, db=db)
        return {"success": True, "query": q, "total": len(results), "results": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail={"success": False, "message": str(e)})

@router.get("/risk-map/summary")
def get_risk_map_summary(db: Session = Depends(get_db)) -> Dict[str, Any]:
    """Fetch summary metrics, high-risk top areas, and ward data readiness status."""
    try:
        return risk_mapping_service.get_summary_and_top_areas(db=db)
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail={"success": False, "message": "Failed to load summary statistics.", "error": str(e)}
        )

@router.get("/risk-map/weights")
def get_risk_map_weights() -> Dict[str, Any]:
    """Fetch active indicator weighting configuration."""
    return {
        "success": True,
        "weights": DEFAULT_INDICATOR_WEIGHTS,
        "description": "Indicator weights used for NFHS-5 District & Ward Risk Index calculation."
    }

@router.get("/risk-map/states")
def get_states() -> Dict[str, Any]:
    """Get list of available Indian states."""
    try:
        states = risk_mapping_service.get_states_list()
        return {"success": True, "total": len(states), "states": states}
    except Exception as e:
        raise HTTPException(status_code=500, detail={"success": False, "message": str(e)})

@router.get("/risk-map/districts/{state_identifier}")
@router.get("/risk-map/districts")
def get_districts(
    state_identifier: Optional[str] = None,
    state: Optional[str] = Query(None, description="State name filter")
) -> Dict[str, Any]:
    """Get list of districts, optionally filtered by state."""
    target_state = state_identifier or state
    try:
        districts = risk_mapping_service.get_districts_list(state_name=target_state)
        return {"success": True, "state": target_state, "total": len(districts), "districts": districts}
    except Exception as e:
        raise HTTPException(status_code=500, detail={"success": False, "message": str(e)})

@router.get("/risk-map/local-bodies/{district_identifier}")
@router.get("/risk-map/cities")
def get_local_bodies(
    district_identifier: Optional[str] = None,
    district: Optional[str] = Query(None, description="District name"),
    db: Session = Depends(get_db)
) -> Dict[str, Any]:
    """Get list of local bodies / taluks belonging to a district."""
    target_district = district_identifier or district
    if not target_district:
        raise HTTPException(status_code=400, detail={"success": False, "message": "District identifier is required."})
    try:
        return risk_mapping_service.get_local_bodies_list(district_name=target_district, db=db)
    except Exception as e:
        raise HTTPException(status_code=500, detail={"success": False, "message": str(e)})

@router.get("/risk-map/wards/{local_body_identifier}")
@router.get("/risk-map/wards")
def get_wards(
    local_body_identifier: Optional[str] = None,
    city: Optional[str] = Query(None, description="Local Body or City name"),
    local_body: Optional[str] = Query(None, description="Local Body or City name"),
    db: Session = Depends(get_db)
) -> Dict[str, Any]:
    """Get list of official wards under a local body or return notice if unimported."""
    target_lb = local_body_identifier or city or local_body
    if not target_lb:
        raise HTTPException(status_code=400, detail={"success": False, "message": "Local Body identifier is required."})
    try:
        return risk_mapping_service.get_wards_list(local_body_name=target_lb, db=db)
    except Exception as e:
        raise HTTPException(status_code=500, detail={"success": False, "message": str(e)})

@router.get("/risk-map/ward/{ward_code}")
def get_ward_by_code(ward_code: str, db: Session = Depends(get_db)) -> Dict[str, Any]:
    """Fetch complete ward risk profile by official LGD ward code."""
    try:
        return risk_mapping_service.get_location_statistics(ward_code=ward_code, db=db)
    except Exception as e:
        raise HTTPException(status_code=500, detail={"success": False, "message": str(e)})

@router.get("/risk-map/ward-profile")
def get_ward_profile(
    city: Optional[str] = Query(None),
    ward: Optional[str] = Query(None),
    db: Session = Depends(get_db)
) -> Dict[str, Any]:
    """Fetch ward risk profile by city and ward name/code."""
    try:
        res = risk_mapping_service.get_location_statistics(local_body=city, ward_code=ward, db=db)
        return {"success": True, "profile": res}
    except Exception as e:
        raise HTTPException(status_code=500, detail={"success": False, "message": str(e)})

@router.get("/risk-map/statistics")
def get_location_statistics(
    state: Optional[str] = Query(None),
    district: Optional[str] = Query(None),
    city: Optional[str] = Query(None),
    ward: Optional[str] = Query(None),
    db: Session = Depends(get_db)
) -> Dict[str, Any]:
    """Fetch detailed malnutrition statistics for chosen location hierarchy."""
    try:
        return risk_mapping_service.get_location_statistics(
            state=state,
            district=district,
            local_body=city,
            ward_code=ward,
            db=db
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail={"success": False, "message": str(e)})

@router.get("/risk-map/geojson")
def get_geojson(
    level: str = Query("state", description="Level: 'state', 'district', or 'ward'"),
    state: Optional[str] = Query(None, description="Filter by state name")
) -> Dict[str, Any]:
    """Fetch Spatial GIS boundary layer features."""
    try:
        return gis_service.get_geojson_features(level=level, state_filter=state)
    except Exception as e:
        raise HTTPException(status_code=500, detail={"success": False, "message": str(e)})

@router.get("/risk-map/risk-distribution")
def get_risk_distribution(db: Session = Depends(get_db)) -> Dict[str, Any]:
    """Fetch breakdown distribution of risk tiers."""
    try:
        summary = risk_mapping_service.get_summary_and_top_areas(db=db)
        return {
            "success": True,
            "distribution": summary["district_risk_distribution"],
            "ward_status": summary["ward_data_status"]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail={"success": False, "message": str(e)})

# ==========================================================
# /locations/ ALIAS ROUTE FAMILY (FOR HIERARCHICAL NAV)
# ==========================================================

@router.get("/locations/states")
def get_locations_states() -> Dict[str, Any]:
    return get_states()

@router.get("/locations/districts/{state}")
def get_locations_districts(state: str) -> Dict[str, Any]:
    return get_districts(state_identifier=state)

@router.get("/locations/cities/{district}")
def get_locations_cities(district: str, db: Session = Depends(get_db)) -> Dict[str, Any]:
    return get_local_bodies(district_identifier=district, db=db)

@router.get("/locations/wards/{city}")
def get_locations_wards(city: str, db: Session = Depends(get_db)) -> Dict[str, Any]:
    return get_wards(local_body_identifier=city, db=db)

@router.get("/risk-map/ward-profile")
def get_ward_profile(
    city: str = Query(..., description="Local body name"),
    ward: str = Query(..., description="Ward identifier or code"),
    db: Session = Depends(get_db)
) -> Dict[str, Any]:
    """Fetch ward risk profile."""
    try:
        return risk_mapping_service.get_location_statistics(local_body=city, ward_code=ward, db=db)
    except Exception as e:
        raise HTTPException(status_code=500, detail={"success": False, "message": str(e)})

# ==========================================================
# ADMIN WARD IMPORT & RECALCULATION ENDPOINTS
# ==========================================================

@router.post("/risk-map/import-wards")
async def import_official_ward_dataset(
    file: UploadFile = File(...),
    current_user: User = require_head_admin(),
    db: Session = Depends(get_db)
) -> Dict[str, Any]:
    """
    Admin endpoint to upload and ingest official Government of India (LGD) ward dataset.
    Validates mandatory LGD columns, checks duplicate codes, reports unmatched districts, and imports records.
    """
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in [".csv", ".xlsx", ".xls", ".json"]:
        raise HTTPException(status_code=400, detail={"success": False, "message": "Invalid file format. Please upload CSV, XLSX, or JSON."})

    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as tmp:
            content = await file.read()
            tmp.write(content)
            tmp_path = tmp.name

        res = ward_service.validate_and_import_ward_dataset(tmp_path, db)

        if os.path.exists(tmp_path):
            os.remove(tmp_path)

        if res["success"]:
            # Auto recalculate risk scores
            risk_mapping_service.recalculate_ward_risk_scores(db)

        return res

    except Exception as e:
        raise HTTPException(status_code=500, detail={"success": False, "message": "Import failed.", "error": str(e)})

@router.post("/risk-map/recalculate")
def recalculate_ward_risk_scores(
    current_user: User = require_head_admin(),
    db: Session = Depends(get_db)
) -> Dict[str, Any]:
    """Recalculate risk scores for all imported LGD ward records. Restricted to Head Admin."""
    try:
        return risk_mapping_service.recalculate_ward_risk_scores(db)
    except Exception as e:
        raise HTTPException(status_code=500, detail={"success": False, "message": str(e)})
