import React from "react";
import { CalendarDays, Check, Circle, Clock3, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";

const statusLabel = { todo: "To do", "in-progress": "In progress", completed: "Completed" };

export default function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const due = task.dueDate ? new Date(task.dueDate) : null;
  const dueText = due ? due.toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "No due date";

  return (
    <article className={`task-card ${task.status === "completed" ? "task-done" : ""}`}>
      <button className={`status-toggle ${task.status === "completed" ? "is-checked" : ""}`}
        onClick={() => onStatusChange(task._id, task.status === "completed" ? "todo" : "completed")}
        aria-label={task.status === "completed" ? "Mark as to do" : "Mark as completed"}>
        {task.status === "completed" ? <Check size={15} /> : <Circle size={17} />}
      </button>
      <div className="task-main">
        <div className="task-title-line">
          <h3>{task.title}</h3>
          <span className={`priority priority-${task.priority}`}>{task.priority}</span>
        </div>
        {task.description && <p className="task-description">{task.description}</p>}
        <div className="task-meta">
          <span className={`status status-${task.status}`}><span />{statusLabel[task.status]}</span>
          <span className="due"><CalendarDays size={13} />{dueText}</span>
        </div>
      </div>
      <div className="task-menu-wrap">
        <button className="icon-button task-menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Task options"><MoreHorizontal size={19} /></button>
        {menuOpen && <div className="task-menu">
          <button onClick={() => { setMenuOpen(false); onEdit(task); }}><Pencil size={14} /> Edit task</button>
          <button className="danger-text" onClick={() => { setMenuOpen(false); onDelete(task); }}><Trash2 size={14} /> Delete task</button>
        </div>}
      </div>
    </article>
  );
}
