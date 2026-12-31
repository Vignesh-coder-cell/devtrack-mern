import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, ArrowDownUp, CheckCheck, CircleDashed, ClipboardList, Code2, Plus, Search, SlidersHorizontal, Sparkles } from "lucide-react";
import { taskApi } from "./services/api";
import TaskForm from "./components/TaskForm";
import TaskCard from "./components/TaskCard";
import StatCard from "./components/StatCard";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [priority, setPriority] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await taskApi.getAll({
        search, status: status === "all" ? "" : status,
        priority: priority === "all" ? "" : priority
      });
      setTasks(result.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, status, priority]);

  useEffect(() => { loadTasks(); }, [loadTasks]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 2800);
    return () => clearTimeout(timer);
  }, [notice]);

  const stats = useMemo(() => ({
    total: tasks.length,
    todo: tasks.filter((task) => task.status === "todo").length,
    progress: tasks.filter((task) => task.status === "in-progress").length,
    completed: tasks.filter((task) => task.status === "completed").length
  }), [tasks]);

  async function saveTask(values) {
    setSaving(true);
    try {
      if (editingTask) await taskApi.update(editingTask._id, values);
      else await taskApi.create(values);
      setModalOpen(false);
      setEditingTask(null);
      setNotice(editingTask ? "Task updated successfully" : "Task created successfully");
      await loadTasks();
    } finally {
      setSaving(false);
    }
  }

  async function deleteTask(task) {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    try {
      await taskApi.remove(task._id);
      setNotice("Task deleted");
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  async function changeStatus(id, nextStatus) {
    try {
      await taskApi.update(id, { status: nextStatus });
      setNotice("Task status updated");
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  const openCreate = () => { setEditingTask(null); setModalOpen(true); };
  const openEdit = (task) => { setEditingTask(task); setModalOpen(true); };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#"><span className="brand-mark"><Code2 size={20} /></span><span>devtrack<span className="brand-dot">.</span></span></a>
        <div className="workspace-label">WORKSPACE</div>
        <button className="side-link active"><ClipboardList size={17} /> My tasks <span className="side-count">{stats.total}</span></button>
        <div className="sidebar-bottom">
          <div className="profile-avatar">VG</div>
          <div><strong>Vignesh GN</strong><small>Developer workspace</small></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> <strong>My tasks</strong></div>
          <div className="topbar-right"><span className="online-dot" /> All changes synced</div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div><p className="eyebrow"><Sparkles size={13} /> YOUR PERSONAL WORKSPACE</p><h1>Good work starts<br className="mobile-break" /> with a clear plan.</h1><p className="subheading">Keep your priorities in focus and make progress, one task at a time.</p></div>
            <button className="button button-primary create-button" onClick={openCreate}><Plus size={17} /> New task</button>
          </section>

          <section className="stats-grid" aria-label="Task summary">
            <StatCard label="Total tasks" value={stats.total} hint="In your workspace" icon={ClipboardList} tone="purple" />
            <StatCard label="To do" value={stats.todo} hint="Waiting to start" icon={CircleDashed} tone="blue" />
            <StatCard label="In progress" value={stats.progress} hint="Currently working on" icon={Activity} tone="orange" />
            <StatCard label="Completed" value={stats.completed} hint="Great work!" icon={CheckCheck} tone="green" />
          </section>

          <section className="tasks-section">
            <div className="section-heading"><div><h2>Tasks</h2><p>Manage and track your work.</p></div><span className="task-total">{tasks.length} {tasks.length === 1 ? "task" : "tasks"}</span></div>
            <div className="toolbar">
              <div className="search-box"><Search size={16} /><input aria-label="Search tasks" placeholder="Search tasks..." value={search} onChange={(e) => setSearch(e.target.value)} /></div>
              <div className="filter-group"><SlidersHorizontal size={15} /><select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}><option value="all">All statuses</option><option value="todo">To do</option><option value="in-progress">In progress</option><option value="completed">Completed</option></select><span className="filter-divider" /><select aria-label="Filter by priority" value={priority} onChange={(e) => setPriority(e.target.value)}><option value="all">All priorities</option><option value="high">High priority</option><option value="medium">Medium priority</option><option value="low">Low priority</option></select></div>
            </div>

            {error && <div className="error-banner" role="alert">{error}<button onClick={loadTasks}>Retry</button></div>}
            {loading ? <div className="loading-state"><div className="spinner" />Loading your tasks...</div> :
              tasks.length ? <div className="task-list">{tasks.map((task) => <TaskCard key={task._id} task={task} onEdit={openEdit} onDelete={deleteTask} onStatusChange={changeStatus} />)}</div> :
              <div className="empty-state"><div className="empty-icon"><ArrowDownUp size={22} /></div><h3>{search || status !== "all" || priority !== "all" ? "No matching tasks" : "Your workspace is clear"}</h3><p>{search || status !== "all" || priority !== "all" ? "Try changing your search or filters." : "Create your first task and start making progress."}</p>{!(search || status !== "all" || priority !== "all") && <button className="button button-primary" onClick={openCreate}><Plus size={16} /> Create your first task</button>}</div>}
          </section>
          <footer className="footer"><span>DEVTRACK · BUILT FOR FOCUSED WORK</span><span>Stay consistent. Keep building.</span></footer>
        </div>
      </main>
      {modalOpen && <TaskForm initialTask={editingTask} onClose={() => { setModalOpen(false); setEditingTask(null); }} onSave={saveTask} saving={saving} />}
      {notice && <div className="toast" role="status">{notice}</div>}
    </div>
  );
}
