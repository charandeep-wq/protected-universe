# NutriMap — Comprehensive Project Architecture & Technical Audit

## System Overview
**Project Name**: NutriMap – Malnutrition Risk Mapping & Intervention Recommender  
**Academic Context**: Information Science & Engineering Major Project  
**Core Purpose**: A data-driven public-health decision-support platform integrating NFHS-5 survey metrics, Government of India LGD administrative hierarchy, Machine Learning prediction models, and GIS interactive mapping for malnutrition risk estimation and intervention recommendations.

---

## A. System Architecture
```
[ Frontend: React + Vite + Leaflet + Recharts ]
                       │
                       ▼ (HTTP REST API / JSON)
        [ Backend: FastAPI (Port 9099) ]
           │           │           │
           ▼           ▼           ▼
   [ ML Service ] [ GIS Engine ] [ PostgreSQL DB ]
   (XGB / RF)     (GeoJSON)      (SQLAlchemy)
```

## B. Data Pipeline
- **Primary Survey Data**: NFHS-5 (National Family Health Survey-5 2019–2021) Factsheet Dataset (`NFHS_5_India_Districts_Factsheet_Data.xls`).
- **Administrative Master**: Government of India Local Government Directory (LGD) containing 36 States, 707 Districts, 2,796 Local Bodies, and 13,433 Wards.
- **Normalization Layer**: Centralized string cleaning layer (`normalize_name`, `toCanonicalStateName`) mapping spelling variations (`Maharastra` → `Maharashtra`, `Telengana` → `Telangana`).

## C. ML Pipeline
- **Dataset**: `dataset/intervention_dataset.csv` (196,611 records).
- **Features**: `b19` (Age months), `b4` (Sex code), `hw70` (HAZ Stunting), `hw71` (WHZ Wasting), `hw72` (WAZ Underweight), `v106` (Mother education), `v190` (Wealth index), `v012` (Mother age), `malnutrition_risk` (Risk code).
- **Models**:
  - `RandomForestClassifier`: Malnutrition Risk Category Prediction.
  - `XGBClassifier`: Intervention Recommendation Prediction.
- **Audit Findings**: High baseline accuracy (~99.9%) investigated in `ML_LEAKAGE_AUDIT.md` due to target labels being constructed from mathematical thresholds on input Z-score features (`hw70`, `hw71`, `hw72`).

## D. GIS Pipeline
- **Technologies**: Leaflet 1.9.4, React-Leaflet 4.2.1, Carto Voyager Basemaps.
- **Hierarchical Drill-Down**: `India → State → District → Local Body → Ward`.
- **Choropleth Color Palette**:
  - LOW (0–20%): Green (`#16A34A`)
  - MODERATE (21–35%): Yellow (`#D97706`)
  - HIGH (36–50%): Orange (`#EA580C`)
  - SEVERE (>50%): Red (`#DC2626`)

## E. API Architecture
- **Framework**: FastAPI (Uvicorn server running on `http://127.0.0.1:9099`).
- **Core Endpoints**:
  - `GET /`: Health status
  - `GET /risk-map/india`: India national summary
  - `GET /risk-map/states`: List of 36 states
  - `GET /risk-map/summary`: Dataset summary & top risk districts
  - `GET /risk-map?level=state|district|ward`: Hierarchical risk data
  - `GET /risk-map/geojson`: Spatial GeoJSON polygons
  - `POST /predict-risk`: Random Forest risk prediction + Explainability (`WHY HIGH RISK?`)
  - `POST /predict`: Full pipeline (Risk + XGBoost Intervention + `WHY THIS INTERVENTION?`)

## F. Database Architecture
- **ORM**: SQLAlchemy with PostgreSQL (or SQLite fallback).
- **Tables**: `users`, `child_predictions`, `ward_masters`, `ward_demographics`, `nfhs5_district_indicators`, `ward_risk_data`, `growth_measurements`, `notifications`.

## G. Testing Architecture
- Automated test suite in `backend/tests/test_api_and_methodology.py` covering status endpoints, national overview, state canonicalization, ward disclaimers, risk explainability, and intervention rationale.

## H. Data Provenance & Academic Scope Limitations
- **NFHS-5 Metrics**: Survey data available at State & District levels.
- **Ward Contextual Estimate**: Ward risk scores are contextual estimates incorporating district NFHS-5 context and ward LGD demographic data.
- **Scope Disclaimer**: NutriMap is a public-health decision-support platform, NOT a clinical diagnostic tool.
