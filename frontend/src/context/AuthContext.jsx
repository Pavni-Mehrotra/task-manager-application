import {
  createContext,
  useContext,
  useMemo,
  useState,
  useCallback,
  useEffect,
} from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem("user");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem("token"));

  const login = useCallback((data) => {
    localStorage.setItem("token", data.token);
    const u = {
      _id: data._id,
      name: data.name,
      email: data.email,
      role: data.role,
    };
    localStorage.setItem("user", JSON.stringify(u));
    setToken(data.token);
    setUser(u);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const t = localStorage.getItem("token");
    let parsedUser = null;
    try {
      const raw = localStorage.getItem("user");
      parsedUser = raw ? JSON.parse(raw) : null;
    } catch {
      parsedUser = null;
    }

    if (!t || parsedUser) return;

    let cancelled = false;
    (async () => {
      try {
        const { data } = await api.get("/auth/me");
        const slim = {
          _id: data._id,
          name: data.name,
          email: data.email,
          role: data.role,
        };
        if (!cancelled) {
          localStorage.setItem("user", JSON.stringify(slim));
          setUser(slim);
        }
      } catch {
        if (!cancelled) logout();
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [logout]);

  const value = useMemo(
    () => ({
      user,
      token,
      login,
      logout,
      isAuthenticated: Boolean(token),
    }),
    [user, token, login, logout]
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
