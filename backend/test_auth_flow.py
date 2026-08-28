import unittest
from fastapi.testclient import TestClient
from main import app
from database.connection import get_db, Base, engine
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import auth

# Set up test database
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
test_engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)

Base.metadata.create_all(bind=test_engine)

def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)

# Patch Google Token Verify
def mock_verify_google_token(token):
    if token == "valid_parent_token":
        return {"email": "parent@gmail.com", "name": "Google Parent", "email_verified": True}
    if token == "valid_guide_token":
        return {"email": "guide@gmail.com", "name": "Google Guide", "email_verified": True}
    if token == "valid_asha_token":
        return {"email": "asha@gmail.com", "name": "Google Asha", "email_verified": True}
    if token == "valid_admin_token":
        return {"email": "admin@gmail.com", "name": "Google Admin", "email_verified": True}
    if token == "valid_head_token":
        return {"email": "head@gmail.com", "name": "Google Head", "email_verified": True}
    raise Exception("Invalid token")

auth.verify_google_token_payload = mock_verify_google_token

print("=== Google Parent Test ===")
resp = client.post("/auth/google-login", json={"token": "valid_parent_token", "role": "parent"})
print(resp.status_code, resp.json())

print("=== Google Guide Test ===")
resp = client.post("/auth/google-login", json={"token": "valid_guide_token", "role": "guide"})
print(resp.status_code, resp.json())

print("=== Google ASHA Test (Should Fail) ===")
resp = client.post("/auth/google-login", json={"token": "valid_asha_token", "role": "asha_worker"})
print(resp.status_code, resp.json())

print("=== Google District Admin Test (Should Fail) ===")
resp = client.post("/auth/google-login", json={"token": "valid_admin_token", "role": "district_admin"})
print(resp.status_code, resp.json())

print("=== Google Head Admin Test (Should Fail) ===")
resp = client.post("/auth/google-login", json={"token": "valid_head_token", "role": "head_admin"})
print(resp.status_code, resp.json())

print("=== Manual Login Test (Should Succeed if provisioned) ===")
client.post("/auth/signup", json={
    "full_name": "Test Parent",
    "email": "testmanual@gmail.com",
    "phone": "9876543210",
    "password": "Password123!",
    "role": "parent"
})
resp = client.post("/auth/login", json={"email": "testmanual@gmail.com", "password": "Password123!"})
print(resp.status_code, resp.json())

print("=== Google Login with existing manual user (Should Succeed) ===")
# Setup manual user for Google linking test
client.post("/auth/signup", json={
    "full_name": "Test Asha",
    "email": "asha@gmail.com",
    "phone": "9876543211",
    "password": "Password123!",
    "role": "asha_worker", # actually signup blocks this, so we simulate provisioning
})
# Let's provision manually directly via DB
db = TestingSessionLocal()
from database.models import User
from auth import safe_hash_password
existing_asha = User(
    full_name="Test Asha DB",
    email="asha@gmail.com",
    phone="9876543212",
    role="asha_worker",
    hashed_password=safe_hash_password("Password123!"),
    is_active=True,
    email_verified=True,
    state="KA",
    district="BLR",
    ward="W1"
)
db.add(existing_asha)
db.commit()

resp = client.post("/auth/google-login", json={"token": "valid_asha_token", "role": "asha_worker"})
print(resp.status_code, resp.json())
