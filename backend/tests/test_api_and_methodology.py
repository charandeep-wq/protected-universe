"""
============================================================
NutriMap Comprehensive API & Methodology Test Suite
============================================================
Automated testing for:
1. System Health & Model Status
2. National GIS Risk Map Endpoints & Canonical State Normalization
3. ML Prediction Explainability (WHY HIGH RISK?)
4. Deterministic Intervention Recommender Rationale (WHY THIS INTERVENTION?)
5. Mandatory Ward-Level Data Semantics & Methodology Disclaimers
"""

import sys
import os
import unittest
from fastapi.testclient import TestClient

# Add backend root directory to Python path
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from main import app

class TestNutriMapAPIAndMethodology(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        import uuid
        from database.models import User
        from auth import safe_hash_password
        from database.connection import SessionLocal
        cls.db = SessionLocal()
        cls.client = TestClient(app)
        
        cls.suffix = uuid.uuid4().hex[:8]
        cls.asha = User(full_name="Asha Test", email=f"wa_{cls.suffix}@test.com", phone=f"9{cls.suffix}", role="asha_worker", state="Karnataka", district="Dakshina Kannada", hashed_password=safe_hash_password("password123"))
        cls.db.add(cls.asha)
        cls.db.commit()

        res = cls.client.post("/auth/login", json={"email": cls.asha.email, "password": "password123"})
        cls.token = res.json().get("access_token")

    @classmethod
    def tearDownClass(cls):
        from database.models import AuditLog, ChildPrediction
        cls.db.query(ChildPrediction).filter(ChildPrediction.created_by_user_id == cls.asha.id).delete()
        cls.db.query(AuditLog).filter(AuditLog.actor_user_id == cls.asha.id).delete()
        cls.db.delete(cls.asha)
        cls.db.commit()
        cls.db.close()
        cls.db.commit()
        cls.db.close()

    def get_headers(self):
        return {"Authorization": f"Bearer {self.token}"}

    def setUp(self):
        self.client = TestClient(app)

    def test_01_root_health_status(self):
        """Test root status endpoint."""
        response = self.client.get("/")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["status"], "online")
        self.assertIn("NutriMap", data["service"])

    def test_02_risk_map_india_overview(self):
        """Test nationwide India GIS overview endpoint."""
        response = self.client.get("/risk-map/india")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertTrue(data["success"])
        self.assertEqual(data["total_states"], 36)
        self.assertEqual(data["total_districts"], 707)
        self.assertIn("national_indicators", data)
        self.assertEqual(data["national_indicators"]["stunting"], 33.5)

    def test_03_risk_map_states_normalization(self):
        """Test state list retrieval and canonical naming."""
        response = self.client.get("/risk-map/states")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertTrue(data["success"])
        self.assertEqual(data["total"], 36)
        self.assertIn("Maharashtra", data["states"])

    def test_04_ward_methodology_disclaimers(self):
        """Test mandatory ward-level data semantics and methodology disclaimers."""
        response = self.client.get("/risk-map?level=ward")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertTrue(data["success"])
        self.assertEqual(data["geographical_level"], "ward")
        if data.get("regions") and len(data["regions"]) > 0:
            first_ward = data["regions"][0]
            self.assertEqual(first_ward["data_level"], "Ward-Level Contextual Risk Estimate")
            self.assertIn("methodology_disclaimer", first_ward)
            self.assertIn("not be interpreted as direct NFHS-5 ward measurements", first_ward["methodology_disclaimer"])
            self.assertEqual(first_ward["nfhs5_district_context"]["label"], "NFHS-5 District Context — Not Ward-Level Measurement")

    def test_05_predict_risk_explainability(self):
        """Test prediction explainability for WHY HIGH RISK."""
        payload = {
            "b19": 24.0,
            "b4": 1,
            "hw70": -3.5,  # Severe Stunting
            "hw71": -3.2,  # Severe Wasting (SAM)
            "hw72": -2.8,  # Underweight
            "v106": 0,    # Uneducated mother
            "v190": 1,    # Poor wealth index
            "v012": 22
        }
        response = self.client.post("/predict-risk", json=payload, headers=self.get_headers())
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertTrue(data["success"])
        self.assertIn("explainability", data)
        self.assertIn("why_high_risk", data["explainability"])
        contributors = [item["indicator"] for item in data["explainability"]["why_high_risk"]]
        self.assertIn("Severe Wasting (SAM)", contributors)
        self.assertIn("Severe Stunting", contributors)

    def test_06_predict_intervention_rationale(self):
        """Test full prediction pipeline and WHY THIS INTERVENTION rationale."""
        child_data = {
            "child_name": "Test Child",
            "person_type": "Child",
            "age": 2.0,
            "gender": "Boy",
            "weight": 8.5,
            "height": 78.0,
            "b19": 24.0,
            "b4": 1,
            "hw70": -3.2,
            "hw71": -3.5,
            "hw72": -3.0,
            "v106": 0,
            "v190": 1
        }
        response = self.client.post("/predict", json=child_data, headers=self.get_headers())
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertTrue(data["success"])
        self.assertIn("intervention_recommendation", data)
        self.assertIn("why_intervention", data["intervention_recommendation"])
        self.assertIn("why_high_risk", data)


if __name__ == "__main__":
    unittest.main()
