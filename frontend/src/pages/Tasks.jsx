import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Plus } from "lucide-react";
import toast from "react-hot-toast";
import MainLayout from "../layouts/MainLayout";
import TaskCard from "../components/TaskCard";
import LoadingSpinner from "../components/LoadingSpinner";
import api from "../services/api";

const COLUMNS = [
  { key: "todo", title: "Todo", hint: "Backlog" },
  { key: "in_progress", title: "In Progress", hint: "Active" },
  { key: "done", title: "Done", hint: "Completed" },
];

export default function Tasks() {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newDue, setNewDue] = useState("");
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    if (!projectId) return;
    setError("");
    setLoading(true);
    try {
      const [projRes, tasksRes] = await Promise.all([
        api.get(`/projects/${projectId}`),
        api.get(`/tasks/project/${projectId}`),
      ]);
      setProject(projRes.data);
      setTasks(tasksRes.data);
    } catch (e) {
      setError(
        e.response?.data?.message ||
          "Could not load this project or its tasks."
      );
      setProject(null);
      setTasks([]);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    load();
  }, [load]);

  const tasksByColumn = useMemo(() => {
    const map = { todo: [], in_progress: [], done: [] };
    for (const t of tasks) {
      if (map[t.status]) map[t.status].push(t);
    }
    return map;
  }, [tasks]);

  const handleStatusChange = async (taskId, status) => {
    const prev = tasks;
    setTasks((list) =>
      list.map((t) => (t._id === taskId ? { ...t, status } : t))
    );
    setUpdatingId(taskId);
    try {
      await api.patch(`/tasks/${taskId}`, { status });
      toast.success("Task updated");
    } catch (e) {
      setTasks(prev);
      toast.error(
        e.response?.data?.message || "Could not update task. Try again."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setCreating(true);
    try {
      const res = await api.post("/tasks", {
        title: newTitle.trim(),
        description: newDesc.trim(),
        dueDate: newDue || undefined,
        project: projectId,
        status: "todo",
      });
      setTasks((list) => [res.data, ...list]);
      setNewTitle("");
      setNewDesc("");
      setNewDue("");
      setCreateOpen(false);
      toast.success("Task created");
    } catch (e) {
      toast.error(
        e.response?.data?.message || "Could not create task. Try again."
      );
    } finally {
      setCreating(false);
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-800 transition mb-2"
            >
              <ArrowLeft size={16} />
              Back to projects
            </Link>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
              {project?.title || "Tasks"}
            </h1>
            {project?.description ? (
              <p className="mt-1 text-gray-500 text-sm sm:text-base max-w-2xl">
                {project.description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => setCreateOpen((v) => !v)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-blue-700 transition self-start"
          >
            <Plus size={18} />
            Add task
          </button>
        </div>

        {createOpen && (
          <form
            onSubmit={handleCreateTask}
            className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200/80 space-y-4 transition-all duration-200"
          >
            <h2 className="text-sm font-semibold text-gray-900">New task</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                placeholder="Task title"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none md:col-span-2"
                required
              />
              <textarea
                placeholder="Description (optional)"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                rows={2}
                className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none resize-none md:col-span-2"
              />
              <div>
                <label
                  htmlFor="due-date"
                  className="block text-xs font-medium text-gray-500 mb-1"
                >
                  Due date (optional)
                </label>
                <input
                  id="due-date"
                  type="date"
                  value={newDue}
                  onChange={(e) => setNewDue(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-xl px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating || !newTitle.trim()}
                className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition disabled:opacity-50"
              >
                {creating ? "Adding…" : "Add task"}
              </button>
            </div>
          </form>
        )}

        {loading && <LoadingSpinner />}

        {error && (
          <div
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            role="alert"
          >
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6 items-start">
            {COLUMNS.map((col) => (
              <section
                key={col.key}
                className="rounded-2xl bg-gray-100/80 p-4 ring-1 ring-gray-200/60 min-h-[200px] transition-shadow duration-200 hover:shadow-md"
              >
                <div className="flex items-baseline justify-between gap-2 mb-4">
                  <div>
                    <h2 className="font-semibold text-gray-900">{col.title}</h2>
                    <p className="text-xs text-gray-500">{col.hint}</p>
                  </div>
                  <span className="text-xs font-medium tabular-nums text-gray-500 bg-white/80 px-2 py-0.5 rounded-lg ring-1 ring-gray-200/60">
                    {tasksByColumn[col.key].length}
                  </span>
                </div>
                <div className="space-y-3">
                  {tasksByColumn[col.key].map((task) => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      updating={updatingId === task._id}
                      onStatusChange={handleStatusChange}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
