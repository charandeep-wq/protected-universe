# NutriMap — Complete Project Architecture & Design Specification

## 1. System Overview
**NutriMap** is a multi-tier public health analytics and GIS spatial decision-support platform designed to analyze malnutrition risk across India, evaluate WHO anthropometric Z-scores, map spatial risk distributions, and recommend targeted nutrition interventions.

```
+-----------------------------------------------------------------------+
|                         REACT + VITE FRONTEND                         |
|  - Leaflet GIS Interactive Maps & 5-Level Geographical Drilldown      |
|  - Recharts Visual Analytics (Risk Tier Donut, High-Risk Tables)      |
|  - Patient Screening, WHO Z-score Calculator, Intervention Planner    |
+-----------------------------------------------------------------------+
                                   |
                         (REST API over HTTP)
                                   v
+-----------------------------------------------------------------------+
|                          FASTAPI BACKEND API                          |
|  - Router Layer (Risk Map, Predictions, Nutrition, Growth, Auth)      |
|  - Security Headers & CORS Middleware                                 |
+-----------------------------------------------------------------------+
                                   |
         +-------------------------+-------------------------+
         |                         |                         |
         v                         v                         v
+------------------+     +-------------------+     +--------------------+
|  ML ENGINE       |     |  GIS SERVICE      |     |  DATABASE LAYER    |
|  - XGBoost       |     |  - Leaflet GeoJSON|     |  - PostgreSQL      |
|  - Random Forest |     |  - LGD Mapping    |     |  - SQLAlchemy ORM  |
+------------------+     +-------------------+     +--------------------+
```

## 2. Component Subsystems

### A. Presentation Layer (Frontend)
- **Framework**: React 18, Vite, React Router DOM v6.
- **Mapping Engine**: Leaflet 1.9.4 & React-Leaflet 4.2.1 rendering Carto Voyager basemaps.
- **State Management**: Context API (`NotificationContext`, `AuthContext`) + Local Component State.

### B. REST API Layer (Backend)
- **Framework**: FastAPI (Uvicorn ASGI Server).
- **Core Modules**:
  - `routers/risk_map.py`: Spatial queries, summaries, geojson, state/district/ward drilldowns.
  - `routers/predictions.py`: Random Forest risk prediction, XGBoost intervention recommendation, explainability.
  - `services/risk_scoring.py`: Single-source risk calculation & classification (`LOW`, `MODERATE`, `HIGH`, `SEVERE`).
  - `services/nfhs5_service.py`: NFHS-5 factsheet dataset parser and canonical state normalizer.
