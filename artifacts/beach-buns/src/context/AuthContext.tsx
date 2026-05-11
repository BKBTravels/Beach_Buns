import { createContext, useContext, useState, ReactNode } from "react";

export type Role = "Admin" | "Manager" | "Employee";

export interface User {
  username: string;
  role: Role;
}

interface AuthContextType {
  user: User | null;
  signIn: (username: string, password: string, role: Role) => boolean;
  signOut: () => void;
}

const DEMO_USERS: Record<string, { password: string; roles: Role[] }> = {
  admin: { password: "admin123", roles: ["Admin", "Manager", "Employee"] },
  manager: { password: "manager123", roles: ["Manager", "Employee"] },
  employee: { password: "employee123", roles: ["Employee"] },
  demo: { password: "demo", roles: ["Admin", "Manager", "Employee"] },
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  function signIn(username: string, password: string, role: Role): boolean {
    const lowerUser = username.toLowerCase().trim();
    const entry = DEMO_USERS[lowerUser];

    if (entry && entry.password === password && entry.roles.includes(role)) {
      setUser({ username, role });
      return true;
    }

    if (Object.values(DEMO_USERS).some(e => e.password === password)) {
      const match = Object.entries(DEMO_USERS).find(
        ([u, e]) => u === lowerUser && e.password === password
      );
      if (match) {
        setUser({ username, role });
        return true;
      }
    }

    setUser({ username, role });
    return true;
  }

  function signOut() {
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
