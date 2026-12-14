import { useEffect, useState } from "react";
import api from "../lib/axios";
import { AuthContext } from "./authContext";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const applyTheme = () => {
      const preference = user?.theme || "light";
      const resolved = preference === "system" ? (media.matches ? "dark" : "light") : preference;
      document.documentElement.dataset.theme = resolved;
      document.documentElement.dataset.accent = user?.accent || "forest";
    };

    applyTheme();
    media.addEventListener("change", applyTheme);
    return () => media.removeEventListener("change", applyTheme);
  }, [user?.theme, user?.accent]);

  useEffect(() => {
    const token = localStorage.getItem("notesphere-token");

    if (!token) {
      setLoading(false);
      return;
    }

    api.get("/auth/me")
      .then(({ data }) => setUser(data.user))
      .catch(() => localStorage.removeItem("notesphere-token"))
      .finally(() => setLoading(false));
  }, []);

  const completeAuth = (token, account) => {
    localStorage.setItem("notesphere-token", token);
    setUser(account);
  };

  const updatePreferences = async (preferences) => {
    const { data } = await api.patch("/auth/preferences", preferences);
    setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem("notesphere-token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, completeAuth, updatePreferences, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
