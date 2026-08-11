# Client Project Tracker

A full-stack application for managing client projects at a digital agency. Built as part of a technical assessment.

## Tech Stack

| Layer    | Technology                          |
| -------- | ----------------------------------- |
| Frontend | React 19, TypeScript, Vite          |
| Backend  | Node.js, Express, TypeScript        |
| Database | SQLite (via better-sqlite3)         |
| Validation | Zod (backend), form-level (frontend) |

## Features

- Full CRUD for client projects
- Server-side validation with meaningful error messages
- Search by client name, project name, or description
- Filter by status and priority
- Sort by name, client, due date, or priority
- Responsive UI with status/priority badges
- Auto-seeded with sample data from `test_data.json`

## Project Structure

```
├── backend/
│   ├── src/
│   │   ├── index.ts              # Express app entry point
│   │   ├── db.ts                 # SQLite database layer
│   │   ├── types.ts              # Shared type definitions
│   │   ├── routes/projects.ts    # REST API routes
│   │   └── validators/           # Zod validation schemas
│   └── data/                     # SQLite database (auto-created)
├── frontend/
│   ├── src/
│   │   ├── api/                  # API client functions
│   │   ├── components/           # React components
│   │   ├── types/                # TypeScript interfaces
│   │   └── utils/                # Filtering & sorting helpers
│   └── vite.config.ts            # Dev server + API proxy
└── test_data.json                # Sample seed data
```

## Prerequisites

- Node.js 18+ and npm

## Setup & Run

### 1. Install dependencies

```bash
cd backend
npm install

cd ../frontend
npm install
```

### 2. Start the backend

```bash
cd backend
npm run dev
```

The API runs at `http://localhost:3001`. On first start, the database is created and seeded with 12 sample projects from `test_data.json`.

### 3. Start the frontend

In a separate terminal:

```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser. The Vite dev server proxies `/api` requests to the backend.

## API Endpoints

| Method | Endpoint         | Description       |
| ------ | ---------------- | ----------------- |
| GET    | `/projects`      | List all projects |
| GET    | `/projects/:id`  | Get one project   |
| POST   | `/projects`      | Create a project  |
| PUT    | `/projects/:id`  | Update a project  |
| DELETE | `/projects/:id`  | Delete a project  |
| GET    | `/health`        | Health check      |

### Validation Rules

- Client Name and Project Name are required
- Status must be: Planning, In Progress, On Hold, or Completed
- Priority must be: Low, Medium, or High
- Due Date cannot be earlier than Start Date

Error responses return a `message` and optional `errors` object with field-level details.

## Production Build

```bash
# Backend
cd backend
npm run build
npm start

# Frontend
cd frontend
npm run build
npm run preview
```

## Technical Decisions

**SQLite over PostgreSQL/MySQL** — Zero external dependencies for setup. Suitable for a demo/assessment scope; the data layer is isolated in `db.ts` and can be swapped for a client-server DB with minimal changes.

**Zod for validation** — Declarative schemas with composable rules (e.g., date comparison) and structured error output that maps directly to form fields.

**Client-side filtering/sorting** — With 12 seed records, server-side pagination is unnecessary. Filters run in-memory for instant UX. Would move to query params if the dataset grows.

**Component-based React without a UI library** — Keeps bundle size small and demonstrates CSS/layout skills. Custom badge colors encode status and priority at a glance.

## Assumptions Made

- **No authentication required** — The app is open to all users; no login or role-based access was implemented since it was not in the core requirements.
- **SQLite is sufficient** — A file-based database is acceptable for this assessment scope. No external database server setup is needed.
- **Single-user, local development** — The app runs locally with backend on port 3001 and frontend on port 5173. No multi-tenant or production deployment was assumed.
- **Seed data on first run only** — `test_data.json` is loaded only when the database is empty. Existing data is never overwritten on restart.
- **Client-side filtering/sorting** — Search, filter, and sort run in the browser since the dataset is small (~12 records). Server-side query params would be used if the dataset grows significantly.
- **Description is optional** — Only Client Name and Project Name are required fields; description can be left blank.
- **Dates stored as ISO strings** — Start Date and Due Date are stored as `YYYY-MM-DD` strings without timezone handling.

## AI Tool Disclosure

This project was built with assistance from Cursor AI (Claude) for scaffolding, implementation, and documentation.
