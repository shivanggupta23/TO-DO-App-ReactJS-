const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { readTodos, writeTodos } = require('./storage');

const router = express.Router();

// GET /api/todos — list all todos with optional filters
// Query params: status (all|active|completed), priority, search, sortBy, tag
router.get('/', (req, res) => {
  try {
    let todos = readTodos();
    const { status, priority, search, sortBy, tag } = req.query;

    if (status === 'active') todos = todos.filter(t => !t.completed);
    if (status === 'completed') todos = todos.filter(t => t.completed);
    if (priority) todos = todos.filter(t => t.priority === priority);
    if (tag) todos = todos.filter(t => t.tags && t.tags.includes(tag));
    if (search) {
      const q = search.toLowerCase();
      todos = todos.filter(
        t =>
          t.title.toLowerCase().includes(q) ||
          (t.description && t.description.toLowerCase().includes(q))
      );
    }

    // Sorting
    if (sortBy === 'dueDate') {
      todos.sort((a, b) => {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
      });
    } else if (sortBy === 'priority') {
      const order = { high: 0, medium: 1, low: 2 };
      todos.sort((a, b) => (order[a.priority] ?? 3) - (order[b.priority] ?? 3));
    } else if (sortBy === 'title') {
      todos.sort((a, b) => a.title.localeCompare(b.title));
    } else {
      // Default: newest first
      todos.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    res.json(todos);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch todos' });
  }
});

// GET /api/todos/:id — get a single todo
router.get('/:id', (req, res) => {
  try {
    const todos = readTodos();
    const todo = todos.find(t => t.id === req.params.id);
    if (!todo) return res.status(404).json({ error: 'Todo not found' });
    res.json(todo);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch todo' });
  }
});

// POST /api/todos — create a new todo
router.post('/', (req, res) => {
  try {
    const { title, description, priority, dueDate, tags, subtasks } = req.body;

    if (!title || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const now = new Date().toISOString();
    const newTodo = {
      id: uuidv4(),
      title: title.trim(),
      description: description?.trim() || '',
      completed: false,
      priority: ['high', 'medium', 'low'].includes(priority) ? priority : 'medium',
      dueDate: dueDate || null,
      tags: Array.isArray(tags) ? tags.map(t => t.trim()).filter(Boolean) : [],
      subtasks: Array.isArray(subtasks)
        ? subtasks.map(s => ({ id: uuidv4(), title: s.title || s, completed: false }))
        : [],
      createdAt: now,
      updatedAt: now,
    };

    const todos = readTodos();
    todos.push(newTodo);
    writeTodos(todos);

    res.status(201).json(newTodo);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create todo' });
  }
});

// PUT /api/todos/:id — full update a todo
router.put('/:id', (req, res) => {
  try {
    const todos = readTodos();
    const index = todos.findIndex(t => t.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Todo not found' });

    const { title, description, completed, priority, dueDate, tags, subtasks } = req.body;

    if (title !== undefined && (!title || !title.trim())) {
      return res.status(400).json({ error: 'Title cannot be empty' });
    }

    const updated = {
      ...todos[index],
      title: title?.trim() ?? todos[index].title,
      description: description !== undefined ? description.trim() : todos[index].description,
      completed: completed !== undefined ? Boolean(completed) : todos[index].completed,
      priority: ['high', 'medium', 'low'].includes(priority) ? priority : todos[index].priority,
      dueDate: dueDate !== undefined ? dueDate : todos[index].dueDate,
      tags: Array.isArray(tags) ? tags.map(t => t.trim()).filter(Boolean) : todos[index].tags,
      subtasks: Array.isArray(subtasks)
        ? subtasks.map(s =>
            typeof s === 'string'
              ? { id: uuidv4(), title: s, completed: false }
              : { id: s.id || uuidv4(), title: s.title, completed: Boolean(s.completed) }
          )
        : todos[index].subtasks,
      updatedAt: new Date().toISOString(),
    };

    todos[index] = updated;
    writeTodos(todos);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update todo' });
  }
});

// PATCH /api/todos/:id — partial update (toggle complete, etc.)
router.patch('/:id', (req, res) => {
  try {
    const todos = readTodos();
    const index = todos.findIndex(t => t.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Todo not found' });

    todos[index] = { ...todos[index], ...req.body, updatedAt: new Date().toISOString() };
    writeTodos(todos);
    res.json(todos[index]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to patch todo' });
  }
});

// DELETE /api/todos/:id — delete a todo
router.delete('/:id', (req, res) => {
  try {
    const todos = readTodos();
    const index = todos.findIndex(t => t.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Todo not found' });

    todos.splice(index, 1);
    writeTodos(todos);
    res.json({ message: 'Todo deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete todo' });
  }
});

// DELETE /api/todos — bulk delete completed
router.delete('/', (req, res) => {
  try {
    const { clearCompleted } = req.query;
    if (clearCompleted === 'true') {
      const todos = readTodos().filter(t => !t.completed);
      writeTodos(todos);
      return res.json({ message: 'Completed todos cleared' });
    }
    res.status(400).json({ error: 'No bulk action specified' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to perform bulk delete' });
  }
});

module.exports = router;
