/**
 * Client-side helpers for optional project.tasks / project.status (future-ready).
 */

function normalizeStatus(value) {
  if (typeof value !== "string") return "";
  return value.trim().toLowerCase();
}

export function isTaskCompleted(task) {
  if (!task || typeof task !== "object") return false;
  if (task.completed === true) return true;
  const st = normalizeStatus(task.status);
  return st === "done" || st === "completed" || st === "complete";
}

export function getProjectTaskCounts(project) {
  const tasks = Array.isArray(project?.tasks) ? project.tasks : [];
  if (tasks.length === 0) {
    return { completed: 0, total: 0, percent: 0 };
  }
  const completed = tasks.reduce((n, t) => n + (isTaskCompleted(t) ? 1 : 0), 0);
  const total = tasks.length;
  const percent = Math.round((completed / Math.max(total, 1)) * 100);
  return { completed, total, percent };
}

/** @returns {'completed' | 'pending'} */
export function deriveProjectDisplayStatus(project) {
  const raw = normalizeStatus(project?.status);
  if (raw === "completed" || raw === "complete" || raw === "done") {
    return "completed";
  }
  if (raw === "pending" || raw === "in_progress" || raw === "active") {
    return "pending";
  }

  const tasks = Array.isArray(project?.tasks) ? project.tasks : [];
  if (tasks.length === 0) return "pending";

  const { completed, total } = getProjectTaskCounts(project);
  return completed === total && total > 0 ? "completed" : "pending";
}
