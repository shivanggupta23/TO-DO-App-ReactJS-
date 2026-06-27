import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import TodoModal from '../components/TodoModal';

function formatDate(d) {
  if (!d) return null;
  const dt = new Date(d);
  const now = new Date();
  const diff = Math.ceil((dt - now) / 86400000);
  const str = dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  return { str, overdue: diff < 0 };
}

function PriorityDot({ p }) {
  const colors = { high: '#f87171', medium: '#fbbf24', low: '#34d399' };
  return <span style={{ width: 8, height: 8, borderRadius: '50%', background: colors[p] || '#8892b0', display: 'inline-block', marginRight: 4 }} />;
}

export default function TodoListPage({ setStats }) {
  const navigate = useNavigate();
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [sortBy, setSortBy] = useState('createdAt');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editTodo, setEditTodo] = useState(null);
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const load = useCallback(async () => {
    try {
      const params = { status, sortBy };
      if (search) params.search = search;
      if (priorityFilter) params.priority = priorityFilter;
      const data = await api.getTodos(params);
      setTodos(data);
      setStats({
        total: data.length,
        active: data.filter(t => !t.completed).length,
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [status, sortBy, search, priorityFilter, setStats]);

  useEffect(() => { load(); }, [load]);

  async function toggleComplete(todo) {
    await api.patchTodo(todo.id, { completed: !todo.completed });
    load();
  }

  async function handleSave(form) {
    try {
      if (editTodo) {
        await api.updateTodo(editTodo.id, form);
        showToast('Todo updated!');
      } else {
        await api.createTodo(form);
        showToast('Todo created!');
      }
      setShowModal(false);
      setEditTodo(null);
      load();
    } catch (e) {
      alert(e.message);
    }
  }

  async function deleteTodo(id) {
    if (!window.confirm('Delete this todo?')) return;
    await api.deleteTodo(id);
    showToast('Todo deleted');
    load();
  }

  async function clearCompleted() {
    if (!window.confirm('Clear all completed todos?')) return;
    await api.clearCompleted();
    showToast('Completed todos cleared');
    load();
  }

  const hasCompleted = todos.some(t => t.completed);

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <div className="page-title">My Todos</div>
          <div className="page-subtitle">Stay on top of everything</div>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditTodo(null); setShowModal(true); }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          New Todo
        </button>
      </div>

      {/* Toolbar */}
      <div className="toolbar">
        <div className="search-wrap">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            className="input"
            placeholder="Search todos..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-tabs">
          {['all', 'active', 'completed'].map(s => (
            <button key={s} className={`filter-tab ${status === s ? 'active' : ''}`} onClick={() => setStatus(s)}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>

        <select className="select" style={{ width: 'auto', minWidth: 130 }} value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)}>
          <option value="">All priorities</option>
          <option value="high">🔴 High</option>
          <option value="medium">🟡 Medium</option>
          <option value="low">🟢 Low</option>
        </select>

        <select className="select" style={{ width: 'auto', minWidth: 130 }} value={sortBy} onChange={e => setSortBy(e.target.value)}>
          <option value="createdAt">Newest first</option>
          <option value="dueDate">Due date</option>
          <option value="priority">Priority</option>
          <option value="title">A → Z</option>
        </select>

        {hasCompleted && (
          <button className="btn btn-ghost btn-sm" onClick={clearCompleted}>Clear done</button>
        )}
      </div>

      {/* List */}
      {loading ? (
        <div className="spinner" />
      ) : todos.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">✅</div>
          <h3>{search || priorityFilter ? 'No matches found' : status === 'completed' ? 'Nothing completed yet' : 'No todos yet'}</h3>
          <p>{!search && !priorityFilter && status === 'all' && 'Add your first todo to get started.'}</p>
        </div>
      ) : (
        todos.map(todo => {
          const due = formatDate(todo.dueDate);
          const subtasksDone = todo.subtasks?.filter(s => s.completed).length || 0;
          const subtasksTotal = todo.subtasks?.length || 0;

          return (
            <div key={todo.id} className={`todo-card ${todo.completed ? 'completed' : ''}`}>
              <button
                className={`todo-check ${todo.completed ? 'checked' : ''}`}
                onClick={() => toggleComplete(todo)}
                title={todo.completed ? 'Mark incomplete' : 'Mark complete'}
              >
                {todo.completed && (
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                )}
              </button>

              <div className="todo-body">
                <div
                  className="todo-title"
                  style={{ cursor: 'pointer' }}
                  onClick={() => navigate(`/todo?id=${todo.id}`)}
                >
                  {todo.title}
                </div>

                {todo.description && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 400 }}>
                    {todo.description}
                  </div>
                )}

                {subtasksTotal > 0 && (
                  <div style={{ marginTop: 8 }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-faint)', marginBottom: 4 }}>
                      {subtasksDone}/{subtasksTotal} subtasks
                    </div>
                    <div className="progress-bar" style={{ width: 120 }}>
                      <div className="progress-fill" style={{ width: `${(subtasksDone / subtasksTotal) * 100}%` }} />
                    </div>
                  </div>
                )}

                <div className="todo-meta">
                  <span className={`badge badge-${todo.priority}`}>
                    <PriorityDot p={todo.priority} />{todo.priority}
                  </span>
                  {due && (
                    <span className={`due-date ${due.overdue && !todo.completed ? 'overdue' : ''}`}>
                      📅 {due.str}{due.overdue && !todo.completed ? ' (overdue)' : ''}
                    </span>
                  )}
                  {todo.tags?.map(tag => (
                    <span key={tag} className="badge badge-tag">#{tag}</span>
                  ))}
                </div>
              </div>

              <div className="todo-actions">
                <button
                  className="btn btn-ghost btn-icon btn-sm"
                  title="View details"
                  onClick={() => navigate(`/todo?id=${todo.id}`)}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                  </svg>
                </button>
                <button
                  className="btn btn-ghost btn-icon btn-sm"
                  title="Edit"
                  onClick={() => { setEditTodo(todo); setShowModal(true); }}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                  </svg>
                </button>
                <button
                  className="btn btn-danger btn-icon btn-sm"
                  title="Delete"
                  onClick={() => deleteTodo(todo.id)}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
                  </svg>
                </button>
              </div>
            </div>
          );
        })
      )}

      {showModal && (
        <TodoModal
          todo={editTodo}
          onSave={handleSave}
          onClose={() => { setShowModal(false); setEditTodo(null); }}
        />
      )}

      {toast && <div className="success-toast">{toast}</div>}
    </div>
  );
}
