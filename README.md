# ⟨/⟩ DevDictionary

A Wikipedia-style knowledge base for ASP.NET Core development teams.

## Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React 18 + Vite + React Router      |
| Backend  | Node.js + Express                   |
| Database | SQLite via **node-sqlite3-wasm** ✅  |

> **Why node-sqlite3-wasm?** It is a pure WebAssembly SQLite driver — no C++ compilation, no Visual Studio build tools required. Works on Windows, macOS, and Linux out of the box.

---

## Getting Started

### Prerequisites
- Node.js 18+ (22 works fine)
- npm 9+

### 1. Start the backend

```bash
cd backend
npm install          # pure JS — no native compilation needed
npm run dev          # starts on http://localhost:3001
```

The SQLite database is auto-created at `backend/data/devdict.db` and seeded with 6 sample terms on first run.

### 2. Start the frontend

Open a **new terminal**:

```bash
cd frontend
npm install
npm run dev          # starts on http://localhost:5173
```

Open **http://localhost:5173** in your browser.

> The Vite dev server proxies all `/api` calls to port 3001 automatically — no CORS config needed during development.

---

## API Reference

### Terms

| Method | Endpoint             | Query params                        |
|--------|----------------------|-------------------------------------|
| GET    | `/api/terms`         | `?search=` `?project=` `?type=`     |
| GET    | `/api/terms/stats`   | —                                   |
| GET    | `/api/terms/:id`     | —                                   |
| POST   | `/api/terms`         | body: `{name, type, project, summary, definition, tags}` |
| PUT    | `/api/terms/:id`     | same body                           |
| DELETE | `/api/terms/:id`     | —                                   |

### Code References

| Method | Endpoint                            |
|--------|-------------------------------------|
| POST   | `/api/terms/:id/code-refs`          |
| DELETE | `/api/terms/:id/code-refs/:refId`   |

### Links

| Method | Endpoint                       |
|--------|--------------------------------|
| POST   | `/api/terms/:id/links`         |
| DELETE | `/api/terms/:id/links/:linkId` |

### Projects

| Method | Endpoint          |
|--------|-------------------|
| GET    | `/api/projects`   |
| POST   | `/api/projects`   |

---

## Production Build

```bash
# Build the React frontend
cd frontend && npm run build

# Serve everything from Node
cd ../backend && npm start
```

The backend automatically serves the `frontend/dist` folder in production.

---

## Folder Structure

```
devdict/
├── backend/
│   ├── src/
│   │   ├── server.js           Express entry point
│   │   ├── database.js         SQLite schema + all query helpers
│   │   └── routes/
│   │       ├── terms.js        /api/terms routes
│   │       └── projects.js     /api/projects routes
│   ├── data/                   Auto-created; holds devdict.db
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── api/client.js       fetch wrapper for all API calls
    │   ├── hooks/useTerms.js   data-fetching React hooks
    │   ├── components/
    │   │   └── Layout.jsx      sidebar + routing shell
    │   ├── pages/
    │   │   ├── HomePage.jsx    dashboard + stats
    │   │   ├── TermPage.jsx    term detail + code refs + history
    │   │   ├── EditTermPage.jsx edit form + AI assist panel
    │   │   └── NewTermPage.jsx new term form
    │   └── styles/global.css   design tokens + global styles
    ├── index.html
    └── vite.config.js
```
