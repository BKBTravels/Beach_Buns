import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";

export type Role = "Admin" | "Manager" | "Employee";

export interface User {
  id: number;
  username: string;
  role: Role;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  signIn: (username: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => void;
  updateMe: (
    currentPassword: string,
    updates: { username?: string; password?: string }
  ) => Promise<{ ok: boolean; error?: string }>;
}

const TOKEN_KEY = "bb_auth_token";

const AuthContext = createContext<AuthContextType | null>(null);

async function apiFetch(path: string, options?: RequestInit) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  return fetch(`${base}${path}`, options);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [loading, setLoading] = useState(true);

  const clearAuth = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(TOKEN_KEY);
  }, []);

  useEffect(() => {
    const storedToken = localStorage.getItem(TOKEN_KEY);
    if (!storedToken) {
      setLoading(false);
      return;
    }

    apiFetch("/api/auth/me", {
      headers: { Authorization: `Bearer ${storedToken}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Unauthorized");
        return res.json() as Promise<User>;
      })
      .then((u) => {
        setUser(u);
        setToken(storedToken);
      })
      .catch(() => {
        clearAuth();
      })
      .finally(() => {
        setLoading(false);
      });
  }, [clearAuth]);

  async function signIn(
    username: string,
    password: string,
  ): Promise<{ ok: boolean; error?: string }> {
    const res = await apiFetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      return { ok: false, error: data.error ?? "Invalid username or password." };
    }

    const data = (await res.json()) as { token: string; user: User };
    localStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
    setUser(data.user);
    return { ok: true };
  }

  async function updateMe(
    currentPassword: string,
    updates: { username?: string; password?: string },
  ): Promise<{ ok: boolean; error?: string }> {
    const storedToken = localStorage.getItem(TOKEN_KEY);
    const res = await apiFetch("/api/auth/me", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${storedToken}`,
      },
      body: JSON.stringify({ currentPassword, ...updates }),
    });

    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      return { ok: false, error: data.error ?? "Failed to update profile." };
    }

    const data = (await res.json()) as { token: string; user: User };
    localStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
    setUser(data.user);
    return { ok: true };
  }

  function signOut() {
    clearAuth();
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, signIn, signOut, updateMe }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
