import sys
import os
sys.path.append(os.getcwd())
from backend.database.connection import SessionLocal
from backend.routers.head_admin import get_risk_map_regions
db = SessionLocal()
try:
    print(get_risk_map_regions(current_user=None, db=db))
except Exception as e:
    import traceback
    traceback.print_exc()
