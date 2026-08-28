# NutriMap — Ward-Level Contextual Risk Estimation Methodology

## 1. Critical Scientific Rule
Official NFHS-5 survey metrics exist **exclusively at the State and District levels**. Direct ward-level NFHS-5 measurements do not exist in government health surveys.

---

## 2. Ward Risk Estimation Formula
Ward risk scores are produced by combining district-level NFHS-5 survey indicators with ward-level administrative and demographic variables from the Government of India Local Government Directory (LGD):

```
+------------------------------------+
|  NFHS-5 District Baseline Context  | (Stunting, Wasting, Anemia, Diet)
+------------------------------------+
                  +
+------------------------------------+
|   LGD Ward Demographic Context     | (Population, Children 0-6, Literacy)
+------------------------------------+
                  v
+------------------------------------+
| Ward-Level Contextual Risk Estimate|
+------------------------------------+
```

---

## 3. Mandatory UI Labels & Disclaimers

Every ward-level component in NutriMap must strictly enforce:
1. **Title**: `"Ward-Level Contextual Risk Estimate"`
2. **Context Header**: `"NFHS-5 District Context — Not Ward-Level Measurement"`
3. **Mandatory Disclaimer Banner**:
   > *"NFHS-5 nutrition indicators are available at state/district level. Ward-level results represent contextual/estimated risk using available ward administrative and demographic data and should not be interpreted as direct NFHS-5 ward measurements."*
