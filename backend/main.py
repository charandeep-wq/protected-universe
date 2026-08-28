# ==========================================================
# NUTRIMAP - MALNUTRITION RISK & INTERVENTION API
# Production FastAPI Modular Application Entrypoint (v2.0.2)
# ==========================================================

import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from starlette.middleware.base import BaseHTTPMiddleware

from database.connection import engine, Base
from auth import router as auth_router
from routers.risk_map import router as risk_map_router
from routers.notifications import router as notifications_router
from routers.predictions import router as predictions_router
from routers.nutrition import router as nutrition_router
from routers.growth import router as growth_router
from routers.reports import router as reports_router
from routers.head_admin import router as head_admin_router
from routers.export import router as export_router
from routers.survey import router as survey_router
from services.ml_service import ml_service

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
STATIC_DIR = os.path.join(BASE_DIR, "static")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan context manager for startup & shutdown tasks."""
    print("=" * 60)
    print("  NUTRIMAP MALNUTRITION RISK & INTERVENTION API STARTUP")
    print("=" * 60)
    
    # 1. Initialize Database Tables safely
    try:
        Base.metadata.create_all(bind=engine)
        print("[Startup] Database tables verified & initialized.")
    except Exception as db_err:
        print(f"[Startup Warning] Database table creation encountered error: {db_err}")

    # 2. Check ML Models status
    if ml_service.is_loaded:
        print("[Startup] Machine learning models loaded successfully.")
    else:
        print("[Startup Warning] Machine learning models running in rule-fallback mode.")

    yield
    print("[Shutdown] Application context closed cleanly.")


app = FastAPI(
    title="NutriMap Malnutrition Prediction API",
    description="AI-assisted malnutrition risk prediction & personalized intervention API.",
    version="2.1.0",
    lifespan=lifespan
)


# ==========================================================
# SECURITY HEADERS MIDDLEWARE
# ==========================================================

class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request, call_next):
        response = await call_next(request)
        response.headers["Cross-Origin-Opener-Policy"] = "same-origin-allow-popups"
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        return response


app.add_middleware(SecurityHeadersMiddleware)


# ==========================================================
# CORS CONFIGURATION
# ==========================================================

default_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
env_origins = os.getenv("CORS_ORIGINS", "")
allowed_origins = [o.strip() for o in env_origins.split(",") if o.strip()] if env_origins else default_origins

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==========================================================
# ROUTERS INCLUSION
# ==========================================================

app.include_router(auth_router, prefix="/auth", tags=["Authentication"])
app.include_router(risk_map_router)
app.include_router(notifications_router)
app.include_router(predictions_router)
app.include_router(nutrition_router)
app.include_router(growth_router)
app.include_router(reports_router)
app.include_router(head_admin_router)
app.include_router(export_router)
app.include_router(survey_router)

# ==========================================================
# STATIC FILES & UPLOADS
# ==========================================================

UPLOADS_DIR = os.path.join(BASE_DIR, "uploads")
if not os.path.exists(UPLOADS_DIR):
    os.makedirs(UPLOADS_DIR, exist_ok=True)

app.mount("/uploads", StaticFiles(directory=UPLOADS_DIR), name="uploads")

if os.path.exists(STATIC_DIR):
    app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


@app.get("/favicon.ico", include_in_schema=False)
def favicon():
    favicon_path = os.path.join(STATIC_DIR, "favicon.ico")
    if not os.path.exists(favicon_path):
        raise HTTPException(status_code=404, detail="Favicon not found")
    return FileResponse(favicon_path)


@app.get("/", tags=["System"])
def root_status():
    """Root status endpoint."""
    return {
        "status": "online",
        "service": "NutriMap Malnutrition Risk Prediction & Intervention API",
        "version": "2.0.0",
        "ml_engine": "Active" if ml_service.is_loaded else "Fallback Mode"
    }


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 9099))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)