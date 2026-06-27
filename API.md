# API Reference

Base URL: `http://localhost:5000/api`

All request and response bodies are JSON. All responses include appropriate HTTP status codes.

---

## Endpoints

### `GET /todos`

List all todos. Supports filtering, searching, and sorting via query parameters.

**Query Parameters**

| Parameter | Type | Description |
|-----------|------|-------------|
| `status` | `all` \| `active` \| `completed` | Filter by completion state. Default: `all`. |
| `priority` | `high` \| `medium` \| `low` | Filter by priority. |
| `search` | string | Full-text search across `title` and `description`. |
| `sortBy` | `createdAt` \| `dueDate` \| `priority` \| `title` | Sort order. Default: `createdAt` (newest first). |
| `tag` | string | Filter todos that include this tag. |

**Response** `200 OK` — Array of todo objects.

---

### `GET /todos/:id`

Get a single todo by its UUID.

**Response**
- `200 OK` — Todo object.
- `404 Not Found` — `{ "error": "Todo not found" }`

---

### `POST /todos`

Create a new todo.

**Request Body**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `title` | string | ✅ | Non-empty title. |
| `description` | string | — | Optional notes or context. |
| `priority` | `high` \| `medium` \| `low` | — | Default: `medium`. |
| `dueDate` | `YYYY-MM-DD` string | — | ISO date string or `null`. |
| `tags` | string[] | — | Array of tag strings. |
| `subtasks` | object[] | — | Array of `{ title: string }` objects. |

**Response**
- `201 Created` — The created todo object.
- `400 Bad Request` — `{ "error": "Title is required" }`

---

### `PUT /todos/:id`

Full update of a todo. Replaces all editable fields.

**Request Body** — Same shape as `POST /todos`. Omitted fields revert to their current stored values.

**Response**
- `200 OK` — Updated todo object.
- `400 Bad Request` — Validation error.
- `404 Not Found`

---

### `PATCH /todos/:id`

Partial update. Only the provided fields are changed. Useful for toggling `completed` without resending all data.

**Example request body**
```json
{ "completed": true }
```

**Response**
- `200 OK` — Updated todo object.
- `404 Not Found`

---

### `DELETE /todos/:id`

Delete a single todo permanently.

**Response**
- `200 OK` — `{ "message": "Todo deleted successfully" }`
- `404 Not Found`

---

### `DELETE /todos?clearCompleted=true`

Bulk delete all completed todos.

**Response**
- `200 OK` — `{ "message": "Completed todos cleared" }`

---

### `GET /health`

Health check endpoint.

**Response** `200 OK`
```json
{ "status": "ok", "timestamp": "2026-06-27T10:00:00.000Z" }
```

---

## Todo Object Schema

```json
{
  "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "title": "Review PR #42",
  "description": "Check the auth module changes before merge",
  "completed": false,
  "priority": "high",
  "dueDate": "2026-07-01",
  "tags": ["work", "code-review"],
  "subtasks": [
    { "id": "uuid", "title": "Read the diff", "completed": true },
    { "id": "uuid", "title": "Run tests locally", "completed": false }
  ],
  "createdAt": "2026-06-27T08:00:00.000Z",
  "updatedAt": "2026-06-27T09:30:00.000Z"
}
```

---

## Error Format

All errors return:
```json
{ "error": "Human-readable error message" }
```
