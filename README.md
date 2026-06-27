# Checkify — Todo Application

A full-stack Todo application built with **React** (multi-page frontend) and **Node.js + Express** (REST API backend), with file-based JSON persistence.

---

## Quick Start

### Prerequisites
- Node.js 16+
- npm

### 1. Backend
```bash
cd backend
npm install
npm start          # runs on http://localhost:5000
```

### 2. Frontend
```bash
cd frontend
npm install
npm start          # runs on http://localhost:3000
```

Open **http://localhost:3000** in your browser.

---

## Project Structure

```
todo-app/
├── backend/
│   ├── server.js           # Express entry point
│   ├── package.json
│   ├── routes/
│   │   ├── todos.js        # CRUD route handlers
│   │   └── storage.js      # File-based JSON persistence
│   └── data/
│       └── todos.json      # Auto-created on first run
│
├── frontend/
│   ├── src/
│   │   ├── App.js          # Router setup (BrowserRouter)
│   │   ├── index.css       # Global design system
│   │   ├── components/
│   │   │   ├── Navbar.js       # Top navigation bar
│   │   │   └── TodoModal.js    # Create/edit form modal
│   │   ├── pages/
│   │   │   ├── TodoListPage.js     # /  — Todo list
│   │   │   └── TodoDetailPage.js   # /todo?id=<uuid> — Single todo
│   │   └── utils/
│   │       └── api.js      # Fetch wrapper for backend calls
│   └── package.json
│
├── README.md
├── FEATURES.md
└── API.md
```

---

## Pages

| Route | Description |
|-------|-------------|
| `/` | Todo list with filters, search, sorting, create/edit |
| `/todo?id=<uuid>` | Single todo detail view with subtask management |

---

## Documentation

- [`FEATURES.md`](./FEATURES.md) — All features and functionalities
- [`API.md`](./API.md) — REST API reference

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6 |
| Backend | Node.js, Express.js |
| Persistence | JSON file (`data/todos.json`) |
| Styling | Vanilla CSS with CSS custom properties |
| IDs | UUID v4 |
