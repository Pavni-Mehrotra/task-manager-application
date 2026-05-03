import { useEffect, useState, useMemo, useCallback } from "react";
import toast from "react-hot-toast";
import MainLayout from "../layouts/MainLayout";
import StatsCard from "../components/StatsCard";
import ProjectCard from "../components/ProjectCard";
import CreateProjectModal from "../components/CreateProjectModal";
import AddProjectMemberModal from "../components/AddProjectMemberModal";
import api from "../services/api";
import LoadingSpinner from "../components/LoadingSpinner";
import { useAuth } from "../context/AuthContext";
import { deriveProjectDisplayStatus } from "../utils/projectMetrics";
import {
  LayoutList,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FolderKanban,
  Search,
  Plus,
  Sparkles,
} from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const [projects, setProjects] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [projectsError, setProjectsError] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [teamModalProject, setTeamModalProject] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setError("");
      try {
        const res = await api.get("/tasks/stats");
        if (!cancelled) setStats(res.data);
      } catch (e) {
        if (!cancelled) {
          setError(
            e.response?.data?.message ||
              "Could not load dashboard stats. Try again."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const fetchProjects = useCallback(async () => {
    setProjectsError("");
    try {
      const res = await api.get("/projects");
      setProjects(res.data);
    } catch (err) {
      setProjectsError(
        err.response?.data?.message ||
          "Could not load projects. Check your connection and try again."
      );
    } finally {
      setProjectsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const mergeUpdatedProject = useCallback((updated) => {
    if (!updated?._id) return;
    setProjects((prev) =>
      prev.map((p) => (String(p._id) === String(updated._id) ? updated : p))
    );
  }, []);

  const handleCreate = async ({ title, description }) => {
    setCreating(true);
    try {
      const res = await api.post("/projects", {
        title,
        description,
        members: [],
      });
      setProjects((prev) => [res.data, ...prev]);
      toast.success("Project created");
      setModalOpen(false);
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Could not create project. Try again."
      );
    } finally {
      setCreating(false);
    }
  };

  const projectAnalytics = useMemo(() => {
    let completedProjects = 0;
    let pendingProjects = 0;
    projects.forEach((p) => {
      if (deriveProjectDisplayStatus(p) === "completed") {
        completedProjects += 1;
      } else {
        pendingProjects += 1;
      }
    });
    return {
      totalProjects: projects.length,
      completedProjects,
      pendingProjects,
    };
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (statusFilter !== "all") {
        const st = deriveProjectDisplayStatus(p);
        if (st !== statusFilter) return false;
      }
      if (!q) return true;
      const title = (p.title || "").toLowerCase();
      const desc = (p.description || "").toLowerCase();
      return title.includes(q) || desc.includes(q);
    });
  }, [projects, query, statusFilter]);

  const showProjectToolbar =
    !projectsLoading && !projectsError && projects.length > 0;

  return (
    <MainLayout>
      <div className="space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
              Dashboard
            </h1>
            <p className="mt-1 text-gray-500 text-sm sm:text-base">
              Stay on top of work across your projects.
            </p>
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-blue-700 hover:shadow-lg transition-all duration-200 self-start sm:self-auto"
            >
              <Plus size={18} />
              Create Project
            </button>
          )}
        </div>

        {/* Task stats — existing API-driven section (unchanged conditions) */}
        {loading && <LoadingSpinner />}

        {error && (
          <div
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            role="alert"
          >
            {error}
          </div>
        )}

        {!loading && !error && stats && (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
            <StatsCard
              title="Total Tasks"
              value={stats.total}
              icon={LayoutList}
              iconBg="bg-gradient-to-br from-blue-500 to-blue-600"
            />
            <StatsCard
              title="Completed"
              value={stats.completed}
              icon={CheckCircle2}
              iconBg="bg-gradient-to-br from-emerald-500 to-teal-600"
            />
            <StatsCard
              title="Pending"
              value={stats.pending}
              icon={Clock}
              iconBg="bg-gradient-to-br from-amber-500 to-orange-500"
            />
            <StatsCard
              title="Overdue"
              value={stats.overdue}
              icon={AlertTriangle}
              iconBg="bg-gradient-to-br from-rose-500 to-red-600"
            />
          </div>
        )}

        {/* Project analytics — computed on the client from GET /projects data */}
        <section className="space-y-4" aria-labelledby="project-analytics-heading">
          <h2
            id="project-analytics-heading"
            className="text-lg font-semibold text-gray-900"
          >
            Projects overview
          </h2>
          {projectsLoading && <LoadingSpinner />}
          {projectsError && (
            <div
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              role="alert"
            >
              {projectsError}
            </div>
          )}
          {!projectsLoading && !projectsError && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
              <StatsCard
                title="Total Projects"
                value={projectAnalytics.totalProjects}
                icon={FolderKanban}
                iconBg="bg-gradient-to-br from-slate-600 to-slate-800"
              />
              <StatsCard
                title="Completed Projects"
                value={projectAnalytics.completedProjects}
                icon={CheckCircle2}
                iconBg="bg-gradient-to-br from-emerald-500 to-teal-600"
              />
              <StatsCard
                title="Pending Projects"
                value={projectAnalytics.pendingProjects}
                icon={Clock}
                iconBg="bg-gradient-to-br from-amber-500 to-orange-500"
              />
            </div>
          )}
        </section>

        {/* Projects listing */}
        <section className="space-y-4" aria-labelledby="your-projects-heading">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <h2
              id="your-projects-heading"
              className="text-lg font-semibold text-gray-900"
            >
              Your projects
            </h2>
          </div>

          {showProjectToolbar && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <label className="relative block flex-1 max-w-xl">
                <span className="sr-only">Search projects</span>
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
                  aria-hidden
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by title or description…"
                  className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-3 text-sm shadow-sm outline-none ring-blue-500/20 transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2"
                />
              </label>
              <label className="flex items-center gap-2 shrink-0">
                <span className="text-sm font-medium text-gray-700 whitespace-nowrap">
                  Status
                </span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm font-medium text-gray-800 shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="all">All</option>
                  <option value="completed">Completed</option>
                  <option value="pending">Pending</option>
                </select>
              </label>
            </div>
          )}

          {projectsLoading ? null : projectsError ? null : projects.length ===
            0 ? (
            <div className="rounded-2xl border border-dashed border-gray-200 bg-gradient-to-b from-white to-blue-50/40 px-6 py-14 text-center ring-1 ring-gray-100/80">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                <Sparkles size={26} aria-hidden />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">
                You&apos;re all caught up — almost
              </h3>
              <p className="mt-2 text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
                Start a project to plan work, collaborate with teammates, and
                track tasks on your Kanban board.
              </p>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="mt-8 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-blue-700 transition-all duration-200"
                >
                  <Plus size={18} />
                  Create Project
                </button>
              )}
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center shadow-sm ring-1 ring-gray-100">
              <p className="text-gray-900 font-medium">No projects match</p>
              <p className="mt-2 text-sm text-gray-500 max-w-sm mx-auto">
                Try adjusting your search or filter to see more results.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setStatusFilter("all");
                }}
                className="mt-6 text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                Clear search and filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
              {filteredProjects.map((p) => (
                <ProjectCard
                  key={p._id}
                  project={p}
                  showMemberActions={isAdmin}
                  onOpenTeamModal={(proj) => setTeamModalProject(proj)}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {isAdmin && (
        <CreateProjectModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          onSubmit={handleCreate}
          loading={creating}
        />
      )}

      {isAdmin && (
        <AddProjectMemberModal
          open={Boolean(teamModalProject)}
          project={teamModalProject}
          onClose={() => setTeamModalProject(null)}
          onUpdated={mergeUpdatedProject}
        />
      )}
    </MainLayout>
  );
}
