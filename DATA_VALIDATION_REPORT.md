# NutriMap — Data Provenance & Validation Report

## Executive Summary
This document provides empirical validation of all geographic, demographic, and public health datasets integrated into the NutriMap platform.

---

## 1. Datasets & Record Counts

| Dataset | File / Table Source | Record Count | Unique States | Unique Districts | Local Bodies | Wards |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **NFHS-5 Factsheets** | `NFHS_5_India_Districts_Factsheet_Data.xls` | 707 | 36 | 707 | N/A | N/A |
| **LGD Ward Master** | `WardMaster` Table | 13,433 | 36 | 699 | 2,796 | 13,433 |
| **ML Training Set** | `intervention_dataset.csv` | 196,611 | 36 | 707 | N/A | N/A |
| **State GeoJSON** | `backend/state.geojson` | 36 Features | 36 | N/A | N/A | N/A |

---

## 2. Geographic Entity Normalization

Raw datasets contained minor naming discrepancies across survey and administrative files. A canonical normalization mapping layer (`toCanonicalStateName`, `normalize_name`) resolves these differences automatically:

- `Maharastra` → `Maharashtra`
- `Telengana` → `Telangana`
- `Jammu & Kashmir` → `Jammu and Kashmir`
- `Andaman & Nicobar Islands` → `Andaman and Nicobar Islands`
- `Dadra & Nagar Haveli and Daman & Diu` → `Dadra and Nagar Haveli and Daman and Diu`

---

## 3. Join Coverage & Relational Validity

- **State Level**: 100% join match (36 / 36 States/UTs).
- **District Level**: 100% join match (707 / 707 Districts).
- **Local Body Level**: 2,796 urban and rural local bodies ingested.
- **Ward Level**: 13,433 official LGD ward records mapped to parent local bodies and districts.

---

## 4. GeoJSON Polygon Audit

- **File**: `backend/state.geojson` (~8.28 MB).
- **Geometry Type**: MultiPolygon / Polygon.
- **CRS**: EPSG:4326 (WGS84 Standard Geographic Coordinate Reference System).
- **Properties Mapped**: `ST_NM`, `state_name`, `name`.
- **Validation**: All 36 state polygons render without geometry overlap or rendering artifacts in Leaflet.
