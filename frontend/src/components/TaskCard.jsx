import { Calendar } from "lucide-react";

const STATUS_OPTIONS = [
  { value: "todo", label: "Todo" },
  { value: "in_progress", label: "In Progress" },
  { value: "done", label: "Done" },
];

function formatDue(d) {
  if (!d) return null;
  try {
    return new Date(d).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
  } catch {
    return null;
  }
}

export default function TaskCard({ task, onStatusChange, updating }) {
  const due = formatDue(task.dueDate);
  const isOverdue =
    task.dueDate &&
    task.status !== "done" &&
    new Date(task.dueDate) < new Date();

  return (
    <article className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-200/80 transition-all duration-200 hover:shadow-md hover:ring-blue-200/60">
      <div className="flex flex-col gap-3">
        <div>
          <h3 className="font-medium text-gray-900 leading-snug">{task.title}</h3>
          {task.description ? (
            <p className="mt-1 text-sm text-gray-500 line-clamp-3">
              {task.description}
            </p>
          ) : null}
        </div>

        {due && (
          <p
            className={`inline-flex items-center gap-1.5 text-xs ${
              isOverdue ? "text-red-600 font-medium" : "text-gray-500"
            }`}
          >
            <Calendar size={12} aria-hidden />
            Due {due}
            {isOverdue && " · Overdue"}
          </p>
        )}

        <div>
          <label htmlFor={`status-${task._id}`} className="sr-only">
            Status for {task.title}
          </label>
          <select
            id={`status-${task._id}`}
            value={task.status}
            disabled={updating}
            onChange={(e) => onStatusChange(task._id, e.target.value)}
            className="w-full rounded-lg border border-gray-200 bg-gray-50/80 px-2.5 py-2 text-sm font-medium text-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition disabled:opacity-60"
          >
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </article>
  );
}
