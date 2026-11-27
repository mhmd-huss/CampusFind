import { useEffect, useState } from "react";
import { apiFetch } from "../services/api.js";
import { AuthContext } from "./auth.js";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // When the app first loads, a saved token means the user may still be
  // logged in, so ask the backend who the token belongs to.
  useEffect(() => {
    async function restoreSession() {
      if (!localStorage.getItem("token")) {
        setLoading(false);
        return;
      }

      try {
        const data = await apiFetch("/auth/me");
        setUser(data.user);
      } catch {
        localStorage.removeItem("token");
      } finally {
        setLoading(false);
      }
    }

    restoreSession();
  }, []);

  async function login(email, password) {
    const data = await apiFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    localStorage.setItem("token", data.token);
    setUser(data.user);
    return data.user;
  }

  function logout() {
    localStorage.removeItem("token");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}
