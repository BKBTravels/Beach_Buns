import { useLocation } from "wouter";
import { useAuth, Role } from "@/context/AuthContext";
import { BeachBunsLogo } from "@/components/BeachBunsLogo";

interface DashButton {
  label: string;
  icon: string;
  roles: Role[];
  color: string;
  hoverColor: string;
  shadow: string;
  route?: string;
}

const BUTTONS: DashButton[] = [
  {
    label: "Enter / Adjust\nInventory",
    icon: "📦",
    roles: ["Admin", "Manager"],
    color: "hsl(43, 95%, 52%)",
    hoverColor: "hsl(43, 95%, 47%)",
    shadow: "rgba(245,200,66,0.4)",
  },
  {
    label: "Enter\nRecipe",
    icon: "📋",
    roles: ["Admin", "Manager"],
    color: "hsl(168, 45%, 60%)",
    hoverColor: "hsl(168, 45%, 54%)",
    shadow: "rgba(80,190,165,0.35)",
  },
  {
    label: "New / Adjust\nSales Event",
    icon: "🗓️",
    roles: ["Admin", "Manager", "Employee"],
    color: "hsl(25, 80%, 60%)",
    hoverColor: "hsl(25, 80%, 54%)",
    shadow: "rgba(220,140,70,0.4)",
  },
  {
    label: "Reports",
    icon: "📊",
    roles: ["Admin", "Manager", "Employee"],
    color: "hsl(200, 65%, 55%)",
    hoverColor: "hsl(200, 65%, 49%)",
    shadow: "rgba(70,160,210,0.35)",
  },
  {
    label: "Manage\nUsers",
    icon: "👥",
    roles: ["Admin"],
    color: "hsl(270, 50%, 65%)",
    hoverColor: "hsl(270, 50%, 58%)",
    shadow: "rgba(150,100,210,0.35)",
    route: "/users",
  },
];

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const [, setLocation] = useLocation();

  function handleSignOut() {
    signOut();
    setLocation("/");
  }

  if (!user) {
    setLocation("/");
    return null;
  }

  const visibleButtons = BUTTONS.filter((btn) => btn.roles.includes(user.role));

  const roleBadgeColor: Record<Role, { bg: string; text: string; border: string }> = {
    Admin: { bg: "hsl(43,95%,52%)", text: "hsl(25,40%,12%)", border: "hsl(43,95%,42%)" },
    Manager: { bg: "hsl(168,45%,60%)", text: "hsl(25,40%,12%)", border: "hsl(168,45%,50%)" },
    Employee: { bg: "hsl(200,65%,55%)", text: "hsl(25,40%,12%)", border: "hsl(200,65%,45%)" },
  };
  const badge = roleBadgeColor[user.role];

  return (
    <div
      className="min-h-screen w-full flex flex-col relative overflow-hidden"
      style={{ background: "hsl(38, 60%, 94%)" }}
    >
      {/* Bottom seafoam wave */}
      <div
        className="absolute bottom-0 left-0 right-0 h-40 pointer-events-none"
        style={{
          background: "linear-gradient(180deg, transparent 0%, hsl(168,45%,72%) 100%)",
          opacity: 0.28,
          borderRadius: "60% 60% 0 0 / 30% 30% 0 0",
        }}
      />

      {/* Header bar */}
      <div
        className="w-full flex items-center justify-between px-6 py-3 shadow-sm"
        style={{
          background: "hsl(43, 95%, 52%)",
          borderBottom: "2px solid hsl(43, 85%, 44%)",
        }}
      >
        {/* Left: greeting + role */}
        <div className="flex items-center gap-3">
          <div>
            <p className="text-amber-900 font-bold text-base leading-tight">
              Hello, {user.username}
            </p>
            <span
              className="inline-block text-xs font-semibold px-2 py-0.5 rounded-full mt-0.5"
              style={{
                background: badge.bg,
                color: badge.text,
                border: `1.5px solid ${badge.border}`,
                filter: "brightness(0.88)",
              }}
            >
              {user.role}
            </span>
          </div>
        </div>

        {/* Center: Beach Buns wordmark */}
        <div className="hidden sm:flex flex-col items-center">
          <span
            className="text-amber-900 font-bold tracking-widest uppercase text-lg"
            style={{ letterSpacing: "0.2em" }}
          >
            Beach Buns
          </span>
          <span className="text-amber-800 text-xs italic">
            Foods That Remind You of Summer
          </span>
        </div>

        {/* Right: Logo + sign out */}
        <div className="flex items-center gap-4">
          <button
            onClick={handleSignOut}
            className="text-xs font-semibold uppercase tracking-wider px-3 py-1.5 rounded-lg transition-all duration-200"
            style={{
              background: "hsl(38,55%,97%)",
              color: "hsl(25,40%,20%)",
              border: "1.5px solid hsl(43,70%,50%)",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = "hsl(38,50%,90%)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = "hsl(38,55%,97%)";
            }}
          >
            Sign Out
          </button>
          <BeachBunsLogo opacity={0.5} size="sm" />
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <h2
          className="text-2xl sm:text-3xl font-bold text-amber-800 mb-2 text-center"
          style={{ fontFamily: "Georgia, serif" }}
        >
          What would you like to do?
        </h2>
        <p className="text-teal-600 italic text-sm mb-10 text-center">
          Select an option below
        </p>

        <div
          className={`grid gap-5 w-full max-w-2xl ${
            visibleButtons.length === 2
              ? "grid-cols-1 sm:grid-cols-2"
              : visibleButtons.length <= 3
              ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
              : "grid-cols-1 sm:grid-cols-2"
          }`}
        >
          {visibleButtons.map((btn) => (
            <DashboardButton key={btn.label} btn={btn} onNavigate={setLocation} />
          ))}
        </div>
      </div>
    </div>
  );
}

function DashboardButton({ btn, onNavigate }: { btn: DashButton; onNavigate?: (route: string) => void }) {
  const lines = btn.label.split("\n");

  return (
    <button
      onClick={() => btn.route && onNavigate?.(btn.route)}
      className="group flex flex-col items-center justify-center gap-3 rounded-2xl px-6 py-8 font-bold text-white transition-all duration-200 w-full"
      style={{
        background: btn.color,
        border: `2px solid ${btn.hoverColor}`,
        boxShadow: `0 6px 20px ${btn.shadow}`,
        color: "hsl(25,40%,12%)",
        minHeight: 130,
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLButtonElement).style.background = btn.hoverColor;
        (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-3px)";
        (e.currentTarget as HTMLButtonElement).style.boxShadow = `0 10px 28px ${btn.shadow}`;
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLButtonElement).style.background = btn.color;
        (e.currentTarget as HTMLButtonElement).style.transform = "translateY(0)";
        (e.currentTarget as HTMLButtonElement).style.boxShadow = `0 6px 20px ${btn.shadow}`;
      }}
    >
      <span className="text-4xl">{btn.icon}</span>
      <div className="flex flex-col items-center leading-snug">
        {lines.map((line, i) => (
          <span key={i} className="text-base font-bold text-center">
            {line}
          </span>
        ))}
      </div>
    </button>
  );
}
