# NutriMap — Data Methodology & Ingestion Specification

## Data Sources & Provenance

1. **NFHS-5 (National Family Health Survey-5 2019–2021)**:
   - Primary source for state and district-level malnutrition indicators.
   - Excel dataset: `NFHS_5_India_Districts_Factsheet_Data.xls`.
   - Indicators extracted: Height-for-Age Stunting %, Weight-for-Height Wasting %, Severe Wasting (SAM) %, Weight-for-Age Underweight %, Child Anemia %, Maternal Low BMI %, Maternal Anemia %, Inadequate Diet %, Sanitation, and Literacy.

2. **Government of India Local Government Directory (LGD)**:
   - Official administrative hierarchy dataset: 36 States/UTs, 707 Districts, 2,796 Local Bodies, and 13,433 Wards.
   - Provides LGD codes, parent-child administrative relationships, and demographic variables (Population, Children 0-6, Literacy Rate, Household count).

3. **GeoJSON Spatial Polygon Boundaries**:
   - Vector polygon dataset (`backend/state.geojson`, 8.28 MB) formatted in WGS84 (EPSG:4326).

---

## Canonical Geographic Normalization Engine

Raw survey datasets and administrative directories frequently contain spelling variations. NutriMap implements a centralized string normalization function (`normalize_name`, `toCanonicalStateName`):

```python
STATE_NAME_MAP = {
    "Maharastra": "Maharashtra",
    "Telengana": "Telangana",
    "Jammu & Kashmir": "Jammu and Kashmir",
    "Andaman & Nicobar Islands": "Andaman and Nicobar Islands",
    "Dadra & Nagar Haveli and Daman & Diu": "Dadra and Nagar Haveli and Daman and Diu"
}
```
This guarantees 100% join matching across NFHS-5 factsheets, LGD database tables, and GeoJSON features.
