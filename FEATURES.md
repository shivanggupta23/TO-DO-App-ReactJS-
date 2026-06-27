# Features & Functionalities

## Todo List Page (`/`)

### Core Todo Operations

| Feature | Description |
|---------|-------------|
| **Create Todo** | Click "New Todo" to open a modal form. Enter title (required), description, priority, due date, tags, and subtasks. |
| **Edit Todo** | Hover a card and click the pencil icon, or navigate to the detail page and click "Edit". All fields are editable. |
| **Delete Todo** | Hover a card and click the trash icon. Confirms before deletion. |
| **Toggle Complete** | Click the circular checkbox on any todo card to mark it done or undone. |

### Search & Filtering

| Feature | Description |
|---------|-------------|
| **Full-text Search** | Search bar filters todos by title and description in real time (sent to backend). |
| **Status Filter** | Tab bar: All / Active / Completed — filters by completion state. |
| **Priority Filter** | Dropdown: All / High / Medium / Low — filters by priority level. |
| **Clear Completed** | Button appears when completed todos exist; bulk-deletes all completed todos after confirmation. |

### Sorting

| Sort Option | Behaviour |
|-------------|-----------|
| Newest first | Default. Orders by creation timestamp descending. |
| Due date | Todos with no due date go last; others sorted by closest due date first. |
| Priority | High → Medium → Low. |
| A → Z | Alphabetical by title. |

### Visual Indicators

- **Priority badges**: colour-coded red / yellow / green chips per todo.
- **Overdue indicator**: due date text turns red with "(overdue)" label for past-due active todos.
- **Subtask progress bar**: shown on cards that have subtasks, displaying X/Y done and a filled progress bar.
- **Description preview**: first line of description shown in muted text below the title.
- **Navbar stats**: live count of remaining active todos and total todos.

---

## Todo Detail Page (`/todo?id=<uuid>`)

Accessed by clicking a todo title or the eye icon on the list page.

### Information Displayed

| Section | Contents |
|---------|----------|
| **Title** | Full title, with strikethrough when completed. |
| **Description** | Full multi-line description with whitespace preserved. |
| **Status field** | "✅ Completed" or "🔄 In progress". |
| **Priority field** | Colour-coded priority label. |
| **Due Date field** | Human-readable date with context labels: "(overdue)", "(today)", "(tomorrow)". |
| **Created field** | Full date and time of creation. |
| **Last Updated field** | Full date and time of last change. |
| **ID field** | UUID shown in monospace for reference. |
| **Tags** | All tags shown as styled chips. |

### Subtask Management

- All subtasks listed with individual checkboxes.
- Clicking a subtask checkbox toggles its completion and persists to the backend immediately.
- Progress bar updates live showing completed/total count.

### Activity Log

- "Created" entry with full timestamp.
- "Last updated" entry shown if the todo has been modified after creation.
- "Marked as complete" entry shown when the todo is done.

### Actions on Detail Page

- **Toggle complete**: circular checkbox at the top left.
- **Edit**: opens the same modal form pre-filled with all existing data.
- **Delete**: confirms, then deletes and redirects to the list page.

---

## Todo Data Model

Each todo stored in `data/todos.json` has this shape:

```json
{
  "id": "uuid-v4",
  "title": "String (required)",
  "description": "String",
  "completed": false,
  "priority": "high | medium | low",
  "dueDate": "YYYY-MM-DD | null",
  "tags": ["string", ...],
  "subtasks": [
    { "id": "uuid-v4", "title": "String", "completed": false }
  ],
  "createdAt": "ISO 8601 timestamp",
  "updatedAt": "ISO 8601 timestamp"
}
```

---

## UX / Design Features

- **Dark theme** with a violet accent colour system.
- **Hover actions**: edit/delete/view buttons appear on card hover to keep the list uncluttered.
- **Toast notifications**: non-blocking success messages (2.5 s) for create, update, delete, and complete actions.
- **Modal keyboard support**: press Enter in the title field to submit; press Enter in tag/subtask inputs to add chips.
- **Responsive layout**: adapts to mobile screen widths.
- **Empty states**: context-aware messages based on active filter (e.g. "No matches found" vs "No todos yet").
