# Architecture overview

```text
Donors / Recipients / Volunteers / Admins
                  |
            React + Vite
                  |
             REST API
          Node.js + Express
                  |
               MongoDB
                  |
     Future integrations:
     - OpenStreetMap / Leaflet
     - Cloudinary image storage
     - Email/SMS notifications
     - Analytics and reporting
```

## Backend modules
- `models/` — MongoDB schemas.
- `controllers/` — request handling and business logic.
- `routes/` — API endpoints.
- `middleware/` — authentication and authorisation.
- `config/` — database setup.

## Initial API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | API health check |
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/donations` | Browse donations |
| POST | `/api/donations` | Create donation (verified donor only) |

Extend this API with request, collection, verification and audit-log endpoints.
