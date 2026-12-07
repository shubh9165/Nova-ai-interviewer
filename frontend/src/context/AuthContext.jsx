import { createContext, useContext, useMemo, useState } from "react";
import { request } from "../services/api.js";

const AuthContext = createContext(null);

function readUser() {
  try {
    return JSON.parse(localStorage.getItem("nova-user") || "null");
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("nova-token"));
  const [user, setUser] = useState(readUser);

  async function authenticate(mode, values) {
    if (mode === "register") {
      await request("/api/register", {
        method: "POST",
        body: JSON.stringify(values),
      });
    }

    const session = await request("/api/login", {
      method: "POST",
      body: JSON.stringify({ email: values.email, password: values.password }),
    });
    const nextUser = { name: session.name, email: session.email };
    localStorage.setItem("nova-token", session.access_token);
    localStorage.setItem("nova-user", JSON.stringify(nextUser));
    setToken(session.access_token);
    setUser(nextUser);
    return nextUser;
  }

  function signOut() {
    localStorage.removeItem("nova-token");
    localStorage.removeItem("nova-user");
    setToken(null);
    setUser(null);
  }

  const value = useMemo(
    () => ({ token, user, authenticate, signOut }),
    [token, user],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider.");
  return context;
}
