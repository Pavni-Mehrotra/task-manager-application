import { Link } from "react-router-dom";
import { ArrowRight, Calendar } from "lucide-react";
import {
  deriveProjectDisplayStatus,
  getProjectTaskCounts,
} from "../utils/projectMetrics";
import {
  getDistinctTeamMembers,
  personInitials,
  personId,
} from "../utils/projectTeam";

function formatDate(iso) {
  if (!iso) return null;
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return null;
  }
}

const badgeStyles = {
  completed:
    "bg-emerald-50 text-emerald-800 ring-emerald-200/80",
  pending: "bg-amber-50 text-amber-900 ring-amber-200/80",
};

const AVATAR_CAP = 5;

export default function ProjectCard({
  project,
  showMemberActions = false,
  onOpenTeamModal,
}) {
  const team = getDistinctTeamMembers(project);
  const teamCount = team.length;
  const ownerId = project.createdBy
    ? personId(project.createdBy)
    : null;
  const visiblePeople = team.slice(0, AVATAR_CAP);
  const extra = teamCount - visiblePeople.length;

  const memberCount = Array.isArray(project.members)
    ? project.members.length
    : 0;
  const updated = formatDate(project.updatedAt);
  const displayStatus = deriveProjectDisplayStatus(project);
  const { completed, total, percent } = getProjectTaskCounts(project);
  const badgeLabel = displayStatus === "completed" ? "Completed" : "Pending";

  return (
    <article className="group overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200/70 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:ring-blue-200/80">
      <Link
        to={`/tasks/${project._id}`}
        className="block p-6 pb-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 rounded-t-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 gap-y-1">
              <h3 className="font-semibold text-gray-900 truncate group-hover:text-blue-700 transition-colors max-w-[min(100%,16rem)] sm:max-w-none">
                {project.title || "Untitled project"}
              </h3>
              <span
                className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${badgeStyles[displayStatus]}`}
              >
                {badgeLabel}
              </span>
            </div>
            {project.description ? (
              <p className="mt-1 text-sm text-gray-500 line-clamp-2">
                {project.description}
              </p>
            ) : (
              <p className="mt-1 text-sm text-gray-400 italic">No description</p>
            )}
          </div>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:bg-blue-100">
            <ArrowRight size={18} aria-hidden />
          </span>
        </div>

        <div className="mt-4 space-y-1.5">
          {total > 0 && (
            <p className="text-xs font-medium text-gray-600">
              <span className="tabular-nums">{completed}</span>
              {" / "}
              <span className="tabular-nums">{total}</span> tasks completed
            </p>
          )}
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-gray-100"
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-500 ease-out"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-gray-500">
          {updated && (
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={14} className="text-gray-400" aria-hidden />
              Updated {updated}
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 bg-gray-50/40 px-6 py-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span
            className="shrink-0 text-xs font-medium text-gray-700"
            title={`${teamCount} people with access (${memberCount} invited members)`}
          >
            <span aria-hidden>👥</span>{" "}
            <span className="tabular-nums">{teamCount}</span> member
            {teamCount === 1 ? "" : "s"}
          </span>
          <div className="flex -space-x-2" aria-label="Team avatars">
            {visiblePeople.map((person, i) => {
              const pid = personId(person);
              const isOwner = ownerId != null && pid === ownerId;
              return (
                <span
                  key={pid || i}
                  title={
                    typeof person?.name === "string"
                      ? `${person.name}${isOwner ? " (owner)" : ""}`
                      : undefined
                  }
                  className="relative inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-[11px] font-bold text-white ring-2 ring-white shadow-sm first:ring-offset-0"
                >
                  {personInitials(person?.name)}
                </span>
              );
            })}
            {extra > 0 && (
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gray-200 text-[10px] font-semibold text-gray-700 ring-2 ring-white">
                +{extra}
              </span>
            )}
          </div>
        </div>
        {showMemberActions && (
          <button
            type="button"
            onClick={() => onOpenTeamModal?.(project)}
            className="shrink-0 rounded-xl border border-blue-200 bg-white px-3 py-2 text-xs font-semibold text-blue-700 shadow-sm hover:bg-blue-50 transition-colors"
          >
            Add Member
          </button>
        )}
      </div>
    </article>
  );
}
