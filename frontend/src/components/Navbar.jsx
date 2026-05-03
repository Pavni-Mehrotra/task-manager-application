import { useEffect, useRef, useState } from "react";
import {
  Search,
  Bell,
  ChevronDown,
  LogOut,
  UserCircle,
  RefreshCw,
  Menu,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  const initial =
    user?.name?.trim()?.charAt(0)?.toUpperCase() ||
    user?.email?.charAt(0)?.toUpperCase() ||
    "?";

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate("/login", { replace: true });
  };

  const handleSwitchAccount = () => {
    setOpen(false);
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-gray-200/80 px-4 sm:px-6 py-3 shadow-sm transition-all duration-200">
      <div className="flex items-center justify-between gap-4 max-w-7xl mx-auto">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <button
            type="button"
            className="md:hidden shrink-0 rounded-lg p-2 text-gray-600 hover:bg-gray-100 transition"
            onClick={onMenuClick}
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>

          <div className="hidden sm:flex items-center gap-2 bg-gray-100/80 px-3 py-2 rounded-xl flex-1 max-w-md ring-1 ring-gray-200/60 focus-within:ring-2 focus-within:ring-blue-500/30 transition">
            <Search size={16} className="text-gray-400 shrink-0" />
            <input
              placeholder="Search projects and tasks…"
              className="bg-transparent outline-none text-sm w-full min-w-0 placeholder:text-gray-400"
              aria-label="Search"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            className="hidden sm:inline-flex p-2 rounded-xl text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition"
            aria-label="Notifications"
          >
            <Bell size={20} />
          </button>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="flex items-center gap-2 rounded-xl pl-1 pr-2 py-1 hover:bg-gray-100 transition border border-transparent hover:border-gray-200"
              aria-expanded={open}
              aria-haspopup="menu"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white text-sm font-semibold shadow-md ring-2 ring-white">
                {initial}
              </span>
              <ChevronDown
                size={16}
                className={`text-gray-500 transition-transform duration-200 hidden sm:block ${
                  open ? "rotate-180" : ""
                }`}
              />
            </button>

            {open && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-64 rounded-xl bg-white py-2 shadow-xl ring-1 ring-gray-200/80 z-50 duration-200 origin-top-right"
              >
                <div className="px-4 py-3 border-b border-gray-100">
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {user?.name || "User"}
                  </p>
                  <p className="text-xs text-gray-500 truncate mt-0.5">
                    {user?.email || ""}
                  </p>
                </div>

                <button
                  type="button"
                  role="menuitem"
                  onClick={handleSwitchAccount}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition"
                >
                  <RefreshCw size={16} className="text-gray-400" />
                  Switch account
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition"
                >
                  <LogOut size={16} />
                  Log out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="sm:hidden mt-3 flex items-center gap-2 bg-gray-100/80 px-3 py-2 rounded-xl ring-1 ring-gray-200/60">
        <Search size={16} className="text-gray-400 shrink-0" />
        <input
          placeholder="Search…"
          className="bg-transparent outline-none text-sm w-full min-w-0"
          aria-label="Search"
        />
      </div>
    </header>
  );
}
