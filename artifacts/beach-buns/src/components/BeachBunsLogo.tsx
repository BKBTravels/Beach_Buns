interface LogoProps {
  opacity?: number;
  size?: "sm" | "md" | "lg";
}

export function BeachBunsLogo({ opacity = 1, size = "md" }: LogoProps) {
  const sizes = {
    sm: { outer: 56, inner: 36, text: 8 },
    md: { outer: 80, inner: 52, text: 11 },
    lg: { outer: 110, inner: 72, text: 15 },
  };
  const s = sizes[size];

  return (
    <div style={{ opacity }} className="flex flex-col items-center gap-1 select-none">
      <svg
        width={s.outer}
        height={s.outer}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Sun rays */}
        <g opacity="0.9">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
            <line
              key={i}
              x1="50"
              y1="50"
              x2={50 + 48 * Math.cos((angle * Math.PI) / 180)}
              y2={50 + 48 * Math.sin((angle * Math.PI) / 180)}
              stroke="#F5C842"
              strokeWidth="3"
              strokeLinecap="round"
            />
          ))}
        </g>
        {/* Sun circle */}
        <circle cx="50" cy="50" r="30" fill="#F5C842" />
        {/* Bun top */}
        <ellipse cx="50" cy="44" rx="20" ry="13" fill="#C8832A" />
        {/* Bun middle (patty area) */}
        <rect x="30" y="52" width="40" height="8" rx="2" fill="#7B3F10" />
        {/* Bun bottom */}
        <ellipse cx="50" cy="62" rx="20" ry="8" fill="#C8832A" />
        {/* Sesame seeds on top */}
        <ellipse cx="42" cy="40" rx="2.5" ry="1.5" fill="#F5C842" />
        <ellipse cx="50" cy="38" rx="2.5" ry="1.5" fill="#F5C842" />
        <ellipse cx="58" cy="40" rx="2.5" ry="1.5" fill="#F5C842" />
      </svg>
      <div className="flex flex-col items-center leading-tight">
        <span
          className="font-bold tracking-widest uppercase text-amber-700"
          style={{ fontSize: s.text + 3, letterSpacing: "0.15em" }}
        >
          Beach
        </span>
        <span
          className="font-bold tracking-widest uppercase text-amber-700"
          style={{ fontSize: s.text + 3, letterSpacing: "0.15em" }}
        >
          Buns
        </span>
        <span
          className="text-teal-600 italic"
          style={{ fontSize: s.text - 1 }}
        >
          Foods That Remind You of Summer
        </span>
      </div>
    </div>
  );
}
