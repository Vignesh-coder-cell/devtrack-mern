import React from "react";
import { useEffect, useState } from "react";
import { X } from "lucide-react";

const emptyForm = {
  title: "", description: "", priority: "medium", status: "todo", dueDate: ""
};

export default function TaskForm({ initialTask, onClose, onSave, saving }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialTask) {
      setForm({
        title: initialTask.title || "",
        description: initialTask.description || "",
        priority: initialTask.priority || "medium",
        status: initialTask.status || "todo",
        dueDate: initialTask.dueDate ? initialTask.dueDate.slice(0, 10) : ""
      });
    } else {
      setForm(emptyForm);
    }
  }, [initialTask]);

  const change = (event) => setForm((current) => ({
    ...current, [event.target.name]: event.target.value
  }));

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (form.title.trim().length < 2) {
      setError("Please enter a title with at least 2 characters.");
      return;
    }
    try {
      await onSave({ ...form, title: form.title.trim(), dueDate: form.dueDate || null });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="form-title">
        <div className="modal-heading">
          <div><p className="eyebrow">WORKSPACE</p><h2 id="form-title">{initialTask ? "Edit task" : "Create a task"}</h2></div>
          <button className="icon-button" onClick={onClose} aria-label="Close"><X size={19} /></button>
        </div>
        <form onSubmit={submit} className="task-form">
          <label>Task title <span>*</span>
            <input name="title" value={form.title} onChange={change} placeholder="e.g. Build authentication API" maxLength="100" autoFocus required />
          </label>
          <label>Description
            <textarea name="description" value={form.description} onChange={change} placeholder="Add a few details about this task..." rows="3" maxLength="1000" />
          </label>
          <div className="form-grid">
            <label>Priority
              <select name="priority" value={form.priority} onChange={change}>
                <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
              </select>
            </label>
            <label>Status
              <select name="status" value={form.status} onChange={change}>
                <option value="todo">To do</option><option value="in-progress">In progress</option><option value="completed">Completed</option>
              </select>
            </label>
          </div>
          <label>Due date
            <input type="date" name="dueDate" value={form.dueDate} onChange={change} />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="form-actions">
            <button type="button" className="button button-ghost" onClick={onClose}>Cancel</button>
            <button className="button button-primary" disabled={saving}>{saving ? "Saving..." : initialTask ? "Save changes" : "Create task"}</button>
          </div>
        </form>
      </section>
    </div>
  );
}
