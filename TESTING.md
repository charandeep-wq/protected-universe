# NutriMap — Automated Testing Specification & Test Suite Guide

## Test Architecture
NutriMap maintains automated unit and integration tests using Python's `unittest` framework and `starlette.testclient.TestClient`.

---

## Test Suites

1. **`backend/tests/test_api_and_methodology.py`**:
   - Tests `GET /` system status.
   - Tests `GET /risk-map/india` nationwide overview metrics.
   - Tests `GET /risk-map/states` canonical state normalization (`Maharashtra`).
   - Tests `GET /risk-map?level=ward` contextual risk labeling & methodology disclaimer text.
   - Tests `POST /predict-risk` prediction explainability payload (`WHY HIGH RISK?`).
   - Tests `POST /predict` intervention rationale payload (`WHY THIS INTERVENTION?`).

2. **`backend/tests/test_risk_scoring.py`**:
   - Tests boundary edge-cases for risk categorization: `0.0 -> LOW`, `20.0 -> LOW`, `20.1 -> MODERATE`, `35.0 -> MODERATE`, `35.1 -> HIGH`, `50.0 -> HIGH`, `50.1 -> SEVERE`, `100.0 -> SEVERE`.

---

## How to Run Tests
```bash
cd backend
python -m unittest tests/test_api_and_methodology.py
python -m unittest tests/test_risk_scoring.py
```
