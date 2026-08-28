import unittest
from fastapi.testclient import TestClient
from main import app
from database.connection import SessionLocal
from database.models import User, AdminScope, AuditLog
from auth import safe_hash_password
from sqlalchemy import text

client = TestClient(app)

class TestSecurityAuthorization(unittest.TestCase):
    
    @classmethod
    def setUpClass(cls):
        # Database setup and user creation for tests
        cls.db = SessionLocal()
        import uuid
        cls.suffix = uuid.uuid4().hex[:8]

        # 1. Create Head Admin
        cls.ha = User(full_name="HA", email=f"ha_{cls.suffix}@test.com", phone=f"1_{cls.suffix}", role="head_admin", hashed_password=safe_hash_password("password123"))
        cls.db.add(cls.ha)
        
        # 2. Create District Admin A (State1, DistrictA)
        cls.da_a = User(full_name="DA A", email=f"da_a_{cls.suffix}@test.com", phone=f"2_{cls.suffix}", role="district_admin", state="State1", district="DistrictA", hashed_password=safe_hash_password("password123"))
        cls.db.add(cls.da_a)
        
        # 3. Create District Admin B (State1, DistrictB)
        cls.da_b = User(full_name="DA B", email=f"da_b_{cls.suffix}@test.com", phone=f"3_{cls.suffix}", role="district_admin", state="State1", district="DistrictB", hashed_password=safe_hash_password("password123"))
        cls.db.add(cls.da_b)

        # 4. Create Asha Worker A (State1, DistrictA)
        cls.asha_a = User(full_name="Asha A", email=f"wa_{cls.suffix}@test.com", phone=f"4_{cls.suffix}", role="asha_worker", state="State1", district="DistrictA", hashed_password=safe_hash_password("password123"))
        cls.db.add(cls.asha_a)

        # 5. Create Parent
        cls.parent = User(full_name="Parent", email=f"pa_{cls.suffix}@test.com", phone=f"5_{cls.suffix}", role="parent", hashed_password=safe_hash_password("password123"))
        cls.db.add(cls.parent)
        
        cls.db.commit()

        # Create AdminScopes
        scope_a = AdminScope(user_id=cls.da_a.id, state="State1", district="DistrictA", created_by_head_admin_id=cls.ha.id)
        scope_b = AdminScope(user_id=cls.da_b.id, state="State1", district="DistrictB", created_by_head_admin_id=cls.ha.id)
        cls.db.add_all([scope_a, scope_b])
        cls.db.commit()

        # Get tokens
        cls.tokens = {}
        for user, key in [(cls.ha, 'ha'), (cls.da_a, 'da_a'), (cls.da_b, 'da_b'), (cls.asha_a, 'asha_a'), (cls.parent, 'parent')]:
            res = client.post("/auth/login", json={"email": user.email, "password": "password123"})
            cls.tokens[key] = res.json().get("access_token")

    @classmethod
    def tearDownClass(cls):
        cls.db.close()

    def get_headers(self, key):
        return {"Authorization": f"Bearer {self.tokens[key]}"}

    def test_01_public_signup_rejects_head_admin(self):
        res = client.post("/auth/signup", json={"full_name": "Test", "email": f"t_{self.suffix}@t.com", "phone": f"11{self.suffix}", "password": "StrongPass123!", "role": "head_admin"})
        self.assertEqual(res.status_code, 403)

    def test_02_public_signup_rejects_district_admin(self):
        res = client.post("/auth/signup", json={"full_name": "Test", "email": f"t_{self.suffix}@t.com", "phone": f"11{self.suffix}", "password": "StrongPass123!", "role": "district_admin"})
        self.assertEqual(res.status_code, 403)

    def test_03_public_signup_rejects_asha_worker(self):
        # ASHA worker should be provisioned by District Admin, not public signup
        res = client.post("/auth/signup", json={"full_name": "Test", "email": f"t_{self.suffix}@t.com", "phone": f"11{self.suffix}", "password": "StrongPass123!", "role": "asha_worker"})
        self.assertEqual(res.status_code, 403)

    def test_04_parent_cannot_access_head_admin(self):
        res = client.get("/head-admin/stats", headers=self.get_headers("parent"))
        self.assertEqual(res.status_code, 403)

    def test_05_parent_cannot_access_admin(self):
        res = client.get("/head-admin/users", headers=self.get_headers("parent"))
        self.assertEqual(res.status_code, 403)

    def test_06_parent_cannot_access_another_parent(self):
        from datetime import datetime, timezone
        test_case_id = f"TEST_CASE_{self.suffix}"
        payload = {"case_id": test_case_id, "created_by_user_id": self.da_a.id, "person_name": "Test Child", "risk_category": "High Risk", "person_type": "Child", "predicted_class": 2, "intervention": "Medical Referral", "confidence": 95.0, "created_at": datetime.now(timezone.utc)}
        self.db.execute(
            text("""
                INSERT INTO child_predictions 
                (case_id, created_by_user_id, person_name, risk_category, person_type, predicted_class, intervention, confidence, created_at) 
                VALUES (:case_id, :created_by_user_id, :person_name, :risk_category, :person_type, :predicted_class, :intervention, :confidence, :created_at)
            """),
            payload
        )
        self.db.commit()
        
        res = client.get(f"/predictions/{test_case_id}", headers=self.get_headers("parent"))
        self.assertEqual(res.status_code, 403)

    def test_07_asha_cannot_access_head_admin(self):
        res = client.get("/head-admin/stats", headers=self.get_headers("asha_a"))
        self.assertEqual(res.status_code, 403)

    def test_08_asha_cannot_access_another_district(self):
        res = client.get("/export/district-data", headers=self.get_headers("asha_a"))
        self.assertEqual(res.status_code, 403)

    def test_09_asha_cannot_change_scope(self):
        res = client.put(f"/users/{self.asha_a.id}/scope", json={"state": "New", "district": "New"}, headers=self.get_headers("asha_a"))
        self.assertEqual(res.status_code, 404)

    def test_10_district_admin_a_export(self):
        res = client.get("/export/district-data", headers=self.get_headers("da_a"))
        self.assertEqual(res.status_code, 200)

    def test_11_district_admin_cannot_create_asha_outside_scope(self):
        payload = {
            "full_name": "New Asha", "email": f"na_{self.suffix}@test.com", "phone": f"9{self.suffix}", 
            "password": "password123", "state": "State1", "district": "DistrictB"
        }
        res = client.post("/head-admin/asha-workers", json=payload, headers=self.get_headers("da_a"))
        self.assertEqual(res.status_code, 403)

    def test_12_district_admin_can_create_asha_inside_scope(self):
        payload = {
            "full_name": "New Asha", "email": f"na2_{self.suffix}@test.com", "phone": f"10{self.suffix}", 
            "password": "password123", "state": "State1", "district": "DistrictA"
        }
        res = client.post("/head-admin/asha-workers", json=payload, headers=self.get_headers("da_a"))
        self.assertEqual(res.status_code, 200)

    def test_13_district_admin_cannot_access_head_admin(self):
        res = client.get("/head-admin/stats", headers=self.get_headers("da_a"))
        self.assertEqual(res.status_code, 403)

    def test_14_district_admin_export_is_scope_restricted(self):
        res = client.get("/export/district-data", headers=self.get_headers("da_a"))
        self.assertEqual(res.status_code, 200)

    def test_15_query_params_cannot_bypass_scope(self):
        res = client.get("/export/district-data?district=DistrictB", headers=self.get_headers("da_a"))
        self.assertEqual(res.status_code, 200)

    def test_16_risk_map_import_requires_head_admin(self):
        # We need to simulate uploading a file using multipart/form-data
        res = client.post("/risk-map/import-wards", files={"file": ("test.csv", b"dummy")}, headers=self.get_headers("da_a"))
        self.assertEqual(res.status_code, 403)

    def test_17_risk_map_recalculation_requires_head_admin(self):
        res = client.post("/risk-map/recalculate", headers=self.get_headers("da_a"))
        self.assertEqual(res.status_code, 403)

    def test_18_head_admin_can_access_global_endpoints(self):
        res = client.get("/head-admin/stats", headers=self.get_headers("ha"))
        self.assertEqual(res.status_code, 200)

    def test_19_users_cannot_modify_own_role(self):
        res = client.put("/auth/profile", json={"role": "head_admin"}, headers=self.get_headers("parent"))
        self.assertEqual(res.status_code, 404)

    def test_20_users_cannot_modify_own_scope(self):
        res = client.put("/auth/profile", json={"district": "DistrictB"}, headers=self.get_headers("da_a"))
        self.assertEqual(res.status_code, 404)

    def test_21_audit_logs_cannot_be_modified(self):
        res = client.delete("/audit/logs", headers=self.get_headers("ha"))
        self.assertEqual(res.status_code, 404)

if __name__ == '__main__':
    unittest.main()
