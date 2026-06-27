import React, { useState, useEffect } from 'react';

export default function TodoModal({ todo, onSave, onClose }) {
  const isEdit = Boolean(todo);
  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
    tags: [],
    subtasks: [],
  });
  const [tagInput, setTagInput] = useState('');
  const [subtaskInput, setSubtaskInput] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (todo) {
      setForm({
        title: todo.title || '',
        description: todo.description || '',
        priority: todo.priority || 'medium',
        dueDate: todo.dueDate ? todo.dueDate.slice(0, 10) : '',
        tags: todo.tags || [],
        subtasks: todo.subtasks || [],
      });
    }
  }, [todo]);

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  function addTag(e) {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      const tag = tagInput.trim().toLowerCase();
      if (!form.tags.includes(tag)) set('tags', [...form.tags, tag]);
      setTagInput('');
    }
  }

  function removeTag(t) {
    set('tags', form.tags.filter(x => x !== t));
  }

  function addSubtask(e) {
    if (e.key === 'Enter' && subtaskInput.trim()) {
      e.preventDefault();
      set('subtasks', [...form.subtasks, { id: Date.now().toString(), title: subtaskInput.trim(), completed: false }]);
      setSubtaskInput('');
    }
  }

  function removeSubtask(id) {
    set('subtasks', form.subtasks.filter(s => s.id !== id));
  }

  async function handleSubmit() {
    if (!form.title.trim()) { setError('Title is required.'); return; }
    setError('');
    await onSave({ ...form });
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">{isEdit ? 'Edit Todo' : 'New Todo'}</span>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          {error && <div className="error-msg">{error}</div>}

          <div className="form-group">
            <label className="form-label">Title *</label>
            <input
              className="input"
              placeholder="What needs to be done?"
              value={form.title}
              onChange={e => set('title', e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              autoFocus
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="textarea"
              placeholder="Add details, notes, or context..."
              value={form.description}
              onChange={e => set('description', e.target.value)}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select className="select" value={form.priority} onChange={e => set('priority', e.target.value)}>
                <option value="high">🔴 High</option>
                <option value="medium">🟡 Medium</option>
                <option value="low">🟢 Low</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Due Date</label>
              <input
                className="input"
                type="date"
                value={form.dueDate}
                onChange={e => set('dueDate', e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Tags (press Enter to add)</label>
            <input
              className="input"
              placeholder="e.g. work, urgent, personal"
              value={tagInput}
              onChange={e => setTagInput(e.target.value)}
              onKeyDown={addTag}
            />
            {form.tags.length > 0 && (
              <div className="chip-input-row">
                {form.tags.map(t => (
                  <span key={t} className="chip">
                    #{t}
                    <button className="chip-remove" onClick={() => removeTag(t)}>×</button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Subtasks (press Enter to add)</label>
            <input
              className="input"
              placeholder="Break it down into steps..."
              value={subtaskInput}
              onChange={e => setSubtaskInput(e.target.value)}
              onKeyDown={addSubtask}
            />
            {form.subtasks.length > 0 && (
              <div style={{ marginTop: 8 }}>
                {form.subtasks.map(s => (
                  <div key={s.id} className="subtask-item" style={{ marginBottom: 4 }}>
                    <span style={{ flex: 1 }}>{s.title}</span>
                    <button className="chip-remove" onClick={() => removeSubtask(s.id)}>×</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit}>
            {isEdit ? 'Save Changes' : 'Create Todo'}
          </button>
        </div>
      </div>
    </div>
  );
}
