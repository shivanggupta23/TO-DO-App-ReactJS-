import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../utils/api';
import TodoModal from '../components/TodoModal';

function Field({ label, value, children }) {
  return (
    <div className="detail-field">
      <div className="detail-field-label">{label}</div>
      <div className="detail-field-value">{children || value || <span style={{ color: 'var(--text-faint)' }}>—</span>}</div>
    </div>
  );
}

export default function TodoDetailPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const id = searchParams.get('id');

  const [todo, setTodo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showEdit, setShowEdit] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2500); };

  async function load() {
    if (!id) { setError('No todo ID provided.'); setLoading(false); return; }
    try {
      const data = await api.getTodo(id);
      setTodo(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [id]);

  async function toggleComplete() {
    const updated = await api.patchTodo(id, { completed: !todo.completed });
    setTodo(updated);
    showToast(updated.completed ? 'Marked as complete!' : 'Marked as active');
  }

  async function toggleSubtask(subtaskId) {
    const updatedSubtasks = todo.subtasks.map(s =>
      s.id === subtaskId ? { ...s, completed: !s.completed } : s
    );
    const updated = await api.updateTodo(id, { ...todo, subtasks: updatedSubtasks });
    setTodo(updated);
  }

  async function handleSave(form) {
    try {
      const updated = await api.updateTodo(id, form);
      setTodo(updated);
      setShowEdit(false);
      showToast('Todo updated!');
    } catch (e) {
      alert(e.message);
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this todo permanently?')) return;
    await api.deleteTodo(id);
    navigate('/');
  }

  if (loading) return <div className="page-content"><div className="spinner" /></div>;
  if (error) return (
    <div className="page-content">
      <div className="error-msg">{error}</div>
      <button className="btn btn-ghost" onClick={() => navigate('/')}>← Back to list</button>
    </div>
  );

  const due = todo.dueDate ? new Date(todo.dueDate) : null;
  const dueDiff = due ? Math.ceil((due - new Date()) / 86400000) : null;
  const subtasksDone = todo.subtasks?.filter(s => s.completed).length || 0;
  const subtasksTotal = todo.subtasks?.length || 0;
  const priorityColors = { high: 'var(--high)', medium: 'var(--medium)', low: 'var(--low)' };
  const createdAt = new Date(todo.createdAt);
  const updatedAt = new Date(todo.updatedAt);

  return (
    <div className="page-content">
      <button className="back-btn" onClick={() => navigate('/')}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <polyline points="15 18 9 12 15 6"/>
        </svg>
        Back to todos
      </button>

      <div className="detail-card">
        {/* Header row */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginBottom: 16 }}>
          <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', flex: 1 }}>
            <button
              style={{
                width: 26, height: 26, borderRadius: '50%',
                border: `2px solid ${todo.completed ? 'var(--accent)' : 'var(--border)'}`,
                background: todo.completed ? 'var(--accent)' : 'transparent',
                cursor: 'pointer', flexShrink: 0, marginTop: 4,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.15s'
              }}
              onClick={toggleComplete}
              title={todo.completed ? 'Mark incomplete' : 'Mark complete'}
            >
              {todo.completed && (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              )}
            </button>
            <h1 className={`detail-title ${todo.completed ? 'completed' : ''}`}>{todo.title}</h1>
          </div>
          <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => setShowEdit(true)}>Edit</button>
            <button className="btn btn-danger btn-sm" onClick={handleDelete}>Delete</button>
          </div>
        </div>

        {todo.description && (
          <p className="detail-description">{todo.description}</p>
        )}

        {/* Metadata grid */}
        <div className="detail-grid">
          <Field label="Status">
            <span style={{ color: todo.completed ? 'var(--success)' : 'var(--accent2)' }}>
              {todo.completed ? '✅ Completed' : '🔄 In progress'}
            </span>
          </Field>
          <Field label="Priority">
            <span style={{ color: priorityColors[todo.priority] }}>
              {todo.priority === 'high' ? '🔴' : todo.priority === 'medium' ? '🟡' : '🟢'} {todo.priority.charAt(0).toUpperCase() + todo.priority.slice(1)}
            </span>
          </Field>
          <Field label="Due Date">
            {due ? (
              <span style={{ color: dueDiff < 0 && !todo.completed ? 'var(--danger)' : 'inherit' }}>
                {due.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })}
                {dueDiff < 0 && !todo.completed && ' (overdue)'}
                {dueDiff === 0 && !todo.completed && ' (today)'}
                {dueDiff === 1 && !todo.completed && ' (tomorrow)'}
              </span>
            ) : null}
          </Field>
          <Field label="Created">
            {createdAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} at {createdAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
          </Field>
          <Field label="Last Updated">
            {updatedAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} at {updatedAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
          </Field>
          <Field label="ID">
            <span style={{ fontFamily: 'var(--mono)', fontSize: '0.75rem', color: 'var(--text-faint)' }}>{todo.id}</span>
          </Field>
        </div>

        {/* Tags */}
        {todo.tags?.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            <div className="form-label" style={{ marginBottom: 8 }}>Tags</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {todo.tags.map(t => <span key={t} className="badge badge-tag">#{t}</span>)}
            </div>
          </div>
        )}

        {/* Subtasks */}
        {subtasksTotal > 0 && (
          <div className="subtask-list">
            <h3>Subtasks — {subtasksDone}/{subtasksTotal} done</h3>
            <div className="progress-bar" style={{ marginBottom: 12 }}>
              <div className="progress-fill" style={{ width: `${(subtasksDone / subtasksTotal) * 100}%` }} />
            </div>
            {todo.subtasks.map(s => (
              <div key={s.id} className={`subtask-item ${s.completed ? 'done' : ''}`}>
                <button
                  style={{
                    width: 16, height: 16, borderRadius: 4, border: `2px solid ${s.completed ? 'var(--accent)' : 'var(--border)'}`,
                    background: s.completed ? 'var(--accent)' : 'transparent',
                    cursor: 'pointer', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}
                  onClick={() => toggleSubtask(s.id)}
                >
                  {s.completed && (
                    <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                  )}
                </button>
                <span>{s.title}</span>
              </div>
            ))}
          </div>
        )}

        {/* Activity */}
        <div className="activity">
          <h3>Activity</h3>
          <div className="activity-item">
            <div className="activity-dot" />
            <div>
              <strong>Created</strong> on {createdAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })} at {createdAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
          {updatedAt.getTime() !== createdAt.getTime() && (
            <div className="activity-item">
              <div className="activity-dot" style={{ background: 'var(--accent2)' }} />
              <div>
                <strong>Last updated</strong> on {updatedAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })} at {updatedAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          )}
          {todo.completed && (
            <div className="activity-item">
              <div className="activity-dot" style={{ background: 'var(--success)' }} />
              <div><strong>Marked as complete</strong></div>
            </div>
          )}
        </div>
      </div>

      {showEdit && (
        <TodoModal
          todo={todo}
          onSave={handleSave}
          onClose={() => setShowEdit(false)}
        />
      )}

      {toast && <div className="success-toast">{toast}</div>}
    </div>
  );
}
