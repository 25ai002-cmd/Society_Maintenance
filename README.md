# Society Maintenance Portal

A housing society management web app that replaces manual Excel tracking and paper bills with one platform for committee admins and residents.

## Features

- **Admin (committee):** set up blocks/flats/residents, track monthly maintenance (paid/pending/overdue), mark payments with digital receipts, yearly payment plans, ownership transfers, expense logbook, notices & rules, complaint management, collection analytics dashboard
- **Residents:** secure login, view dues and billing status, download payment receipts, see society bank/UPI details, read notices and rules, track expenditures, file and follow complaints
- OTP-based resident login/password reset via Twilio (optional)

## Tech stack

- **Backend:** Node.js + Express 5, PostgreSQL (`pg`), JWT auth, bcrypt, Helmet, rate limiting, Swagger UI
- **Frontend:** static HTML/CSS/JavaScript SPA (Tailwind via CDN), served directly by the backend — no build step
- **Deploy:** Render (`render.yaml` included)

## Project structure

```
backend/    Express API + static frontend hosting (server.js, config.js, swagger.yaml)
frontend/   Single-page app (index.html, script.js, styles.css, api.js)
database/   PostgreSQL schema (schema.sql)
docs/       PRD, app flow, backend schema, implementation notes
```

## Running locally

```bash
cd backend
npm install
# create backend/.env with the variables below
node server.js
```

Then open http://localhost:5000

## Environment variables

Set these in `backend/.env` locally, or in your host's environment settings in production (never commit them):

| Variable | Purpose |
| --- | --- |
| `NODE_ENV` | `production` in deployment (enables strict secret checks) |
| `PORT` | Server port (default 5000; Render sets this) |
| `JWT_SECRET` | Secret for signing auth tokens (required in production) |
| `API_KEY` | Key for public data endpoints; must match the key in `frontend/api.js` |
| `DATABASE_URL` | PostgreSQL connection string — or use `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` |
| `MSG91_AUTHKEY` + `MSG91_TEMPLATE_ID` | MSG91 OTP API (recommended OTP provider: default template works without your own DLT registration, ~Rs 0.25/OTP, no monthly fee) |
| `FAST2SMS_API_KEY` + `FAST2SMS_OTP_ID` | Fast2SMS Smart OTP (alternative; Rs 50 free signup credit) |
| `BREVO_API_KEY` + `OTP_FROM_EMAIL` | Brevo email OTP (free 300 emails/day, used when user email is known) |
| `TWILIO_ACCOUNT_SID` | Twilio account SID (optional, for OTP SMS) |
| `TWILIO_AUTH_TOKEN` | Twilio auth token (optional) |
| `TWILIO_MESSAGING_SERVICE_SID` | Twilio messaging service SID (optional) |
| `ALLOWED_ORIGINS` | Comma-separated CORS origins (optional) |

Initialize the database with `database/schema.sql` before first use.

## Notes

Resident data files, credentials, logs, screenshots, and `node_modules` are intentionally not part of this repository (see `.gitignore`).
