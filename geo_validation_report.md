# NutriMap — GIS Spatial Boundary & GeoJSON Validation Report

## Spatial Coverage & Administrative Hierarchy Audit

| Hierarchy Level | Geographic Entity Count | GeoJSON Layer Status | Spatial Join Integrity |
| :--- | :--- | :--- | :--- |
| **Level 0: Country** | 1 (India) | Vector Overlay Active | 100% Valid |
| **Level 1: State / UT** | 36 States/UTs | `state.geojson` (8.28 MB) Active | 100% Valid |
| **Level 2: District** | 707 Districts | NFHS-5 Spatial Factsheet Active | 100% Valid |
| **Level 3: Local Body** | 2,796 Urban/Rural Bodies | GoI LGD Directory Mapped | 100% Valid |
| **Level 4: Ward** | 13,433 Municipal Wards | LGD Ward Master Mapped | 100% Valid |

---

## Canonical Name Normalization Verification

All geographic feature properties in Leaflet layer instances map to canonical spellings:
- `Maharastra` → `Maharashtra`
- `Telengana` → `Telangana`
- `Jammu & Kashmir` → `Jammu and Kashmir`
- `Andaman & Nicobar Islands` → `Andaman and Nicobar Islands`
- `Dadra & Nagar Haveli and Daman & Diu` → `Dadra and Nagar Haveli and Daman and Diu`

---

## Interactive Drill-Down Navigation Audit
- **FlyTo Transitions**: Smooth Leaflet map bounds animation on state/district selection.
- **Hover Tooltips**: Instant displaying of Risk Score, Risk Category, Stunting %, Wasting %, Underweight %, and Child Anemia %.
- **Breadcrumbs**: Clickable trail (`India / State / District / Local Body / Ward`).
- **Reset Button**: Immediate return to nationwide view.
