# Krishi-Kishan Architecture & Design Notes

## 1. Design Goals

- **Clean Separation of Concerns:** Frontend handles presentation, state, and responsive UX; FastAPI handles validation, persistence, and external API integrations.
- **Python 3.13 & Modern Node Compatibility:** Dependencies are pinned to modern, wheel-backed releases so setup is fast and reproducible.
- **Incremental Delivery:** Each feature module (crop diagnostics, live weather, mandi prices, advisory chat) is added behind versioned `/api/v1` endpoints.

## 2. Reusable Patterns from Krishi-Net

Krishi-Kishan selectively adopts proven structural patterns from `Krishi-Net` while fixing legacy issues:

| Area | Adopted Pattern | Improvement in Krishi-Kishan |
| :--- | :--- | :--- |
| **Backend Config** | `pydantic-settings` `BaseSettings` with CORS origin parsing | Updated to Pydantic v2 `SettingsConfigDict`; removed hardcoded production keys |
| **Database** | SQLAlchemy engine + `SessionLocal` + `get_db` dependency | Added `check_db_connection()` health probe for live `/api/v1/health` status |
| **API Routing** | Versioned `api_router` under `/api/v1` | Standardized `lifespan` context manager (replacing deprecated `@app.on_event`) |
| **UI Primitives** | `Card` and `Button` components using `clsx` + `tailwind-merge` | Unified Tailwind v4 `@theme` tokens (Forest Green `#14532d`, Agri Green `#16a34a`, Warm White `#fafaf7`) |
| **Security** | Environment-based configuration | Eliminated `process.env` API key injection from `vite.config.ts` |

## 3. Health Check Contract

`GET /api/v1/health` returns:

```json
{
  "status": "ok",
  "service": "Krishi-Kishan API",
  "version": "0.1.0",
  "environment": "development",
  "database": "connected",
  "timestamp": "2026-12-25T04:40:00+00:00"
}
```
