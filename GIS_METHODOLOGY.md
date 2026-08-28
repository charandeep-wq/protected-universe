# NutriMap — GIS Spatial Mapping & Hierarchical Navigation Specification

## 1. Spatial Architecture & Basemaps
NutriMap renders vector polygon boundaries using Leaflet 1.9.4 and Carto Voyager tile servers (`https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png`).

---

## 2. 5-Level Hierarchical Navigation
NutriMap provides spatial drill-down across 5 administrative levels:
```
[ INDIA ] ---> [ STATE ] ---> [ DISTRICT ] ---> [ LOCAL BODY ] ---> [ WARD ]
```

### Controls & UI Features:
- **Clickable Breadcrumbs**: `India / State / District / Local Body / Ward`.
- **`← Back` Button**: Step up one level at a time.
- **`Reset Map` Button**: Instant return to nationwide overview.
- **`Current Level` Indicator Badge**: Displays exact active spatial scope.
- **Interactive Tooltips**: Displays Region Name, Risk Score, Risk Category, Stunting %, Wasting %, Underweight %, and Child Anemia %.
- **Standard Accessible Risk Colors**:
  - LOW (0–20%): Green (`#16A34A`)
  - MODERATE (21–35%): Amber (`#D97706`)
  - HIGH (36–50%): Orange (`#EA580C`)
  - SEVERE (>50%): Red (`#DC2626`)
