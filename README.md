# FoodLink — Full-stack starter project

**Tagline:** Connecting Surplus. Nourishing Communities.

FoodLink is a food redistribution platform starter. It is designed to connect food donors with recipient organisations and coordinate safe collection of surplus food.

## What's included

- `frontend/` — React + Vite responsive web app with a homepage, navigation, impact stats, and donor dashboard starter.
- `backend/` — Node.js + Express API scaffold, MongoDB models, authentication route structure, donation routes, and basic validation.
- `docs/` — project brief, requirements, architecture notes, and the two visual references supplied in the conversation.
- `frontend/public/images/` — a temporary hero image crop taken from the supplied homepage reference. Replace it with a properly licensed, high-resolution food photograph before public launch.

## Technology

- Frontend: React, Vite, React Router, plain CSS (easy to customise)
- Backend: Node.js, Express, MongoDB with Mongoose
- Authentication foundation: bcrypt + JSON Web Tokens
- Maps and image hosting are planned integrations, not yet connected.

## Requirements

Install:
- Node.js 20+ (recommended)
- npm
- MongoDB Community Server locally, or a MongoDB Atlas connection string

## Run the project

Open two terminals.

### 1. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Set `MONGODB_URI` and `JWT_SECRET` in `backend/.env`.

API runs at `http://localhost:5000`.
Health check: `http://localhost:5000/api/health`

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

The frontend reads the API base URL from `VITE_API_URL`; the default is `http://localhost:5000/api`.

## Important status

This is a **starter codebase**, not a production-ready food safety or donation platform. Authentication, role permissions, matching, notifications, moderation, food safety workflows, privacy controls, and deployment hardening still need to be implemented and tested. Do not use it to coordinate real food donations until the safety, verification, legal, and operational processes have been validated.

## Suggested build order

1. Confirm project scope with the group and validate the workflows with potential donors and recipient organisations.
2. Finish registration/login and role-based access.
3. Build donor listing and recipient request workflows.
4. Add collection scheduling and volunteer assignment.
5. Add admin verification and audit trail.
6. Add location-based matching and notifications.
7. Test food safety, privacy, accessibility, and security before piloting.
