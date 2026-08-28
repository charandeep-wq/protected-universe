# NutriMap — Deployment & Setup Guide

## System Requirements
- **Python**: 3.10+
- **Node.js**: 18+
- **Database**: PostgreSQL 14+ (or SQLite fallback)

---

## 1. Backend Setup & Startup

```bash
cd backend
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
python -m uvicorn main:app --host 127.0.0.1 --port 9099 --reload
```

Backend will start at: `http://127.0.0.1:9099`

---

## 2. Frontend Setup & Startup

```bash
cd frontend
npm install
npm run dev
```

Frontend will start at: `http://localhost:5173`

---

## 3. Production Build Validation

```bash
cd frontend
npm run build
```
Generates production bundle in `frontend/dist/`.
