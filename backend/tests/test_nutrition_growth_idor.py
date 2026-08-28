import unittest
import uuid
from fastapi.testclient import TestClient
from main import app
from database.connection import SessionLocal
from database.models import User, ChildPrediction, NutritionPlanRecord, GrowthMeasurementRecord
from auth import safe_hash_password
from sqlalchemy import text
import json
from datetime import datetime, timezone

client = TestClient(app)

class TestNutritionGrowthIDOR(unittest.TestCase):
    
    @classmethod
    def setUpClass(cls):
        cls.db = SessionLocal()
        cls.suffix = uuid.uuid4().hex[:8]

        # 1. Create Parent A
        cls.parent_a = User(
            full_name="Parent A", email=f"parent_a_{cls.suffix}@test.com", phone=f"1_{cls.suffix}", 
            role="parent", hashed_password=safe_hash_password("password123")
        )
        cls.db.add(cls.parent_a)
        
        # 2. Create Parent B
        cls.parent_b = User(
            full_name="Parent B", email=f"parent_b_{cls.suffix}@test.com", phone=f"2_{cls.suffix}", 
            role="parent", hashed_password=safe_hash_password("password123")
        )
        cls.db.add(cls.parent_b)

        # 3. Create Guide A
        cls.guide_a = User(
            full_name="Guide A", email=f"guide_a_{cls.suffix}@test.com", phone=f"3_{cls.suffix}", 
            role="guide", hashed_password=safe_hash_password("password123")
        )
        cls.db.add(cls.guide_a)

        cls.db.commit()

        # Generate tokens
        cls.tokens = {}
        for user, key in [(cls.parent_a, 'parent_a'), (cls.parent_b, 'parent_b'), (cls.guide_a, 'guide_a')]:
            res = client.post("/auth/login", json={"email": user.email, "password": "password123"})
            cls.tokens[key] = res.json().get("access_token")

        # Create Child A (Owned by Parent A)
        cls.case_id_a = f"CASE_A_{cls.suffix}"
        cls.child_a = ChildPrediction(
            case_id=cls.case_id_a, created_by_user_id=cls.parent_a.id, 
            person_name="Child A", risk_category="Low Risk", 
            person_type="Child", predicted_class=0, intervention="Routine monitoring", confidence=90.0, created_at=datetime.now(timezone.utc)
        )
        cls.db.add(cls.child_a)

        # Create Child B (Owned by Parent B)
        cls.case_id_b = f"CASE_B_{cls.suffix}"
        cls.child_b = ChildPrediction(
            case_id=cls.case_id_b, created_by_user_id=cls.parent_b.id, 
            person_name="Child B", risk_category="High Risk", 
            person_type="Child", predicted_class=2, intervention="Medical Referral", confidence=85.5, created_at=datetime.now(timezone.utc)
        )
        cls.db.add(cls.child_b)

        cls.db.commit()

        # Create Nutrition Plan for Child A
        plan_a = NutritionPlanRecord(
            case_id=cls.case_id_a, child_name="Child A", 
            risk_category="Low Risk", risk_probability=10.0, daily_meals=json.dumps({"meal": "A"}), created_at=datetime.now(timezone.utc)
        )
        cls.db.add(plan_a)

        # Create Growth Measurement for Child B
        growth_b = GrowthMeasurementRecord(
            case_id=cls.case_id_b, weight_kg=10.0, height_cm=80.0, 
            age_months=24, bmi=15.6, haz=0.0, whz=0.0, waz=0.0, 
            growth_status="Normal", measurement_date="2026-01-01"
        )
        cls.db.add(growth_b)
        
        cls.db.commit()

    @classmethod
    def tearDownClass(cls):
        cls.db.close()

    def get_headers(self, key):
        return {"Authorization": f"Bearer {self.tokens[key]}"}

    # ==========================
    # NUTRITION IDOR TESTS
    # ==========================

    def test_01_parent_can_get_own_nutrition_plans(self):
        res = client.get("/nutrition-plans", headers=self.get_headers("parent_a"))
        self.assertEqual(res.status_code, 200)
        plans = res.json().get("plans", [])
        self.assertEqual(len(plans), 1)
        self.assertEqual(plans[0]["case_id"], self.case_id_a)

    def test_02_parent_cannot_get_other_nutrition_plans(self):
        # Parent A tries to fetch Parent B's plan by direct ID
        res = client.get(f"/nutrition-plans/{self.case_id_b}", headers=self.get_headers("parent_a"))
        self.assertEqual(res.status_code, 403)

    def test_03_parent_cannot_generate_other_nutrition_plans(self):
        res = client.post("/nutrition-plans/generate", json={"case_id": self.case_id_b}, headers=self.get_headers("parent_a"))
        self.assertEqual(res.status_code, 403)

    def test_04_parent_can_generate_own_nutrition_plans(self):
        res = client.post("/nutrition-plans/generate", json={"case_id": self.case_id_a}, headers=self.get_headers("parent_a"))
        self.assertEqual(res.status_code, 200)

    # ==========================
    # GROWTH IDOR TESTS
    # ==========================

    def test_05_parent_cannot_get_other_growth_history(self):
        res = client.get(f"/growth/{self.case_id_b}/history", headers=self.get_headers("parent_a"))
        self.assertEqual(res.status_code, 403)

    def test_06_parent_cannot_get_other_growth_summary(self):
        res = client.get(f"/growth/{self.case_id_b}/summary", headers=self.get_headers("parent_a"))
        self.assertEqual(res.status_code, 403)

    def test_07_parent_can_get_own_growth_summary_even_if_empty(self):
        # Child A has no growth records yet, it should gracefully fall back without 500 TypeError
        res = client.get(f"/growth/{self.case_id_a}/summary", headers=self.get_headers("parent_a"))
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["case_id"], self.case_id_a)
        
    def test_08_parent_cannot_record_growth_for_other(self):
        payload = {"weight_kg": 11.0, "height_cm": 82.0}
        res = client.post(f"/growth/{self.case_id_b}", json=payload, headers=self.get_headers("parent_a"))
        self.assertEqual(res.status_code, 403)

    def test_09_guide_cannot_access_unauthorized_records(self):
        res = client.get(f"/growth/{self.case_id_b}/summary", headers=self.get_headers("guide_a"))
        self.assertEqual(res.status_code, 403)

if __name__ == '__main__':
    unittest.main()
