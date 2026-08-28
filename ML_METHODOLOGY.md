# NutriMap — Machine Learning Methodology & Explainability Specification

## 1. Model Objectives & Architecture
NutriMap employs a dual machine learning pipeline:
1. **Malnutrition Risk Classifier (`RandomForestClassifier`)**: Predicts malnutrition risk category (`Low Risk`, `Moderate Risk`, `High Risk`) based on child age, sex, WHO Z-scores, and maternal socio-economic factors.
2. **Intervention Recommendation Model (`XGBClassifier`)**: Predicts the optimal public health intervention class (0: Growth Monitoring, 1: Nutrition Counselling, 2: ICDS Supplementary Nutrition, 3: Therapeutic Feeding, 4: Hospital Referral).

---

## 2. Feature Vectors
- `b19`: Child age in months (0–120)
- `b4`: Child sex code (1 = Male, 2 = Female)
- `hw70`: Height-for-Age Z-score (HAZ Stunting)
- `hw71`: Weight-for-Height Z-score (WHZ Wasting)
- `hw72`: Weight-for-Age Z-score (WAZ Underweight)
- `v106`: Maternal education level (0 = None, 1 = Primary, 2 = Secondary, 3 = Higher)
- `v190`: Household wealth index (1 = Poorest, 5 = Richest)
- `v012`: Maternal age in years

---

## 3. Explainability Engine (`WHY HIGH RISK?` & `WHY THIS INTERVENTION?`)
To ensure clinical and academic transparency:
- **`WHY HIGH RISK?`**: Evaluates individual Z-score deficits against WHO standard cutoffs (-2.0 SD for Moderate, -3.0 SD for Severe) and lists top contributing risk factors.
- **`WHY THIS INTERVENTION?`**: Provides a deterministic decision-tree explanation explaining why a specific public health recommendation was triggered.
