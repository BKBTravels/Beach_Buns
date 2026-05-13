import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { BeachBunsLogo } from "@/components/BeachBunsLogo";

type Role = "Admin" | "Manager" | "Employee";

interface UserRow {
  id: number;
  username: string;
  role: Role;
  createdAt: string;
}

interface EditState {
  userId: number;
  role: Role;
  password: string;
  saving: boolean;
  error: string;
}

const ROLES: Role[] = ["Admin", "Manager", "Employee"];

export default function ManageUsers() {
  const { user, token, signOut } = useAuth();
  const [, setLocation] = useLocation();

  const [users, setUsers] = useState<UserRow[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [listError, setListError] = useState("");

  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState<Role>("Employee");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [createSuccess, setCreateSuccess] = useState("");

  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [editState, setEditState] = useState<EditState | null>(null);

  function handleSignOut() {
    signOut();
    setLocation("/");
  }

  const base = import.meta.env.BASE_URL.replace(/\/$/, "");

  const loadUsers = useCallback(async () => {
    setLoadingUsers(true);
    setListError("");
    try {
      const res = await fetch(`${base}/api/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to load users");
      setUsers(await res.json());
    } catch {
      setListError("Could not load users. Please try again.");
    } finally {
      setLoadingUsers(false);
    }
  }, [base, token]);

  useEffect(() => {
    if (!user || user.role !== "Admin") {
      setLocation("/dashboard");
      return;
    }
    loadUsers();
  }, [user, loadUsers, setLocation]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreateError("");
    setCreateSuccess("");

    if (!newUsername.trim()) {
      setCreateError("Username is required.");
      return;
    }
    if (newPassword.length < 8) {
      setCreateError("Password must be at least 8 characters.");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch(`${base}/api/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ username: newUsername.trim(), password: newPassword, role: newRole }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCreateError(data.error ?? "Failed to create user.");
        return;
      }
      setCreateSuccess(`User "${data.username}" created successfully.`);
      setNewUsername("");
      setNewPassword("");
      setNewRole("Employee");
      await loadUsers();
    } catch {
      setCreateError("Something went wrong. Please try again.");
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(id: number, username: string) {
    if (!confirm(`Delete user "${username}"? This cannot be undone.`)) return;
    setDeletingId(id);
    try {
      const res = await fetch(`${base}/api/users/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok && res.status !== 204) {
        const data = await res.json().catch(() => ({})) as { error?: string };
        alert(data.error ?? "Failed to delete user.");
        return;
      }
      await loadUsers();
    } catch {
      alert("Something went wrong. Please try again.");
    } finally {
      setDeletingId(null);
    }
  }

  function openEdit(u: UserRow) {
    setEditState({ userId: u.id, role: u.role, password: "", saving: false, error: "" });
  }

  function closeEdit() {
    setEditState(null);
  }

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!editState) return;

    if (editState.password && editState.password.length < 8) {
      setEditState((s) => s ? { ...s, error: "Password must be at least 8 characters." } : s);
      return;
    }

    const targetUser = users.find((u) => u.id === editState.userId);
    const roleChanged = targetUser && editState.role !== targetUser.role;
    const passwordProvided = editState.password.length > 0;

    if (!roleChanged && !passwordProvided) {
      setEditState((s) => s ? { ...s, error: "No changes to save." } : s);
      return;
    }

    const body: { role?: string; password?: string } = {};
    if (roleChanged) body.role = editState.role;
    if (passwordProvided) body.password = editState.password;

    setEditState((s) => s ? { ...s, saving: true, error: "" } : s);
    try {
      const res = await fetch(`${base}/api/users/${editState.userId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setEditState((s) => s ? { ...s, saving: false, error: data.error ?? "Failed to update user." } : s);
        return;
      }
      setEditState(null);
      await loadUsers();
    } catch {
      setEditState((s) => s ? { ...s, saving: false, error: "Something went wrong. Please try again." } : s);
    }
  }

  const roleBadge: Record<Role, string> = {
    Admin: "hsl(43,95%,52%)",
    Manager: "hsl(168,45%,60%)",
    Employee: "hsl(200,65%,55%)",
  };

  return (
    <div
      className="min-h-screen w-full flex flex-col relative overflow-hidden"
      style={{ background: "hsl(38, 60%, 94%)" }}
    >
      <div
        className="absolute bottom-0 left-0 right-0 h-40 pointer-events-none"
        style={{
          background: "linear-gradient(180deg, transparent 0%, hsl(168,45%,72%) 100%)",
          opacity: 0.28,
          borderRadius: "60% 60% 0 0 / 30% 30% 0 0",
        }}
      />

      {/* Header */}
      <div
        className="w-full flex items-center justify-between px-6 py-3 shadow-sm"
        style={{ background: "hsl(43, 95%, 52%)", borderBottom: "2px solid hsl(43, 85%, 44%)" }}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() => setLocation("/dashboard")}
            className="text-amber-900 font-semibold text-sm flex items-center gap-1 hover:underline"
          >
            ← Dashboard
          </button>
        </div>
        <div className="hidden sm:flex flex-col items-center">
          <span className="text-amber-900 font-bold tracking-widest uppercase text-lg" style={{ letterSpacing: "0.2em" }}>
            Beach Buns
          </span>
          <span className="text-amber-800 text-xs italic">Foods That Remind You of Summer</span>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={handleSignOut}
            className="text-xs font-semibold uppercase tracking-wider px-3 py-1.5 rounded-lg transition-all duration-200"
            style={{ background: "hsl(38,55%,97%)", color: "hsl(25,40%,20%)", border: "1.5px solid hsl(43,70%,50%)" }}
          >
            Sign Out
          </button>
          <BeachBunsLogo opacity={0.5} size="sm" />
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center px-4 py-10 gap-8 relative z-10">
        <h1
          className="text-2xl sm:text-3xl font-bold text-amber-800"
          style={{ fontFamily: "Georgia, serif" }}
        >
          Manage Users
        </h1>

        {/* Create User Form */}
        <div
          className="w-full max-w-lg rounded-2xl shadow-md overflow-hidden"
          style={{ background: "hsl(38, 55%, 97%)", border: "1.5px solid hsl(35, 40%, 78%)" }}
        >
          <div
            className="py-2.5 px-6 text-center font-bold uppercase tracking-widest text-sm text-amber-900"
            style={{ background: "hsl(43, 95%, 52%)" }}
          >
            Add New User
          </div>
          <form onSubmit={handleCreate} className="px-6 py-6 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-widest text-amber-800">Username</label>
              <input
                type="text"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder="Enter username"
                className="rounded-xl px-4 py-3 text-sm outline-none"
                style={{ background: "hsl(38, 50%, 92%)", border: "1.5px solid hsl(35, 40%, 78%)", color: "hsl(25, 40%, 20%)" }}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-widest text-amber-800">Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 8 characters"
                className="rounded-xl px-4 py-3 text-sm outline-none"
                style={{ background: "hsl(38, 50%, 92%)", border: "1.5px solid hsl(35, 40%, 78%)", color: "hsl(25, 40%, 20%)" }}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-widest text-amber-800">Role</label>
              <div className="grid grid-cols-3 gap-2">
                {ROLES.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setNewRole(r)}
                    className="rounded-xl py-2.5 text-sm font-semibold transition-all duration-200 border-2"
                    style={
                      newRole === r
                        ? { background: "hsl(43, 95%, 52%)", borderColor: "hsl(43, 95%, 42%)", color: "hsl(25, 40%, 15%)" }
                        : { background: "hsl(38, 35%, 90%)", borderColor: "hsl(35, 40%, 78%)", color: "hsl(25, 30%, 40%)" }
                    }
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {createError && (
              <p className="text-sm text-center rounded-lg py-2 px-3" style={{ background: "hsl(0, 72%, 95%)", color: "hsl(0, 72%, 40%)", border: "1px solid hsl(0, 72%, 82%)" }}>
                {createError}
              </p>
            )}
            {createSuccess && (
              <p className="text-sm text-center rounded-lg py-2 px-3" style={{ background: "hsl(120, 60%, 95%)", color: "hsl(120, 50%, 30%)", border: "1px solid hsl(120, 50%, 75%)" }}>
                {createSuccess}
              </p>
            )}

            <button
              type="submit"
              disabled={creating}
              className="rounded-xl py-3 font-bold text-sm tracking-wide transition-all duration-200"
              style={{ background: creating ? "hsl(43, 70%, 65%)" : "hsl(43, 95%, 52%)", color: "hsl(25, 40%, 12%)", border: "2px solid hsl(43, 95%, 42%)" }}
            >
              {creating ? "Creating…" : "Create User"}
            </button>
          </form>
        </div>

        {/* User List */}
        <div
          className="w-full max-w-lg rounded-2xl shadow-md overflow-hidden"
          style={{ background: "hsl(38, 55%, 97%)", border: "1.5px solid hsl(35, 40%, 78%)" }}
        >
          <div
            className="py-2.5 px-6 text-center font-bold uppercase tracking-widest text-sm text-amber-900"
            style={{ background: "hsl(43, 95%, 52%)" }}
          >
            Current Users
          </div>
          <div className="px-4 py-4">
            {loadingUsers ? (
              <p className="text-center text-amber-700 py-4 text-sm">Loading users…</p>
            ) : listError ? (
              <p className="text-center text-red-600 py-4 text-sm">{listError}</p>
            ) : users.length === 0 ? (
              <p className="text-center text-amber-700 py-4 text-sm">No users yet.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {users.map((u) => (
                  <li key={u.id} className="flex flex-col rounded-xl overflow-hidden" style={{ border: "1px solid hsl(35, 40%, 82%)" }}>
                    {/* Row */}
                    <div
                      className="flex items-center justify-between px-4 py-3"
                      style={{ background: "hsl(38, 50%, 92%)" }}
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-amber-900 text-sm">{u.username}</span>
                        <span
                          className="text-xs font-semibold px-2 py-0.5 rounded-full"
                          style={{ background: roleBadge[u.role], color: "hsl(25,40%,12%)" }}
                        >
                          {u.role}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {u.id === user?.id && (
                          <span className="text-xs text-amber-600 italic mr-1">You</span>
                        )}
                        <button
                          onClick={() => editState?.userId === u.id ? closeEdit() : openEdit(u)}
                          className="text-xs font-semibold px-3 py-1.5 rounded-lg transition-all"
                          style={
                            editState?.userId === u.id
                              ? { background: "hsl(43, 70%, 65%)", color: "hsl(25,40%,12%)", border: "1px solid hsl(43,60%,55%)" }
                              : { background: "hsl(43, 85%, 88%)", color: "hsl(25,40%,20%)", border: "1px solid hsl(43,60%,72%)" }
                          }
                        >
                          {editState?.userId === u.id ? "Cancel" : "Edit"}
                        </button>
                        {u.id !== user?.id && (
                          <button
                            onClick={() => handleDelete(u.id, u.username)}
                            disabled={deletingId === u.id}
                            className="text-xs font-semibold px-3 py-1.5 rounded-lg transition-all"
                            style={{ background: "hsl(0,72%,92%)", color: "hsl(0,60%,40%)", border: "1px solid hsl(0,60%,80%)" }}
                          >
                            {deletingId === u.id ? "Deleting…" : "Delete"}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Inline Edit Form */}
                    {editState?.userId === u.id && (
                      <form
                        onSubmit={handleUpdate}
                        className="px-4 py-4 flex flex-col gap-3"
                        style={{ background: "hsl(38, 45%, 88%)", borderTop: "1px solid hsl(35, 40%, 78%)" }}
                      >
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-semibold uppercase tracking-widest text-amber-800">Role</label>
                          <div className="grid grid-cols-3 gap-2">
                            {ROLES.map((r) => (
                              <button
                                key={r}
                                type="button"
                                onClick={() => setEditState((s) => s ? { ...s, role: r } : s)}
                                className="rounded-xl py-2 text-xs font-semibold transition-all duration-200 border-2"
                                style={
                                  editState.role === r
                                    ? { background: "hsl(43, 95%, 52%)", borderColor: "hsl(43, 95%, 42%)", color: "hsl(25, 40%, 15%)" }
                                    : { background: "hsl(38, 35%, 90%)", borderColor: "hsl(35, 40%, 78%)", color: "hsl(25, 30%, 40%)" }
                                }
                              >
                                {r}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-semibold uppercase tracking-widest text-amber-800">New Password <span className="normal-case font-normal text-amber-700">(leave blank to keep current)</span></label>
                          <input
                            type="password"
                            value={editState.password}
                            onChange={(e) => setEditState((s) => s ? { ...s, password: e.target.value } : s)}
                            placeholder="Min 8 characters"
                            className="rounded-xl px-4 py-2.5 text-sm outline-none"
                            style={{ background: "hsl(38, 50%, 94%)", border: "1.5px solid hsl(35, 40%, 78%)", color: "hsl(25, 40%, 20%)" }}
                          />
                        </div>
                        {editState.error && (
                          <p className="text-xs text-center rounded-lg py-2 px-3" style={{ background: "hsl(0, 72%, 95%)", color: "hsl(0, 72%, 40%)", border: "1px solid hsl(0, 72%, 82%)" }}>
                            {editState.error}
                          </p>
                        )}
                        <button
                          type="submit"
                          disabled={editState.saving}
                          className="rounded-xl py-2.5 font-bold text-sm tracking-wide transition-all duration-200"
                          style={{ background: editState.saving ? "hsl(43, 70%, 65%)" : "hsl(43, 95%, 52%)", color: "hsl(25, 40%, 12%)", border: "2px solid hsl(43, 95%, 42%)" }}
                        >
                          {editState.saving ? "Saving…" : "Save Changes"}
                        </button>
                      </form>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
