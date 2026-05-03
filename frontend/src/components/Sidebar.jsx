import { NavLink } from "react-router-dom";
import { LayoutDashboard, FolderKanban, X } from "lucide-react";

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 p-3 rounded-xl text-sm font-medium transition-all duration-200 ${
    isActive
      ? "bg-blue-600 text-white shadow-md shadow-blue-600/25"
      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
  }`;

export default function Sidebar({ mobileOpen, onMobileClose }) {
  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden transition-opacity duration-200"
          aria-label="Close menu"
          onClick={onMobileClose}
        />
      )}

      <aside
        className={[
          "fixed z-50 inset-y-0 left-0 w-72 bg-white border-r border-gray-200/80 shadow-xl flex flex-col p-6 transition-transform duration-300 ease-out md:static md:z-0 md:translate-x-0 md:w-64 md:shadow-none",
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
        ].join(" ")}
      >
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-xl font-bold tracking-tight text-blue-600">
            TaskFlow
          </h1>
          <button
            type="button"
            className="md:hidden rounded-lg p-2 text-gray-500 hover:bg-gray-100 transition"
            onClick={onMobileClose}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="space-y-1 flex-1">
          <NavLink to="/dashboard" end className={linkClass} onClick={onMobileClose}>
            <LayoutDashboard size={18} />
            Dashboard
          </NavLink>

          <NavLink to="/projects" className={linkClass} onClick={onMobileClose}>
            <FolderKanban size={18} />
            Projects
          </NavLink>
        </nav>

        <p className="text-xs text-gray-400 mt-6 leading-relaxed">
          Open a project to manage tasks on the Kanban board.
        </p>
      </aside>
    </>
  );
}
