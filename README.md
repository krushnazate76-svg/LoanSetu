# LoanSetu — Smart Loan Recovery & Management Platform

A full-stack hackathon prototype for banks, NBFCs and financial institutions. It includes role-based workspaces, an explainable prototype risk score, case allocation, shared customer records, visit reporting, simulated digital reminders, payment recording API, reporting export and SQLite persistence.

## Requirements
- Node.js 20+
- npm 10+

## Run locally (Windows / VS Code)
1. Extract the ZIP and open the **LoanSetu** folder (the folder containing the root `package.json`) in VS Code.
2. Open Terminal → New Terminal.
3. Run the following commands from that root folder:

```bash
npm install
npm run dev
```

Open http://localhost:5173. Keep the terminal running: it starts both the React website and the Express API. The API runs at http://localhost:4000. You can verify it at http://localhost:4000/api/health. SQLite data is persisted in `server/data/loansetu.sqlite` and is created/seeded on first server start.

**Important:** Login requires both services. Do not run only the Vite client. If the page says it cannot reach the API, stop the terminal with Ctrl+C and run `npm run dev` again from the main LoanSetu folder. Demo credentials are restored automatically whenever the backend starts, including for an older local database.

## Demo accounts
| Role | Email | Password |
|---|---|---|
| Admin | admin@loansetu.demo | Admin@123 |
| Manager | manager@loansetu.demo | Manager@123 |
| Field Agent | agent@loansetu.demo | Agent@123 |

Additional seeded managers: `manager2@loansetu.demo` and `manager3@loansetu.demo`; additional agents: `sneha@loansetu.demo`, `vikram@loansetu.demo`, `neha@loansetu.demo`, `rohit@loansetu.demo`. Password for seeded additional accounts is `Manager@123` or `Agent@123` according to role.

## Production build
```bash
npm run build -w client
npm run build -w server
```

## Architecture
- `client/`: React + TypeScript + Vite + Tailwind CSS + Recharts + Lucide.
- `server/`: Express + TypeScript + SQLite (`better-sqlite3`) + bcrypt password hashing + JWT authentication.
- REST API is under `/api`. Vite proxies `/api` to the Express server in development.

## Implemented workflows
- Server-enforced admin, manager and assigned-agent permissions.
- Customer search, risk filters, customer profiles and activity timeline.
- Prototype risk estimate from overdue days, missed EMIs, repayment history, broken promises and outstanding balance. Scores are not validated credit/default predictions and do not use sensitive personal traits.
- Manager case assignment and workload-based advisory suggestion.
- Agent visit reporting, follow-up and optional voluntary payment promises.
- Simulated SMS/WhatsApp reminders; no external messages are delivered.
- Payment recording endpoint that reduces outstanding balance transactionally.
- Recovery CSV export.
- Fictional Indian customer data; all monetary values are INR.

## Important prototype notes
- This is a demonstration system, not a production banking or collections platform.
- Change `JWT_SECRET` before any deployment. Use HTTPS, secure cookies, CSRF protection, rate limiting, audit retention controls, encryption at rest, formal authorization review and privacy/security testing before production use.
- Password reset, real payment gateway, real SMS/WhatsApp, geolocation tracking and production OpenStreetMap routing are intentionally not connected. The UI labels integrations as demo/simulated.
- `better-sqlite3` is used as the persistent local database fallback. For a hosted Replit deployment, use a persistent volume or migrate the schema to PostgreSQL.
