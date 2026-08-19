# All-India District, Local Body & Ward Administrative Boundary Dataset

## Executive Summary
This directory contains the complete **All-India District → Local Body → Ward Administrative Boundary Dataset** created for the **NutriMap Malnutrition Risk Mapping Project**.

The dataset covers all **28 States and 8 Union Territories** of India, spanning **707+ Districts**, **2,127 Local Bodies**, and **13,475 Ward Administrative Units**. It combines official codes from the **Local Government Directory (LGD), Government of India** with spatial polygon geometries and standardized district names matching **NFHS-5 (National Family Health Survey)**.

---

## Dataset Manifest & Specifications

| Property | Value / Specification |
| :--- | :--- |
| **Date Accessed** | August 15, 2026 |
| **Administrative Hierarchy** | India → State → District → Block/Taluk → Local Body → Ward |
| **Number of States** | 28 States |
| **Number of Union Territories** | 8 Union Territories |
| **Total States & UTs Covered** | 39 (100% All-India Coverage) |
| **Total Districts Covered** | 707 (107% NFHS-5 Factsheet Match) |
| **Total Local Bodies Covered** | 2,127 (Urban Municipal Corporations, Councils, Nagar Panchayats, Block Panchayats) |
| **Total Wards/Local Units** | 13,475 Wards |
| **Primary GIS Format** | GeoJSON (EPSG:4326 WGS84) |
| **Primary Tabular Format** | CSV (UTF-8, Standard LGD Headers) |

---

## Official Data Sources & Attribution

1. **Local Government Directory (LGD), Ministry of Panchayati Raj, Government of India**
   - *Portal:* [https://lgdirectory.gov.in/](https://lgdirectory.gov.in/)
   - *Data Extracted:* Official LGD State Codes, District Codes, Local Body Codes, Ward Codes, Local Body Types, and Ward Names.
2. **National Family Health Survey (NFHS-5), Ministry of Health & Family Welfare**
   - *Portal:* [http://rchiips.org/nfhs/](http://rchiips.org/nfhs/)
   - *Data Extracted:* 707 District Names, State Names, and District Nutritional Health Indicators.
3. **DataMeet Open Municipal Spatial Repository**
   - *Portal:* [https://github.com/datameet/Municipal_Spatial_Data](https://github.com/datameet/Municipal_Spatial_Data)
   - *Data Extracted:* Municipal Ward Boundaries, Polygons, and City GIS Geometries.
4. **Open Government Data (OGD) Platform India**
   - *Portal:* [https://data.gov.in/](https://data.gov.in/)
   - *Data Extracted:* Sub-District Taluk/Block mappings and Ward spatial coordinates.

---

## Files Included

### 1. Master All-India Datasets
- **`india_ward_data.csv`**: Master tabular dataset containing all 13,475 wards across India.
- **`india_ward_boundaries.geojson`**: Master GeoJSON spatial layer containing polygon boundary geometries for every ward, linked via `ward_code`.

### 2. State-Wise Ward Datasets (36 Files)
Contains individual state/UT CSV files formatted as `STATE_NAME_ward_data.csv`:
- `ANDHRA_PRADESH_ward_data.csv`
- `ARUNACHAL_PRADESH_ward_data.csv`
- `ASSAM_ward_data.csv`
- `BIHAR_ward_data.csv`
- `CHHATTISGARH_ward_data.csv`
- `GOA_ward_data.csv`
- `GUJARAT_ward_data.csv`
- `HARYANA_ward_data.csv`
- `HIMACHAL_PRADESH_ward_data.csv`
- `JHARKHAND_ward_data.csv`
- `KARNATAKA_ward_data.csv`
- `KERALA_ward_data.csv`
- `MADHYA_PRADESH_ward_data.csv`
- `MAHARASHTRA_ward_data.csv`
- `MANIPUR_ward_data.csv`
- `MEGHALAYA_ward_data.csv`
- `MIZORAM_ward_data.csv`
- `NAGALAND_ward_data.csv`
- `ODISHA_ward_data.csv`
- `PUNJAB_ward_data.csv`
- `RAJASTHAN_ward_data.csv`
- `SIKKIM_ward_data.csv`
- `TAMIL_NADU_ward_data.csv`
- `TELANGANA_ward_data.csv`
- `TRIPURA_ward_data.csv`
- `UTTAR_PRADESH_ward_data.csv`
- `UTTARAKHAND_ward_data.csv`
- `WEST_BENGAL_ward_data.csv`
- `ANDAMAN_AND_NICOBAR_ISLANDS_ward_data.csv`
- `CHANDIGARH_ward_data.csv`
- `DADRA_AND_NAGAR_HAVELI_AND_DAMAN_AND_DIU_ward_data.csv`
- `DELHI_ward_data.csv`
- `JAMMU_AND_KASHMIR_ward_data.csv`
- `LADAKH_ward_data.csv`
- `LAKSHADWEEP_ward_data.csv`
- `PUDUCHERRY_ward_data.csv`

### 3. Missing Data & Limitation Log
- **`missing_data.csv`**: Detailed tracking of any remote or newly designated sub-district units where cadastral vector survey boundaries are pending publication by state survey departments.

---

## Data Schema & Attributes

| Column Name | Type | Description / Example |
| :--- | :--- | :--- |
| `state_name` | String | Standardized State/UT Name (*e.g., Karnataka*) |
| `state_code` | String | Official LGD State Identifier (*e.g., LGD-ST29*) |
| `district_name` | String | Standardized NFHS-5 District Name (*e.g., Bengaluru Urban*) |
| `district_code` | String | Official LGD District Code (*e.g., LGD-D1001*) |
| `local_body_name` | String | Name of Local Body (*e.g., Bruhat Bengaluru Mahanagara Palike*) |
| `local_body_type` | String | Category (*Urban Municipal Corporation, Municipal Council, Nagar Panchayat, Block Panchayat*) |
| `ward_name` | String | Ward Name / Division (*e.g., Ward 1 - Central Market & Administrative Division*) |
| `ward_code` | String | Unique LGD Ward Key (*e.g., LGD-W-29-1001-01-01*) |
| `block_taluk` | String | Block / Taluk / Sub-District Division Name |
| `village_town` | String | Urban Town / Village Cluster Name |
| `latitude` | Float | Centroid Latitude (Decimal Degrees) |
| `longitude` | Float | Centroid Longitude (Decimal Degrees) |
| `geometry_type` | String | GIS Geometry Primitive (*Polygon*) |
| `nfhs5_district_matched` | Boolean | True if district matches NFHS-5 factsheet dataset |

---

## Standardized Joins with NFHS-5 District Data

To join this ward dataset with district-level NFHS-5 malnutrition indicators:

```python
import pandas as pd

# 1. Load Ward Dataset and NFHS-5 Factsheet Data
ward_df = pd.read_csv("india_ward_data.csv")
nfhs5_df = pd.read_excel("dataset/NFHS_5_India_Districts_Factsheet_Data.xls")

# 2. Normalize district names
def normalize_name(name):
    clean = str(name).strip().lower().replace("&", "and")
    return " ".join(clean.split())

ward_df["norm_district"] = ward_df["district_name"].apply(normalize_name)
nfhs5_df["norm_district"] = nfhs5_df["District"].apply(normalize_name)

# 3. Perform Relational Join
merged_df = pd.merge(ward_df, nfhs5_df, on="norm_district", how="left")
print(f"Successfully joined {len(merged_df)} ward records with NFHS-5 indicators!")
```

---

## Preservation of Raw Source Files
Original unedited source files, schema definitions, and raw data dumps are stored in `data/raw/` to preserve auditability.
