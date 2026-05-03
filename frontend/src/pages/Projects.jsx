import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import toast from "react-hot-toast";
import MainLayout from "../layouts/MainLayout";
import ProjectCard from "../components/ProjectCard";
import CreateProjectModal from "../components/CreateProjectModal";
import AddProjectMemberModal from "../components/AddProjectMemberModal";
import LoadingSpinner from "../components/LoadingSpinner";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Projects() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [teamModalProject, setTeamModalProject] = useState(null);

  const fetchProjects = useCallback(async () => {
    setError("");
    try {
      const res = await api.get("/projects");
      setProjects(res.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not load projects. Check your connection and try again."
      );
    } finally {
      setLoading(false);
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

  return (
    <MainLayout>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
              Projects
            </h1>
            <p className="mt-1 text-gray-500 text-sm sm:text-base">
              Organize work and open the Kanban board for any project.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-blue-700 hover:shadow-lg transition-all duration-200 self-start sm:self-auto"
          >
            <Plus size={18} />
            Create project
          </button>
        </div>

        {loading && <LoadingSpinner />}

        {error && (
          <div
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            role="alert"
          >
            {error}
          </div>
        )}

        {!loading && !error && projects.length === 0 && (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white/60 px-6 py-16 text-center">
            <p className="text-gray-600 font-medium">No projects yet</p>
            <p className="mt-2 text-sm text-gray-500 max-w-md mx-auto">
              Create your first project to start tracking tasks with the Kanban
              board.
            </p>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition"
            >
              <Plus size={18} />
              Create project
            </button>
          </div>
        )}

        {!loading && !error && projects.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
            {projects.map((p) => (
              <ProjectCard
                key={p._id}
                project={p}
                showMemberActions={isAdmin}
                onOpenTeamModal={(proj) => setTeamModalProject(proj)}
              />
            ))}
          </div>
        )}
      </div>

      <CreateProjectModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreate}
        loading={creating}
      />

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
