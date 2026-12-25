# Krishi-Kishan

**Your Smart Farming Companion** — A modern, farmer-first AgriTech platform built for precision crop intelligence, weather-aware guidance, and transparent agricultural insights.

- **Founder / Developer:** Shivam Singh ([@shivxmhere](https://github.com/shivxmhere))
- **Repository:** `Krishi-Kishan`

---

## Architecture Overview

Krishi-Kishan uses a clean, decoupled client-server architecture:

```
Krishi-Kishan/
├── backend/                 # FastAPI + Pydantic v2 + SQLAlchemy 2.0
│   ├── app/
│   │   ├── api/             # Versioned REST endpoints (/api/v1)
│   │   ├── core/            # Environment configuration & settings
│   │   ├── db/              # Database engine & session management
│   │   └── main.py          # FastAPI application entry point
│   ├── .env.example
│   └── requirements.txt
├── frontend/                # React 18 + TypeScript + Vite 6 + Tailwind CSS v4
│   ├── src/
│   │   ├── components/      # Reusable UI primitives & responsive layout shell
│   │   ├── pages/           # Application views (Command Center, Architecture)
│   │   ├── services/        # Typed API clients
│   │   └── styles/          # Tailwind v4 design tokens & global styles
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
├── docs/
│   └── ARCHITECTURE.md
├── .env.example
└── .gitignore
```

---

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite 6, Tailwind CSS v4, Lucide Icons
- **Backend:** FastAPI, Uvicorn, Pydantic Settings v2, SQLAlchemy 2.0, HTTPX
- **Database:** SQLite for local development (configurable via `DATABASE_URL`)

---

## Quick Start

### 1. Backend Setup (FastAPI)

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

- Health Check: `http://localhost:8000/api/v1/health` (and `http://localhost:8000/health`)
- Interactive API Docs: `http://localhost:8000/docs`

### 2. Frontend Setup (React + Vite)

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

- App URL: `http://localhost:5173`
- Production build check: `npm run build`

---

## Security & Engineering Principles

- **No Secrets in Frontend:** All external API keys and credentials remain strictly on the FastAPI backend.
**hello world**
- **No Mocked Data:** Live integrations (weather, market prices, crop diagnostics) are added incrementally with real data sources.
- **Clean Git History:** `.env`, virtual environments, `node_modules/`, and build artifacts are excluded via `.gitignore`.
