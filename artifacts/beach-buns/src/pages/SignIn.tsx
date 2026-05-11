import { useState } from "react";
import { useLocation, Redirect } from "wouter";
import { useAuth, Role } from "@/context/AuthContext";
import { BeachBunsLogo } from "@/components/BeachBunsLogo";

const ROLES: Role[] = ["Admin", "Manager", "Employee"];

export default function SignIn() {
  const [role, setRole] = useState<Role>("Employee");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { user, signIn } = useAuth();
  const [, setLocation] = useLocation();

  if (user) return <Redirect to="/dashboard" />;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!username.trim()) {
      setError("Please enter your username.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      const ok = signIn(username, password, role);
      setLoading(false);
      if (ok) {
        setLocation("/dashboard");
      } else {
        setError("Invalid username or password. Please try again.");
      }
    }, 400);
  }

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center relative overflow-hidden"
      style={{ background: "hsl(38, 60%, 94%)" }}
    >
      {/* Decorative wave at bottom */}
      <div
        className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none"
        style={{
          background: "linear-gradient(180deg, transparent 0%, hsl(168,45%,75%) 100%)",
          opacity: 0.3,
          borderRadius: "80% 80% 0 0 / 40% 40% 0 0",
        }}
      />

      {/* Logo — upper right, 50% transparent */}
      <div className="absolute top-5 right-6">
        <BeachBunsLogo opacity={0.5} size="md" />
      </div>

      {/* Sign-in card */}
      <div
        className="relative z-10 w-full max-w-md mx-4 rounded-2xl shadow-lg overflow-hidden"
        style={{
          background: "hsl(38, 55%, 97%)",
          border: "1.5px solid hsl(35, 40%, 78%)",
        }}
      >
        {/* Card header bar */}
        <div
          className="w-full py-3 px-6 flex items-center justify-center"
          style={{ background: "hsl(43, 95%, 52%)" }}
        >
          <span
            className="text-amber-900 font-bold tracking-wider uppercase text-sm"
            style={{ letterSpacing: "0.2em" }}
          >
            Team Sign In
          </span>
        </div>

        <form onSubmit={handleSubmit} className="px-8 py-8 flex flex-col gap-5">
          {/* Welcome text */}
          <div className="text-center mb-1">
            <h1
              className="text-2xl font-bold text-amber-800"
              style={{ fontFamily: "Georgia, serif" }}
            >
              Welcome Back
            </h1>
            <p className="text-sm text-teal-700 mt-1 italic">
              Foods That Remind You of Summer
            </p>
          </div>

          {/* Role selector */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-widest text-amber-800">
              Access Level
            </label>
            <div className="grid grid-cols-3 gap-2">
              {ROLES.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className="rounded-xl py-2.5 text-sm font-semibold transition-all duration-200 border-2 focus:outline-none"
                  style={
                    role === r
                      ? {
                          background: "hsl(43, 95%, 52%)",
                          borderColor: "hsl(43, 95%, 42%)",
                          color: "hsl(25, 40%, 15%)",
                          boxShadow: "0 2px 8px rgba(245,200,66,0.4)",
                        }
                      : {
                          background: "hsl(38, 35%, 90%)",
                          borderColor: "hsl(35, 40%, 78%)",
                          color: "hsl(25, 30%, 40%)",
                        }
                  }
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Username */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="username"
              className="text-xs font-semibold uppercase tracking-widest text-amber-800"
            >
              Username
            </label>
            <input
              id="username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              className="rounded-xl px-4 py-3 text-sm outline-none transition-all duration-200"
              style={{
                background: "hsl(38, 50%, 92%)",
                border: "1.5px solid hsl(35, 40%, 78%)",
                color: "hsl(25, 40%, 20%)",
              }}
              onFocus={(e) => {
                e.target.style.borderColor = "hsl(43, 95%, 52%)";
                e.target.style.boxShadow = "0 0 0 3px rgba(245,200,66,0.2)";
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "hsl(35, 40%, 78%)";
                e.target.style.boxShadow = "none";
              }}
            />
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="password"
              className="text-xs font-semibold uppercase tracking-widest text-amber-800"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="rounded-xl px-4 py-3 text-sm outline-none transition-all duration-200"
              style={{
                background: "hsl(38, 50%, 92%)",
                border: "1.5px solid hsl(35, 40%, 78%)",
                color: "hsl(25, 40%, 20%)",
              }}
              onFocus={(e) => {
                e.target.style.borderColor = "hsl(43, 95%, 52%)";
                e.target.style.boxShadow = "0 0 0 3px rgba(245,200,66,0.2)";
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "hsl(35, 40%, 78%)";
                e.target.style.boxShadow = "none";
              }}
            />
          </div>

          {/* Error */}
          {error && (
            <p
              className="text-sm text-center rounded-lg py-2 px-3"
              style={{
                background: "hsl(0, 72%, 95%)",
                color: "hsl(0, 72%, 40%)",
                border: "1px solid hsl(0, 72%, 82%)",
              }}
            >
              {error}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl py-3.5 font-bold text-base tracking-wide transition-all duration-200 mt-1"
            style={{
              background: loading ? "hsl(43, 70%, 65%)" : "hsl(43, 95%, 52%)",
              color: "hsl(25, 40%, 12%)",
              border: "2px solid hsl(43, 95%, 42%)",
              boxShadow: loading ? "none" : "0 4px 12px rgba(245,200,66,0.35)",
            }}
            onMouseEnter={(e) => {
              if (!loading) {
                (e.target as HTMLButtonElement).style.background = "hsl(43, 95%, 48%)";
                (e.target as HTMLButtonElement).style.boxShadow = "0 6px 16px rgba(245,200,66,0.45)";
              }
            }}
            onMouseLeave={(e) => {
              if (!loading) {
                (e.target as HTMLButtonElement).style.background = "hsl(43, 95%, 52%)";
                (e.target as HTMLButtonElement).style.boxShadow = "0 4px 12px rgba(245,200,66,0.35)";
              }
            }}
          >
            {loading ? "Signing In…" : "Sign In"}
          </button>

          {/* Demo hint */}
          <p className="text-center text-xs text-amber-700 opacity-60 mt-1">
            Demo accounts: admin / admin123 &nbsp;·&nbsp; manager / manager123 &nbsp;·&nbsp; employee / employee123
          </p>
        </form>
      </div>
    </div>
  );
}
